<div align="center">

# 📋 ClipNest

### Your clipboard deserves a little memory. 🧠✨

Copy something. Copy something else. Find both again.

A tiny, local-first macOS menu-bar clipboard history for **text and images**, with automatic PNG conversion and an optional VibhavGPT account for synced history across Macs.<br>
The app itself is called **Clipboard Shelf**. It works on macOS 10.15 Catalina and later as a universal app for Intel and Apple silicon, and it uses the ClipNest logo from [vibhavthoota.dev](https://vibhavthoota.dev/mac-apps/) as its icon.

[🚀 Get started](#-get-started) · [🎮 How to use it](#-how-to-use-it) · [👤 Account & sync](#-account--sync-optional) · [🔐 Privacy](#-privacy--permissions) · [🛠️ Contribute](#%EF%B8%8F-contributing)

</div>

---

## ✨ The good stuff

- 📋 **Remember text and images** in a searchable menu-bar list.
- 🖼️ **Automatic PNG conversion.** Every copied image, whether it arrives as PNG or TIFF, is converted to PNG before it is saved. Text up to 1 MB and images up to 10 MB before conversion are supported.
- ⚡ **Option + V** opens your history from anywhere while the app is running.
- 🪄 **Click an item to paste** it into your previous app, or use the copy button to paste it yourself.
- 🔍 **Find it fast** with search. Image items can be found by searching for “Image.”
- 🧹 **Keep it tidy** with duplicate removal, individual delete, clear history, and a choice of history limits (10, 25, 50, 100, 250, or 500 items).
- 🏠 **Local by default.** Without an account, ClipNest has no network feature and your history stays on your Mac.
- 👤 **Optional VibhavGPT account.** Signing in adds two things only: previous history kept in your account, and the same history on your other signed-in Macs. Every feature works without an account. See [Account & sync](#-account--sync-optional).

## 🚀 Get started

You need a Mac running **macOS 10.15 Catalina or later** and Apple’s Swift toolchain (install Xcode or the Command Line Tools). The build script produces a universal app: `x86_64` for Intel Macs (macOS 10.15+) and `arm64` for Apple silicon (macOS 11.0+). Xcode 12 or later can build both slices; an older toolchain still builds the Intel app and prints a note. There isn’t a prebuilt download yet.

1. Download this repository with **Code → Download ZIP** and unzip it, or clone it with Git.
2. Open Terminal, type `cd ` (with a space), drag the project folder into Terminal, and press Return.
3. Build and open the app:

   ```bash
   ./build.sh
   open "build/Clipboard Shelf.app"
   ```

4. Look for the clipboard icon in your menu bar. Copy something, then press **Option + V**!

`build.sh` compiles `Sources/main.swift`, `Sources/History.swift`, and `Sources/ContentView.swift`, combines both architectures with `lipo` when available, copies `Resources/AppIcon.icns` into the bundle, and sets `LSMinimumSystemVersion` to `10.15`. The SwiftUI code sticks to macOS 10.15 APIs (drawn icons instead of SF Symbols, no `Menu` or `help` modifier, completion-handler networking).

The app is locally signed and is not notarized. If macOS blocks it, Control-click the app in Finder and choose **Open**. Keep it running to collect clipboard changes; add it to **System Settings → General → Login Items** to start it with your Mac.

## 🎮 How to use it

| You want to… | Do this |
| --- | --- |
| Open your history | Press **Option + V** or click the clipboard icon in the menu bar |
| Paste an item | Focus your destination field, open ClipNest, then click the item |
| Copy without pasting | Click the overlapping-squares button beside the item, then use **Command + V** |
| Keep history across Macs (optional) | Click the person button in the shelf header, choose **Sign in with VibhavGPT**, then finish in your browser |
| Find something | Type in the search box |
| Remove an item | Click its trash button |
| Change the limit, clear history, or open Accessibility settings | Click the gear button for **Settings** |
| Sign in, sync, or sign out | Click the person button for **Account & Sync** |

Option + V is a global shortcut while the app is running, so it takes over the usual Option + V character shortcut. Another app using the same shortcut can prevent registration.

## 👤 Account & sync (optional)

ClipNest is fully usable signed out. Signing in with VibhavGPT is optional, and it adds **only** these two things:

1. **Previous history.** Your clips are kept in your account, so a new Mac or a fresh build starts with your history already there. Clips that aged out of a smaller local limit are still in your account and come back when you raise the limit (up to the account cap).
2. **Seamless history from your other devices.** Copy on one signed-in Mac, open ClipNest on another, and it is there. The Mac where you copied uploads within a second or two; every signed-in Mac also checks every 30 seconds and whenever you open ClipNest. Deletions and clears sync too.

Nothing else about the app changes with an account.

### Signing in

- Open the shelf, click the **person** button, and choose **Sign in with VibhavGPT**. Your browser opens VibhavGPT; finish signing in there and return to ClipNest. The panel updates by itself, usually within a few seconds.
- ClipNest uses the same VibhavGPT sign-in flow as the **Shuttle** app, so **VibhavGPT’s consent page names Shuttle**. That is expected. It is the same VibhavGPT account, and ClipNest never sees your VibhavGPT password.
- The sign-in flow relies on VibhavGPT’s Shuttle connection. If VibhavGPT changes that connection, sign-in may need an update.

### How sync works

- Sync goes through the ClipNest website server at `https://clipnest.vibhavgpt.com` (`POST /api/history/sync`). The server stores history for your VibhavGPT account in SQLite. You can override the server for development with the `CLIPNEST_SYNC_SERVER` environment variable.
- On this Mac, the sign-in token is stored separately in `~/Library/Application Support/Clipboard Shelf/account.json` with owner-only permissions (0600). Your local history stays in `history.json` in the same folder.
- **Session expiry:** each signed-in Mac has its own token. A token expires after **30 days without any sync or account request**. Every signed-in request resets its timer, and a running app checks in every 30 seconds, so active Macs stay signed in. When a token expires, the next sync gets a `401`, and ClipNest signs out on that Mac and shows “Session expired. Sign in again to resume sync.” Synced history stays in the account and comes back when you sign in again (subject to the 500 clips / 200 MB cap). If a clear or delete was still pending, the message warns that older synced clips may come back, because that change never reached the server.
- **Limits:** the server keeps up to **500 clips and 200 MB per account**. It accepts clips up to 1 MB of text or 10 MB per image, and each sync request is capped at 16 MB. When an account exceeds the cap, the oldest clips are dropped from the server.
- **Deleting and clearing:** deleting a clip or clearing history while signed in also removes it from the server (deletions are kept as short-lived tombstones so other Macs and the server do not bring the clip back). Deleted and cleared clips are not kept as a recovery archive. Clearing history removes the synced copy too. If the server cannot be reached, ClipNest keeps the clear or delete pending and retries while you stay signed in.
- **Signing out:** first sends any pending clears and deletes so they are not lost, then revokes the ClipNest token, stops sync, and leaves your local history on this Mac unchanged. Sign-out needs a connection to the sync server; if ClipNest cannot flush changes or revoke the token, it stays signed in and says why. Signing in again uploads your local history and pulls the account’s history.
- Sync is an early, self-hosted convenience, not an independent backup you should rely on alone.

## 🔑 Why does paste need permission?

To return to the previous app and send Command + V, macOS requires Accessibility permission. When prompted, enable **Clipboard Shelf** in **System Settings → Privacy & Security → Accessibility** (called **Device Control and Data Access** on some macOS versions; on macOS 10.15–12 it lives in **System Preferences → Security & Privacy → Privacy → Accessibility**), then return to your field and try again. Copy-only works without this permission.

If permission appears enabled but the app keeps asking, macOS may have saved permission for an older ad-hoc-signed build. Quit the app, remove its entry in that settings list, add the current `Clipboard Shelf.app` with **+**, and enable it. If the old entry persists, the targeted command `tccutil reset Accessibility local.clipboardshelf.app` resets this app’s Accessibility approval; then reopen it and grant access again. Rebuilding may require repeating this step.

## 💡 What can and can’t it remember?

Text up to 1 MB and images up to 10 MB before conversion are supported. Images are saved as PNG; some apps may not accept that format. Files, rich-text formatting, and other clipboard formats aren’t preserved. Changes made while the app is closed, or several changes within its half-second polling interval, can be missed. Pasting depends on the previous app having a suitable focused field and accepting synthetic Command + V.

## 🔐 Privacy & permissions

- **Local history** is stored unencrypted at `~/Library/Application Support/Clipboard Shelf/history.json` with normal user file permissions. Images can take up significant disk space. Clearing history doesn’t clear the current system clipboard.
- **Account token** (`account.json`, when signed in) is stored with owner-only permissions (0600). The token only grants access to your ClipNest sync data, and the server expires it after 30 days without use.
- **Network:** the app makes no network requests unless you are signing in or signed in. While signed in, it contacts `https://clipnest.vibhavgpt.com` to sync and uses your browser for VibhavGPT sign-in. Synced history is stored unencrypted on the ClipNest server for your VibhavGPT account (see the limits above). Clearing history while signed in clears the synced copy (ClipNest keeps retrying while you stay signed in if the server cannot be reached); signing out sends pending clears and deletes, then revokes the token.
- The app skips several common concealed, transient, and password-manager pasteboard markers. Not every app marks sensitive content, so passwords or other private text **can still be saved** — locally, and on the server if you are signed in. Delete anything you don’t want retained.

## 🧪 Project status & self-test

This is an early native Swift/AppKit and SwiftUI app. The self-test checks deduplication, ordering, limits, persistence, deletion, clear, image persistence, and the offline sync merge rules (tombstones, clear cutoff, and limit):

```bash
"build/Clipboard Shelf.app/Contents/MacOS/Clipboard Shelf" --self-test
```

Expected output ends with:

```text
PASS: sync merge, tombstones, clear cutoff, and limit
PASS: deduplication, ordering, bounds, persistence, deletion, clear, image deduplication and persistence
```

Run it while the app is closed. It uses a temporary history folder and resets the saved history limit to its default.

### Continuous integration

[`.github/workflows/macos-app.yml`](.github/workflows/macos-app.yml) builds Clipboard Shelf.app with `./build.sh` on a GitHub-hosted macOS runner and then runs the self-test. It runs on pushes to `main` and on pull requests that change `Sources/`, `Resources/`, `build.sh`, or the workflow file, and it can be started by hand from the **Actions** tab (**macOS app** → **Run workflow**).

The job uses the `macos-15` runner and pins Xcode 16.4 (the runner's default) through `DEVELOPER_DIR`. That toolchain still allows the macOS 10.15 deployment target; Xcode 27 and later require macOS 12 or later, so the workflow does not use `macos-latest` or `xcode-27`. The job fails if either the Intel (`x86_64`) or Apple silicon (`arm64`) slice is missing, if `LSMinimumSystemVersion` is not `10.15`, or if either expected `PASS:` line is missing from the self-test output.

**Verification notes:** automatic pasting has worked on the original Mac after fixing a stale Accessibility grant. The macOS 10.15+ compatibility rewrite, universal build script, drawn icon set, VibhavGPT sign-in, and sync client were added in December 2026. The GitHub Actions workflow compiles both slices on macOS 15 with Xcode 16.4 and the self-test passes there; the rebuilt app has not yet been launched on a Mac, and it has not been run on macOS 10.15 or 11. Global shortcut and image pasting haven’t been independently verified end to end across apps or macOS versions, and cross-Mac sync hasn’t been tested against real VibhavGPT accounts yet.

## 🎨 Logo and icon

The canonical ClipNest logo is [`website/public/clipnest-logo.svg`](website/public/clipnest-logo.svg): the butter-to-lilac rounded tile with a dark clipboard glyph shown for ClipNest on [vibhavthoota.dev/mac-apps](https://vibhavthoota.dev/mac-apps/). It is used throughout the website (navigation, simulator header, account section, footer, favicon, Apple touch icon, and share image), and [`Resources/AppIcon.icns`](Resources/AppIcon.icns) is generated from it for the Mac app bundle. The menu-bar icon is a separate template clipboard glyph drawn in code so macOS can tint it for light and dark menu bars.

## 🌐 Website and sync server

The website and the optional account/sync API live in [`website/`](website/README.md). `website/server.mjs` serves the built Vite site from `dist/` and exposes the account and history endpoints using Node’s built-in `node:sqlite` (Node 22.13 or later, no extra dependencies).

For Railway, connect the repository and leave the root directory empty (the default), or set it to `website`. The root `package.json` builds the site and runs `website/server.mjs` on `PORT`.

**Attach a Railway volume** so synced history survives deploys: mount it at `/data` (the server uses `/data` automatically when it exists) or set `CLIPNEST_DATA_DIR` to your mount path. Without a volume, the SQLite database is ephemeral. Optional environment variables: `VIBHAVGPT_AUTH_URL` (default `https://shuttle.vibhavgpt.com`) and `CLIPNEST_PUBLIC_ORIGIN` (default `https://clipnest.vibhavgpt.com`). See [`website/README.md`](website/README.md#railway) for details.

## 🛠️ Contributing

Ideas, fixes, and thoughtful improvements are welcome! Open an issue to discuss a bigger change, or fork the repo and send a pull request. Please keep clipboard contents and account tokens out of commits, issues, and build artifacts. 💛

## 📄 License

[MIT](LICENSE) — make something fun with it. ✨
