# ClipNest website

Single-page product site for [ClipNest](https://github.com/Shourya-Thoota/ClipNest), a local macOS menu-bar clipboard history for text and images. It explains how `Option + V` works, how to build `Clipboard Shelf.app` from source, and what the app stores and asks for. The hero contains a live, working **ClipNest `Option + V` simulator**.

The site is a static frontend. It has no analytics, cookies, backend, or download buttons, and it does not connect to the real macOS app. All product facts come from the repository's `README.md` and `Sources/main.swift`.

## Stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS 4 (theme tokens mapped from CSS custom properties in `src/index.css`)
- Self-hosted Instrument Sans and Instrument Serif italic (SIL Open Font License; Latin subsets and licence texts in `public/fonts/`)
- `serve` for the production static server

The look is ClipNest's own **midnight stationery desk**: deep plum night, lilac and butter accents, peach rim light, tucked paper notes, rounded glass bars, a violet horizon with a butter rim behind the hero, and large light type with an italic serif hero line.

## Run locally

```bash
cd website
npm install
npm run dev       # http://localhost:3000
```

Production build and server:

```bash
npm run build     # outputs dist/
npm run start     # serve -s dist on ${PORT:-3000}
npm run typecheck # tsc --noEmit
```

## Railway

The repository is ready for Railway's default Railpack builder. The repo root has a small `package.json` and `package-lock.json` that delegate to `website/`, so Railway can build from the repository root with no dashboard changes. The root `railway.json` and `website/railway.json` both select the `RAILPACK` builder (the old `NIXPACKS` value is retired).

1. Create a Railway service from the GitHub repo `Shourya-Thoota/ClipNest`.
2. Leave **Root Directory** empty (repo root). Setting it to `website` also works.
3. Leave **Build Command** and **Start Command** on their defaults. If you set them yourself:
   - With root directory at the repo root: build `npm run build`, start `npm run start`.
   - With root directory set to `website`: build `npm ci --include=dev && npm run build`, start `npm run start`.
4. Add no environment variables. Railway provides `PORT`; `serve` listens on `0.0.0.0:$PORT` (fallback `3000`). Add a public domain under **Settings → Networking** if needed.

What happens:

- With the default repo-root directory, Railpack detects Node from the root `package.json`, runs `npm ci` at the root, then runs the root `build` script. That script installs the site from `website/package-lock.json`, builds with Vite, and writes `website/dist`. The root `start` script serves `website/dist` with `serve`.
- With Root Directory set to `website`, Railpack detects Node from `website/package.json`, runs `npm ci` and `npm run build` there, then runs `serve -s dist` on `PORT`.
- `serve -s dist` serves the single page and returns `index.html` for unknown paths. `public/` assets (`favicon.svg`, `og-image.png`, fonts, OFL notices) are copied into `dist/` by Vite.
- `railway.json` is legacy config-as-code. New Railway services may ignore it; the root `package.json` scripts are enough because Railpack runs them automatically.

The canonical URL, Open Graph and Twitter tags, and `og:image` URLs point to `https://clipnest.vibhavgpt.com`. If the site moves to another domain, update those values in `index.html`.

## Structure

```
website/
├─ index.html                  meta, canonical URL, OG/Twitter tags, noscript fallback
├─ public/
│  ├─ favicon.svg              inline SVG clipboard mark (plum ground + butter-to-lilac gradient)
│  ├─ og-image.png             1200×630 dark share image
│  └─ fonts/                   Instrument Sans + Instrument Serif italic woff2 (Latin subsets) and OFL licence texts
├─ src/
│  ├─ App.tsx                  page sections, copy, links, required commands
│  ├─ main.tsx                 React entry
│  ├─ index.css                design tokens, base styles, component styles, motion
│  ├─ components/
│  │  ├─ Simulator.tsx         live clip-on-demand shelf demo
│  │  ├─ CodeBlock.tsx         terminal block with copy button and failure notice
│  │  └─ Icon.tsx              inline SVG icon set
│  └─ lib/
│     ├─ clipboard.ts          Clipboard API copy + execCommand fallback
│     └─ demoImages.ts         sample PNG clips drawn on canvas from CSS tokens
├─ railway.json                Railway Railpack settings (repo root also has deployment package.json + railway.json)
├─ vite.config.ts
└─ tsconfig.json
```

## Editing

- **Copy and facts** live in `src/App.tsx` as plain JSX and constants (`GITHUB_URL`, `BUILD_COMMANDS`, `RESET_TCC_COMMAND`, `SELFTEST_COMMAND`, …). Keep product claims tied to the macOS app's source or README.
- **Simulator behavior** lives in `src/components/Simulator.tsx`. The demo mirrors `Sources/main.swift`: limits `10 / 25 / 50 / 100 / 250 / 500` (default 100), search that matches image clips when you type `Image`, paste, copy-only, delete, clear history with confirmation, and Reset demo. Sample clips are fake and the destination field only exists on the page.
- **Design tokens** live at the top of `src/index.css` (deep plum night, lilac, butter, peach, ink, glass, and line tokens) and are mapped for Tailwind through `@theme inline`. Components use `var(--token)`, `color-mix()` with tokens, or Tailwind theme utilities. Do not add raw hex or rgb values to `.tsx` or `.ts` files. The only intentional raw colour outside `index.css` is the artwork in `public/favicon.svg`, the raster `public/og-image.png`, `<meta name="theme-color" content="#0f0b1e">`, and the `<noscript>` fallback in `index.html`. Fonts are local woff2 files in `public/fonts/`.
- **Share image**: `public/og-image.png` is 1200×630. Replace it with another 1200×630 PNG if the hero copy changes.

See [DIRECTION.md](DIRECTION.md) for the design direction, token rationale, worst-case contrast matrix, and the acceptance record of verified checks and known limits.

## Simulator notes

- Open the shelf with the `📋` menu-bar icon, the **Open ClipNest** button, or `Option + V` (also `Alt + V` on non-Mac keyboards).
- `Escape` closes the shelf from anywhere while it is open (it cancels a clear confirmation first) and returns focus to the control that opened it, without scrolling the page. Clicking outside closes it without stealing focus; tabbing past the last control closes it and continues to the next page element.
- Copy actions use the async Clipboard API. If the browser blocks it, the UI shows an inline message and keeps focus in place; text copies fall back to `execCommand("copy")` where available. For images, the demo copies a PNG `ClipboardItem` when the browser supports it.
- The simulator never reads your real clipboard history; copy buttons write to your real clipboard, like any copy button on a web page.
