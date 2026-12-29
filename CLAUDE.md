# ELUCKTRON.github.io

Personal portfolio of Saeed Khanloo, a React app served by GitHub Pages at https://elucktron.github.io. Readers: recruiters and research labs looking for part-time R&D, computer vision and applied AI help.

## Reminders
- **Before going public:** clear every TODO in `content/userdata.md`; run the checklist in `private/BRIEF.md` section 9; settle the open points at the end of `private/PROJECT_MAP.md`.
- **February 2027:** update the Now entries for semester 2.
- **Mid 2027:** update Now and Education for the move to KTH.
- **Ongoing:** the repo is public. Nothing private goes in git (see Content).

## What we're building
- **Phase 0:** scaffold, tooling, deploy workflow; empty page live.
- **Phase 1:** `content/userdata.md`, parser, Zod schemas, types, `src/data/*` accessors, tests.
- **Phase 2:** shell: theme tokens, ThemeProvider + toggle, layout, nav, footer, router, error boundary.
- **Phase 3 (done):** pages in menu order News (vertical genome), Projects, Education (bookshelves), Experience (git graph); Home holds hero, about, the 'How I got here' neural network, recognition and Work with me.
- **Phase 4 (done):** detail pages for projects, hackathons and News events (real work first).
- **Phase 5 (done):** glass redesign (`docs/DESIGN.md`): point-cloud hero, Globe, CV versions, JSON data, 3D reconstruction viewer.
- **Phase 6:** missing images, brief checklist, TODOs.

## How I work
- Small pieces. I check each one in `npm run dev`, then we commit that part before starting the next. One commit per section or feature.
- Short explanations.
- Work on `main`. Every push deploys, so push only checked work.
- At the end of each session, update PROJECT_STATE.md (done, next). When files move, update the Conventions tree and `private/PROJECT_MAP.md`.
- After a feature I'm happy with, offer to run `capture-skill`.

## Content
- CVs: all three are data-driven one-page sheets in `content/cvs.json`, which refers to facts in `userdata.md`, `education.json` and `linkedin.json`. `npm run cv:pdf` prints them to `public/assets/cv/`; a test fails when a PDF is out of date, so run it after changing any of those facts or the sheet.
- `content/` is the single source of site content; components never hold copy. `userdata.md`: pages, profile, news, projects, experience, references (letter excerpts; the files stay in `private/recommendations/`). JSON beside it: `education.json` (shelves, courses, overrides), `courses.json` (copy of `S:/University/courses.json`, refresh with `npm run sync:courses`, never edit), `cvs.json`, `globe.json`, `linkedin.json`.
- Raw LinkedIn extract: `private/linkedin-raw.md` (git-ignored). Copy only public, checked items into `linkedin.json`.
- Source of truth for wording and what may be shown: `private/BRIEF.md` (git-ignored). If it is missing, ask before writing copy.
- Copy is first person, short, factual. No em-dashes; no banned words (the list lives in `src/lib/content/copyRules.ts` and a test enforces it).
- Unconfirmed items get `- draft: true`; drafts never render. Links that are not public are left out of the file entirely.
- Before each commit, scan staged files for the "Never show" terms in the brief.

## Stack
**Frontend:** React 19, TypeScript strict, Vite, react-router v7 (package `react-router`, hash router).
**Styling:** Tailwind CSS 4, theme only in `src/styles/theme.css`; navy accent; dark by default, light on the toggle via `ThemeProvider` (class on `<html>`, key `elucktron-theme`, inline script in `index.html` prevents flash).
**UI:** shadcn/ui via CLI (Base UI primitives, Nova preset), tw-animate-css, lucide-react.
**Fonts:** Hubot Sans (headings), Mona Sans (body), Martian Mono (data), all via Fontsource.
**3D:** three.js (Globe only, lazy); raw WebGL in `src/lib/pointcloud` (hero scan, reconstruction viewer).
**Images:** `public/assets/`, referenced from `userdata.md` by path inside that folder; missing files show a placeholder and are listed by dev/build.
**Content pipeline:** Vite plugin parses `content/userdata.md` at build time; Zod validates; errors fail dev and build with the line number.
**Hosting:** GitHub Pages via GitHub Actions. No backend, no secrets, no analytics.

**Animation:** Motion (Education only); CSS and WebGL elsewhere. Everything respects reduced motion.
**Never add:** analytics or tracking scripts (the site promises none). Add TanStack Query or Zustand only when a real server-data or shared-state need appears.

## Testing
- **Scope:** parser, schemas, models, layers, CV PDFs up to date, copy rules over the real `userdata.md` (no em-dash, no banned words, drafts hidden).
- **Tools:** Vitest; oxlint; Prettier. `npm run check` = lint + test + build.
- **CI:** the deploy workflow runs lint -> test -> build and deploys only if all pass.

## Conventions
```
content/                  the only folder edited to change content (userdata.md + JSON)
docs/                     DESIGN.md (read before any UI work), DECISIONS.md
plugins/                  Vite plugins: content/ -> virtual modules; .tmp reminders for missing files
scripts/                  npm run assets, cv:pdf (cv/), sync:courses, videos; convert-cloud.py
tests/                    one file per area; layers.test.ts guards the import rule below
src/
  router.tsx              menu pages from `# Pages`, plus the detail pages
  pages/                  one item per address (/projects/:slug, ...): ProjectPage, HackathonPage, EventPage, NotFoundPage
  components/pages/       the menu pages, one folder each: home news projects education experience references globe cv
                          registry.ts (page key -> component), PageShell (common frame)
  components/layout/      header, menus, footer, contact links
  components/detail/      blocks of detail pages: certificates/ cloud/ (3D viewer) pipeline/ (diagram)
  components/ui/          shared small parts, shadcn button, scan/ (drawn cover for missing images)
  data/                   typed accessors over the content; the only way components get content
  lib/parser/             userdata.md -> raw items with line numbers
  lib/content/            collections.ts (allowed keys), schema.ts (valid values), copyRules.ts, sources/ (one per JSON)
  lib/models/             pure logic that joins and shapes content: CV resolver, timeline merge, project filters
  lib/globe/  lib/pointcloud/   WebGL engines, no React
  providers/ hooks/ types/ styles/
  utils/                  tiny helpers that know nothing of the site (`cn` is in lib/utils.ts, where shadcn expects it)
```
- **Layers,** each imports only from the ones before it: `utils` -> `lib` -> `data` -> `components/ui` -> `detail` | `layout` -> `components/pages` -> `pages`. `ui` never reads `data`; a menu page never imports another menu page (shared code moves down a layer).
- **Where a new file goes:** used by one page: that page's folder. By two: `ui` (looks), `lib/models` (content logic) or `utils`. A subfolder starts when about five files share one job.
- `private/PROJECT_MAP.md` ("to change X, open Y", full tree, traps) exists only on the owner's computer; read it first and update it when files move.
- `userdata.md` format: `#` collection, `##` item, `- key: value` fields (comma = list), `###` sub-list or prose block, links as `- link: Label | https://...`, images as `- image: folder/file.jpg`. Unknown keys fail the build. Each collection documents its keys in a comment at its top.
- News timeline: `# Timeline` events (date, kind study|course|work|hackathon|life, image, description); kind sets colour and marker shape (`src/components/pages/news/kinds.ts`).
- Education: `education.json` courses override or add to `courses.json` by name; a new repo in `courses.json` appears on its shelf by itself.
- Every page must work from 320px to 1920px without sideways scrolling; use a separate component per size when one layout cannot do both.
- Phone photos: strip EXIF (GPS) before they go into `public/`. Certificates: only web copies with other people's signatures blurred; originals in `private/certificates/`.
- Components only render data from `src/data`. `# Pages` in `userdata.md` sets the menu and the routes; the page registry maps keys to components with a safe fallback.
- `npm run assets` (also `npm run dev`) writes `<file>.tmp` reminders for missing files in `public/assets/`; they are git-ignored and stripped from builds.
- Back buttons use `useBack(fallback)` (history back, so ScrollRestoration restores the list position). No global smooth scrolling: it breaks scroll-to-top on new pages.

## Skills
General skills come from the private skill library, linked into `~/.claude/skills/` and called by name:

| Task | Skill |
|---|---|
| Add or change a feature | `project-feature` |
| A look, a layout, an effect or a part | the `web-` skills |
| The final check of a page: phone, contrast, keyboard, no motion | `web-site-basics` |
| Legal: legal notice, privacy text, pictures and names of others, a new font, video, form or outside service | `legal-check` |
| Test, check security, and remember what passed | `tester`, `security-auditor`, `check-log` |

`portfolio-news` (add news, awards, courses and jobs here and on LinkedIn): lives in the same library, linked into `.claude/skills/` and git-ignored. Edit it there, never copy it into this repo.
