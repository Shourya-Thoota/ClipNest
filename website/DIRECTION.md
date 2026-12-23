# ClipNest website — direction record and acceptance record

## 1. Direction

**Primary user and task.** Mac users and developers who want a private, local clipboard history utility. They come to see how `Option + V` works, check the Accessibility and storage caveats, and build `Clipboard Shelf.app` from source in Terminal.

**Product vocabulary.** Menu-bar icon `📋`, `Option + V`, `Clipboard Shelf.app`, Accessibility permission (`tccutil reset Accessibility local.clipboardshelf.app`), `~/Library/Application Support/Clipboard Shelf/history.json`, concealed and transient pasteboard markers, `--self-test`, Login Items, copy-only vs. auto-paste.

**Direction: midnight stationery desk.** On 21 December 2026 the site first moved to a deep-space showcase style. On 23 December 2026 the user said it looked like an exact copy of [vibhavgpt.com](https://vibhavgpt.com) and asked for a little more fun without a large rewrite. The page keeps the same sections, copy, and live simulator, but now has its own look: a deep plum night ground, butter-yellow and lilac accents, a peach rim light, a two-line hero with the second line set in italic Instrument Serif with a butter-to-peach-to-lilac gradient, two tucked paper notes (`copied!`, `found it.`) on wide screens, a violet horizon with a butter rim, rounded glass bars, separate dot-marked shortcut cards instead of a glass tab strip, a butter-and-peach **100% Local** sticky band with dark ink, butter numbered stickers on capability cards, and a butter serif italic close. No VibhavGPT brand assets, copy, or claims were copied; the layout, artwork, sample clips, and text are ClipNest's own.

**Logo-Swap Test (distinguishing decision).** The hero is anchored by a live, functional **ClipNest `Option + V` simulator**, presented inside a dark showcase frame beneath the horizon glow. Visitors can open a clipboard-shelf popover from the `📋` menu bar, `Option + V`, or the **Open ClipNest** button; search sample clips (typing `Image` filters the two image clips); paste text or images into a live destination field; use copy-only; delete clips; change history limits; clear history with confirmation; and reset the demo.

**Page rhythm.**
- Floating glass bar with a 20px radius: brand mark left, four section anchors, butter GitHub pill, and a collapsed menu below 54rem.
- Hero: glass eyebrow pill with a tilted butter `Live demo` tag, two-line headline (sans first line, italic serif gradient second line), butter pill primary + glass pill secondary buttons with the honest status line below, subheadline on the right, two tucked paper notes (`copied!`, `found it.`) at the top right on screens 68rem and wider (hidden from assistive tech and pointer events), then four separate solid shortcut cards with butter, lilac, mint, and peach dots plus a butter **Build it** pill above the showcase frame.
- Capabilities: four glass cards with tilted butter numbered stickers, closed by a wide butter-and-peach **100% Local** sticky band with dark ink and a serif italic accent.
- How to use: glass table card beside a sticky butter-tinted callout.
- Install: four numbered steps in a glass panel beside a sticky notes card with an italic serif title.
- Privacy: three-row glass dossier panel with inline note, disclosure for skipped pasteboard markers, butter warning strip, and limit rows.
- Status: glass fact tiles beside a self-test card, closed by a centered closing call to action (`Build it locally. Keep it yours.`) with `Keep it yours.` in butter italic serif.
- Footer: brand mark and credit line, GitHub and MIT License links.

**Rejected on purpose.** Fake metrics, logos, testimonials, or a `.dmg` download; copied VibhavGPT screenshots or orbs; light-mode toggle, newsletter form, analytics, or any backend. The simulator uses the product's real vocabulary (`Clipboard Shelf`, `DEMO` tag, `6 / 100` counter) instead of a stylized fake UI.

## 2. Tokens

All tokens are defined in `src/index.css` (`:root`, mapped for Tailwind through `@theme inline`). Components use `var(--token)` or `color-mix()` with tokens. `src/**/*.tsx` and `src/**/*.ts` contain no hex, `rgb()`, `hsl()`, or italic font declarations. Raw values live only in `src/index.css`, plus artwork in `public/favicon.svg`, the 1200×630 raster `public/og-image.png`, `<meta name="theme-color">`, and the `<noscript>` inline fallback in `index.html`.

### Colour roles

| Token | Value | Role |
| --- | --- | --- |
| `--bg` | `#0f0b1e` | Deep plum night page ground |
| `--surface` | `#191330` | Panels, cards, showcase frame, popover lower tone |
| `--surface-2` | `#21193c` | Raised panels, chips, shortcut cards, popover upper tone, mobile menu |
| `--surface-3` | `#2c2250` | Deep inset (thumbnail ground, sample art, card hover) |
| `--stage` | `#110c24` | Simulator desktop stage |
| `--glass` | `rgba(25,19,48,.58)` | Nav bar, eyebrow, ghost buttons |
| `--ink` | `#faf4ff` | Headings, primary text |
| `--ink-soft` | `#ddd3f2` | Body copy, secondary labels, shortcut notes |
| `--ink-muted` | `#b7abcf` | Leads, status lines, metadata, placeholders |
| `--ink-inverse` | `#180f2e` | Dark text on lilac notes and brand tiles |
| `--accent` | `#b39dff` | Lilac: tints, brand gradient, orb, lilac paper note, colour dot |
| `--accent-strong` | `#dfd0ff` | Light-lilac emphasis text, links, focus ring |
| `--accent-strong-hover` | `#f1eaff` | Link hover |
| `--accent-deep` | `#7b5cd6` | Brand-mark gradient end, orb depth |
| `--butter` | `#ffd36e` | Butter: primary buttons, GitHub pill, eyebrow tag, serif accents, local band, warning icon, selected limit |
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
- **Instrument Serif** italic: second hero line (`a little memory.` at 1.1em with a butter → peach → lilac gradient), accent phrases inside section headings, the closing line, notes title, paper notes, sample art.
- **Mono stack**: `"SF Mono", ui-monospace, Menlo, Consolas, "Liberation Mono", monospace` for commands, keys, counters, and labels.
- Hero headline: `clamp(2.75rem, 1.25rem + 4.9vw, 5.4rem)`, weight 500, `line-height: 1.02`, `letter-spacing: -0.04em`, `max-width: 22ch`. Section titles: `clamp(2.15rem, 1.3rem + 2.65vw, 3.5rem)`, weight 500. `.serif-accent` uses Instrument Serif italic at weight 400 in butter; the butter local band overrides it to `--butter-ink`.

### Space, shape, motion, layering

| Group | Tokens |
| --- | --- |
| Layout | `--page-max` 76rem; `--page-gutter` `clamp(1rem, 4vw, 2.75rem)`. Component spacing uses local rem and `clamp()` scales inside `src/index.css`. |
| Shape | Nav bar 20px, controls 12px, shortcut cards 16px, cards/tiles 16–28px, showcase 28px, popover 20px, paper notes 6px, pills 999px. |
| Elevation | Popover only: `0 32px 70px -24px rgba(0,0,0,.85), 0 12px 28px -12px rgba(0,0,0,.6), 0 0 60px -12px rgba(179,157,255,.3)`. Showcase frame: deep drop shadow plus low lilac glow; local band: butter glow. |
| Motion | 120ms micro, 220ms short; named easing curves; shelf entrance is opacity + 6px translate + 0.985 scale; shortcut cards lift 2px on hover. All durations collapse to 0.01ms, the shelf entrance animation is removed, transitions are disabled, and scroll behavior becomes `auto` under `prefers-reduced-motion: reduce`. |
| Layering | Named z-index roles: `--z-sticky-nav` 300, `--z-popover` 400, `--z-toast` 500; no arbitrary escalation. |

### Contrast matrix (computed from the values above)

Normal text requires ≥ 4.5:1; large text and essential UI boundaries require ≥ 3:1. Values are computed from the token hex values. For translucent glass, radial glows, and gradient panels, the worst-case composite is used (for example, the hero copy over the 10% butter or 18% accent wash, the local band over its 78% peach glow, or the control boundaries over the deepest `--surface-3`).

| Pair | Where used | Ratio | Requirement |
| --- | --- | --- | --- |
| ink on bg / surface / surface-2 / surface-3 / stage | headings, primary text | 17.89 / 16.52 / 15.33 / 13.40 / 17.65 | 4.5 ✓ |
| ink-soft on bg / surface / surface-2 / stage | body copy, labels | 13.50 / 12.47 / 11.56 / 13.32 | 4.5 ✓ |
| ink-muted on bg / surface / surface-2 / surface-3 / stage | leads, captions, timestamps | 8.96 / 8.27 / 7.68 / 6.71 / 8.84 | 4.5 ✓ |
| accent-strong on bg / surface / surface-2 / stage | links, numbering, labels | 13.44 / 12.41 / 11.51 / 13.25 | 4.5 ✓ |
| butter on bg / surface / surface-2 / stage | serif accents, Demo pill, callout icon, warning icon | 13.61 / 12.57 / 11.66 / 13.43 | 4.5 ✓ |
| butter-ink on butter / peach | primary buttons, GitHub pill, eyebrow tag, capability stickers, selected limit chip, local band | 11.86 / 9.34 | 4.5 ✓ |
| ink-inverse on ink / accent | skip link / lilac paper note | 16.96 / 8.01 | 4.5 ✓ |
| white on danger / danger-hover | confirm "Clear history" button | 5.71 / 7.23 | 4.5 ✓ |
| hero subline and status (`ink-muted` on 10% butter or 18% accent wash over bg) | hero copy | 7.43 / 6.65 | 4.5 ✓ |
| hero serif gradient (`butter` / `peach` / `accent-strong` on 18% accent wash over bg) | headline line 2 | 10.10 / 7.96 / 9.97 | 4.5 ✓ |
| paper notes (`butter-ink` on butter, `ink-inverse` on lilac) | hero `copied!` and `found it.` notes | 11.86 / 8.01 | 4.5 ✓ |
| shortcut cards (`ink-soft` on solid `surface-2`) | section shortcut cards, read over the horizon | 11.56 | 4.5 ✓ |
| local band (`butter-ink` on butter / peach) | **100% Local** sticky band | 11.86 / 9.34 | 4.5 ✓ |
| self-test card (`ink-muted` on 16% accent tint over surface) | expected PASS line | 6.20 | 4.5 ✓ |
| input placeholder (`ink-muted` on `#120d23` input fill) | shelf search, empty destination | 8.79 | 4.5 ✓ |
| ok-on-dark on ok notice tint | copy success notice | 8.93 | 4.5 ✓ |
| danger-on-dark on error notice tint | copy error notice | 8.53 | 4.5 ✓ |
| privacy warning (`ink-soft` on 9% butter over surface) | sensitive-data warning | 10.32 | 4.5 ✓ |
| line-strong on bg / surface / surface-2 / surface-3 / stage | input, button, chip, popover boundaries | 5.16 / 4.77 / 4.42 / 3.86 / 5.09 | 3.0 ✓ |
| focus on bg / surface / stage; butter-ink focus on butter | 3px focus ring | 13.44 / 12.41 / 13.25; 11.86 | 3.0 ✓ |

## 3. Quality gate and acceptance record

**Method.** Checked on 23 December 2026 against the production build (`npm run build`, served with `serve -s dist` on port 3000) in the cloud Chromium browser, driving the live page. `axe-core` 4.10.2 was injected into the page and run with `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, and `best-practice` tags. Viewports: 320, 375, 414, 768, 1024, 1200, 1440 CSS px. Reduced motion was emulated with `prefers-reduced-motion: reduce`.

| Gate | Check | Result |
| --- | --- | --- |
| Railway build entry | Clean copy: root `npm run build`, then root `npm run start` with `PORT=3123` | Pass — root scripts install from `website/package-lock.json`, build `website/dist`, and serve HTTP 200 on `*:3123` (`/` and `/og-image.png`). Root `package.json`, `package-lock.json`, `railway.json`, and `website/railway.json` target Railpack; the old `NIXPACKS` builder value was replaced. Live Railway redeploy not checked here. |
| Typecheck / build | `npx tsc --noEmit`, `npm run build` | Pass — both exit 0. Output: one JS bundle (~268 kB, ~81 kB gzip), one CSS file (~61 kB, ~12 kB gzip), two self-hosted woff2 fonts with their OFL licence texts, `og-image.png` (488 KB, 1200×630), favicon. |
| Fonts and assets | `/fonts/*.woff2`, `/fonts/OFL-*.txt`, `/og-image.png`, `/favicon.svg` | Pass — all HTTP 200 with correct types. Instrument Sans and Instrument Serif italic report `loaded`; hero renders in Instrument Sans and serif accents in Instrument Serif italic. |
| Production server | `serve -s dist`; fresh loads; console capture | Pass — HTTP 200; **0 console errors, 0 console warnings, 0 page errors**. |
| Required copy | Headline, subheadline, status line, nav labels, table rows, build commands, `tccutil reset Accessibility local.clipboardshelf.app`, `~/Library/Application Support/Clipboard Shelf/history.json`, self-test command, footer credit | Pass — all exact strings present in rendered text (the headline reads as one continuous string in `innerText`). Code-block DOM text is byte-identical to the commands; copy buttons write the exact commands. |
| Footer and metadata | Credit, canonical, `og:url`, full OG/Twitter tags, favicon, `og:image`, theme colour | Pass — footer credit reads `© 2026 Vibhav Thoota · MIT License · ClipNest builds as Clipboard Shelf.app.`; that credit line is the only copyright statement on the site. Canonical and `og:url` = `https://clipnest.vibhavgpt.com`; `og:image` is the new plum-and-lilac 1200×630 PNG; `theme-color` = `#0f0b1e`. |
| Content honesty | Verified facts only; no invented proof or downloads | Pass — capabilities, limits (1 MB text / 10 MB PNG image), 0.5 s polling, file permissions, excluded pasteboard types, limits list, and verification notes come from repository `README.md` and `Sources/main.swift`. No `.dmg`, stats, testimonials, or reviews. |
| Simulator: open / close | `📋` menu-bar button, **Open ClipNest**, `Option + V` (`Alt + V`); `Escape`, outside click, tabbing out | Pass — each trigger opens and focuses the search box. `Escape` closes the shelf from non-interactive content and returns focus to the opener (or to the destination field when opened from it); in the clear confirmation, `Escape` cancels first, then closes. Tab from the last row closes the shelf and moves to "Read the privacy notes". Pressing the title or footer keeps focus on the dialog (no outline); Tab after the footer moves to the gear button; Shift+Tab from the title reaches the opener. Outside click closes with focus on the destination field. |
| Simulator: search & keyboard | Type `Image`; `ArrowDown`/`ArrowUp`/`Home`/`End`; `Enter`; query persistence | Pass — `Image` filters 6 clips to 2 image rows and announces "2 clips match “Image”." Arrow keys move between rows; `Enter` pastes and closes; the query persists across reopen; Clear search restores 6 clips. |
| Simulator: paste & images | Click/Paste a clip into the live destination; image clips | Pass — text appends as a new paragraph; image clip pastes a real PNG `img.dest-image` into the field; focus moves to the destination; shelf closes. |
| Simulator: copy-only | Copy button keeps the shelf open and leaves the destination unchanged | Pass — notice "Copied … to your clipboard…" in the footer; shelf stays open. Text copy writes the exact link to the clipboard; image copy places `image/png` on the clipboard. Legacy `execCommand("copy")` fallback receives the exact link when `writeText` rejects. |
| Simulator: delete | Trash button on a row | Pass — row count 6 → 5, counter `5 / 100`, action announced, focus moves to the next delete button. |
| Simulator: settings | Gear view, limits, clear confirmation, Reset demo | Pass — six limit radios; 25 updates the counter (`5 / 25`); "Clear history…" opens an in-popover `alertdialog` focusing **Cancel**; confirming empties history (`0 / 25`) and focuses **Reset demo**; Reset demo restores 6 clips, `6 / 100`, clears the query, and focuses search. |
| Clipboard failure handling | Blocked Clipboard API; legacy fallback; code blocks | Pass — with rejecting `writeText`/`write`, notices appear inside the popover and it stays open. Legacy text fallback succeeds and keeps the popover open. Code blocks copy exact clone and self-test commands and show an inline error when blocked. |
| Keyboard, focus & semantics | Landmarks, skip link, visible focus, dialog roles, live regions, accessible names | Pass — `header`, `nav` (primary + section shortcuts), `main`, named `region`, `footer`; single `h1`; shelf is a labelled `dialog` with a searchbox and `tabIndex={-1}`; clear confirmation is an `alertdialog`; result counts and actions use polite live regions. |
| Mobile navigation | Menu toggle below 54rem | Pass — opening the menu moves focus to the first link, so Tab walks all four links, GitHub, and the toggle; icon morphs to an X; Escape closes the menu and returns focus to the toggle; outside pointer down closes it without stealing focus; crossing to desktop width closes it; link clicks close it; focus states remain visible; 44px targets. The shortcut strip below the hero is plain navigation with no `aria-current` fake-tab state. |
| axe-core | Base, shelf, settings, confirm, mobile menu | Pass — **0 violations** at 1440 (base, shelf, settings) and at 375 (base, mobile menu open, shelf open); the clear confirmation and 320 states were re-run after the final build. `color-contrast` and `color-contrast-enhanced` return many "incomplete" nodes because of gradients, `color-mix`, and backdrop filters; those pairs are covered by the computed worst-case matrix above. |
| Reflow | 320, 375, 414, 768, 1024, 1200, 1440 | Pass — `scrollWidth === clientWidth` at every width; 0 elements extend past the viewport; code blocks and the actions table have no horizontal overflow (`scrollWidth === clientWidth`). The hero notes are hidden below 68rem; at 1200 and 1440 their boxes do not touch the rendered headline text. |
| Target sizes | All visible links, buttons, inputs, summaries, and radio chips | Pass — 0 targets below 44×44 CSS px at 320, 375, 414, 768, 1024, 1200, 1440 (closed state). |
| Reduced motion | `prefers-reduced-motion: reduce` | Pass — `scroll-behavior: auto`, button/tab transitions `0s`, shelf `animation-name: none`; opening and using the shelf still works. |
| Token discipline | `src/**/*.tsx`, `src/**/*.ts` | Pass — no hex, `rgb()`, `hsl()`, or italic declarations; all colour and type tokens live in `src/index.css`. |
| Visual review | Screenshots at 320, 375, 768, 1440; full-page 1440; open shelf at 1440 and 375; settings at 1440; new OG image | Reviewed — plum night hero with butter eyebrow tag, white first line + butter-to-lilac serif italic second line, tucked paper notes, violet horizon with butter rim, butter GitHub button and rounded nav bar, separate dot-marked shortcut cards, butter Build it pill, butter numbered capability stickers, butter-and-peach Local band, dark shelf and settings with butter selected-limit chip, single-column mobile cards, and the new 1200×630 share image. |
| Static design audit | pattern review of `website` | Reviewed — gradients (hero wash, violet horizon, brand mark, local band, simulator orb, paper notes, shortcut dots), backdrop blur on the nav bar and eyebrow, `.skip-target:focus` outline removal on the `main` target (controls keep their 3px ring, and the butter local band swaps to a dark `--butter-ink` ring), and `overflow-x: clip` on `html, body` to contain the horizon artwork (verified zero horizontal overflow). No hex or italic values in TS/TSX. |

### Known limits

- Browser checks ran in cloud Chromium only; Firefox, Safari, VoiceOver, and real macOS were not tested here.
- Fonts are Latin subsets; other scripts fall back to system fonts.
- Axe marks gradient/translucent-surface text as incomplete; the computed matrix covers the token pairs and worst-case composites used.
- The live simulator stores its state in memory only and resets on reload. It never reads real clipboard history; copy buttons write to the real clipboard.
- The live Railway deployment was not checked from this environment. The root build and start scripts were tested in a clean local copy. External share-card rendering was not re-verified.
