# Project state

Updated 29 Dec 2026. The glass redesign and the bookcase restyle (decision 65) are committed and pushed.

## Current phase
Phase 6: missing images, brief checklist. Every page is built and responsive from 320 to 1920px.

## Done
- Phases 0 to 4: tooling, CI and deploy, parser with Zod and copy rules, shell, all pages and detail pages.
- Glass redesign (24 Dec 2026), rules in `docs/DESIGN.md`, reasons in `docs/DECISIONS.md` 41 to 49:
  - Home: simulated LiDAR scan with real RANSAC (WebGL, web worker), new About, "How I got here" as a network ending in a robot, gold and silver awards, skills, buttons to News and LinkedIn.
  - News: LinkedIn posts merged into the timeline, filter by kind, helix colour follows time; major events are larger.
  - Projects: featured rows, detection frame, small exercises behind "Show more", search and tags; 3D reconstruction with an interactive point-cloud viewer; FridgeMate pipeline as a diagram.
  - Education: bookshelves from `education.json` + `courses.json`; book title stays visible while opening, hover card no longer sticks; starred courses first; every case is open, with dyed cloth books and walnut wood (decision 65).
  - Experience: centred git graph, single column below 1024px.
  - Globe: Visited and Connections (numbers only); flick it to spin, scroll on it to zoom; story cards for four cities.
  - CV: General, SaaS / full-stack and Deep learning as one-page sheets from `content/cvs.json`; `npm run cv:pdf` prints the PDFs.
- Build stops on duplicate entries, dead internal links and reversed dates (`src/lib/content/checkReferences.ts`), with the line number.
- Data: LinkedIn raw extract in `private/linkedin-raw.md`; public part in `content/linkedin.json`.

- Structure (24 Dec 2026): import layers with a test (`tests/layers.test.ts`), `src/lib/models/`, decision 51.
- Certificates of both hackathons as web images; private seconds cut from four demo videos (`scripts/video-cuts.json`); pages recover from a failed load (`src/utils/lazyPage.tsx`).
- Lighter files (24 Dec 2026): WebP covers, smaller demo videos, a share card for links (decision 58).
- References page, new Home and CV order (decisions 59 to 61); readable header over white pages, reachable network links, stronger focus rings (decision 63).
- News on phones: the helix is a still picture instead of a canvas (decision 64); to be confirmed on the owner's iPhone.
- README (26 Dec 2026): website button on top, a moving tour of the pages (`.github/readme/tour.svg`, drawn by `tools/draw.py tour` in the ELUCKTRON/ELUCKTRON repo), one-colour link badges, 3D reconstruction added to Selected Work.
- Design polish (29 Dec 2026): the hero scan no longer freezes when the 3D viewer below scrolls into view before the shapes are fitted (`ScanPlayer.ts`: it gives way only once the show is over); "Scan again" has a sweep, a turning icon and a ping on click; "Email me" has a spotlight under the pointer (`spotlight` class in `theme.css`, `src/utils/pointerEffects.ts`). Three quiet effects from the design skills: the sections under the hero rise in when they come into view (`home/useShown.ts`, `data-reveal`), the supporting covers in Selected work lean toward the mouse (`tilt`), and the inlier numbers in the scan labels count up as each shape locks on (`timeline.ts` `counts`). "Copy address" turns green with a tick; "See my projects" has a lit surface and a glint (`shine`); the Education and Projects searches are a deeper well with a clear button (`search-well`); my name in the header is lettered in metal like the medals, gold on the landing page and silver elsewhere, with a reflection inside the letters, moved by transforms only (`brand`). Fonts: the heading font now has one width and tracking everywhere (`.font-heading` in `theme.css`), with a little word spacing; quotes and News titles got back the line height that `cn()` dropped (a size class after a `leading-*` class removes it). `private/PROJECT_MAP.md` still needs the two new files.

## Next
1. After the Deep Network Development exams (January 2027): update its status in `cvs.json` (the bookshelf already shows it as finished), About, News and README, then `npm run cv:pdf`.
2. Missing pictures: see `public/assets/_MISSING-FILES.tmp`.
3. Brief section 9 checklist; try it with a real screen reader and a real phone.

## Owner actions
- Globe: countries for "want to visit": `content/globe.json`.
- Check the two "What I loved" lines taken from LinkedIn posts (3D Computer Vision, Concurrent Programming).
- Read the questions at the end of `private/plan.md`.

## Open items
- Repo links: none missing. The What2Wear repository stays private.

## Folder tree
See Conventions in `CLAUDE.md`.
