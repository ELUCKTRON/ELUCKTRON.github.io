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

## Redesign (27 Nov 2026)

| # | Decision | Rejected | Why | Revisit when |
|---|---|---|---|---|
| 16 | Dark-first navy-black theme, light on the toggle | Light/dark following the system (decision 7) | Owner found the first design template-like; references (busybox.io, edolus.com) are dark and sparse | - |
| 17 | Source Serif 4 headings, Geist body, Geist Mono labels | Geist everywhere | A serif heading moves the site away from the common template look | - |
| 18 | Home page photo-led (direction B); project pages real-work-first (direction C) | Typeset document only (A) | Owner's choice per page type | - |
| 19 | Removed numbered menu, grid background, trophy pills, button icons, decorative point cloud | Keeping them | Default moves that read as generated | - |
| 20 | News section: genome timeline. Canvas helix of code characters, events as coloured rungs; kind = colour + shape; horizontal on desktop (newest left), vertical list on phones | A plain vertical timeline; a preloader with a counter | Owner wanted an interactive genome-style timeline; a fake loading counter only delays visitors | - |
| 21 | `# Timeline` collection replaces `# Now`; Experience stays as a list | Timeline replacing Experience too | Recruiters look for a plain work history | - |
| 22 | `# Coursework` collection; courses without details listed by name only | Placeholder cards | Brief: show only real work; no claims about model training | Course details arrive |
| 23 | Images in `public/assets/`, paths validated, missing files listed by dev/build and shown as an empty frame | Hard-coded imports | Owner adds images later without touching code | - |

## Pages (27 Nov 2026)

| # | Decision | Rejected | Why | Revisit when |
|---|---|---|---|---|
| 24 | Separate pages (Home, News, Projects, Experience, Education, About) from `# Pages` | One long page with section scrolling | Owner found the long page boring; Back from a detail page lost the list position | - |
| 25 | Back = history back (`useBack`), fallback to the list when opened directly; no global smooth scroll | Back as a link to the list | A link is a new navigation, so the scroll position is lost | - |
| 26 | Removed Hackathons, Skills and Contact sections; Recognition moved to About | Keeping them | Hackathons live in News; contact is on Home and in the footer | - |
| 27 | News genes: hover/focus preview card beside the gene, click opens the event (hackathon page or event page) | Details panel under the helix | Owner's request; keeps the helix the focus | - |
| 28 | Education as a circuit-board tree; # Coursework entries point to their degree by slug | Separate Coursework section; a second genome | Owner wanted all studies in one vertical tree, distinct from the genome | - |
| 29 | CV download under the photo, hidden by the build until the PDF exists | Always-on link | A broken download link looks careless | CV contents change: re-check for personal data |

## Second redesign (27 Nov 2026)

| # | Decision | Rejected | Why | Revisit when |
|---|---|---|---|---|
| 30 | Menu: News, Projects, Education, Experience; About page removed, its content on Home | About as a page | Owner: everything about me belongs on the landing page | - |
| 31 | Home: "How I got here" as an interactive neural network (`# Network`), wording only from the brief | Plain about text only | Owner asked for a neural-network design; it matches the CV/DL direction | - |
| 32 | News genome vertical on desktop too, events alternating sides | Horizontal scrolling helix | Owner's request; no sideways scrolling | - |
| 33 | Experience as a git graph (roles = branches, start/end in data) | Metro map, Gantt lanes | Owner's pick; shows overlapping roles and fits a developer | - |
| 34 | Education as bookshelves (degree = shelf, course = book) | Circuit-board tree, neural network, constellation | Owner's pick; different from the genome and the git graph | - |
| 35 | `.tmp` reminders for missing assets, git-ignored | Only a README list | Owner wanted to see exactly which files to add and how to name them | - |
| 36 | Page titles hidden (screen readers and tab title only); short text centred | Visible h1 per page | Owner: the menu already shows the page | - |
| 37 | Education cases in fixed wood colours (frame, back, boards, brass plate) | Theme-coloured shelves | Owner wanted real-looking bookcases; wood should look like wood in both themes | - |
| 38 | Courses newest first in userdata.md; books shown in file order | Reversing in code | Owner adds new courses at the top | - |
| 39 | Opening a book: Motion shared-layout flight + CSS 3D cover turn, dialog semantics | Inline panel under the shelf | Owner found the box opening abrupt | - |
| 40 | Pages other than Home lazy-loaded | One bundle | Motion is only needed on Education; home loads 54 KB less | - |
