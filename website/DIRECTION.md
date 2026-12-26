# ClipNest website — direction record and acceptance record

## 1. Direction

**Primary user and task.** Mac users and developers who want a private, local-first clipboard history utility. They come to see how `Option + V` works, check the Accessibility and storage caveats, find out what the optional VibhavGPT account adds (only previous history and sync across Macs), and build `Clipboard Shelf.app` from source in Terminal.

**Product vocabulary.** Menu-bar clipboard icon, `Option + V`, `Clipboard Shelf.app`, Accessibility permission (`tccutil reset Accessibility local.clipboardshelf.app`), `~/Library/Application Support/Clipboard Shelf/history.json`, `account.json`, concealed and transient pasteboard markers, `--self-test`, Login Items, copy-only vs. auto-paste, automatic PNG conversion, macOS 10.15 Catalina or later, universal (Intel and Apple silicon), optional VibhavGPT account, Shuttle-named consent page, `clipnest.vibhavgpt.com`.

**Direction: midnight stationery desk.** The site started as a deep-space showcase, then the user asked for a little more fun without a large rewrite and its own look rather than a copy of [vibhavgpt.com](https://vibhavgpt.com). It now has a deep plum night ground, butter-yellow and lilac accents, a peach rim light, a two-line hero with the second line set in italic Instrument Serif with a butter-to-peach-to-lilac gradient, two tucked paper notes (`copied!` and `saved as PNG.`) on wide screens, a violet horizon with a butter rim, rounded glass bars, separate dot-marked shortcut cards with a butter **Build it** pill, a butter-and-peach **Yours by default.** sticky band with dark ink, butter numbered stickers on capability cards, an optional-account section built around the logo, and a butter serif italic close. No VibhavGPT brand assets, copy, or claims were copied; the layout, artwork, sample clips, and text are ClipNest’s own.

**Logo.** The ClipNest logo is the butter-to-lilac rounded tile with a dark clipboard glyph shown for ClipNest on [vibhavthoota.dev/mac-apps](https://vibhavthoota.dev/mac-apps/). It is saved as `public/clipnest-logo.svg` and is the single source for the site mark (`BrandMark` renders it as an image), `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `og-image.png`, and the Mac app icon (`Resources/AppIcon.icns`, built from the same artwork).

**Logo-Swap Test (distinguishing decision).** The hero is anchored by a live, functional **ClipNest `Option + V` simulator**, presented inside a dark showcase frame beneath the horizon glow. Visitors can open a clipboard-shelf popover from the `📋` menu bar, `Option + V`, or the **Open ClipNest** button; search sample clips (typing `Image` filters the two image clips); paste text or images into a live destination field; use copy-only; delete clips; change history limits; clear history with confirmation; and reset the demo. The simulator is the signed-out, local-only shelf.

**Page rhythm.**
- Floating glass bar with a 20px radius: logo and brand left, five section anchors (How to Use, Install, Account, Privacy, Status), butter GitHub pill, and a collapsed menu below 54rem.
- Hero: glass eyebrow pill with a tilted butter `Live demo` tag, two-line headline (sans first line, italic serif gradient second line), butter pill primary + glass pill secondary buttons with the honest status line below (macOS 10.15 Catalina or later, universal for Intel and Apple silicon), subheadline on the right, two tucked paper notes at the top right on screens 68rem and wider (hidden from assistive tech and pointer events), then four separate solid shortcut cards with butter, lilac, mint, and peach dots plus a butter **Build it** pill above the showcase frame. The showcase bar and the simulator shelf header both use the logo.
- Capabilities: four glass cards with tilted butter numbered stickers, closed by a wide butter-and-peach **Yours by default.** sticky band with dark ink, two links (How accounts work, Read the privacy notes), and a serif italic accent.
- How to use: glass table card with seven actions (including optional account sign-in) beside a sticky butter-tinted callout.
- Account: heading `Optional, never required.` with a two-column layout. Left card shows the logo tile, an `Optional` butter pill, and the only two benefits (Previous history; Seamless history across Macs) plus the whole-benefit note. Right card is an italic-serif-titled `The fine print` list: signing in (Shuttle-named consent page), what syncs (500 clips / 200 MB per account, deletes and clears remove cloud copies), where the token lives (`account.json`) and its 30-day idle expiry, clearing and signing out, and a note that sync is a convenience, not a backup.
- Install: four numbered steps in a glass panel beside a sticky notes card with an italic serif title (Toolchain, Signing, Login Items, macOS version, Account).
- Privacy: four-row glass dossier panel: Accessibility permission (with reset command), local storage and sensitive data, optional account and sync (limits, token file and 30-day idle expiry, clearing, Shuttle disclosure box), and format and polling limits.
- Status: glass fact tiles (Platform, Bundle, Account, Distribution, License) beside a self-test card, closed by a centered closing call to action (`Build it locally. Keep it yours.`) with `Keep it yours.` in butter italic serif.
- Footer: logo, brand, credit line, GitHub and MIT License links.

**Rejected on purpose.** Fake metrics, invented proof, logos, testimonials, or a `.dmg` download; copied VibhavGPT screenshots or orbs; light-mode toggle, newsletter form, or analytics. The simulator uses the product’s real vocabulary (`Clipboard Shelf`, `DEMO` tag, `6 / 100` counter) instead of a stylized fake UI and does not show account screens.

## 2. Tokens

All tokens are defined in `src/index.css` (`:root`, mapped for Tailwind through `@theme inline`). Components use `var(--token)` or `color-mix()` with tokens. `src/**/*.tsx` and `src/**/*.ts` contain no hex, `rgb()`, `hsl()`, or italic font declarations. Raw values live only in `src/index.css`, plus artwork in `public/clipnest-logo.svg` and `public/favicon.svg` (same logo), raster `public/favicon-32.png`, `public/apple-touch-icon.png`, and `public/og-image.png`, `<meta name="theme-color">`, and the `<noscript>` inline fallback in `index.html`.

### Colour roles

| Token | Value | Role |
| --- | --- | --- |
| `--bg` | `#0f0b1e` | Deep plum night page ground |
| `--surface` | `#191330` | Panels, cards, showcase frame, popover lower tone |
| `--surface-2` | `#21193c` | Raised panels, chips, shortcut cards, popover upper tone, mobile menu |
| `--surface-3` | `#2c2250` | Deep inset (thumbnail ground, sample art, card hover) |
| `--stage` | `#110c24` | Simulator desktop stage |
| `--glass` | `rgba(25,19,48,.58)` | Nav bar, eyebrow, ghost buttons |
| `--ink` | `#faf4ff` | Headings, primary text, strong emphasis |
| `--ink-soft` | `#ddd3f2` | Body copy, secondary labels, shortcut notes |
| `--ink-muted` | `#b7abcf` | Leads, status lines, metadata, placeholders |
| `--ink-inverse` | `#180f2e` | Dark text on lilac notes and the logo glyph |
| `--accent` | `#b39dff` | Lilac: tints, logo gradient middle, orb, lilac paper note, colour dot |
| `--accent-strong` | `#dfd0ff` | Light-lilac emphasis text, links, focus ring |
| `--accent-strong-hover` | `#f1eaff` | Link hover |
| `--accent-deep` | `#7b5cd6` | Logo gradient end, orb depth |
| `--butter` | `#ffd36e` | Butter: primary buttons, GitHub pill, eyebrow tag, serif accents, local band, capability and account numbered stickers, account Optional pill, warning icon, selected limit |
| `--butter-hover` | `#ffe29b` | Butter button hover |
| `--butter-ink` | `#2a1a04` | Text and focus ring on butter |
| `--peach` | `#ffad94` | Headline gradient midpoint, local band glow, orb highlight, fourth dot |
| `--orbit-bright` / `--orbit-mid` / `--orbit-deep` / `--orbit-edge` | `#8a60ef` / `#5632b0` / `#301b66` / `#1b113c` | Violet horizon gradient stops |
| `--line` | `rgba(255,255,255,.11)` | Decorative hairline borders, dividers |
| `--line-strong` | `#8a7dac` | Control, input, chip, and popover boundaries |
| `--line-inverse` | `rgba(255,255,255,.14)` | Code block and divider edges |
| `--focus` | `#dfd0ff` | 3px keyboard focus ring on dark surfaces (the butter local band uses `--butter-ink`) |
| `--success` | `#8fe9c2` | Mint: success text, third colour dot, palette sample |
| `--danger` | `#b83a2b` | Destructive button fill |
| `--danger-hover` | `#9f2f22` | Destructive hover |
| `--danger-on-dark` | `#ffb4a8` | Error text, destructive outline text on dark |

### Type

Self-hosted in `public/fonts/` from Google Fonts (SIL Open Font License), Latin subsets only; no runtime network requests. The upstream OFL texts ship beside the files as `public/fonts/OFL-Instrument-Sans.txt` and `public/fonts/OFL-Instrument-Serif.txt`.
- **Instrument Sans** (variable 400–700): body, navigation, buttons, first hero line, section titles.
- **Instrument Serif** italic: second hero line (`a little memory.` at 1.1em with a butter → peach → lilac gradient), accent phrases inside section headings, the closing line, notes and account-details titles, paper notes, sample art.
- **Mono stack**: `"SF Mono", ui-monospace, Menlo, Consolas, "Liberation Mono", monospace` for commands, keys, counters, and labels.
- Hero headline: `clamp(2.75rem, 1.25rem + 4.9vw, 5.4rem)`, weight 500, `line-height: 1.02`, `letter-spacing: -0.04em`, `max-width: 22ch`. Section titles: `clamp(2.15rem, 1.3rem + 2.65vw, 3.5rem)`, weight 500. `.serif-accent` uses Instrument Serif italic at weight 400 in butter; the butter local band overrides it to `--butter-ink`.

### Space, shape, motion, layering

| Group | Tokens |
| --- | --- |
| Layout | `--page-max` 76rem; `--page-gutter` `clamp(1rem, 4vw, 2.75rem)`. Component spacing uses local rem and `clamp()` scales inside `src/index.css`. |
| Shape | Nav bar 20px, controls 12px, shortcut cards 16px, cards/tiles 16–28px, showcase 28px, popover 20px, paper notes 6px, pills 999px. |
| Elevation | Popover only: `0 32px 70px -24px rgba(0,0,0,.85), 0 12px 28px -12px rgba(0,0,0,.6), 0 0 60px -12px rgba(179,157,255,.3)`. Showcase frame: deep drop shadow plus low lilac glow; local band: butter glow; logo tiles: soft lilac glow. |
| Motion | 120ms micro, 220ms short; named easing curves; shelf entrance is opacity + 6px translate + 0.985 scale; shortcut cards lift 2px on hover. All durations collapse to 0.01ms, the shelf entrance animation is removed, transitions are disabled, and scroll behavior becomes `auto` under `prefers-reduced-motion: reduce`. The new account section adds no transitions. |
| Layering | Named z-index roles: `--z-sticky-nav` 300, `--z-popover` 400, `--z-toast` 500; no arbitrary escalation. |

### Contrast matrix (computed from the values above)

Normal text requires ≥ 4.5:1; large text and essential UI boundaries require ≥ 3:1. Values are computed from the token hex values. For translucent glass, radial glows, and gradient panels, the worst-case composite is used (for example, the hero copy over the butter or accent wash, the local band over its peach glow, or the control boundaries over the deepest `--surface-3`).

| Pair | Where used | Ratio | Requirement |
| --- | --- | --- | --- |
| ink on bg / surface / surface-2 / surface-3 / stage | headings, primary text, account detail text | 17.89 / 16.52 / 15.33 / 13.40 / 17.65 | 4.5 ✓ |
| ink-soft on bg / surface / surface-2 / stage | body copy, labels, account facts, privacy notes | 13.50 / 12.47 / 11.56 / 13.32 | 4.5 ✓ |
| ink-muted on bg / surface / surface-2 / surface-3 / stage | leads, captions, timestamps, account labels and note | 8.96 / 8.27 / 7.68 / 6.71 / 8.84 | 4.5 ✓ |
| accent-strong on bg / surface / surface-2 / stage | links, numbering, labels | 13.44 / 12.41 / 11.51 / 13.25 | 4.5 ✓ |
| butter on bg / surface / surface-2 / stage | serif accents, Demo pill, callout icon, warning icon | 13.61 / 12.57 / 11.66 / 13.43 | 4.5 ✓ |
| butter-ink on butter / peach | primary buttons, GitHub pill, eyebrow tag, capability and account stickers, selected limit chip, local band and its links | 11.86 / 9.34 | 4.5 ✓ |
| ink-inverse on ink / accent | skip link / lilac paper note | 16.96 / 8.01 | 4.5 ✓ |
| white on danger / danger-hover | confirm "Clear history" button | 5.71 / 7.23 | 4.5 ✓ |
| hero subline and status (`ink-muted` on butter or accent wash over bg) | hero copy | 7.43 / 6.65 | 4.5 ✓ |
| hero serif gradient (`butter` / `peach` / `accent-strong` on 18% accent wash over bg) | headline line 2 | 10.10 / 7.96 / 9.97 | 4.5 ✓ |
| paper notes (`butter-ink` on butter, `ink-inverse` on lilac) | hero `copied!` and `saved as PNG.` notes | 11.86 / 8.01 | 4.5 ✓ |
| shortcut cards (`ink-soft` on solid `surface-2`) | section shortcut cards, read over the horizon | 11.56 | 4.5 ✓ |
| local band (`butter-ink` on butter / peach) | **Yours by default.** sticky band | 11.86 / 9.34 | 4.5 ✓ |
| account Optional pill (`butter` on 12% butter over surface) | account card label | 9.63 | 4.5 ✓ |
| account-only note (`ink-soft` on 8% accent over surface) | "That is the whole benefit" note | 10.94 | 4.5 ✓ |
| account facts (`ink`, `ink-soft`, `ink-muted` on `surface` / `surface-2` gradient) | account details card | 16.52 / 12.47 / 8.27 (worst case `surface-2`: 15.33 / 11.56 / 7.68) | 4.5 ✓ |
| inline code in new sections (`ink` on 10% accent over surface) | `clipnest.vibhavgpt.com`, `account.json`, PASS line | 13.97 | 4.5 ✓ |
| self-test card (`ink-muted` on 16% accent tint over surface) | expected PASS lines | 6.20 | 4.5 ✓ |
| input placeholder (`ink-muted` on `#120d23` input fill) | shelf search, empty destination | 8.79 | 4.5 ✓ |
| ok-on-dark on ok notice tint | copy success notice | 8.93 | 4.5 ✓ |
| danger-on-dark on error notice tint | copy error notice | 8.53 | 4.5 ✓ |
| privacy warning (`ink-soft` on 9% butter over surface; strong text `ink`) | sensitive-data warning, Shuttle disclosure | 10.32; 13.67 | 4.5 ✓ |
| line-strong on bg / surface / surface-2 / surface-3 / stage | input, button, chip, popover boundaries | 5.16 / 4.77 / 4.42 / 3.86 / 5.09 | 3.0 ✓ |
| focus on bg / surface / stage; butter-ink focus on butter | 3px focus ring | 13.44 / 12.41 / 13.25; 11.86 | 3.0 ✓ |

## 3. Quality gate and acceptance record

**Method.** Checked on 26 December 2026 against the production build (`npm run build`, served by `node server.mjs` on port 3000 with `CLIPNEST_DATA_DIR=/tmp/clipnest-dev-data`) in the cloud Chromium browser, driving the live page. `axe-core` 4.10.3 was injected into the page and run with `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, and `best-practice` tags. Viewports: 320, 375, 414, 768, 1024, 1200, 1440 CSS px. Reduced motion was emulated with `prefers-reduced-motion: reduce`. The sync API was checked with Node v24.22.1 against a fake VibhavGPT/Shuttle auth server.

| Gate | Check | Result |
| --- | --- | --- |
| Railway build entry | Clean copy: root `npm ci`, root `npm run build`, then root `npm run start` with `PORT=3125` and `CLIPNEST_DATA_DIR` set | Pass — root scripts install from `website/package-lock.json`, build `website/dist`, and start `node server.mjs`; `/`, `/og-image.png`, `/clipnest-logo.svg`, and `/api/health` return HTTP 200 on `*:3125`. Root `package.json`, `package-lock.json`, `railway.json`, and `website/railway.json` target Railpack and require Node ≥ 22.13.0. Live Railway redeploy and volume not checked here. |
| Typecheck / build | `npx tsc --noEmit`, `npm run build` | Pass — both exit 0. Output: one JS bundle (276.60 kB, 83.63 kB gzip), one CSS file (66.49 kB, 12.20 kB gzip), `index.html` 3.43 kB, two self-hosted woff2 fonts with OFL texts, `clipnest-logo.svg`, `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `og-image.png` (1200×630, 451 KB). |
| Fonts and assets | `/fonts/*.woff2`, `/fonts/OFL-*.txt`, `/clipnest-logo.svg`, `/favicon.svg`, `/favicon-32.png`, `/apple-touch-icon.png`, `/og-image.png` | Pass — all HTTP 200 with correct content types; logo images load (`naturalWidth > 0`) in nav, showcase bar, account card, footer, and simulator shelf header. Instrument Sans and Instrument Serif italic render in the hero and account section. |
| Production server | `node server.mjs`; fresh loads; console capture | Pass — HTTP 200 on `/`, SPA fallback `/some/route` returns 200, `/missing-icon.png` and a missing hashed `/assets/*.js` return 404 `text/plain` (not the app shell), `/api/account/me` without a token returns 401. **0 console errors, 0 console warnings, 0 page errors.** |
| Logo usage | Site, simulator, favicon, touch icon, share image, Mac app resources | Pass by inspection — `BrandMark` renders `/clipnest-logo.svg`; `favicon.svg` is the same SVG; `favicon-32.png`, `apple-touch-icon.png`, `Resources/AppIcon.icns`, and `Resources/AppIcon-1024.png` are generated from it. The `.icns` has a valid header and 11 PNG chunks (16–1024 px); `AppIcon-1024.png` was visually reviewed. |
| Required copy | Headline, nav labels, build commands, `tccutil reset Accessibility local.clipboardshelf.app`, `~/Library/Application Support/Clipboard Shelf/history.json`, self-test command, final PASS line, footer credit | Pass — all present in rendered text (the headline reads as one continuous string in `innerText`). The new sync-merge PASS line, `account.json` path, macOS 10.15 wording, and Shuttle disclosure are also rendered. Old “no network features”, “Built on macOS 27.2”, and “Other versions are unverified” claims are gone. |
| Footer and metadata | Credit, canonical, `og:url`, full OG/Twitter tags, favicon links, `og:image`, theme colour | Pass — footer credit reads `© 2026 Vibhav Thoota · MIT License · ClipNest builds as Clipboard Shelf.app.`; that credit line is the only copyright statement on the site. Canonical and `og:url` = `https://clipnest.vibhavgpt.com`; description and OG/Twitter copy describe PNG conversion, macOS 10.15+, the universal build, and optional VibhavGPT sync. `og:image` is the new plum 1200×630 PNG; `theme-color` = `#0f0b1e`; favicon, 32px PNG, and Apple touch icon links are present. |
| Content honesty | Verified facts only; no invented proof or downloads; unverified items disclosed | Pass — capabilities, limits (1 MB text / 10 MB PNG image), 0.5 s polling, file permissions, excluded pasteboard types, account benefits, sync limits (500 clips / 200 MB / 16 MB requests), the 30-day session idle limit, and server behavior come from `Sources/*.swift`, `server.mjs`, and the READMEs. The site's verification notes and the README state that the build and self-test pass in GitHub Actions on macOS 15 (Xcode 16.4), while launching the app on a Mac, running on macOS 10.15 or 11, sign-in, and cross-Mac sync are not verified end to end (the old “universal build … not yet verified” sentence is gone from `App.tsx` and the built bundle). No `.dmg`, stats, testimonials, or reviews. |
| Simulator: open / close | `📋` menu-bar button, **Open ClipNest**, `Option + V` (`Alt + V`); `Escape`, outside click, tabbing out | Pass — each trigger opens and focuses `#shelf-search-input`; `Escape` closes and returns focus to the opener; clear-confirmation `Escape` cancels first, then closes. Tab from the last row closes the shelf and continues to the first link after the simulator. |
| Simulator: search, paste, copy, settings, confirm | Type `Image`; arrow keys; `Enter`; copy-only; gear; clear confirmation | Pass — `Image` filters to 2 rows and announces “2 clips match”; ArrowDown + Enter pastes a PNG into `.dest-image`, closes the shelf, and focuses `#sim-destination`; reopening keeps 2 rows; copy-only keeps the shelf open and shows the notice; gear → `Clear history…` opens one `alertdialog` focused on **Cancel**; Escape cancels, second Escape closes and focuses the menu-bar trigger. |
| Simulator logo | Shelf header mark | Pass — `.shelf-head-icon` is now an `img` with `src="/clipnest-logo.svg"` (32×32 CSS px), loaded in the open shelf at 1440 and 320. |
| Keyboard, focus & semantics | Landmarks, skip link, visible focus, dialog roles, live regions, accessible names | Pass — `header`, `nav` (primary + section shortcuts), `main`, named `region`, `footer`; single `h1`; shelf is a labelled `dialog`; clear confirmation is an `alertdialog`; result counts and actions use polite live regions. |
| Mobile navigation | Menu toggle below 54rem, five links | Pass at 375 — opening moves focus to “How to Use”; Tab moves to “Install”; list shows How to Use, Install, Account, Privacy, Status; Escape closes and returns focus to the toggle; outside pointer down closes it; crossing to 1024px closes it; 44px targets. |
| Desktop navigation | Five nav anchors + GitHub pill | Pass — at 1440 the pill is 690px wide (left 368, right 1057) with 44px-tall links and GitHub pill; no overlap or wrap. |
| axe-core | Base, shelf, mobile menu | Pass — **0 violations** at 1440 (base, shelf open), 375 (base, mobile menu open), and 320 (base, shelf open) on the build reviewed for the site update (the later verification-notes and session-expiry text edits changed only existing paragraphs and passed `tsc`, `npm run build`, and built-bundle text checks; browser checks were not re-run). `color-contrast`/`color-contrast-enhanced` return “incomplete” nodes because of gradients, `color-mix`, and backdrop filters; those pairs are covered by the computed worst-case matrix above. |
| Reflow | 320, 375, 414, 768, 1024, 1200, 1440 | Pass — `scrollWidth === clientWidth` at every width; 0 elements extend past the viewport; code blocks and the actions table have no horizontal overflow; the new account section and inline PASS code wrap inside the viewport. |
| Target sizes | All visible links, buttons, inputs, summaries, and radio chips | Pass — 0 targets below 44×44 CSS px at 320, 375, 414, 768, 1024, 1200, 1440 (closed state). |
| Reduced motion | `prefers-reduced-motion: reduce` | Pass — `scroll-behavior: auto`, shelf `animation-name: none`; opening and using the shelf still works. |
| Token discipline | `src/**/*.tsx`, `src/**/*.ts` | Pass — no hex, `rgb()`, `hsl()`, or italic declarations (the only `#` matches are `#account` hrefs); all colour and type tokens live in `src/index.css`. |
| Sync server API | Fake VibhavGPT/Shuttle auth server + `server.mjs` on port 4111 | Pass — 29 checks: missing `dist` 503; account start returns Shuttle state and auth URL; pending → complete poll; Shuttle session revoked after exchange (logout called once); repeated poll returns the cached token; invalid state rejected; `/api/account/me` 200/401/401; device A push revision 1; device B pull gets A’s clips and image bytes; device A pull gets only B’s clip; device B deletion bumps revision and returns tombstone; device A sees tombstone and cannot resurrect the deleted clip; fresh device sees 2 clips; `DELETE /api/history` returns `clearedAt` and new revision; clips older than `clearedAt` ignored; clip newer than `clearedAt` kept; after clear only the new clip exists; invalid id, oversize text (413), bad base64 image, and empty clip rejected; 501-clip upload keeps the 500 newest; `since` ahead triggers `reset: true` with full state; sign-out revokes token; unknown API path returns JSON 404. |
| Session idle expiry | `website/test/session-expiry.test.mjs` (`npm test` in `website/`): `server.mjs` with a fake Shuttle auth server and older `sessions.last_used` timestamps | Pass — 33 checks: missing token returns 401 “Sign in is required.”; unknown token returns 401; `/api/account/me`, `POST /api/history/sync`, `DELETE /api/history`, and `POST /api/account/signout` each return 401 `Session expired. Sign in again.` for a token idle 30 days + 1 minute or 31 days and delete its session row; a rejected sync writes no clip; an expired token does not delete the account; a token idle 29 d 23 h 59 m still gets 200; a request after 20 days idle slides `last_used` to now; a token set to 29 days idle after that refresh still gets 200; a clip uploaded before another token expired is returned after a fresh sign-in; the real `/api/account/start` → `/api/account/poll` flow issues a fresh session with `last_used` now, logs the Shuttle session out once, and prunes a stale 40-day session; a valid clear returns 200 and refreshes `last_used`; restarting the server prunes a 31-day session and keeps the active one. |
| Account sign-out & error flow | Source review of `Sources/History.swift` and `Sources/ContentView.swift` | Pass by inspection (the app compiles in CI on macOS 15 with Xcode 16.4, but this flow was not executed) — sign-out flushes pending clears and deletes, calls `POST /api/account/signout`, and deletes `account.json` only after HTTP 200 or 401. A failed flush or revoke keeps the account signed in and shows `signOutError` in the account panel, footer, and header state. Session expiry sets `syncError`, which the signed-out account panel and footer now show. A clear that finishes while new tombstones are queued keeps those tombstones for the next sync. `swift-parse` (tree-sitter) reports no syntax errors. |
| Mac app build | GitHub Actions `.github/workflows/macos-app.yml` on `macos-15` (macOS 15.8.3; Xcode 16.4 and Swift 6.1.2, pinned with `DEVELOPER_DIR`): `./build.sh`, `lipo -archs`, Info.plist check, `--self-test` | **Pass in CI** — run #1 found two Swift compile errors in `Sources/History.swift` (type-check timeout in the upload size expression; extra optional chain on `pendingDeleted`), fixed in `bfe041e`. Run #2 (`bfe041e`), run #3 (`fd19239`, with the Xcode pin), and run #4 (`e415555`, with the session-expiry copy) built a universal binary (`Architectures: x86_64 arm64`) with `LSMinimumSystemVersion: 10.15`, and the self-test printed both `PASS:` lines and exited 0. The windowed app was not launched, and the app was not run on macOS 10.15 or 11. |
| Real VibhavGPT sign-in | Browser sign-in → consent page → two Macs syncing | **Not verified** — no VibhavGPT credentials were used here. The server flow was exercised only against the fake auth server; the Shuttle-named consent page behavior is based on the existing Shuttle flow and is disclosed in the app, site, and READMEs. |
| Visual review | Screenshots at 1440 (hero, account, privacy account block, status) and 320 (account) plus the 1200×630 OG image | Reviewed — five-anchor glass nav with the logo; hero status line now names macOS 10.15+ and universal builds; account section shows the logo tile, Optional pill, two benefit rows, and the fine-print card; Shuttle disclosure box and strong text are legible; status tiles and self-test card include the new lines; OG image carries the logo, headline, and macOS 10.15+ / PNG / VibhavGPT sync chips with no scrollbar artifact. |
| Static design audit | Pattern review of `website` | Reviewed — gradients, backdrop blur on the nav bar and eyebrow, `.skip-target:focus` outline removal on `main` (controls keep their 3px ring; the butter local band swaps to a dark `--butter-ink` ring), and `overflow-x: clip` on `html, body` to contain the horizon artwork (zero horizontal overflow verified). The account section adds no new blur or motion. No hex or italic values in TS/TSX. |

### Known limits

- Browser checks ran in cloud Chromium only; Firefox, Safari, VoiceOver, and real macOS were not tested here.
- Fonts are Latin subsets; other scripts fall back to system fonts.
- Axe marks gradient/translucent-surface text as incomplete; the computed matrix covers the token pairs and worst-case composites used.
- The live simulator stores its state in memory only and resets on reload. It never reads real clipboard history; copy buttons write to the real clipboard. It does not show account screens.
- The macOS app changes (10.15+ compatibility, universal build, drawn icons, VibhavGPT sign-in, sync client) compile and pass the self-test in GitHub Actions on macOS 15 with Xcode 16.4, but the windowed app was not launched, and it was not run on macOS 10.15 or 11. Only the website and sync server were executed in this environment.
- Session idle expiry was tested by writing older `last_used` timestamps into a temporary SQLite database, not by waiting 30 days. The app’s 401 handling for expired sessions was checked against the server responses by test and source review, not run in the windowed app.
- Sign-in and sync were verified against a fake VibhavGPT/Shuttle auth server, not real VibhavGPT accounts. The Shuttle-named consent page is disclosed in the app and site copy.
- The live Railway deployment and its volume were not checked from this environment. Root build and start were tested in a clean local copy; synced history needs a Railway volume at `/data` (or `CLIPNEST_DATA_DIR`) to persist across deploys. External share-card rendering was not re-verified after regenerating `og-image.png`.
