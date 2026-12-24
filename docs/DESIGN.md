# Design guide

One idea: **the site is what a robot sees.** Raw points become structure. It should feel made by someone with a
computer science degree who now studies autonomous systems: exact, calm, a little surprising.

## Rules
- **Signature:** the LiDAR depth ramp `depth-1` (near, warm) to `depth-5` (far, violet). Use it only where it encodes
  something (distance, order, time, category). Gold `highlight` marks the current or primary thing.
- **Boldness budget:** each page has one memorable thing. Home: the point-cloud scan. News: the genome. Education: the
  bookcase. Experience: the git graph. Globe: the globe. Everything around it stays quiet.
- **Glass:** `glass-panel` for surfaces in the page flow. `glass` (real blur) only for things that float above content:
  header, dialogs, hover cards. Never nest glass in glass. The `.ambient` layer gives it light to catch.
- **Type:** Hubot Sans (headings, slightly expanded), Mona Sans (text), Martian Mono (data only: dates, hashes, counts).
  Martian Mono is wide, so keep it at 11 to 12px. No all-caps labels, no numbered section markers (01 / About).
- **Layout:** every page is centred: heading, controls and main content share one centre axis. Paragraphs longer than
  three lines stay left-aligned inside a centred column (max 65ch).
- **Copy:** first person, short, factual, no em-dashes, banned words in `src/lib/content/copyRules.ts`. Follow
  `private/BRIEF.md` for what may be claimed and shown. Copy lives in `content/`, never in components.
  UI labels (buttons, aria text) may live in components.

## Data
- `content/userdata.md`: hand-written copy. `content/*.json`: structured data, one source file each in
  `src/lib/content/sources/`, served as `virtual:content/<id>`, validated by Zod at build time.
- Components read `src/data/*` only.

## Performance
- State lives in the smallest component that needs it. Clicking one item must not re-render its siblings: memo list
  items, pass stable callbacks and primitive props, or hold hover state in CSS.
- Animate `transform` and `opacity` only. Canvas and WebGL loops pause when off-screen, when the tab is hidden, and with
  `prefers-reduced-motion`. Cap device pixel ratio at 2. Dispose WebGL resources on unmount.
- Heavy code (three, motion) loads only on the page that needs it.

## Quality floor
Works at 360px, 768px and 1440px without sideways scrolling, in both themes, by keyboard only, with visible focus,
and with reduced motion. Text contrast at least 4.5:1. Files stay under about 200 lines: split components,
hooks and pure logic (classes or functions) into their own files.
