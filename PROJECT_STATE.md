# Project state

Updated 27 Nov 2026.

## Current phase
Phase 5: real images, polish and the brief checklist. All sections and detail pages are built.

## Done
- Kickoff docs; brief in `private/BRIEF.md` (git-ignored).
- Phase 0: Vite 8, React 19, TypeScript 7 strict, Tailwind 4, shadcn (Base UI, Nova), oxlint, Prettier, Vitest, CI on every push and PR, deploy from `main`.
- Phase 1: `content/userdata.md`, strict parser, Zod validation, copy rules enforced in the build, 21 tests.
- Phase 2: theme, ThemeProvider + toggle, header, footer, hash router, section registry, error boundary.
- Redesign: dark-first navy, serif headings, decorations removed.
- Assets: `public/assets/` with placeholder frames and a missing-image report.
- Home: Hero (photo slot, name reveal), About, News (genome helix timeline), Hackathons, Projects, Coursework, Experience, Education, Skills, Recognition, Contact.
- Detail pages: projects and hackathons, real work first, status explained, honest limits.

## Next
1. Owner adds images (see `public/assets/README.md`; `npm run dev` lists missing files).
2. Owner sends Coursework details for the other courses.
3. Accessibility pass with a screen reader and keyboard only; brief section 9 checklist.
4. Later: hero video with Motion.

## Owner actions
- GitHub -> Settings -> Pages -> Source: GitHub Actions, then `git push` (nothing is pushed yet since the CI commit).
- Optional: install GitHub CLI so the skill library can be used.

## Open items
- Confirm the 14 Nov 2026 hackathon date (shown as "November 2026").
- Repo links: Arena Battle Sim, Process Simulation, point-cloud segmentation.
- One public line about current part-time developer work.
- Coursework details: Deep Network Development, Principles of AI, Vehicles and Sensors, I&E Basics, Business Development Lab I.

## Folder tree
```
.github/workflows/deploy.yml   CI on every push/PR; deploy from main
content/userdata.md            all site content
docs/DECISIONS.md
plugins/portfolioContent.ts    md -> virtual:portfolio, image report
private/                       (git-ignored) BRIEF.md
public/assets/                 profile/ timeline/ projects/ coursework/ README.md
tests/content.test.ts
src/
  components/detail/           DetailParts (blocks, lists, facts, callout)
  components/layout/           Layout, Header, Footer, ThemeToggle, ContactLinks, ErrorFallback
  components/sections/         registry, SectionShell, hero/ about/ news/ hackathons/ projects/
                               coursework/ experience/ education/ skills/ recognition/ contact/
  components/ui/               button, ActionLink, AssetImage, Tag, StatusTag, InlineText, brandIcons
  data/                        typed accessors per collection
  hooks/                       useSectionNavigation, useActiveSection, useMediaQuery, useDocumentTitle
  lib/parser/  lib/content/    parser; schema, builder, copy rules
  pages/                       HomePage, ProjectPage, HackathonPage, NotFoundPage
  providers/  types/  utils/  styles/theme.css
```
