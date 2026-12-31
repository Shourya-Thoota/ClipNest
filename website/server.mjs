// ClipNest site + optional account sync server.
//
// Serves the built Vite site from dist/ and these JSON endpoints:
//   POST   /api/account/start      start a Vibhav sign-in (proxied to the working auth endpoint)
//   GET    /api/account/poll       finish sign-in, verify the Vibhav account, return a ClipNest token
//   GET    /api/account/me         current account for a ClipNest token
//   POST   /api/account/signout    revoke the ClipNest token
//   POST   /api/history/sync       push local changes, pull changes from other Macs
//   DELETE /api/history            clear this account's cloud history
//
// Storage is SQLite through Node's built-in node:sqlite (Node 22.13+). Set
// CLIPNEST_DATA_DIR to a Railway volume mount (for example /data) so history
// survives deploys. No npm dependencies.

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const DIST_DIR = path.join(__dirname, "dist");
const DATA_DIR =
  process.env.CLIPNEST_DATA_DIR || (fs.existsSync("/data") ? "/data" : path.join(__dirname, ".data"));
const VIBHAVGPT_AUTH_URL = (
  process.env.VIBHAVGPT_AUTH_URL || "https://shuttle.vibhavgpt.com"
).replace(/\/+$/, "");
const PUBLIC_ORIGIN = (
  process.env.CLIPNEST_PUBLIC_ORIGIN || "https://clipnest.vibhavgpt.com"
).replace(/\/+$/, "");

// The website moved here from clipnest.vibhavgpt.com. Installed Mac apps sync with the former address,
// so its API keeps answering there and only pages are forwarded.
const SITE_ORIGIN = "https://clipnest.vibhav.app";
const FORMER_HOST = "clipnest.vibhavgpt.com";

function forwardedAddress(req, url) {
  if (req.method !== "GET" && req.method !== "HEAD") return null;
  if (String(req.headers.host || "").toLowerCase().replace(/:\d+$/, "") !== FORMER_HOST) return null;
  if (/\.[A-Za-z0-9]+$/.test(url.pathname)) return null;
  const target = new URL(SITE_ORIGIN);
  target.pathname = url.pathname;
  target.search = url.search;
  return target.href;
}

// Product limits. Keep these in step with Sources/History.swift and the site privacy notes.
const MAX_CLIPS = 500;
const MAX_ACCOUNT_BYTES = 200 * 1024 * 1024;
const MAX_BODY_BYTES = 16 * 1024 * 1024;
const MAX_TEXT_BYTES = 1_000_000;
const MAX_IMAGE_BYTES = 10_000_000;
const MAX_CLIPS_PER_REQUEST = 600;
const MAX_DELETED_PER_REQUEST = 600;
const TOMBSTONE_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const SIGN_IN_TTL_MS = 10 * 60 * 1000;
const SESSION_IDLE_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const SHUTTLE_STATE_RE = /^shuttle-[A-Za-z0-9_-]{35}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Storage -------------------------------------------------------------------

fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
const db = new DatabaseSync(path.join(DATA_DIR, "clipnest.sqlite"));
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA busy_timeout = 5000");
db.exec(`
  CREATE TABLE IF NOT EXISTS accounts (
    account_id TEXT PRIMARY KEY,
    name TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    avatar_url TEXT NOT NULL DEFAULT '',
    cleared_at INTEGER NOT NULL DEFAULT 0,
    cleared_rev INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    account_id TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    last_used INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS sessions_last_used ON sessions(last_used);
  CREATE TABLE IF NOT EXISTS revisions (
    account_id TEXT PRIMARY KEY,
    revision INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS clips (
    account_id TEXT NOT NULL,
    id TEXT NOT NULL,
    text TEXT NOT NULL,
    date INTEGER NOT NULL,
    image BLOB,
    bytes INTEGER NOT NULL,
    rev INTEGER NOT NULL,
    PRIMARY KEY (account_id, id)
  );
  CREATE INDEX IF NOT EXISTS clips_account_date ON clips(account_id, date DESC);
  CREATE TABLE IF NOT EXISTS tombstones (
    account_id TEXT NOT NULL,
    id TEXT NOT NULL,
    at INTEGER NOT NULL,
    rev INTEGER NOT NULL,
    PRIMARY KEY (account_id, id)
  );
`);

const q = {
  accountById: db.prepare("SELECT * FROM accounts WHERE account_id = ?"),
  upsertAccount: db.prepare(`
    INSERT INTO accounts (account_id, name, email, avatar_url, created_at)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(account_id) DO UPDATE SET
      name = excluded.name, email = excluded.email, avatar_url = excluded.avatar_url
  `),
  insertSession: db.prepare(
    "INSERT INTO sessions (token_hash, account_id, created_at, last_used) VALUES (?, ?, ?, ?)",
  ),
  sessionByHash: db.prepare(`
    SELECT s.token_hash, s.account_id, s.last_used, a.name, a.email, a.avatar_url
    FROM sessions s JOIN accounts a ON a.account_id = s.account_id
    WHERE s.token_hash = ?
  `),
  touchSession: db.prepare("UPDATE sessions SET last_used = ? WHERE token_hash = ?"),
  deleteSession: db.prepare("DELETE FROM sessions WHERE token_hash = ?"),
  deleteExpiredSessions: db.prepare("DELETE FROM sessions WHERE last_used <= ?"),
  ensureRevision: db.prepare(
    "INSERT OR IGNORE INTO revisions (account_id, revision) VALUES (?, 0)",
  ),
  getRevision: db.prepare("SELECT revision FROM revisions WHERE account_id = ?"),
  setRevision: db.prepare("UPDATE revisions SET revision = ? WHERE account_id = ?"),
  setCleared: db.prepare(
    "UPDATE accounts SET cleared_at = ?, cleared_rev = ? WHERE account_id = ?",
  ),
  clipById: db.prepare("SELECT id FROM clips WHERE account_id = ? AND id = ?"),
  upsertClip: db.prepare(`
    INSERT INTO clips (account_id, id, text, date, image, bytes, rev)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(account_id, id) DO UPDATE SET
      text = excluded.text, date = excluded.date, image = excluded.image,
      bytes = excluded.bytes, rev = excluded.rev
  `),
  clipsSince: db.prepare(
    "SELECT id, text, date, image, rev FROM clips WHERE account_id = ? AND rev > ? ORDER BY date DESC",
  ),
  allClips: db.prepare(
    "SELECT id, text, date, image, rev FROM clips WHERE account_id = ? ORDER BY date DESC",
  ),
  clipsByDate: db.prepare(
    "SELECT id, bytes FROM clips WHERE account_id = ? ORDER BY date DESC, id ASC",
  ),
  deleteClip: db.prepare("DELETE FROM clips WHERE account_id = ? AND id = ?"),
  deleteAllClips: db.prepare("DELETE FROM clips WHERE account_id = ?"),
  tombstone: db.prepare(`
    INSERT INTO tombstones (account_id, id, at, rev) VALUES (?, ?, ?, ?)
    ON CONFLICT(account_id, id) DO UPDATE SET at = MAX(tombstones.at, excluded.at), rev = excluded.rev
  `),
  hasTombstone: db.prepare("SELECT 1 AS hit FROM tombstones WHERE account_id = ? AND id = ?"),
  tombstonesSince: db.prepare(
    "SELECT id, at FROM tombstones WHERE account_id = ? AND rev > ? AND at > ? ORDER BY at DESC",
  ),
  allTombstones: db.prepare(
    "SELECT id, at FROM tombstones WHERE account_id = ? AND at > ? ORDER BY at DESC",
  ),
  deleteTombstone: db.prepare("DELETE FROM tombstones WHERE account_id = ? AND id = ?"),
  deleteOldTombstones: db.prepare("DELETE FROM tombstones WHERE account_id = ? AND at < ?"),
  deleteAllTombstones: db.prepare("DELETE FROM tombstones WHERE account_id = ?"),
};

function transaction(fn) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      // The transaction is already gone.
    }
    throw error;
  }
}

// Remove sessions idle for at least SESSION_IDLE_TTL_MS. Expired tokens are also rejected
// and deleted when presented, and pruned when a new session is created.
function pruneExpiredSessions(now = Date.now()) {
  q.deleteExpiredSessions.run(now - SESSION_IDLE_TTL_MS);
}
pruneExpiredSessions();

function publicAccount(row) {
  return {
    account_id: row.account_id,
    info: { name: row.name || "", email: row.email || "", avatar_url: row.avatar_url || "" },
  };
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token, "utf8").digest("hex");
}

function authenticate(req) {
  const header = String(req.headers.authorization || "");
  const match = /^Bearer ([A-Za-z0-9_-]{32,128})$/.exec(header);
  if (!match) throw new HttpError(401, "Sign in is required.");
  const tokenHash = hashToken(match[1]);
  const row = q.sessionByHash.get(tokenHash);
  if (!row) throw new HttpError(401, "Session expired. Sign in again.");
  const now = Date.now();
  if (row.last_used <= now - SESSION_IDLE_TTL_MS) {
    q.deleteSession.run(tokenHash);
    throw new HttpError(401, "Session expired. Sign in again.");
  }
  q.touchSession.run(now, tokenHash);
  return { tokenHash, account: row };
}

// HTTP helpers --------------------------------------------------------------

function sendJson(res, status, value, extra = {}) {
  const body = Buffer.from(JSON.stringify(value));
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": body.length,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...extra,
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const declared = Number(req.headers["content-length"]);
    if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) {
      reject(new HttpError(413, "This sync request is too large. Try again after the next copy."));
      req.resume();
      return;
    }
    const chunks = [];
    let total = 0;
    let failed = false;
    req.on("data", (chunk) => {
      if (failed) return;
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        failed = true;
        reject(new HttpError(413, "This sync request is too large. Try again after the next copy."));
        req.resume();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (failed) return;
      resolve(Buffer.concat(chunks));
    });
    req.on("error", () => {
      if (!failed) reject(new HttpError(400, "The request could not be read."));
    });
  });
}

async function readJson(req) {
  const raw = await readBody(req);
  if (raw.length === 0) return {};
  let value;
  try {
    value = JSON.parse(raw.toString("utf8"));
  } catch {
    throw new HttpError(400, "The request body must be JSON.");
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new HttpError(400, "The request body must be a JSON object.");
  }
  return value;
}

// Vibhav sign-in --------------------------------------------------------

const completedSignIns = new Map();

function pruneCompletedSignIns() {
  const now = Date.now();
  for (const [key, entry] of completedSignIns) {
    if (entry.expiresAt <= now) completedSignIns.delete(key);
  }
}

async function shuttleRequest(pathname, { method = "GET", body, session } = {}) {
  const headers = { Accept: "application/json", Origin: PUBLIC_ORIGIN };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (session) headers["X-Shuttle-Session"] = session;
  let response;
  try {
    response = await fetch(`${VIBHAVGPT_AUTH_URL}${pathname}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      redirect: "error",
      signal: AbortSignal.timeout(12000),
    });
  } catch {
    throw new HttpError(502, "Vibhav sign-in could not be reached. Check your connection and try again.");
  }
  const data = await response.json().catch(() => ({}));
  return { status: response.status, ok: response.ok, data };
}

async function startSignIn() {
  const result = await shuttleRequest("/api/auth/start", {
    method: "POST",
    body: { extensionId: "clipnest", verify: false },
  });
  const state = result.data?.state;
  const authUrl = result.data?.authUrl;
  if (!result.ok || typeof state !== "string" || !SHUTTLE_STATE_RE.test(state) || typeof authUrl !== "string") {
    throw new HttpError(502, "Vibhav sign-in is not available right now. Try again.");
  }
  let parsed;
  try {
    parsed = new URL(authUrl);
  } catch {
    throw new HttpError(502, "Vibhav sign-in returned an invalid address.");
  }
  if (parsed.protocol !== "https:" || !/^([a-z0-9-]+\.)*(vibhav\.app|vibhavgpt\.com)$/i.test(parsed.hostname)) {
    throw new HttpError(502, "Vibhav sign-in returned an unexpected address.");
  }
  return { state, authUrl: parsed.toString() };
}

async function pollSignIn(state) {
  if (typeof state !== "string" || !SHUTTLE_STATE_RE.test(state)) {
    throw new HttpError(400, "That sign-in link is not valid. Start again from ClipNest.");
  }
  pruneCompletedSignIns();
  const cacheKey = hashToken(state);
  const cached = completedSignIns.get(cacheKey);
  if (cached) return cached.result;

  const result = await shuttleRequest(`/api/auth/poll?state=${encodeURIComponent(state)}`);
  if (result.status === 404) return { status: "expired" };
  if (!result.ok) {
    throw new HttpError(502, "Vibhav sign-in could not be checked. Try again.");
  }
  if (result.data?.status === "pending") return { status: "pending" };
  if (result.data?.status !== "complete") return { status: "expired" };

  const shuttleSession = result.data.sessionId;
  const polledAccount = result.data.account;
  if (typeof shuttleSession !== "string" || !polledAccount?.account_id) {
    throw new HttpError(502, "Vibhav sign-in did not return an account.");
  }

  // Confirm the Shuttle session belongs to that account before trusting it.
  const verified = await shuttleRequest("/api/sync", { session: shuttleSession });
  const verifiedAccount = verified.data?.account;
  if (
    !verified.ok ||
    !verifiedAccount?.account_id ||
    verifiedAccount.account_id !== polledAccount.account_id
  ) {
    throw new HttpError(502, "Vibhav sign-in could not be verified. Try again.");
  }

  // Use the transient Shuttle session only for this verification, then revoke it.
  await shuttleRequest("/api/auth/logout", { method: "POST", session: shuttleSession }).catch(() => {});

  const info = verifiedAccount.info || polledAccount.info || {};
  const accountId = String(verifiedAccount.account_id);
  const name = String(info.name || "").slice(0, 200);
  const email = String(info.email || "").slice(0, 320);
  const avatarUrl = /^https:\/\//i.test(String(info.avatar_url || "")) ? String(info.avatar_url).slice(0, 1000) : "";
  const token = crypto.randomBytes(32).toString("base64url");
  const now = Date.now();

  transaction(() => {
    pruneExpiredSessions(now);
    q.upsertAccount.run(accountId, name, email, avatarUrl, now);
    q.ensureRevision.run(accountId);
    q.insertSession.run(hashToken(token), accountId, now, now);
  });

  const response = {
    status: "complete",
    token,
    account: { account_id: accountId, info: { name, email, avatar_url: avatarUrl } },
  };
  completedSignIns.set(cacheKey, {
    result: response,
    expiresAt: now + SIGN_IN_TTL_MS,
  });
  return response;
}

// History sync --------------------------------------------------------------

function clampDate(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  const rounded = Math.floor(value);
  if (rounded <= 0) return null;
  return Math.min(rounded, Date.now() + 5 * 60 * 1000);
}

function validateClip(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new HttpError(400, "Each clip must be an object.");
  }
  const id = String(value.id || "");
  if (!UUID_RE.test(id)) throw new HttpError(400, "A clip has an invalid id.");
  const text = typeof value.text === "string" ? value.text : "";
  const textBytes = Buffer.byteLength(text, "utf8");
  if (textBytes > MAX_TEXT_BYTES) throw new HttpError(413, "A text clip is over the 1 MB limit.");
  const date = clampDate(value.date);
  if (date === null) throw new HttpError(400, "A clip has an invalid date.");
  let image = null;
  if (value.image !== null && value.image !== undefined) {
    if (typeof value.image !== "string" || value.image.length === 0 || value.image.length > Math.ceil(MAX_IMAGE_BYTES / 3) * 4 + 16) {
      throw new HttpError(413, "An image clip is over the 10 MB limit.");
    }
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(value.image)) {
      throw new HttpError(400, "An image clip is not valid base64.");
    }
    const decoded = Buffer.from(value.image, "base64");
    if (decoded.length === 0 || decoded.length > MAX_IMAGE_BYTES) {
      throw new HttpError(413, "An image clip is over the 10 MB limit.");
    }
    image = decoded;
  }
  if (text.trim().length === 0 && !image) {
    throw new HttpError(400, "A clip has no text or image.");
  }
  return { id: id.toLowerCase(), text, date, image, bytes: textBytes + (image ? image.length : 0) };
}

function validateDeleted(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new HttpError(400, "Each deleted clip must be an object.");
  }
  const id = String(value.id || "");
  if (!UUID_RE.test(id)) throw new HttpError(400, "A deleted clip has an invalid id.");
  const at = clampDate(value.at) ?? Date.now();
  return { id: id.toLowerCase(), at };
}

function rowToWireClip(row) {
  return {
    id: row.id,
    text: row.text,
    date: row.date,
    image: row.image && row.image.length ? Buffer.from(row.image).toString("base64") : null,
  };
}

function pruneAccount(accountId, now) {
  const rows = q.clipsByDate.all(accountId);
  let bytes = 0;
  let count = 0;
  for (const row of rows) {
    count += 1;
    bytes += row.bytes;
    if (count > MAX_CLIPS || bytes > MAX_ACCOUNT_BYTES) q.deleteClip.run(accountId, row.id);
  }
  q.deleteOldTombstones.run(accountId, now - TOMBSTONE_TTL_MS);
}

function syncHistory(accountId, body) {
  const sinceRaw = body.since;
  const since = Number.isInteger(sinceRaw) && sinceRaw >= 0 ? sinceRaw : 0;
  const rawClips = body.clips === undefined ? [] : body.clips;
  const rawDeleted = body.deleted === undefined ? [] : body.deleted;
  if (!Array.isArray(rawClips) || rawClips.length > MAX_CLIPS_PER_REQUEST) {
    throw new HttpError(400, "Too many clips in one sync request.");
  }
  if (!Array.isArray(rawDeleted) || rawDeleted.length > MAX_DELETED_PER_REQUEST) {
    throw new HttpError(400, "Too many deleted clips in one sync request.");
  }
  const clips = rawClips.map(validateClip);
  const deleted = rawDeleted.map(validateDeleted);
  const now = Date.now();

  return transaction(() => {
    const account = q.accountById.get(accountId);
    if (!account) throw new HttpError(404, "Account not found.");
    q.ensureRevision.run(accountId);
    const oldRevision = q.getRevision.get(accountId).revision;
    const revision = oldRevision + 1;
    q.setRevision.run(revision, accountId);
    const reset = since > oldRevision;
    const clearedAt = account.cleared_at;

    for (const item of deleted) {
      if (item.at <= clearedAt) continue;
      q.tombstone.run(accountId, item.id, item.at, revision);
      q.deleteClip.run(accountId, item.id);
    }

    const uploaded = new Set();
    for (const clip of clips) {
      uploaded.add(clip.id);
      if (clip.date <= clearedAt) continue;
      if (q.hasTombstone.get(accountId, clip.id)) continue;
      q.upsertClip.run(accountId, clip.id, clip.text, clip.date, clip.image, clip.bytes, revision);
    }

    pruneAccount(accountId, now);

    const changedClips = (reset ? q.allClips.all(accountId) : q.clipsSince.all(accountId, since))
      .filter((row) => !uploaded.has(row.id))
      .map(rowToWireClip);
    const changedDeleted = reset
      ? q.allTombstones.all(accountId, clearedAt)
      : q.tombstonesSince.all(accountId, since, clearedAt);

    return {
      revision,
      reset,
      clearedAt,
      clips: changedClips,
      deleted: changedDeleted.map((row) => ({ id: row.id, at: row.at })),
      limits: { clips: MAX_CLIPS, bytes: MAX_ACCOUNT_BYTES },
    };
  });
}

function clearHistory(accountId) {
  const now = Date.now();
  return transaction(() => {
    q.ensureRevision.run(accountId);
    const revision = q.getRevision.get(accountId).revision + 1;
    q.setRevision.run(revision, accountId);
    q.setCleared.run(now, revision, accountId);
    q.deleteAllClips.run(accountId);
    q.deleteAllTombstones.run(accountId);
    return { revision, reset: false, clearedAt: now, clips: [], deleted: [] };
  });
}

// API routing ---------------------------------------------------------------

async function handleApi(req, res, url) {
  const route = `${req.method} ${url.pathname}`;

  if (route === "GET /api/health") {
    sendJson(res, 200, { ok: true });
    return;
  }

  if (route === "POST /api/account/start") {
    sendJson(res, 200, await startSignIn());
    return;
  }

  if (route === "GET /api/account/poll") {
    sendJson(res, 200, await pollSignIn(url.searchParams.get("state") || ""));
    return;
  }

  if (route === "GET /api/account/me") {
    const { account } = authenticate(req);
    sendJson(res, 200, { account: publicAccount(account) });
    return;
  }

  if (route === "POST /api/account/signout") {
    const { tokenHash } = authenticate(req);
    q.deleteSession.run(tokenHash);
    sendJson(res, 200, { ok: true });
    return;
  }

  if (route === "POST /api/history/sync") {
    const { account } = authenticate(req);
    const body = await readJson(req);
    sendJson(res, 200, syncHistory(account.account_id, body));
    return;
  }

  if (route === "DELETE /api/history") {
    const { account } = authenticate(req);
    sendJson(res, 200, clearHistory(account.account_id));
    return;
  }

  sendJson(res, 404, { error: "Not found." });
}

// Static site ---------------------------------------------------------------

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".map": "application/json; charset=utf-8",
};

function sendFile(req, res, filePath, cacheControl) {
  let stat;
  try {
    stat = fs.statSync(filePath);
  } catch {
    return false;
  }
  if (!stat.isFile()) return false;
  const type = MIME[path.extname(filePath).toLowerCase()] || "application/octet-stream";
  res.writeHead(200, {
    "Content-Type": type,
    "Content-Length": stat.size,
    "Cache-Control": cacheControl,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
  });
  if (req.method === "HEAD") {
    res.end();
    return true;
  }
  fs.createReadStream(filePath)
    .on("error", () => res.destroy())
    .pipe(res);
  return true;
}

function handleStatic(req, res, url) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD", "Content-Type": "text/plain; charset=utf-8" });
    res.end("Method not allowed.");
    return;
  }
  let pathname;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bad request.");
    return;
  }
  if (pathname.includes("\0")) {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bad request.");
    return;
  }
  const relative = pathname === "/" ? "/index.html" : pathname;
  const candidate = path.resolve(DIST_DIR, `.${relative}`);
  if (candidate.startsWith(DIST_DIR + path.sep)) {
    const isHashedAsset = /\/assets\/.+-[A-Za-z0-9_-]{8,}\.(js|css|woff2?|png|svg|webp)$/.test(pathname);
    const cache = isHashedAsset
      ? "public, max-age=31536000, immutable"
      : pathname.startsWith("/fonts/")
        ? "public, max-age=86400"
        : "no-cache";
    if (sendFile(req, res, candidate, cache)) return;
  }
  // Missing files keep a real 404; other paths get the single-page app.
  if (/\.[A-Za-z0-9]+$/.test(pathname)) {
    res.writeHead(404, {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    });
    res.end("Not found.");
    return;
  }
  if (sendFile(req, res, path.join(DIST_DIR, "index.html"), "no-cache")) return;
  res.writeHead(503, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("ClipNest is starting. Refresh in a moment.");
}

// Server --------------------------------------------------------------------

const server = http.createServer(async (req, res) => {
  let url;
  try {
    url = new URL(req.url || "/", `${PUBLIC_ORIGIN}`);
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bad request.");
    return;
  }
  try {
    if (url.pathname.startsWith("/api/")) {
      await handleApi(req, res, url);
    } else {
      const moved = forwardedAddress(req, url);
      if (moved) {
        // Temporary for now: browsers remember a permanent redirect.
        res.writeHead(302, { Location: moved, "Cache-Control": "no-store" });
        res.end();
      } else {
        handleStatic(req, res, url);
      }
    }
  } catch (error) {
    if (res.headersSent) {
      res.destroy();
      return;
    }
    if (url.pathname.startsWith("/api/")) {
      if (!(error instanceof HttpError)) {
        console.error(`ClipNest sync error on ${req.method} ${url.pathname}:`, error?.message || error);
      }
      const status = error instanceof HttpError ? error.status : 500;
      const message = error instanceof HttpError ? error.message : "Something went wrong. Try again.";
      sendJson(res, status, { error: message });
    } else {
      console.error("ClipNest static error:", error?.message || error);
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Something went wrong.");
    }
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`ClipNest server on http://0.0.0.0:${PORT} (data: ${DATA_DIR})`);
});

function shutdown() {
  server.close(() => {
    try {
      db.close();
    } catch {
      // Already closed.
    }
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 4000).unref();
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
