<div align="center">

# 📋 ClipNest

### Your clipboard deserves a little memory. 🧠✨

Copy something. Copy something else. Find both again.

A tiny, local macOS menu-bar clipboard history for **text and images**.<br>
The app itself is currently named **Clipboard Shelf**.

[🚀 Get started](#-get-started) · [🎮 How to use it](#-how-to-use-it) · [🔐 Privacy](#-privacy--permissions) · [🛠️ Contribute](#%EF%B8%8F-contributing)

</div>

---

## ✨ The good stuff

- 📋 **Remember text and images** in a searchable menu-bar list.
- ⚡ **Option + V** opens your history from anywhere while the app is running.
- 🪄 **Click an item to paste** it into your previous app, or use the copy button to paste it yourself.
- 🔍 **Find it fast** with search. Image items can be found by searching for “Image.”
- 🧹 **Keep it tidy** with duplicate removal, individual delete, clear history, and a choice of history limits.
- 🏠 **Keep it local.** Your history stays on your Mac; the app has no network feature.

## 🚀 Get started

You'll need a Mac with Apple's Swift toolchain (install Xcode or the Command Line Tools). The app has been built on macOS 27.2; other versions haven't been verified. There isn't a prebuilt download yet.

1. Download this repository with **Code → Download ZIP** and unzip it, or clone it with Git.
2. Open Terminal, type `cd ` (with a space), drag the project folder into Terminal, and press Return.
3. Build and open the app:

   ```bash
   ./build.sh
   open "build/Clipboard Shelf.app"
   ```

4. Look for the 📋 icon in your menu bar. Copy something, then press **Option + V**!

The app is locally signed and is not notarized. If macOS blocks it, Control-click the app in Finder and choose **Open**. Keep it running to collect clipboard changes; add it to **System Settings → General → Login Items** if you'd like it to start with your Mac.

## 🎮 How to use it

| You want to… | Do this |
| --- | --- |
| Open your history | Press **Option + V** or click the menu-bar icon |
| Paste an item | Focus your destination field, open ClipNest, then click the item |
| Copy without pasting | Click the overlapping-squares button beside the item, then use **Command + V** |
| Find something | Type in the search box |
| Remove an item | Click its trash button |
| Change the limit or clear history | Open the gear menu |

Option + V is a global shortcut while the app is running, so it takes over the usual Option + V character shortcut. Another app using the same shortcut can prevent registration.

<details>
<summary>🔑 Why does paste need permission?</summary>

To return to the previous app and send Command + V, macOS requires Accessibility permission. When prompted, enable **Clipboard Shelf** in **System Settings → Privacy & Security → Accessibility** (called **Device Control and Data Access** on some macOS versions), then return to your field and try again. Copy-only works without this permission.

If permission appears enabled but the app keeps asking, macOS may have saved permission for an older ad-hoc-signed build. Quit the app, remove its entry in that settings list, add the current `Clipboard Shelf.app` with **+**, and enable it. If the old entry persists, the targeted command `tccutil reset Accessibility local.clipboardshelf.app` resets this app's Accessibility approval; then reopen it and grant access again. Rebuilding may require repeating this step.

</details>

<details>
<summary>💡 What can and can't it remember?</summary>

Text up to 1 MB and images up to 10 MB before conversion are supported. Images are saved as PNG; some apps may not accept that format. Files, rich-text formatting, and other clipboard formats aren't preserved. Changes made while the app is closed, or several changes within its half-second polling interval, can be missed. Pasting depends on the previous app having a suitable focused field and accepting synthetic Command + V.

</details>

## 🔐 Privacy & permissions

Your history is stored at `~/Library/Application Support/Clipboard Shelf/history.json` using normal user file permissions; it is **not separately encrypted**. Images can take up significant disk space. Clearing history doesn't clear the current system clipboard.

The app skips several common concealed, transient, and password-manager pasteboard markers. Not every app marks sensitive content, so passwords or other private text **can still be saved**. Delete anything you don't want retained.

## 🧪 Project status

This is an early native Swift/AppKit and SwiftUI app. The history self-test checks deduplication, limits, persistence, deletion, and image persistence:

```bash
"build/Clipboard Shelf.app/Contents/MacOS/Clipboard Shelf" --self-test
```

Run it while the app is closed. It uses a temporary history file and resets the saved history limit to its default. Automatic pasting has worked on the original Mac after fixing a stale Accessibility grant. Global shortcut and image pasting haven't yet been independently verified end to end across apps or macOS versions.

## 🌐 Website

The product website lives in [`website/`](website/README.md). It is a Vite + React app with a live `Option + V` simulator.

For Railway, connect the repository and leave the root directory empty (the default), or set it to `website`. The root `package.json` builds and serves the site with Railpack, and no environment variables are needed beyond Railway's `PORT`. See [`website/README.md`](website/README.md#railway) for the full steps.

## 🛠️ Contributing

Ideas, fixes, and thoughtful improvements are welcome! Open an issue to discuss a bigger change, or fork the repo and send a pull request. Please keep clipboard contents local and avoid committing personal data, build artifacts, or secrets. 💛

## 📄 License

[MIT](LICENSE) — make something fun with it. ✨
