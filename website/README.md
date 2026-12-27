# ClipNest website

Single-page product site and optional account/sync server for [ClipNest](https://github.com/Shourya-Thoota/ClipNest), a local-first macOS menu-bar clipboard history for text and images. The site explains `Option + V`, automatic PNG conversion, the macOS 10.15+ universal build, and the optional VibhavOS account. The hero contains a live, working **ClipNest `Option + V` simulator**.

The frontend is a React + TypeScript + Vite build in `dist/`. `server.mjs` serves it together with a small JSON API for optional sign-in with VibhavOS and history sync across Macs. The simulator does not call the API: it is a signed-out, local-only demo with sample clips, and it never connects to the real macOS app.

## Stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS 4 (theme tokens mapped from CSS custom properties in `src/index.css`)
- Self-hosted Instrument Sans and Instrument Serif italic (SIL Open Font License; Latin subsets and licence texts in `public/fonts/`)
- `server.mjs`: Node’s built-in `http` and `node:sqlite` (Node 22.13 or later, no runtime dependencies)

The look is ClipNest’s own **midnight stationery desk**: deep plum night, lilac and butter accents, peach rim light, tucked paper notes, rounded glass bars, a violet horizon with a butter rim behind the hero, and large light type with an italic serif hero line. The logo is the ClipNest mark from [vibhavthoota.dev/mac-apps](https://vibhavthoota.dev/mac-apps/): a butter-to-lilac tile with a dark clipboard glyph, saved as `public/clipnest-logo.svg` and used everywhere the brand appears.

## Run locally

```bash
cd website
npm install
npm run dev       # http://localhost:3000 — Vite dev server, frontend only
```

Production build and server (needed for sign-in and sync):

```bash
npm run build     # outputs dist/
npm run start     # node server.mjs on ${PORT:-3000}
npm run typecheck # tsc --noEmit
npm test          # node:test checks for session idle expiry (temp data folder, fake Shuttle auth)
```

`npm run dev` serves the UI with hot reload but does not run `server.mjs`, so the `/api/*` endpoints return 404 there. Use the production build and `npm run start` to exercise sign-in and sync locally.

## Railway

The repository is ready for Railway’s default Railpack builder. The repo root has a small `package.json` and `package-lock.json` that delegate to `website/`, so Railway can build from the repository root with no dashboard changes. The root `railway.json` and `website/railway.json` both select the `RAILPACK` builder.

1. Create a Railway service from the GitHub repo `Shourya-Thoota/ClipNest`.
2. Leave **Root Directory** empty (repo root). Setting it to `website` also works.
3. Leave **Build Command** and **Start Command** on their defaults. If you set them yourself:
   - With root directory at the repo root: build `npm run build`, start `npm run start`.
   - With root directory set to `website`: build `npm ci --include=dev && npm run build`, start `npm run start`.
4. **Attach a Railway Volume for synced history.** In the service, add a volume mounted at `/data`. `server.mjs` uses `/data` automatically when that directory exists. If you mount the volume somewhere else, add an environment variable `CLIPNEST_DATA_DIR` with that path. Without a volume the server falls back to `website/.data` inside the container, which is lost on every deploy or restart.
5. Environment variables: Railway provides `PORT`. Optional overrides:
   - `CLIPNEST_DATA_DIR` — folder for `clipnest.sqlite` (default: `/data` when it exists, otherwise `website/.data`).
   - `VIBHAVGPT_AUTH_URL` — VibhavOS auth service used to start and poll sign-in (default `https://shuttle.vibhavgpt.com`). The variable name and default host stay unchanged while the auth service is still on `vibhavgpt.com`, so existing deployments keep working.
   - `CLIPNEST_PUBLIC_ORIGIN` — origin sent as `Origin` when calling VibhavOS auth, and the fallback base for parsing request URLs (default `https://clipnest.vibhavgpt.com`, the live site host; unchanged while the site stays on that host).
6. Add a public domain under **Settings → Networking** if needed. The canonical URL, Open Graph and Twitter tags, and `og:image` URLs in `index.html` point to `https://clipnest.vibhavgpt.com`; update them if the site moves.

What happens:

- With the default repo-root directory, Railpack detects Node from the root `package.json` (`engines.node >= 22.13.0`), runs `npm ci` at the root, then runs the root `build` script. That script installs the site from `website/package-lock.json`, builds with Vite, and writes `website/dist`. The root `start` script runs `node server.mjs` in `website/`, which serves `dist/` and the API on `*:$PORT`.
- With Root Directory set to `website`, Railpack detects Node from `website/package.json`, runs `npm ci` and `npm run build` there, then `npm run start` (`node server.mjs`) on `PORT`.
- `server.mjs` serves files from `dist/`, returns `index.html` for unknown page paths (SPA fallback), returns a plain 404 for missing files with an extension (for example `/missing-icon.png`), returns JSON `{ "error": "Not found." }` for unknown `/api/*` paths, and returns 503 with a short message when `dist/` is missing.
- `node:sqlite` is unflagged from Node 22.13.0 and 23.4.0 onward. Both `package.json` files require `>=22.13.0`.
- `railway.json` is legacy config-as-code. New Railway services may ignore it; the root `package.json` scripts and engines are enough because Railpack runs them automatically.

## Account & sync API

All JSON endpoints live in `server.mjs`. History is stored per VibhavOS account in `clipnest.sqlite` (WAL mode) inside `CLIPNEST_DATA_DIR`.

| Method and path | Purpose |
| --- | --- |
| `GET /api/health` | `{ "ok": true }` |
| `POST /api/account/start` | Starts sign-in. Calls VibhavOS auth `POST /api/auth/start` with `{ "extensionId": "clipnest", "verify": false }` and returns `{ state, authUrl }`. Open `authUrl` in the browser. |
| `GET /api/account/poll?state=…` | Returns `{ "status": "pending" }` while waiting. When VibhavOS is done it verifies the Shuttle session via `GET /api/sync`, revokes that Shuttle session with `POST /api/auth/logout`, saves the account, creates a ClipNest token, and returns `{ "status": "complete", token, account }`. Completed results are cached briefly so repeat polls return the same token. |
| `GET /api/account/me` | With `Authorization: Bearer <token>`, returns `{ account }`. |
| `POST /api/account/signout` | With the bearer token, deletes that session (`{ "ok": true }`). The Mac app sends pending clears and deletes first and keeps the token until this call succeeds or returns 401. |
| `POST /api/history/sync` | With the bearer token and `{ since, clips, deleted }`, applies uploads and deletions, returns `{ revision, reset, clearedAt, clips, deleted, limits }`. |
| `DELETE /api/history` | With the bearer token, clears the account’s cloud history and returns the same shape with an empty clip list and a new `clearedAt` timestamp. |

**Sign-in flow and the Shuttle name.** VibhavOS only accepts its connector flows, so ClipNest reuses the working Shuttle extension flow on the server. The browser opens `https://vibhavgpt.com/connect/decanet?state=shuttle-…&prompt=login`, and VibhavOS’s consent page names **Shuttle**. The server never receives the user’s VibhavOS password; it exchanges the completed Shuttle session for the account identity, then immediately logs the Shuttle session out. The macOS app and the site both disclose the Shuttle name on the consent page. `startSignIn()` accepts an `authUrl` on `https://` under `vibhavgpt.com` only and rejects every other host; it was checked with a fake auth server. The allowed host moves to `vibhavos.com` in the same change as the auth service.

**Token handling.** ClipNest tokens are 32 random bytes, base64url-encoded. Only the SHA-256 hash is stored in the `sessions` table. The app keeps the token locally in `~/Library/Application Support/Clipboard Shelf/account.json` with mode 0600. Each signed-in Mac has its own token. Sessions slide: every authenticated request (account check, sync, and clear) updates `last_used`, and sign-out deletes the session outright. A request with a token that has gone 30 days without activity returns `401` with `{ "error": "Session expired. Sign in again." }` and deletes the token. Idle session rows are also deleted when the server starts and when a new sign-in creates a session. Expiry removes only the session, never the account or its history.

**Product limits** (constants at the top of `server.mjs`, kept in step with `Sources/History.swift` and the site copy):

| Limit | Value |
| --- | --- |
| Clips per account | 500 (oldest clips beyond the cap are dropped from the server) |
| Stored bytes per account | 200 MB |
| Request body | 16 MB |
| Text per clip | 1 MB |
| Image per clip | 10 MB (PNG, stored as a BLOB; sent as base64) |
| Clips / deletions per request | 600 each |
| Deletion tombstones | 30 days |
| Sign-in attempt lifetime | 10 minutes |
| Session inactivity limit | 30 days (any authenticated request resets the timer; expired sessions are deleted and return 401) |

**Sync rules.** Each account has a monotonically increasing revision. Clients send `since` (their last seen revision), any clips they have not uploaded yet (`{ id, text, date, image }`, `date` in epoch milliseconds), and pending deletions (`{ id, at }`). They receive clips and deletions newer than `since`, plus `clearedAt` when the account’s history was cleared. IDs are clip UUIDs, so retries are idempotent. A deletion removes any stored clip with that ID, records a tombstone so an old device cannot re-upload it, and is returned to other devices. Clearing history bumps the revision and sets `clearedAt`; clips dated at or before `clearedAt` are ignored and removed. If a client’s `since` is ahead of the server (for example after a database reset), the response sets `reset: true` and returns the full current state; the app then uploads its local clips again. The server stores clipboard history unencrypted.

**Sign-out and timing on the Mac.** Signing out flushes pending clears and deletes, calls `POST /api/account/signout`, and only then deletes `account.json`. If a step fails, the app stays signed in and shows the error, so queued clears and deletes are never dropped. A copy uploads within a second or two on the Mac where it was made; other signed-in Macs receive it on their next sync, every 30 seconds or when the shelf opens. When the server returns `401` for an expired token on sync or clear, the app removes `account.json`, stops sync, and shows the session-expired message; a `401` from sign-out also finishes the local sign-out.

## Structure

```
website/
├─ index.html                  meta, canonical URL, OG/Twitter tags, favicon links, noscript fallback
├─ server.mjs                  static server + account and history sync API (node:sqlite)
├─ public/
│  ├─ clipnest-logo.svg        canonical ClipNest logo: butter-to-lilac tile + dark clipboard glyph
│  ├─ favicon.svg              same artwork as the logo
│  ├─ favicon-32.png           32px PNG fallback generated from the logo
│  ├─ apple-touch-icon.png     180px dark tile with the logo
│  ├─ og-image.png             1200×630 share image with the logo and current copy
│  └─ fonts/                   Instrument Sans + Instrument Serif italic woff2 (Latin subsets) and OFL licence texts
├─ src/
│  ├─ App.tsx                  page sections, copy, links, required commands
│  ├─ main.tsx                 React entry
│  ├─ index.css                design tokens, base styles, component styles, motion
│  ├─ components/
│  │  ├─ Simulator.tsx         live clip-on-demand shelf demo
│  │  ├─ CodeBlock.tsx         terminal block with copy button and failure notice
│  │  └─ Icon.tsx              inline SVG icon set and BrandMark (uses /clipnest-logo.svg)
│  └─ lib/
│     ├─ clipboard.ts          Clipboard API copy + execCommand fallback
│     └─ demoImages.ts         sample PNG clips drawn on canvas from CSS tokens
├─ test/
│  └─ session-expiry.test.mjs  node:test checks: 30-day idle expiry, 401 contract, sliding refresh, pruning
├─ railway.json                Railway Railpack settings (repo root also has package.json + railway.json)
├─ vite.config.ts
└─ tsconfig.json
```

Related files outside `website/`: `Sources/main.swift`, `Sources/History.swift`, `Sources/ContentView.swift`, `build.sh`, `Resources/AppIcon.icns`, `Resources/AppIcon-1024.png`, and `.github/workflows/macos-app.yml` (macOS CI build and self-test).

## Editing

- **Copy and facts** live in `src/App.tsx` as plain JSX and constants (`GITHUB_URL`, `BUILD_COMMANDS`, `RESET_TCC_COMMAND`, `SELFTEST_COMMAND`, …). Keep product claims tied to the macOS app’s source, the root `README.md`, and `server.mjs` limits. The account section must only promise the two account benefits: previous history and sync across Macs.
- **Logo**: `public/clipnest-logo.svg` is the single source for the site mark (`BrandMark` renders it as an image), `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `og-image.png`, and the Mac app’s `Resources/AppIcon.icns` / `Resources/AppIcon-1024.png`. If the logo changes, regenerate those assets from the new SVG.
- **Simulator behavior** lives in `src/components/Simulator.tsx`. The demo mirrors the signed-out shelf in `Sources/ContentView.swift`: limits `10 / 25 / 50 / 100 / 250 / 500` (default 100), search that matches image clips when you type `Image`, paste, copy-only, delete, clear history with confirmation, and Reset demo. Sample clips are fake and the destination field only exists on the page. The simulator does not include account or sync screens.
- **Design tokens** live at the top of `src/index.css` (deep plum night, lilac, butter, peach, ink, glass, and line tokens) and are mapped for Tailwind through `@theme inline`. Components use `var(--token)`, `color-mix()` with tokens, or Tailwind theme utilities. Do not add raw hex or rgb values to `.tsx` or `.ts` files. Intentional raw colour outside `index.css` is limited to the artwork in `public/clipnest-logo.svg` and `public/favicon.svg`, the raster PNGs in `public/`, `<meta name="theme-color" content="#0f0b1e">`, and the `<noscript>` fallback in `index.html`. Fonts are local woff2 files in `public/fonts/`.
- **Share image**: `public/og-image.png` is 1200×630 and shows the logo, headline, and current chips (macOS 10.15+ universal, PNG conversion, optional VibhavOS sync). Replace it with another 1200×630 PNG if that copy changes. It was regenerated on 27 December 2026 for the VibhavOS chip.
- **Server**: `server.mjs` reads `PORT`, `CLIPNEST_DATA_DIR`, `VIBHAVGPT_AUTH_URL`, and `CLIPNEST_PUBLIC_ORIGIN` only. Keep the limits in step with `Sources/History.swift` and the copy in `App.tsx`. `.data/` is gitignored.

See [DIRECTION.md](DIRECTION.md) for the design direction, token rationale, worst-case contrast matrix, and the acceptance record of verified checks and known limits.

## Simulator notes

- Open the shelf with the `📋` menu-bar icon, the **Open ClipNest** button, or `Option + V` (also `Alt + V` on non-Mac keyboards).
- `Escape` closes the shelf from anywhere while it is open (it cancels a clear confirmation first) and returns focus to the control that opened it, without scrolling the page. Clicking outside closes it without stealing focus; tabbing past the last control closes it and continues to the next page element.
- Copy actions use the async Clipboard API. If the browser blocks it, the UI shows an inline message and keeps focus in place; text copies fall back to `execCommand("copy")` where available. For images, the demo copies a PNG `ClipboardItem` when the browser supports it.
- The simulator never reads your real clipboard history; copy buttons write to your real clipboard, like any copy button on a web page.

## Known limits

- Browser checks for this update ran in cloud Chromium only (desktop and mobile widths); Firefox, Safari, VoiceOver, and real macOS were not tested here.
- Fonts are Latin subsets; other scripts fall back to system fonts.
- Axe marks gradient and translucent-surface text as incomplete; the computed contrast matrix in `DIRECTION.md` covers the token pairs and worst-case composites used.
- The live simulator stores its state in memory only and resets on reload.
- Sign-in and sync were tested in `server.mjs` against a fake VibhavOS/Shuttle auth server, not real VibhavOS accounts. VibhavOS’s consent page names Shuttle, and the real browser sign-in round trip has not been exercised here.
- The macOS app builds and passes `--self-test` in GitHub Actions (`.github/workflows/macos-app.yml`, `macos-15` with Xcode 16.4). The windowed app was not launched here, and it was not run on macOS 10.15 or 11.
- The live Railway deployment and its volume were not checked from this environment. The root build and start commands were tested locally, and the server was checked on `PORT=3000` with a local data directory.
- External share-card rendering was not re-verified after regenerating `og-image.png`.
