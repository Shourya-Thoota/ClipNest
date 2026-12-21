# ClipNest website — direction record and acceptance record

## 1. Direction

**Primary user and task.** Mac users and developers who want a private, local clipboard history utility. They come to see how `Option + V` works, check the Accessibility and storage caveats, and build `Clipboard Shelf.app` from source in Terminal.

**Product vocabulary.** Menu-bar icon `📋`, `Option + V`, `Clipboard Shelf.app`, Accessibility permission (`tccutil reset Accessibility local.clipboardshelf.app`), `~/Library/Application Support/Clipboard Shelf/history.json`, concealed and transient pasteboard markers, `--self-test`, Login Items, copy-only vs. auto-paste.

**Direction: editorial utility.** Warm cream paper, charcoal ink, terracotta accent. The page reads like a well-set field manual for a small desktop tool: large serif section titles with short leads, uneven two-column splits that follow the weight of each section, a ledger for capabilities, a numbered sequence for the install, a dossier for privacy, and a test card for status. Nothing is placed in equal-height filler cards; spacing scales with each section's information weight.

**Logo-Swap Test (distinguishing decision).** The hero is anchored by a live, functional **ClipNest `Option + V` simulator**, not an illustration. Visitors can open a realistic clipboard-shelf popover from the `📋` menu bar, `Option + V`, or the **Open ClipNest** button; search sample clips (typing `Image` filters the two image clips); paste text or images into a live destination field; use copy-only; delete clips; change history limits; clear history with confirmation; and reset the demo. This is the one element that could not be lifted onto another product's page.

**Borrowed structures (adapted, not pasted).**
- Navigation `N`: wordmark left, four section anchors plus a direct GitHub link.
- Hero `H` split diptych: copy on the left, working simulator on the right at ≥68rem; stacked on smaller screens.
- Capabilities: numbered ledger lines `01–04`, closed by a dark `05 · LOCAL` "100% Local" band in the accent's complementary contrast.
- Install `F4`: four numbered steps with terminal blocks, followed by a "Before and after the build" notes panel.
- Privacy: three-block dossier panel with a details disclosure for skipped pasteboard markers and an inline warning for sensitive data.
- Status: facts list beside a self-test card with the command, expected output, and repository verification notes.
- Footer `Ft2`: single-rule row with credit line and two links.

**Rejected on purpose.** Fake metrics, logos, testimonials, or a `.dmg` download; gradient washes, glass panels, icon walls, and hover-scale effects; equal-height feature grids; a dark-mode toggle, newsletter form, analytics, or any backend. The simulator uses the product's real vocabulary (`Clipboard Shelf`, `DEMO` tag, `6 / 100` counter) instead of a stylized fake UI.

## 2. Tokens

All tokens are defined in `src/index.css` (`:root`, mapped for Tailwind through `@theme inline`). Components use utilities or `var(--token)`; `src/**/*.tsx` and `src/**/*.ts` contain no hex, `rgb()`, `hsl()`, or italic declarations. Raw values live only in `src/index.css`, plus artwork in `public/favicon.svg`, the 1200×630 raster `public/og-image.png`, and `<meta name="theme-color">` in `index.html`.

### Colour roles

| Token | Value | Role |
| --- | --- | --- |
| `--bg` | `#F5F0E8` | Warm cream page paper (brand anchor) |
| `--surface` | `#FCF9F4` | Panels, cards, shelf popover |
| `--surface-2` | `#ECE5D8` | Fact tiles, field chips, shelf inset |
| `--surface-3` | `#E3DACB` | Deeper inset (thumbnails, pressed states) |
| `--stage` | `#E7DFD1` | Simulator desktop stage behind the popover |
| `--ink` | `#2D2D2D` | Body and heading text (brand anchor) |
| `--ink-muted` | `#5E574C` | Secondary copy, metadata, captions |
| `--ink-inverse` | `#F5F0E8` | Cream text on charcoal |
| `--ink-inverse-muted` | `#CFC7BA` | Muted text on charcoal |
| `--ink-raised` | `#3A3835` | Raised dark surfaces (code copy hover) |
| `--accent` | `#E8865A` | Terracotta: primary button fill, markers, focus on dark |
| `--accent-hover` | `#DD7D51` | Terracotta hover |
| `--accent-soft` | `#F7DDCC` | Soft accent wash |
| `--accent-strong` | `#A8431B` | Terracotta darkened for link and label text on light surfaces |
| `--accent-strong-hover` | `#8C3512` | Link hover |
| `--border` | `#D8CFC0` | Hairline dividers (decorative) |
| `--border-strong` | `#837767` | Borders of interactive controls and inputs |
| `--border-inverse` | `#5B554C` | Dividers on charcoal |
| `--focus` | `#8F3A12` | 3px focus ring on light surfaces |
| `--focus-inverse` | `#E8865A` | Focus ring on charcoal |
| `--success` | `#2E6347` | Success text on light surfaces |
| `--ok-on-dark` | `#A8D5B5` | Success text on charcoal |
| `--danger` | `#A3301F` | Destructive button fill and error text |
| `--danger-hover` | `#7F2416` | Destructive hover |
| `--danger-on-dark` | `#FFB8A3` | Error text on charcoal |

### Contrast matrix (computed from the values above)

Normal text requires ≥ 4.5:1; large text (≥ 24px, or ≥ 18.66px bold) and essential non-text UI (focus rings, control borders) require ≥ 3:1.

| Pair | Where used | Ratio | Requirement |
| --- | --- | --- | --- |
| ink on bg | body copy, headings, nav links | 12.14 | 4.5 ✓ |
| ink on surface | panels, cards | 13.11 | 4.5 ✓ |
| ink on surface-2 | fact tiles, chips | 11.00 | 4.5 ✓ |
| ink on accent | primary button label ("View ClipNest on GitHub") | 5.24 | 4.5 ✓ |
| ink on accent-hover | primary button hover | 4.67 | 4.5 ✓ |
| ink on accent-soft | highlight chips | 10.60 | 4.5 ✓ |
| ink-muted on bg | status line, captions | 6.29 | 4.5 ✓ |
| ink-muted on surface | card meta, shelf timestamps | 6.79 | 4.5 ✓ |
| ink-muted on surface-2 | inset meta | 5.70 | 4.5 ✓ |
| ink-muted on stage | simulator help/status text | 5.39 | 4.5 ✓ |
| accent-strong on bg | links, privacy numbers, local kicker | 5.31 | 4.5 ✓ |
| accent-strong on surface | links inside panels | 5.74 | 4.5 ✓ |
| cream on ink | dark buttons, self-test card text, code | 12.14 | 4.5 ✓ |
| cream on accent-strong | dark-surface accent button hover | 5.31 | 4.5 ✓ |
| cream on danger | "Clear history" confirm button | 6.17 | 4.5 ✓ |
| ink-inverse-muted on ink | muted copy on dark panels | 8.22 | 4.5 ✓ |
| accent on ink | "100% Local" kicker, dark-surface links/markers | 5.24 | 4.5 ✓ |
| ok-on-dark on ink | copy-success message in the popover footer | 8.43 | 4.5 ✓ |
| danger-on-dark on ink | copy-error message in the popover footer | 8.29 | 4.5 ✓ |
| success on surface-2 | code feedback (on dark uses `ok-on-dark`) | 5.60 | 4.5 ✓ |
| danger on surface-2 | error text on light | 5.59 | 4.5 ✓ |
| focus on bg / surface | keyboard focus ring | 6.65 / 7.19 | 3.0 ✓ |
| focus-inverse on ink | keyboard focus ring on dark | 5.24 | 3.0 ✓ |
| border-strong on surface / bg / stage | input, button, and chip boundaries | 4.17 / 3.86 / 3.31 | 3.0 ✓ |

Restricted use: `--accent` on `--surface` is 2.50:1, so terracotta is never used for text on light surfaces (text uses `--accent-strong`, 5.74:1). `--border` hairline dividers are decorative and are not used as the only boundary of a control.

### Type, space, shape, motion, layering

| Group | Tokens |
| --- | --- |
| Type | Display `Georgia, "Iowan Old Style", "Times New Roman", Times, serif`; body `Calibri, Carlito, "Segoe UI", -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif`; mono `"SF Mono", ui-monospace, Menlo, Consolas, "Liberation Mono", monospace`. No web fonts, no italics. Hero headline `clamp(2.4rem, 1.3rem + 2.75vw, 3.9rem)`. |
| Space & measure | `--space-3xs` 0.125rem → `--space-3xl` 6.5rem; `--page-max` 76rem; `--page-gutter` `clamp(1rem, 4vw, 3rem)`; `--measure` 62ch. |
| Shape | Tiles 4px, controls 6px, cards 10px, popover 14px, pills 999px. |
| Elevation | Popover only: `0 24px 48px -20px rgba(45,45,45,.42), 0 4px 12px rgba(45,45,45,.14)`. |
| Motion | 120ms micro, 220ms short, 420ms long; named easing curves; shelf entrance uses opacity + 6px translate + 0.985 scale. All durations collapse to 0.01ms and the entrance animation is removed under `prefers-reduced-motion: reduce`, while scroll behavior becomes `auto`. |
| Layering | Named z-index roles 1 → 500 (`--z-popover` 400); no arbitrary escalation. |

## 3. Quality gate and acceptance record

**Method.** Checked on 20 December 2026 against the production build (`npm run build`, served with `PORT=3000 npm run start` → `serve -s dist`) in a Chromium browser via the preview environment, driving the live page. `axe-core` was injected into the page and run with `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, and `best-practice` tags. Viewports: 320, 375, 414, 768, 1024, 1440 CSS px. Reduced motion was emulated with `prefers-reduced-motion: reduce`.

| Gate | Check | Result |
| --- | --- | --- |
| Typecheck / build | `npx tsc --noEmit`, `npm run build` | Pass — both exit 0. Output: one JS bundle (~264 kB, ~81 kB gzip) and one CSS file. No type or build warnings. |
| Production server | `serve -s dist` on port 3000; fresh page load | Pass — HTTP 200; **0 console errors, 0 console warnings, 0 page errors**. |
| Required copy | Headline, subheadline, status line, nav labels, table actions, build commands, `tccutil reset Accessibility local.clipboardshelf.app`, `~/Library/Application Support/Clipboard Shelf/history.json`, self-test command | Pass — all exact strings present in rendered text / code blocks. Code-block DOM text is byte-identical to the commands; copy buttons write the exact commands. |
| Meta & sharing | Title, description, canonical, `og:url`, full OG/Twitter tags, favicon, `og:image` | Pass — canonical and `og:url` = `https://clipnest.vibhavgpt.com`; `og:image` = `/og-image.png` (real 1200×630 PNG, 93 KB, rendered and inspected); `/favicon.svg` is a real SVG. |
| Content honesty | Verified facts only; no invented proof or downloads | Pass — capabilities, limits (1 MB text / 10 MB PNG image), 0.5 s polling, file permissions, excluded pasteboard types, limits list, and verification notes come from repository `README.md` and `Sources/main.swift`. No `.dmg` or download links; no stats, testimonials, logos, or reviews. |
| Simulator: open / close | `📋` menu-bar button, **Open ClipNest**, `Option + V` (`Alt + V`); `Escape`, outside click, tabbing out | Pass — each trigger opens and focuses the search box. `Escape` closes the shelf from anywhere while it is open and returns focus to the opener (or to the destination field when opened from it); in the clear confirmation, `Escape` cancels first, then closes. Outside click on uncovered page content closes it without stealing focus; scroll position stays 0 (no jump). Tabbing past the last shelf control closes the shelf and continues to the next page control. |
| Simulator: search & keyboard | Type `Image`; `ArrowDown`/`ArrowUp`/`Home`/`End`; `Enter`; query persistence | Pass — `Image` filters 6 clips to 2 image rows and announces "2 clips match “Image”." Arrow keys move between rows; `Enter` pastes and closes; the query persists across reopen; Clear search restores 6 clips. |
| Simulator: paste & images | Click/Paste a clip into the live destination; image clips | Pass — text appends as a new paragraph; first image clip pastes a real PNG `img.dest-image` into the field; focus moves to the destination; shelf closes. |
| Simulator: copy-only | Copy button keeps the shelf open and leaves the destination unchanged | Pass — notice "Copied the … clip to your clipboard…" in the popover footer; shelf stays open. Text copy puts the exact clip text on the clipboard; image copy places `image/png` on the clipboard. |
| Simulator: delete | Trash button on a row | Pass — row count 6 → 5, counter `5 / 100`, action announced, focus moves to the next delete button. |
| Simulator: settings | Gear view, limits, clear confirmation, Reset demo | Pass — six limit radios; choosing 25 updates the counter (`5 / 25`); "Clear history…" opens an in-popover `alertdialog` focusing **Cancel**; confirming empties history (`0 / 25`) and focuses **Reset demo**; Reset demo restores 6 clips, `6 / 100`, clears the query and destination, and focuses search. |
| Clipboard failure handling | Blocked Clipboard API; unsupported image copy; legacy `execCommand` fallback; code blocks | Pass — with rejecting `writeText`/`write` and failing `execCommand`, notices appear inside the popover and it stays open with focus restored. Legacy text fallback succeeds and keeps the popover open. Code blocks copy exact commands on success and show an inline error message on blocked copy. |
| Keyboard, focus & semantics | Landmarks, skip link, visible focus, dialog roles, live regions, accessible names, focus retention | Pass — `header`, `nav`, `main`, `footer`, single `h1`; shelf is a labelled `dialog` with a searchbox and `tabIndex={-1}`, so a press on non-interactive content (title, footer, note text) keeps focus on the dialog instead of dropping it to `<main>`; clear confirmation is an `alertdialog`; result counts and actions use polite live regions. Clip buttons' accessible names contain their visible text plus the paste action. `Escape` is handled at document level while the shelf is open. |
| Axe scan | Base page, open shelf, clear-confirmation state | Pass — **0 violations** in each state. 5 `color-contrast` "incomplete" items (elements on transparent/stage backgrounds, e.g. "Clear field" at 10.41:1, shortcut hint at 10.41:1) were checked manually from computed colours; the menu-bar `📋` label is flagged "incomplete" for label-in-name because the glyph is an emoji, and its accessible name now includes `📋`. |
| Rendered contrast | 57 visible text/background pairs sampled from computed styles at 1440 (base + shelf + settings) | Pass — smallest ratios: 4.67 (primary button hover), 5.24 (ink on terracotta, accent on ink), 5.31 (accent-strong on bg), 5.39 (help text on stage). All ≥ 4.5:1; focus and control-border pairs ≥ 3.3:1. |
| Target sizes | All visible links, buttons, summaries, limit chips, inputs, and the destination at 320 and 1440, with the shelf closed and open | Pass — every measured interactive target is **≥ 44×44px**; none below 44, none below 24. (Off-screen radio inputs are visually replaced by 44px labelled chips.) |
| Reflow | Element bounds vs. viewport and internal scroll of every code block at 320, 375, 414, 768, 1024, 1440 (client widths 305, 360, 399, 753, 1009, 1425 with classic scrollbars) | Pass — zero elements outside the viewport, document `scrollWidth == clientWidth` at every width. All four terminal blocks have 0px horizontal overflow at every width; long paths wrap after `/` (or `.` for slash-free tokens) and `--self-test` is never split. Tables, step numbers, and the simulator popover stay inside the viewport at 320 and 375 (popover 255×500 at 320, 310×500 at 375). |
| Reduced motion | Emulated `prefers-reduced-motion: reduce` | Pass — shelf `animation-name: none`, `scroll-behavior: auto`, control transitions `0s`; search, image filter, paste, open, and close still work. |
| Token discipline | Search for hex, `rgb()`, `hsl()`, and `italic` in `src/**/*.tsx`, `src/**/*.ts` | Pass — 0 matches. |
| Anti-Slop static design audit | `scripts/design_audit.py website --json` (10 files scanned) | 2 review candidates, both resolved: (1) `focus-removal` — `outline: none` is scoped to `.skip-target:focus` on the non-interactive `<main tabIndex="-1">`; all controls keep the global 3px `:focus-visible` ring. (2) `global-overflow-mask` — `overflow-x: clip` on `html, body` is a safety net, not a mask: bounds checks above confirm no content relies on clipping. |

**Post-audit fix (verified).** An independent audit found that clicking non-focusable content inside the popover (the "Clipboard Shelf" title, the footer, or the clear-confirmation message) moved focus to `<main>`, after which `Escape` no longer closed the shelf and `Tab` could reach page content behind it. Fixed in `Simulator.tsx`: the dialog container is now programmatically focusable, non-interactive presses focus it, and `Escape` is handled at document level while the shelf is open. Re-verified in Chromium: clicking the title or footer leaves `document.activeElement` on `#clipnest-shelf`; `Escape` closes and returns focus to **Open ClipNest** at `scrollY` 0; `Tab` after a footer click moves to **Open settings** inside the shelf; clicking the confirmation message and pressing `Escape` cancels the confirmation (focus returns to **Clear history…**), and a second `Escape` closes the shelf. Axe still reports 0 violations, and dead code flagged in the same audit (`DemoImage.blob` assembly, unused `gearRef`, unused `pendingFocus` variant, unused `className` prop) was removed.

### Known limits and unverified items

- **Browser coverage:** all browser checks ran in Chromium (desktop engine, cloud preview). Safari, Firefox, and physical iOS/Android devices were not tested.
- **Fonts:** Georgia and Calibri are not installed in the Linux test environment, so screenshots used the stack's fallback serif/sans/mono faces. On macOS, Georgia and Calibri will render first; the layout is fluid and wraps at the same breakpoints, but exact line breaks may differ slightly.
- **Real macOS app:** the simulator reproduces behavior from `Sources/main.swift` (limits, search matching `Image`, clipboard semantics, paste flow) and writes to the browser clipboard during copy tests. Real menu-bar, Accessibility permission prompts, and auto-paste into other apps were not re-run on a Mac as part of this site check. As the repository notes, auto-paste was verified there after a stale-grant reset; global shortcut and image pasting were not independently verified end to end.
- **Real clipboard read in tests:** copy-only writes were verified via the Clipboard API (exact text; `image/png` for images). Failure paths were verified with stubbed Clipboard APIs, not by changing browser permissions.
- **Railway:** `npm run build` and `npm run start` were verified locally, and `railway.json` is included, but no live Railway deployment or DNS/custom-domain check was performed from this environment. Canonical, OG, and Twitter URLs are configured for `https://clipnest.vibhavgpt.com`.
- **Social previews:** the 1200×630 `og-image.png` was rendered and inspected locally; how each external platform crops or caches it was not verified.
- **Screen readers:** accessibility was checked with axe-core, DOM/role/name inspection, and focus-flow tests; it was not manually tested with VoiceOver or NVDA.
- **Design audit scope:** the static audit script reports source-review candidates only. It does not measure rendered contrast, layout, keyboard behavior, or performance; those are covered by the browser checks above.
