# Project state

Updated 27 Nov 2026.

## Current phase
Phase 5: real images, polish and the brief checklist. All pages and detail pages are built.

## Done
- Kickoff docs; brief in `private/BRIEF.md` (git-ignored).
- Phase 0: Vite 8, React 19, TypeScript 7 strict, Tailwind 4, shadcn (Base UI, Nova), oxlint, Prettier, Vitest, CI on every push and PR, deploy from `main`.
- Phase 1: `content/userdata.md`, strict parser, Zod validation, copy rules enforced in the build, 21 tests.
- Phase 2: theme, ThemeProvider + toggle, header, footer, hash router, section registry, error boundary.
- Redesign: dark-first navy, serif headings, decorations removed.
- Assets: `public/assets/` with placeholder frames and a missing-image report.
- Pages (menu order): News (vertical genome, hover preview, click to open), Projects, Education (bookcases: 83 courses with descriptions, colours), Experience (git graph). Home: hero with photo, CV and links; about text; 'How I got here' neural network; recognition; Work with me.
- Detail pages: projects, hackathons and News events. Back restores the list position (tested).

## Next
1. Owner adds the 17 files listed in `public/assets/_MISSING-FILES.tmp` (each has a `.tmp` reminder where it goes; `npm run assets` refreshes them). Check the CV for personal data first.
2. Owner sends Coursework details for the other courses.
3. Accessibility pass with a screen reader and keyboard only; brief section 9 checklist.
4. Later: hero video with Motion.

## Owner actions
- GitHub -> Settings -> Pages -> Source: GitHub Actions, then `git push` (nothing is pushed yet since the CI commit).
- Optional: install GitHub CLI so the skill library can be used.

## Open items
- Exact start and end months of the Part-time Developer role (shown as 2026; the months only place its branch).
- Optional: fill in `loved:` for courses you enjoyed, and pick book colours with `color:`.
- Confirm the 14 Nov 2026 hackathon date (shown as "November 2026").
- Repo links: Arena Battle Sim, Process Simulation, point-cloud segmentation.
- Coursework details: Deep Network Development, Principles of AI, Vehicles and Sensors, I&E Basics, Business Development Lab I.

## Folder tree
```
.github/workflows/deploy.yml   CI on every push/PR; deploy from main
content/userdata.md            all site content
docs/DECISIONS.md
plugins/portfolioContent.ts    md -> virtual:portfolio, image report
private/                       (git-ignored) BRIEF.md
public/assets/                 profile/ cv/ timeline/ projects/ coursework/ README.md
tests/content.test.ts
src/
  components/detail/           DetailParts (blocks, lists, facts, callout)
  components/layout/           Layout, Header, Footer, ThemeToggle, ContactLinks, ErrorFallback
  components/pages/            registry, PageShell, home/ news/ projects/ experience/ education/ about/
  components/ui/               button, ActionLink, AssetImage, Tag, StatusTag, InlineText, brandIcons
  data/                        typed accessors per collection
  hooks/                       useBack, useMediaQuery, useDocumentTitle
  lib/parser/  lib/content/    parser; schema, builder, copy rules
  pages/                       ProjectPage, HackathonPage, EventPage, NotFoundPage
  providers/  types/  utils/  styles/theme.css
```
