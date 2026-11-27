# Project state

Updated 27 Nov 2026.

## Current phase
Phase 1: data layer (`content/userdata.md` + parser).

## Done
- Kickoff: CLAUDE.md, docs/DECISIONS.md, brief saved to `private/BRIEF.md` (git-ignored).
- Phase 0: Vite 8 + React 19 + TypeScript 7 (strict), Tailwind 4, shadcn (Base UI, Nova), Geist + Geist Mono, oxlint, Prettier, Vitest, GitHub Actions deploy workflow. `npm run check` passes.

## Next
1. Phase 1: write `content/userdata.md` from the brief, parser, schemas, accessors, tests.
2. Phase 2: shell (theme, ThemeProvider + toggle, layout, nav, router).
3. Phase 3: sections, one commit each.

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
docs/DECISIONS.md
private/                (git-ignored) BRIEF.md
public/favicon.svg
src/
  components/ui/        button (shadcn)
  lib/utils.ts
  styles/theme.css
  App.tsx  main.tsx
CLAUDE.md  PROJECT_STATE.md  components.json  index.html  vite.config.ts
```
