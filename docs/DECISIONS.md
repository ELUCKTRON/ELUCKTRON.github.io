# Decisions

Recorded 27 Nov 2026 at project kickoff.

| # | Decision | Rejected | Why | Revisit when |
|---|---|---|---|---|
| 1 | React 19 + TypeScript strict + Vite | Hugo/Jekyll (what the reference site likely uses), Next.js static export | Own stack, easy to maintain; Vite is light and fast; no SSR needed on Pages | Never, unless SEO becomes critical |
| 2 | Content in one `content/userdata.md`, pure Markdown conventions, custom parser | YAML blocks inside Markdown (cleaner nested lists, two syntaxes); one file per item with frontmatter (content spread over many files); content in a `.ts` file (the brief's first idea) | One readable file that a non-developer can edit; parser demonstrates the data-driven pattern | Parser grows past ~300 lines or nesting gets awkward -> switch to YAML blocks |
| 3 | Parse at build time in a Vite plugin, validate with Zod | Parse in the browser at runtime | Errors fail `npm run dev` / build with line numbers instead of breaking the live site; parser code not shipped to visitors; no loading state | - |
| 4 | Thin model layer: types + `src/data/*` accessors, functional components, section registry | Content-holding `data/*.ts` files generated on disk (two copies of the truth) | One source of content; components never touch the parser | - |
| 5 | Hash router (react-router v7) | Browser router + 404.html redirect trick | Pages cannot rewrite unknown paths; hash routing keeps deep links working with no hacks | Moving to a host with rewrites |
| 6 | Tailwind 4 + shadcn/ui (Base UI, Nova) + tw-animate-css + lucide-react | CSS Modules + custom properties (less tooling, more hand-written CSS); Material UI (heavy, Material look) | Owner's standard stack; theme lives in one CSS file | - |
| 7 | Light and dark themes via a ThemeProvider (context + `useThemeMode`), saved choice -> system preference -> toggle | Dark-only (owner's usual stack) | Brief asks for both; recruiters read in bright rooms | - |
| 8 | Navy blue accent | Teal/green | Owner's choice | - |
| 9 | Geist Variable (text) + Geist Mono Variable (tags), self-hosted via Fontsource | Cinzel headings (decorative, clashes with the engineering-notebook brief); Google Fonts (tracking request) | Matches brief, same family as owner's stack, no third-party requests | - |
| 10 | Motion installed now, used in the hero-video phase | No animation library (brief) | Owner plans a scroll-scrubbed hero video | If the video is dropped, remove Motion |
| 11 | Left out: TanStack Query, Zustand, any backend, contact form, analytics | Owner's standard stack includes Query and Zustand | No server data and no shared state; privacy promise | Real need appears |
| 12 | Vitest for parser, schemas and copy rules; oxlint (Vite default) + Prettier; CI runs lint -> test -> build before deploy | No tests | Copy-rule test protects the brief's voice rules on every edit | - |
| 13 | Work on `main`, one commit per section; push = deploy | Feature branches + PRs | Solo project, every section reviewed live in dev first | Collaborators join |
| 14 | Public repo holds only publishable content; brief kept in git-ignored `private/` | Brief in repo | Free user Pages site must be public; brief has "never show" lists | - |
| 15 | No custom domain; site stays at elucktron.github.io | Custom domain | Not needed | Sharing widely |
