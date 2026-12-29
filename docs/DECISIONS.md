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
| 29 | CV download, hidden by the build until the PDF exists (since row 47 on the CV page) | Always-on link | A broken download link looks careless | CV contents change: re-check for personal data |

## Second redesign (27 Nov 2026)

| # | Decision | Rejected | Why | Revisit when |
|---|---|---|---|---|
| 30 | Menu: News, Projects, Education, Experience; About page removed, its content on Home | About as a page | Owner: everything about me belongs on the landing page | - |
| 31 | Home: "How I got here" as an interactive neural network (`# Network`); redrawn in 54 | Plain about text only | Owner asked for a neural-network design; it matches the CV/DL direction | - |
| 32 | News genome vertical on desktop too, events alternating sides | Horizontal scrolling helix | Owner's request; no sideways scrolling | - |
| 33 | Experience as a git graph (roles = branches, start/end in data) | Metro map, Gantt lanes | Owner's pick; shows overlapping roles and fits a developer | - |
| 34 | Education as bookshelves (degree = shelf, course = book) | Circuit-board tree, neural network, constellation | Owner's pick; different from the genome and the git graph | - |
| 35 | `.tmp` reminders for missing assets, git-ignored | Only a README list | Owner wanted to see exactly which files to add and how to name them | - |
| 36 | Page titles hidden (screen readers and tab title only); short text centred | Visible h1 per page | Owner: the menu already shows the page | - |
| 37 | Education cases in fixed wood colours (frame, back, boards, brass plate) | Theme-coloured shelves | Owner wanted real-looking bookcases; wood should look like wood in both themes | - |
| 38 | Courses newest first in userdata.md; books shown in file order | Reversing in code | Owner adds new courses at the top | - |
| 39 | Opening a book: Motion shared-layout flight + CSS 3D cover turn, dialog semantics | Inline panel under the shelf | Owner found the box opening abrupt | - |
| 40 | Pages other than Home lazy-loaded | One bundle | Motion is only needed on Education; home loads 54 KB less | - |

## Glass redesign (24 Dec 2026)

| # | Decision | Rejected | Why | Revisit when |
|---|---|---|---|---|
| 41 | One idea for the look: the site is what a robot sees. Depth colours, gold detection frames, glass panels (docs/DESIGN.md) | Generic glassmorphism | Owner wanted something special that says autonomous systems at first sight | - |
| 42 | Hubot Sans headings, Mona Sans body, Martian Mono data; the zero and the capital I come from Mona Sans | Source Serif 4 and Geist (decision 17) | Owner asked for different fonts; Hubot's only zero is slashed and its I has serifs | - |
| 43 | Hero: simulated LiDAR scan with real RANSAC in raw WebGL, loaded after first paint | Hero video | It shows the coursework itself and costs 10 KB instead of megabytes | - |
| 44 | Data in JSON sources next to userdata.md, each with a Zod schema and copy rules | Everything in one Markdown file | courses.json is generated elsewhere and must stay replaceable (`npm run sync:courses`) | - |
| 45 | Globe written on three.js directly | three-globe | 146 KB instead of 525 KB gzip, and full control of the look | - |
| 46 | Globe has two modes; connections are numbers only; a country may carry a short story card | Three modes; names | Owner's choice; other people's names are private | - |
| 47 | All three CV versions are pages built from `content/cvs.json`, printed to one A4 PDF each by `npm run cv:pdf` | PDFs made by hand | One set of facts, one look, and a test catches an outdated PDF | - |
| 48 | LinkedIn content copied by hand into linkedin.json; the raw extract stays in private/ | Live embed or scraping | No third-party requests, no tracking | New posts |
| 49 | 3D reconstructions shown as point clouds from my own assignment output; photos without EXIF | Course datasets | Only my own work may be published; phone photos hold GPS positions | - |
| 50 | Hackathon certificates shown as web images with other people's signatures blurred; the PDFs stay in private/ | The PDF files as downloads | They prove the results, and signatures do not belong on a public site | - |
| 51 | Code in layers with one import direction (list in CLAUDE.md), guarded by `tests/layers.test.ts`; logic that joins content lives in `src/lib/models/` | Data accessors importing page folders; a lint plugin for boundaries | Every file has one obvious place, and a test needs no new dependency | - |
| 52 | CV sheets in one column, months in every job date, plain section names | The two-column sheet | Applicant tracking systems read straight across the page and mixed the columns | - |
| 53 | The globe spins like a real one: flicks add speed, air drag and bearing friction slow it down, a press catches it. The wheel zooms only when the scroll began on the globe and there is zoom left | Ctrl + scroll to zoom; a wheel that always zooms | Fun to play with, and nobody gets stuck while scrolling down the page | - |
| 54 | "How I got here" in four steps: where I started, what I learned, what a robot needs, one robot whose parts are those needs | Three columns ending in one vague node; a drone or a rover as the end | Every line can be explained, and each need has its own part on the robot | - |
| 55 | Projects lists the featured ones and those with a video; the small exercises wait behind "Show more". Search and filters cover all | All twenty in one grid | The exercises diluted the good work for hiring managers | - |
| 56 | Courses closest to the job search are starred and stand first (`starred` in `education.json`). The closed Sadra cabinet was removed by decision 65 | All shelves open, by semester | The first look must show the courses that matter | - |
| 57 | News keeps honest date order; weight comes from size (`major` in `# Timeline`) | Moving important events to the top | A timeline that is out of order cannot be trusted | - |
| 58 | Covers and drawings as WebP up to 1600 px, demo videos up to 1600 px wide at CRF 29; the share card is a photo of the hero (`profile/share.jpg`) | Full-size JPEG and 1920 px video | Half the bytes with no visible difference; Projects took 5 s on a slow phone | - |
| 59 | References page: excerpts from recommendation letters in cards, signed letters on request | Publishing the PDFs with the signature hidden | The files hold signatures, phone numbers, emails and a student code; quotes say the same without them | - |
| 60 | Home order: hero, work, awards, How I got here, What I work with, About me; two buttons (All news, LinkedIn) instead of the latest posts | The person first, then the work; three post cards | Owner's choice: proof first. The posts are in News already | 24 Dec 2026 |
| 61 | CV order: Deep learning (the default), SaaS / Full-stack, General | General first | Owner's direction is applied AI | - |
| 62 | Icon: a camera lens whose iris is a neural network; browser tabs get a simpler drawing with the same gold core and three nodes | One drawing for all sizes | The lens turns to mush at 16 px. Source of the large one: `scripts/icons/lens.svg` | - |
| 63 | The header has its own dense tint (`glass-bar`); in the network a click keeps a node, a second click lets it go, and focus alone selects nothing | One tint for all glass; selecting on hover and focus | White pages under the dark bar hid the menu; the links in the answer could not be reached | 24 Dec 2026 |
| 64 | News on phones: the helix is a still picture (`HelixPicture`), painted with the text; tablet and desktop keep the turning canvas | A canvas that pauses while scrolling (tried first: an iPhone still showed an empty page on quick swipes) | Likely cause, not proven on a device: a canvas as tall as the list puts itself and all the text over it in extra layers, too much to paint in time | 24 Dec 2026 |
| 65 | Every bookcase is open, the Sadra one too. Books are deep dyed colours with a cloth grain and gilt rules (`dye` in `bookColors.ts`); the case is walnut with grain, rails and boards that show their top | A closed wooden cabinet for the oldest shelf; colours pulled 40% towards grey | Owner wanted all shelves alike, and found the books grey and flat | 27 Dec 2026 |
| 66 | Project videos are files of our own; YouTube links are refused by the build | A YouTube player that loads after a click | No project used it, and a click would have shown the visitor's IP address to Google without saying so | 29 Dec 2026 |
