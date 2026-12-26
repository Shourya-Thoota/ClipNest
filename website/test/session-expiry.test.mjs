// Session idle expiry checks for website/server.mjs.
// Run from website/: npm test
// Run from the repo root: node --test website/test/session-expiry.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import http from "node:http";
import net from "node:net";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SERVER_PATH = path.join(__dirname, "..", "server.mjs");
const DAY = 24 * 60 * 60 * 1000;
const IDLE_TTL = 30 * DAY;
const EXPIRED_MESSAGE = "Session expired. Sign in again.";
const ACCOUNT_ID = "acct-test";
const ACCOUNT_INFO = {
  name: "Test User",
  email: "test@example.com",
  avatar_url: "https://example.com/a.png",
};

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function freePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

function newToken() {
  return crypto.randomBytes(32).toString("base64url");
}

function tokenHash(value) {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

test("session idle expiry", async (t) => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "clipnest-expiry-"));
  const port = await freePort();
  const authPort = await freePort();
  const base = `http://127.0.0.1:${port}`;
  let server = null;
  let serverErrors = "";
  let db = null;
  let shuttleLogoutCalls = 0;

  // Fake VibhavGPT/Shuttle auth server for the real start -> poll sign-in flow.
  const fakeAuth = http.createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    const send = (status, value) => {
      const payload = Buffer.from(JSON.stringify(value));
      res.writeHead(status, { "Content-Type": "application/json", "Content-Length": payload.length });
      res.end(payload);
    };
    if (req.method === "POST" && url.pathname === "/api/auth/start") {
      const state = "shuttle-" + crypto.randomBytes(27).toString("base64url").slice(0, 35);
      send(200, {
        state,
        authUrl: `https://vibhavgpt.com/connect/decanet?state=${state}&prompt=login`,
      });
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/auth/poll") {
      send(200, {
        status: "complete",
        sessionId: "shuttle-session-test",
        account: { account_id: ACCOUNT_ID, info: ACCOUNT_INFO },
      });
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/sync") {
      if (req.headers["x-shuttle-session"] !== "shuttle-session-test") {
        send(401, { error: "bad shuttle session" });
        return;
      }
      send(200, { account: { account_id: ACCOUNT_ID, info: ACCOUNT_INFO } });
      return;
    }
    if (req.method === "POST" && url.pathname === "/api/auth/logout") {
      shuttleLogoutCalls += 1;
      send(200, { ok: true });
      return;
    }
    send(404, { error: "not found" });
  });

  async function startServer() {
    serverErrors = "";
    server = spawn(process.execPath, [SERVER_PATH], {
      env: {
        ...process.env,
        PORT: String(port),
        CLIPNEST_DATA_DIR: dataDir,
        VIBHAVGPT_AUTH_URL: `http://127.0.0.1:${authPort}`,
        CLIPNEST_PUBLIC_ORIGIN: base,
      },
      stdio: ["ignore", "pipe", "pipe"],
    });
    server.stdout.resume();
    server.stderr.on("data", (chunk) => {
      serverErrors += chunk;
    });
    for (let i = 0; i < 100; i += 1) {
      try {
        const response = await fetch(`${base}/api/health`);
        if (response.status === 200) return;
      } catch {
        // Not listening yet.
      }
      await sleep(50);
    }
    throw new Error(`server did not start: ${serverErrors}`);
  }

  async function stopServer() {
    if (!server) return;
    const current = server;
    server = null;
    const exited = new Promise((resolve) => current.once("exit", resolve));
    current.kill("SIGTERM");
    let timer;
    const timeout = new Promise((resolve) => {
      timer = setTimeout(resolve, 6000);
    });
    await Promise.race([exited, timeout]);
    clearTimeout(timer);
    if (current.exitCode === null) current.kill("SIGKILL");
  }

  async function api(method, pathname, bearer, body) {
    const headers = { Accept: "application/json" };
    if (bearer) headers.Authorization = `Bearer ${bearer}`;
    if (body !== undefined) headers["Content-Type"] = "application/json";
    const response = await fetch(base + pathname, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: response.status, json: await response.json().catch(() => null) };
  }

  function addSession(token, lastUsed) {
    db.prepare(
      "INSERT INTO sessions (token_hash, account_id, created_at, last_used) VALUES (?, ?, ?, ?)",
    ).run(tokenHash(token), ACCOUNT_ID, lastUsed, lastUsed);
  }

  function sessionRow(token) {
    return db.prepare("SELECT * FROM sessions WHERE token_hash = ?").get(tokenHash(token));
  }

  function setLastUsed(token, timestamp) {
    db.prepare("UPDATE sessions SET last_used = ? WHERE token_hash = ?").run(timestamp, tokenHash(token));
  }

  function clipCount() {
    return db.prepare("SELECT COUNT(*) AS n FROM clips WHERE account_id = ?").get(ACCOUNT_ID).n;
  }

  function rowCount(table, column, value) {
    return db.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE ${column} = ?`).get(value).n;
  }

  let keptClip = null;
  let freshToken = null;

  try {
    await new Promise((resolve, reject) => {
      fakeAuth.once("error", reject);
      fakeAuth.listen(authPort, "127.0.0.1", resolve);
    });
    await startServer();
    db = new DatabaseSync(path.join(dataDir, "clipnest.sqlite"));
    db.exec("PRAGMA busy_timeout = 5000");
    db.prepare(
      "INSERT INTO accounts (account_id, name, email, avatar_url, created_at) VALUES (?, ?, ?, '', ?)",
    ).run(ACCOUNT_ID, ACCOUNT_INFO.name, ACCOUNT_INFO.email, Date.now());
    db.prepare("INSERT OR IGNORE INTO revisions (account_id, revision) VALUES (?, 0)").run(ACCOUNT_ID);

    await t.test("recent sessions work and slide last_used", async () => {
      const active = newToken();
      const old = Date.now() - 29 * DAY;
      addSession(active, old);
      const me = await api("GET", "/api/account/me", active);
      assert.equal(me.status, 200);
      assert.equal(me.json?.account?.account_id, ACCOUNT_ID);
      const touched = sessionRow(active).last_used;
      assert.ok(touched > old + 20 * DAY, "last_used should advance");
      assert.ok(Math.abs(Date.now() - touched) < 5000, "last_used should be about now");

      const noAuth = await api("GET", "/api/account/me");
      assert.equal(noAuth.status, 401);
      assert.equal(noAuth.json?.error, "Sign in is required.");

      const unknown = await api("GET", "/api/account/me", newToken());
      assert.equal(unknown.status, 401);
      assert.equal(unknown.json?.error, EXPIRED_MESSAGE);
    });

    await t.test("idle tokens return 401 and are deleted on every endpoint", async () => {
      const idleMe = newToken();
      addSession(idleMe, Date.now() - (IDLE_TTL + 60_000));
      const me = await api("GET", "/api/account/me", idleMe);
      assert.equal(me.status, 401);
      assert.equal(me.json?.error, EXPIRED_MESSAGE);
      assert.equal(sessionRow(idleMe), undefined);

      const idleSync = newToken();
      addSession(idleSync, Date.now() - 31 * DAY);
      const rejected = await api("POST", "/api/history/sync", idleSync, {
        since: 0,
        clips: [{ id: crypto.randomUUID(), text: "must not be stored", date: Date.now(), image: null }],
        deleted: [],
      });
      assert.equal(rejected.status, 401);
      assert.equal(rejected.json?.error, EXPIRED_MESSAGE);
      assert.equal(sessionRow(idleSync), undefined);
      assert.equal(clipCount(), 0, "a rejected sync writes no clip");

      const idleClear = newToken();
      addSession(idleClear, Date.now() - 31 * DAY);
      const clear = await api("DELETE", "/api/history", idleClear);
      assert.equal(clear.status, 401);
      assert.equal(clear.json?.error, EXPIRED_MESSAGE);
      assert.equal(sessionRow(idleClear), undefined);

      const idleSignOut = newToken();
      addSession(idleSignOut, Date.now() - 31 * DAY);
      const signOut = await api("POST", "/api/account/signout", idleSignOut);
      // The Mac app treats a 401 from sign-out as signed out locally.
      assert.equal(signOut.status, 401);
      assert.equal(signOut.json?.error, EXPIRED_MESSAGE);
      assert.equal(sessionRow(idleSignOut), undefined);
      assert.equal(rowCount("accounts", "account_id", ACCOUNT_ID), 1, "expiry never deletes the account");
    });

    await t.test("window edge and sliding activity", async () => {
      const edge = newToken();
      const edgeOld = Date.now() - (IDLE_TTL - 60_000);
      addSession(edge, edgeOld);
      const edgeRes = await api("GET", "/api/account/me", edge);
      assert.equal(edgeRes.status, 200);
      const edgeTouched = sessionRow(edge).last_used;
      assert.ok(edgeTouched > edgeOld + 20 * DAY, "inside-window request refreshes last_used");

      const slide = newToken();
      addSession(slide, Date.now() - 20 * DAY);
      keptClip = { id: crypto.randomUUID(), text: "kept across expiry", date: Date.now(), image: null };
      const sync = await api("POST", "/api/history/sync", slide, { since: 0, clips: [keptClip], deleted: [] });
      assert.equal(sync.status, 200);
      const slideTouched = sessionRow(slide).last_used;
      assert.ok(Math.abs(Date.now() - slideTouched) < 5000, "sync refreshes last_used");
      setLastUsed(slide, Date.now() - 29 * DAY);
      const later = await api("GET", "/api/account/me", slide);
      assert.equal(later.status, 200, "a session is valid 29 days after its last refresh");
      assert.equal(clipCount(), 1);
    });

    await t.test("sign-in issues a fresh session, prunes stale ones, and history survives expiry", async () => {
      const stale = newToken();
      addSession(stale, Date.now() - 40 * DAY);
      const start = await api("POST", "/api/account/start", null, {});
      assert.equal(start.status, 200);
      assert.match(start.json?.state || "", /^shuttle-[A-Za-z0-9_-]{35}$/);
      assert.ok(String(start.json?.authUrl).startsWith("https://vibhavgpt.com/connect/decanet?state="));

      const poll = await api("GET", `/api/account/poll?state=${encodeURIComponent(start.json.state)}`);
      assert.equal(poll.status, 200);
      assert.equal(poll.json?.status, "complete");
      freshToken = poll.json?.token;
      assert.match(freshToken || "", /^[A-Za-z0-9_-]{32,128}$/);
      assert.equal(shuttleLogoutCalls, 1, "the transient Shuttle session is logged out once");

      const fresh = sessionRow(freshToken);
      assert.ok(fresh && Math.abs(Date.now() - fresh.last_used) < 5000, "new session starts fresh");
      assert.equal(sessionRow(stale), undefined, "stale idle session is pruned at sign-in");

      const me = await api("GET", "/api/account/me", freshToken);
      assert.equal(me.status, 200);

      const pulled = await api("POST", "/api/history/sync", freshToken, { since: 0, clips: [], deleted: [] });
      assert.equal(pulled.status, 200);
      assert.ok(
        (pulled.json?.clips || []).some((clip) => clip.id === keptClip.id),
        "a clip uploaded before another token expired is still in the account",
      );
    });

    await t.test("valid clear slides the timer and removes cloud clips", async () => {
      setLastUsed(freshToken, Date.now() - 29 * DAY);
      const before = sessionRow(freshToken).last_used;
      const cleared = await api("DELETE", "/api/history", freshToken);
      assert.equal(cleared.status, 200);
      assert.ok(Number.isFinite(cleared.json?.clearedAt));
      assert.ok(sessionRow(freshToken).last_used > before + DAY, "clear refreshes last_used");
      assert.equal(clipCount(), 0);
    });

    await t.test("startup prunes idle sessions and keeps active ones", async () => {
      await stopServer();
      const idleAtStartup = newToken();
      addSession(idleAtStartup, Date.now() - 31 * DAY);
      await startServer();
      assert.equal(sessionRow(idleAtStartup), undefined);
      assert.notEqual(sessionRow(freshToken), undefined);
      const me = await api("GET", "/api/account/me", freshToken);
      assert.equal(me.status, 200);
    });
  } finally {
    await stopServer().catch(() => {});
    if (db) {
      try {
        db.close();
      } catch {
        // Already closed.
      }
    }
    fakeAuth.closeAllConnections?.();
    await new Promise((resolve) => fakeAuth.close(() => resolve()));
    fs.rmSync(dataDir, { recursive: true, force: true });
  }
});
