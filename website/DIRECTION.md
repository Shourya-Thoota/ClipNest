# ClipNest website — direction record and acceptance record

## 1. Direction

**Primary user and task.** Mac users and developers who want a private, local clipboard history utility. They come to see how `Option + V` works, check the Accessibility and storage caveats, and build `Clipboard Shelf.app` from source in Terminal.

**Product vocabulary.** Menu-bar icon `📋`, `Option + V`, `Clipboard Shelf.app`, Accessibility permission (`tccutil reset Accessibility local.clipboardshelf.app`), `~/Library/Application Support/Clipboard Shelf/history.json`, concealed and transient pasteboard markers, `--self-test`, Login Items, copy-only vs. auto-paste.

**Direction: deep-space showcase.** On 21 December 2026 the first warm editorial direction was replaced at the user's request. The new direction takes visual cues from [vibhavgpt.com](https://vibhavgpt.com): a night-sky navy ground, a floating glass pill navigation bar, an aurora-lit planet horizon behind the hero showcase, very large light sans-serif headlines with a muted gradient line, italic Instrument Serif accents inside section headings, glass tab strips, dark rounded showcase frames, white pill buttons, and a soft coral accent button. No VibhavGPT brand assets, copy, or claims were copied; the layout, artwork, sample clips, and text are ClipNest's own.

**Logo-Swap Test (distinguishing decision).** The hero is anchored by a live, functional **ClipNest `Option + V` simulator**, presented inside a dark showcase frame beneath the horizon glow. Visitors can open a clipboard-shelf popover from the `📋` menu bar, `Option + V`, or the **Open ClipNest** button; search sample clips (typing `Image` filters the two image clips); paste text or images into a live destination field; use copy-only; delete clips; change history limits; clear history with confirmation; and reset the demo.

**Page rhythm.**
- `N5`-style floating glass pill: brand mark left, four section anchors, coral GitHub pill, and a collapsed menu below 54rem.
- Hero: glass eyebrow pill, two-line display headline, white primary + glass secondary buttons with the honest status line below, subheadline on the right, then a glass highlight strip (four section shortcuts + Build it) above the showcase frame.
- Capabilities: four glass cards in an asymmetric two-column grid, closed by a wide aurora-lit **100% Local** band with a serif italic accent.
- How to use: glass table card beside a sticky blue-tinted callout.
- Install: four numbered steps in a glass panel beside a sticky notes card with an italic serif title.
- Privacy: three-row glass dossier panel with inline note, disclosure for skipped pasteboard markers, coral warning, and limit rows.
- Status: glass fact tiles beside a self-test card, closed by a centered closing call to action (`Build it locally. Keep it yours.`).
- Footer: brand mark and credit line, GitHub and MIT License links.

**Rejected on purpose.** Fake metrics, logos, testimonials, or a `.dmg` download; copied VibhavGPT screenshots or orbs; light-mode toggle, newsletter form, analytics, or any backend. The simulator uses the product's real vocabulary (`Clipboard Shelf`, `DEMO` tag, `6 / 100` counter) instead of a stylized fake UI.

## 2. Tokens

All tokens are defined in `src/index.css` (`:root`, mapped for Tailwind through `@theme inline`). Components use `var(--token)` or `color-mix()` with tokens. `src/**/*.tsx` and `src/**/*.ts` contain no hex, `rgb()`, `hsl()`, or italic font declarations. Raw values live only in `src/index.css`, plus artwork in `public/favicon.svg`, the 1200×630 raster `public/og-image.png`, `<meta name="theme-color">`, and the `<noscript>` inline fallback in `index.html`.

### Colour roles

| Token | Value | Role |
| --- | --- | --- |
| `--bg` | `#050b16` | Deep night-sky page ground |
| `--surface` | `#0b1528` | Panels, cards, showcase frame, popover lower tone |
| `--surface-2` | `#0f1c33` | Raised panels, chips, popover upper tone, mobile menu |
| `--surface-3` | `#152744` | Deep inset (thumbnail ground, sample art) |
| `--stage` | `#081224` | Simulator desktop stage |
| `--glass` | `rgba(10,20,38,.55)` | Pill nav, eyebrow, ghost buttons |
| `--ink` | `#f1f5fc` | Headings, primary text, light pill fill |
| `--ink-soft` | `#cbd6e6` | Body copy, secondary labels, tab notes |
| `--ink-muted` | `#9daac0` | Leads, status lines, metadata, placeholders |
| `--ink-inverse` | `#06101f` | Dark text on light pills and tiles |
| `--accent` | `#61a6f6` | Aurora blue: focus glow, tints, links on dark art |
| `--accent-strong` | `#8cc4ff` | Light-blue emphasis text, links, focus ring |
| `--accent-strong-hover` | `#b6d9ff` | Link hover |
| `--accent-deep` | `#2f6fca` | Brand-mark gradient end, orb depth |
| `--coral` | `#f0a58f` | Soft coral: GitHub pill, warning icon, sample art |
| `--coral-hover` | `#f6b9a6` | Coral pill hover |
| `--coral-ink` | `#22110b` | Text on coral |
| `--orbit-bright` / `--orbit-mid` / `--orbit-deep` / `--orbit-edge` | `#2a70d8` / `#194795` / `#0c2958` / `#071830` | Planet horizon gradient stops |
| `--line` | `rgba(255,255,255,.1)` | Decorative hairline borders, dividers |
| `--line-strong` | `#66799a` | Control, input, chip, and popover boundaries |
| `--line-inverse` | `rgba(255,255,255,.14)` | Code block and divider edges |
| `--focus` | `#8cc4ff` | 3px keyboard focus ring on all dark surfaces |
| `--success` | `#7ee2b0` | Success text on dark |
| `--danger` | `#b83a2b` | Destructive button fill |
| `--danger-hover` | `#9f2f22` | Destructive hover |
| `--danger-on-dark` | `#ffb3a3` | Error text, destructive outline text on dark |

### Type

Self-hosted in `public/fonts/` from Google Fonts (SIL Open Font License), Latin subsets only; no runtime network requests. The upstream OFL texts ship beside the files as `public/fonts/OFL-Instrument-Sans.txt` and `public/fonts/OFL-Instrument-Serif.txt`.
- **Instrument Sans** (variable 400–700): body, navigation, buttons, large display headings.
- **Instrument Serif** italic: accent phrases inside section headings, notes title, sample art.
- **Mono stack**: `"SF Mono", ui-monospace, Menlo, Consolas, "Liberation Mono", monospace` for commands, keys, counters, and labels.
- Hero headline: `clamp(2.75rem, 1.25rem + 4.9vw, 5.4rem)`, weight 500, `line-height: 1.02`, `letter-spacing: -0.04em`. Section titles: `clamp(2.15rem, 1.3rem + 2.65vw, 3.5rem)`, weight 500. Italic serif accents use Instrument Serif italic at weight 400.

### Space, shape, motion, layering

| Group | Tokens |
| --- | --- |
| Layout | `--page-max` 76rem; `--page-gutter` `clamp(1rem, 4vw, 2.75rem)`. Component spacing uses local rem and `clamp()` scales inside `src/index.css`. |
| Shape | Controls 12px, buttons 14px, cards/tiles 16–26px, showcase 28px, popover 20px, pills 999px. |
| Elevation | Popover only: `0 32px 70px -24px rgba(0,0,0,.85), 0 12px 28px -12px rgba(0,0,0,.6), 0 0 60px -12px rgba(97,166,246,.28)`. Showcase frame: deep drop shadow plus low blue glow. |
| Motion | 120ms micro, 220ms short; named easing curves; shelf entrance is opacity + 6px translate + 0.985 scale. All durations collapse to 0.01ms, the shelf entrance animation is removed, and scroll behavior becomes `auto` under `prefers-reduced-motion: reduce`. |
| Layering | Named z-index roles: `--z-sticky-nav` 300, `--z-popover` 400, `--z-toast` 500; no arbitrary escalation. |

### Contrast matrix (computed from the values above)

Normal text requires ≥ 4.5:1; large text and essential UI boundaries require ≥ 3:1. Values are computed from the token hex values. For translucent glass, radial glows, and gradient panels, the worst-case composite is used (for example, the showcase glass strip over the brightest horizon stop `#2a70d8`, or the local band over its 30% accent glow).

| Pair | Where used | Ratio | Requirement |
| --- | --- | --- | --- |
| ink on bg / surface / surface-2 / surface-3 / stage | headings, primary text | 18.02 / 16.67 / 15.56 / 13.66 / 17.11 | 4.5 ✓ |
| ink-soft on bg / surface / surface-2 / stage | body copy, tab notes, labels | 13.42 / 12.41 / 11.59 / 12.74 | 4.5 ✓ |
| ink-muted on bg / surface / surface-2 / surface-3 / stage | leads, captions, timestamps | 8.39 / 7.76 / 7.25 / 6.36 / 7.97 | 4.5 ✓ |
| accent-strong on bg / surface / surface-2 / stage | links, numbering, labels | 10.75 / 9.94 / 9.28 / 10.21 | 4.5 ✓ |
| ink-inverse on ink (`#f1f5fc`) | primary buttons, selected limit chip, brand tile | 17.43 | 4.5 ✓ |
| coral-ink on coral | GitHub pill | 9.09 | 4.5 ✓ |
| white on danger / danger-hover | confirm "Clear history" button | 5.71 / 7.23 | 4.5 ✓ |
| hero subline and status (`ink-muted` on hero 16% accent wash over bg) | hero copy | 6.66 | 4.5 ✓ |
| hero title gradient (lowest stop `ink-muted`) | headline line 2 | ≥ 8.39 | 4.5 ✓ |
| showcase tab links (`ink-soft` on glass over brightest orbit stop) | section shortcut strip | 9.82 | 4.5 ✓ |
| local band (`ink-soft` / `accent-strong` on 30% accent over surface) | 100% Local panel | 7.14 / 5.72 | 4.5 ✓ |
| self-test card (`ink-muted` on 16% accent tint over surface) | expected PASS line | 5.97 | 4.5 ✓ |
| input placeholder (`ink-muted` on `#070e1b` input fill) | shelf search, empty destination | 8.22 | 4.5 ✓ |
| ok-on-dark on ok notice tint | copy success notice | 8.48 | 4.5 ✓ |
| danger-on-dark on error notice tint | copy error notice | 8.89 | 4.5 ✓ |
| privacy warning (`ink-soft` on 9% coral over surface) | sensitive-data warning | 10.72 | 4.5 ✓ |
| line-strong on bg / surface / surface-2 / stage | input, button, chip, popover boundaries | 4.47 / 4.14 / 3.86 / 4.25 | 3.0 ✓ |
| focus on bg / surface / stage | 3px focus ring | 10.75 / 9.94 / 10.21 | 3.0 ✓ |

## 3. Quality gate and acceptance record

**Method.** Checked on 21 December 2026 against the production build (`npm run build`, served with `serve -s dist` on port 3000) in the cloud Chromium browser, driving the live page. `axe-core` 4.10.3 was injected into the page and run with `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, and `best-practice` tags. Viewports: 320, 375, 414, 768, 1024, 1440 CSS px. Reduced motion was emulated with `prefers-reduced-motion: reduce`.

| Gate | Check | Result |
| --- | --- | --- |
| Typecheck / build | `npx tsc --noEmit`, `npm run build` | Pass — both exit 0. Output: one JS bundle (~267 kB, ~81 kB gzip), one CSS file (~59 kB, ~11 kB gzip), two self-hosted woff2 fonts with their OFL licence texts, `og-image.png` (381 KB, 1200×630), favicon. |
| Fonts and assets | `/fonts/*.woff2`, `/fonts/OFL-*.txt`, `/og-image.png`, `/favicon.svg` | Pass — all HTTP 200 with correct types. Instrument Sans and Instrument Serif italic report `loaded`; hero renders in Instrument Sans and serif accents in Instrument Serif italic. |
| Production server | `serve -s dist`; fresh loads; console capture | Pass — HTTP 200; **0 console errors, 0 console warnings, 0 page errors**. |
| Required copy | Headline, subheadline, status line, nav labels, table rows, build commands, `tccutil reset Accessibility local.clipboardshelf.app`, `~/Library/Application Support/Clipboard Shelf/history.json`, self-test command, footer credit | Pass — all exact strings present in rendered text (the headline reads as one continuous string in `innerText`). Code-block DOM text is byte-identical to the commands; copy buttons write the exact commands. |
| Footer and metadata | Credit, canonical, `og:url`, full OG/Twitter tags, favicon, `og:image`, theme colour | Pass — footer credit reads `© 2026 Vibhav Thoota · MIT License · ClipNest builds as Clipboard Shelf.app.`; that credit line is the only copyright statement on the site. Canonical and `og:url` = `https://clipnest.vibhavgpt.com`; `og:image` is the new dark 1200×630 PNG; `theme-color` = `#050b16`. |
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
| axe-core | Base, shelf, settings, confirm, mobile menu | Pass — **0 violations** at 1440 (base, shelf, settings, clear confirmation) and at 320 (base, mobile menu open, shelf open). `color-contrast` and `color-contrast-enhanced` return many "incomplete" nodes because of gradients, `color-mix`, and backdrop filters; those pairs are covered by the computed worst-case matrix above. |
| Reflow | 320, 375, 414, 768, 1024, 1440 | Pass — `scrollWidth === clientWidth` at every width; 0 elements extend past the viewport; code blocks and the actions table have no horizontal overflow (`scrollWidth === clientWidth`). |
| Target sizes | All visible links, buttons, inputs, summaries, and radio chips | Pass — 0 targets below 44×44 CSS px at 320, 375, 414, 768, 1024, 1440 (closed state). |
| Reduced motion | `prefers-reduced-motion: reduce` | Pass — `scroll-behavior: auto`, button/tab transitions `0s`, shelf `animation-name: none`; opening and using the shelf still works. |
| Token discipline | `src/**/*.tsx`, `src/**/*.ts` | Pass — no hex, `rgb()`, `hsl()`, or italic declarations; all colour and type tokens live in `src/index.css`. |
| Visual review | Screenshots at 320, 375, 768, 1024, 1440; open shelf, settings, mobile menu, full pages; new OG image | Reviewed — dark night-sky hero, floating glass nav, horizon arc, dark showcase and shelf, single-column mobile cards, solid mobile menu, 1200×630 share image. |
| Static design audit | `design_audit.py website` | Reviewed — 10 source files, 29 contextual candidates: gradients (night-sky ground, horizon arc, glass and brand tiles), backdrop blur on the glass nav/eyebrow/tab strip, `.skip-target:focus` outline removal on the `main` target (controls keep their 3px ring), and `overflow-x: clip` on `html, body` to contain the horizon artwork (verified zero horizontal overflow). No hex or italic values in TS/TSX. |

### Known limits

- Browser checks ran in cloud Chromium only; Firefox, Safari, VoiceOver, and real macOS were not tested here.
- Fonts are Latin subsets; other scripts fall back to system fonts.
- Axe marks gradient/translucent-surface text as incomplete; the computed matrix covers the token pairs and worst-case composites used.
- The live simulator stores its state in memory only and resets on reload. It never reads real clipboard history; copy buttons write to the real clipboard.
- Railway deployment and external share-card rendering were not re-verified after this redesign.
