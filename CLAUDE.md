# ELUCKTRON.github.io

Personal portfolio of Saeed Khanloo, a React app served by GitHub Pages at https://elucktron.github.io. Readers: recruiters and research labs looking for part-time R&D, computer vision and applied AI help.

## Reminders
- **Before going public:** confirm the 14 Nov 2026 hackathon date (until then show "November 2026"); add the FridgeMate pipeline diagram and point-cloud screenshot; clear every TODO in `content/userdata.md`; run the checklist in `private/BRIEF.md` section 9.
- **February 2027:** update the Now entries for semester 2.
- **Mid 2027:** update Now and Education for the move to KTH.
- **Ongoing:** the repo is public. Nothing private goes in git (see Content).

## What we're building
- **Phase 0:** scaffold, tooling, deploy workflow; empty page live.
- **Phase 1:** `content/userdata.md`, parser, Zod schemas, types, `src/data/*` accessors, tests.
- **Phase 2:** shell: theme tokens, ThemeProvider + toggle, layout, nav, footer, router, error boundary.
- **Phase 3 (done):** pages in menu order News (vertical genome), Projects, Education (bookshelves), Experience (git graph); Home holds hero, about, the 'How I got here' neural network, recognition and Work with me.
- **Phase 4 (done):** detail pages for projects, hackathons and News events (real work first).
- **Phase 5:** add real images, accessibility pass, brief checklist, TODOs.
- **Then:** scroll-scrubbed hero video with Motion.

## How I work
- Small pieces. I check each one in `npm run dev`, then we commit that part before starting the next. One commit per section or feature.
- Short explanations.
- Work on `main`. Every push deploys, so push only checked work.
- At the end of each session, update PROJECT_STATE.md (done, next, folder tree).
- After a feature I'm happy with, offer to run `capture-skill`.

## Content
- `content/userdata.md` is the single source of site content. Components never hold copy.
- Source of truth for wording and what may be shown: `private/BRIEF.md` (git-ignored). If it is missing, ask before writing copy.
- Copy is first person, short, factual. No em-dashes; no banned words (the list lives in `src/lib/content/copyRules.ts` and a test enforces it).
- Unconfirmed items get `- draft: true`; drafts never render. Links that are not public are left out of the file entirely.
- Before each commit, scan staged files for the "Never show" terms in the brief.

## Stack
**Frontend:** React 19, TypeScript strict, Vite, react-router v7 (package `react-router`, hash router).
**Styling:** Tailwind CSS 4, theme only in `src/styles/theme.css`; navy accent; dark by default, light on the toggle via `ThemeProvider` (class on `<html>`, key `elucktron-theme`, inline script in `index.html` prevents flash).
**UI:** shadcn/ui via CLI (Base UI primitives, Nova preset), tw-animate-css, lucide-react.
**Fonts:** Source Serif 4 (headings), Geist (body), Geist Mono (tags, labels), all via Fontsource.
**Images:** `public/assets/`, referenced from `userdata.md` by path inside that folder; missing files show a placeholder and are listed by dev/build.
**Content pipeline:** Vite plugin parses `content/userdata.md` at build time; Zod validates; errors fail dev and build with the line number.
**Hosting:** GitHub Pages via GitHub Actions. No backend, no secrets, no analytics.

**Animation:** Motion (installed; first use is the hero video phase).
**Never add:** analytics or tracking scripts (the site promises none). Add TanStack Query or Zustand only when a real server-data or shared-state need appears.

## Testing
- **Scope:** parser, schemas, models, copy rules over the real `userdata.md` (no em-dash, no banned words, drafts hidden).
- **Tools:** Vitest; oxlint; Prettier. `npm run check` = lint + test + build.
- **CI:** the deploy workflow runs lint -> test -> build and deploys only if all pass.

## Conventions
```
content/userdata.md       the only file edited to change content
src/
  lib/parser/             md -> raw objects; vite plugin
  lib/content/            Zod schemas, copy rules
  types/                  Project, Hackathon, Experience, ...
  data/                   typed accessors over parsed content (no copy)
  components/layout/      Header, Footer, Layout
  components/pages/       one folder per page + registry (key -> component) + PageShell
  components/detail/      blocks shared by detail pages
  components/ui/          shadcn
  pages/                  ProjectPage, HackathonPage, EventPage, NotFoundPage (routes)
  providers/  hooks/  utils/  styles/
```
- `userdata.md` format: `#` collection, `##` item, `- key: value` fields (comma = list), `###` sub-list or prose block, links as `- link: Label | https://...`, images as `- image: folder/file.jpg`. Unknown keys fail the build. Each collection documents its keys in a comment at its top.
- News timeline: `# Timeline` events (date, kind study|course|work|hackathon|life, image, description); kind sets colour and marker shape (`src/components/pages/news/kinds.ts`).
- Education: every course is a `##` item in `# Coursework` with `degree:` (Education slug), `description:`, optional `loved:` and `color:` (named palette in `bookColors.ts` or #rrggbb).
- Components only render data from `src/data`. `# Pages` in `userdata.md` sets the menu and the routes; the page registry maps keys to components with a safe fallback.
- `npm run assets` (also `npm run dev`) writes `<file>.tmp` reminders for missing files in `public/assets/`; they are git-ignored and stripped from builds.
- Back buttons use `useBack(fallback)` (history back, so ScrollRestoration restores the list position). No global smooth scrolling: it breaks scroll-to-top on new pages.

## Skills
Library not copied yet (`gh` CLI not installed). Project-specific: none yet.
