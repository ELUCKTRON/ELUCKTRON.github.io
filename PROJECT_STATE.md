# Project state

Updated 27 Nov 2026.

## Current phase
Phase 3: home sections, one commit each. Hero done; About is next.

## Done
- Kickoff: CLAUDE.md, docs/DECISIONS.md, brief saved to `private/BRIEF.md` (git-ignored).
- Phase 0: Vite 8 + React 19 + TypeScript 7 (strict), Tailwind 4, shadcn (Base UI, Nova), Geist + Geist Mono, oxlint, Prettier, Vitest, GitHub Actions deploy workflow.
- Phase 1: `content/userdata.md` (all content from the brief), strict parser, Zod validation, copy-rule check in the build, `src/data/*` accessors, 17 tests.
- Phase 2: navy light/dark theme, ThemeProvider + toggle, sticky header with numbered menu and active section, mobile menu, footer, hash router (home, project, hackathon, 404), section registry with placeholder fallback, error boundary.
- Phase 3: Hero (landing) with point-cloud motif. Checked at 1280 px and 390 px in both themes.

## Next
1. About, Now, Hackathons, Projects, Experience, Education, Skills, Recognition, Contact (one commit each, reviewed in `npm run dev` first).
2. Phase 4: replace `DetailPlaceholder` with real project and hackathon pages.
3. Push to deploy once the owner is happy (every push to `main` deploys).

## Owner actions
- GitHub repo -> Settings -> Pages -> Source: **GitHub Actions** (needed before the first deploy works).
- Optional: install GitHub CLI (`winget install GitHub.cli`, `gh auth login`) so the skill library can be used.

## Open items
- Confirm the 14 Nov 2026 hackathon date (shown as "November 2026" until then).
- Repo links: Arena Battle Sim, Process Simulation, point-cloud segmentation.
- One public line about current part-time developer work.
- Images: FridgeMate pipeline diagram, point-cloud output screenshot, project screenshots.

## Folder tree
```
.github/workflows/deploy.yml
content/userdata.md         all site content
docs/DECISIONS.md
plugins/portfolioContent.ts Vite plugin -> virtual:portfolio
private/                    (git-ignored) BRIEF.md
public/favicon.svg
tests/content.test.ts
src/
  components/layout/        Layout, Header, Footer, ThemeToggle, ContactLinks, ErrorFallback
  components/sections/      registry, SectionShell, PlaceholderSection, hero/
  components/ui/            button (shadcn), ActionLink, brandIcons
  data/                     profileData, sectionsData, projectsData, hackathonsData, ...
  hooks/                    useSectionNavigation, useActiveSection
  lib/parser/               parseMarkdown
  lib/content/              schema (Zod), buildPortfolio, copyRules
  pages/                    HomePage, ProjectPage, HackathonPage, NotFoundPage, DetailPlaceholder
  providers/                ThemeProvider, themeContext
  types/                    portfolio types, virtual module declaration
  styles/theme.css
  router.tsx  App.tsx  main.tsx
CLAUDE.md  PROJECT_STATE.md  components.json  index.html  vite.config.ts
```
