<!--
  userdata.md: the only file to edit when site content changes.

  Format
    # Collection        Pages, Profile, Timeline, Hackathons, Projects, Coursework,
                        Experience, Education, Recognition
    ## Item title       one entry
    - key: value        a field. Some keys take a comma list, some can repeat.
    ### Block          a list ("- " lines) or paragraphs, depending on the block
    - link: Label | https://...    targets: https://, mailto:, /page
    - draft: true       hides the entry
    - todo: ...         a note for me, never shown

  Mistakes stop `npm run dev` and `npm run build` with the line number.
  Copy rules: no em-dashes, no banned words (see src/lib/content/copyRules.ts).
-->

# Pages

<!--
  The site's pages, in menu order. key: home | news | projects | education | experience.
  nav: false keeps a page out of the menu. intro: optional lead line under the page title.
-->

## Home
- key: home
- nav: false

## News
- key: news
- intro: What I'm doing now and what came before, newest first.

## Projects
- key: projects

## Education
- key: education
- intro: Everything I have studied so far, newest first.

## Experience

<!--
  Shown as a git graph: each role is a branch from start to end; no end = still going.
  - period: text visitors see; start / end: YYYY or YYYY-MM (they place the branch)
  - endLabel: optional text for the merge line instead of the end date
  - kind: work | study | course | hackathon | life (branch colour, default work)
-->
- key: experience

# Profile

## Saeed Khanloo
- fullName: Saeed Fathallah KhanlooBrise
- photo: profile/photo.jpg
- photoAlt: Portrait of Saeed Khanloo
- cv: cv/saeed-khanloo-cv.pdf
- location: Budapest, Hungary
- headline: Moving into applied AI, and toward robots that learn how the world works.
- summary: Full-stack developer, backend-leaning. MSc student in Autonomous Systems and
  Intelligent Robots (EIT Digital: ELTE Budapest and KTH Stockholm).
- highlight: 1st place, EIT Food Challenge Labs 2026
- highlight: 2nd place, EIT Water CLICK BLUE 2026
- availability: Budapest. Open to part-time R&D, computer vision and applied AI work.
- email: saeedkhanloo@yahoo.com
- link: GitHub | https://github.com/ELUCKTRON
- link: LinkedIn | https://www.linkedin.com/in/saeedkhanloo
- link: Email | mailto:saeedkhanloo@yahoo.com

### About
I'm moving into applied AI: building AI into applications people use every day, at home, at
work and on the move. The step after that is embodied AI. I want to build robots that learn a
model of their surroundings from their own experience, imagine what might happen next and how
likely it is, and pick the safest response before anything happens. The research field is world
models and model-based reinforcement learning. I haven't built one yet; it's the direction my
master's is pointed at.

This term I've been fitting planes and spheres to point clouds with RANSAC, calibrating cameras
and working through stereo geometry, which is where a robot's 3D picture of the world starts.
Next semester I take Deep Reinforcement Learning and Intelligent Mobile Robots. In November I
designed an on-device camera pipeline for a fridge, and our team took 1st place with it at EIT
Food Challenge Labs in Budapest.

What I already do well is build applications front to back, leaning toward the backend: data
models, APIs, the parts that have to be correct. I finished my Computer Science BSc at ELTE in
July 2026 with a 4.73/5.00 average, and I'm now in the EIT Digital master's in Autonomous
Systems and Intelligent Robots, on a full scholarship.

I came to software later than most. Before this I ran my own café in Tehran for five years,
hiring and training a team of more than ten, and I spent six years teaching blockchain
fundamentals and wallet security to beginners. Both taught me to explain things clearly and to
make decisions that have a real cost.

### Contact
I'm looking for part-time work in Budapest, up to 30 hours a week, in person or hybrid: R&D,
applied AI, computer vision, automation, autonomous systems, simulation or lab work. Email is
the fastest way to reach me.

# Network

<!--
  The "how I got here" network on the landing page: input -> hidden -> output.
  - layer: input | hidden | output
  - short: the label drawn next to the node (keep it short)
  - feeds: comma list of node titles in the next layer
  - link: optional page to open on click, e.g. Education | /education
-->

## MSc Autonomous Systems and Intelligent Robots
- short: MSc AUSIR
- layer: input
- period: 2026 to now
- detail: EIT Digital Master School: ELTE Budapest, then KTH Stockholm, on a full scholarship.
- feeds: 3D vision geometry
- link: Education | /education

## BSc Computer Science
- short: BSc CS
- layer: input
- period: 2023 to 2026
- detail: ELTE, 4.73/5.00, taught in English. My thesis, What2Wear, was graded 5/5.
- feeds: Correct backends
- link: Education | /education

## Blockchain educator
- short: Educator
- layer: input
- period: 2017 to 2023
- detail: Six years teaching blockchain fundamentals and wallet security to beginners.
- feeds: Explaining things clearly, Decisions with a real cost
- link: Experience | /experience

## Amore Café
- short: Amore Café
- layer: input
- period: 2015 to 2020
- detail: I ran my own café in Tehran for five years, hiring and training a team of more than ten.
- feeds: Explaining things clearly, Decisions with a real cost
- link: Experience | /experience

## 3D vision geometry
- short: 3D geometry
- layer: hidden
- detail: This term: fitting planes and spheres to point clouds with RANSAC, calibrating cameras
  and working through stereo geometry.
- feeds: Applied AI and world models
- link: Education | /education

## Correct backends
- short: Correct backends
- layer: hidden
- detail: What I already do well: applications front to back, leaning toward the backend. Data
  models, APIs, the parts that have to be correct.
- feeds: Applied AI and world models
- link: Projects | /projects

## Explaining things clearly
- short: Explaining
- layer: hidden
- detail: Running a café and teaching beginners both taught me to explain things clearly.
- feeds: Applied AI and world models

## Decisions with a real cost
- short: Real decisions
- layer: hidden
- detail: Both also taught me to make decisions that have a real cost.
- feeds: Applied AI and world models

## Applied AI and world models
- short: AI + world models
- layer: output
- detail: Where I'm heading: AI applications for everyday life first, then robots that learn
  their own model of the world and plan for what might happen next.
- link: News | /news

# Timeline

<!--
  The News section (the genome). Newest first, sorted by date automatically.
  - date: YYYY, YYYY-MM or YYYY-MM-DD (sort key)
  - dateLabel: optional text shown instead of the date, e.g. Autumn 2026
  - kind: study | course | work | hackathon | life (sets colour and shape)
  - upcoming: true for things that have not started yet
  - image: path inside public/assets/ (optional); imageAlt: describes it
  - hackathon: <slug> or project: <slug> links the event to its page
  ### Description is required.
-->

## Next semester
- date: 2027-02
- dateLabel: Spring 2027
- kind: course
- upcoming: true

### Description
Deep Reinforcement Learning, Intelligent Mobile Robots, and Image and Video Processing.

## Planning the first FridgeMate prototype
- date: 2026-11-27
- dateLabel: Now
- kind: hackathon
- hackathon: fridgemate

### Description
After the EIT Food win I'm planning the first hardware prototype of FridgeMate. Nothing
physical exists yet.

## EIT Water CLICK BLUE: 2nd place
- date: 2026-11-24
- dateLabel: November 2026
- kind: hackathon
- hackathon: blupest
- image: timeline/eit-water-click-blue.jpg
- imageAlt: Final pitch of EIT Water CLICK BLUE 2026 at TU Wien

### Description
Final pitch at TU Wien in Vienna. Our team placed 2nd with BluPest, a community-run green
floating space on Danube pontoons in Budapest. I made the canvas and the business plan.

## EIT Food Challenge Labs Hungary: 1st place
- date: 2026-11
- dateLabel: November 2026
- kind: hackathon
- hackathon: fridgemate
- image: timeline/eit-food-challenge-labs.jpg
- imageAlt: EIT Food Challenge Labs Hungary 2026 in Budapest

### Description
Our team took 1st place with FridgeMate, a clip-on camera for any fridge. I designed the device
and the two-stage on-device camera pipeline.

## 3D Computer Vision
- date: 2026-10
- dateLabel: Autumn 2026
- kind: course
- image: timeline/3d-computer-vision.jpg
- imageAlt: 3D Computer Vision course at ELTE

### Description
Fitting planes and spheres to point clouds with RANSAC, calibrating cameras and working through
stereo geometry.

## Deep Network Development
- date: 2026-10
- dateLabel: Autumn 2026
- kind: course

### Description
Taken as an extra course in my first master's semester.

## Demonstrator, Applications of Discrete Models
- date: 2026-09-15
- dateLabel: Autumn 2026
- kind: work

### Description
I support students in the practice sessions of a course I took myself, at ELTE Faculty of
Informatics.

## Started the MSc in Autonomous Systems and Intelligent Robots
- date: 2026-09
- kind: study
- image: timeline/msc-start.jpg
- imageAlt: ELTE Faculty of Informatics in Budapest

### Description
EIT Digital Master School, double degree: first year at ELTE Budapest, second year at KTH
Stockholm. Full tuition scholarship. Semester 1: 3D Computer Vision, Principles of Artificial
Intelligence, Deep Network Development, Introduction to Vehicles and Sensors, I&E Basics and
Business Development Lab I.

## Finished the BSc in Computer Science
- date: 2026-07
- kind: study
- project: what2wear
- image: timeline/bsc-graduation.jpg
- imageAlt: BSc graduation at ELTE

### Description
ELTE, 4.73/5.00, classification excellent. My thesis, What2Wear, was graded 5/5.

## Part-time developer, ELTE Cybersecurity Lab
- date: 2026-06
- dateLabel: 2026
- kind: work

### Description
Continued paid work for the lab after my internship.

## Software development intern, ELTE Cybersecurity Lab
- date: 2026-03
- dateLabel: Mar to May 2026
- kind: work
- project: elte-cybersec-portal
- image: projects/elte-cybersec-portal/cover.jpg
- imageAlt: The ELTE Cybersecurity Lab portal home page

### Description
Built and deployed the lab's public portal with Dr. Mohammed Alshawki: nine pages, a Markdown
parser that turns repository READMEs into walkthroughs, and CI/CD to GitHub Pages.

## What2Wear, my BSc thesis
- date: 2025-12
- dateLabel: Dec 2025 to Mar 2026
- kind: study
- project: what2wear
- image: timeline/what2wear.jpg
- imageAlt: What2Wear outfit suggestion screen

### Description
An app that suggests outfits from your own wardrobe based on the weather and the day. The model
proposes, the code validates: every AI call is checked against a strict schema.

## Arena Battle Sim
- date: 2024-11
- kind: study
- project: arena-battle-sim

### Description
A real-time arena simulation in Java where every character runs on its own schedule.

## Started the BSc in Computer Science
- date: 2023-09
- kind: study

### Description
Eötvös Loránd University in Budapest, taught in English. 180 credits in six semesters, on
time.

## Blockchain technology educator
- date: 2017
- dateLabel: 2017 to 2023
- kind: work

### Description
Taught blockchain fundamentals, self-custody wallet security and practical risk management,
one-to-one and in groups.

## Amore Café, Tehran
- date: 2015
- dateLabel: 2015 to 2020
- kind: life
- image: timeline/amore-cafe.jpg
- imageAlt: Amore Café in Tehran

### Description
Founded and ran my own café for five years. Hired and trained a team of 10+, handled suppliers,
inventory and budget, and grew its Instagram to 13.5K followers. It closed in March 2020 when
COVID shut hospitality down.

## Associate degree, Electrical Technology (Power)
- date: 2011
- dateLabel: 2011 to 2014
- kind: study

### Description
Sadra University, Tehran.

# Hackathons

## EIT Food Challenge Labs Hungary 2026
- slug: fridgemate
- result: 1st place
- rank: 1
- project: FridgeMate
- projectNote: working name
- status: designed
- date: November 2026
- place: Budapest
- todo: confirm the hackathon day (14 Nov) before adding it to the schedule
- schedule: Online opening: 11 November 2026
- schedule: Hackathon day: November 2026, Budapest
- organisers: EIT Food, PANNON Pro Innovation Services, Klímainnovációs Közösség (Climate
  Innovation Community)
- partners: Campden BRI Hungary
- team: Saeed Khanloo, Konstantin Sereda, Simone Mattioli
- oneLiner: A clip-on camera that logs what goes in and out of any fridge and suggests meals
  that use the food expiring soonest.
- image: projects/fridgemate/pipeline.jpg
- imageAlt: Diagram of the two-stage on-device camera pipeline

### Problem
Households forget food at the back of ordinary fridges and throw it away. Smart fridges that
track food cost around £3,000 or more. When we checked the market on the day, we found no
retrofit fridge camera on sale that tracked items going in and out.

### My part
- Picked the hardware: an ESP32-S3 with a camera and a rechargeable battery.
- Put the camera on top of the fridge looking down at the door opening, so it fits any fridge.
- Designed a two-stage on-device pipeline. While the door is open, cheap motion tracking
  decides whether an item goes in or out and keeps one or two sharp frames. After the door
  closes, a small int8 classifier labels them. I went this way because YOLO11n takes 6 to 26
  seconds per frame on the ESP32-S3, far too slow to run live.
- Planned the model path: train in PyTorch, export to ONNX, quantise to int8 with ESP-PPQ,
  deploy with ESP-DL. Upgrade path: an ESP32-P4 with a hardware accelerator.
- Kept AI out of the backend at runtime: a database and API, lookup tables for shelf life and
  nutrition, and rule-based recipes ranked by expiry. The model is retrained offline and pushed
  over the air.
- Privacy: no video leaves the device. Only the item, in or out, and the time.
- Set the app design rules (light mode, green with red accents, items added automatically with
  no scanning or typing) and rejected two visual versions that didn't meet them.

### Team work
- Problem research and a competitor benchmark.
- The business model: Business Model Canvas, unit economics, Porter's Five Forces, STEEPLE,
  SWOT, sustainability and a roadmap.
- Patent and freedom-to-operate notes.
- A 5-slide pitch deck, app screen designs and a clickable web demo with a QR code.
- The pitch.

### Estimates
- Device: about €49.
- Subscription: €5 a month.
- Hardware cost: about $35.
- Break-even: about 2,800 paying subscribers.

### Honest limits
- No device has been built and recognition accuracy isn't proven.
- Battery life, how opening the door wakes a camera mounted on top, hands covering items, and
  items in the door bins are all unsolved.
- The pilot and the willingness-to-pay test haven't happened yet.

### AI assistance
Much of the research, the documents and the clickable demo were made with Claude's help. The
demo simulates the camera. My own work was the device and pipeline design above.

## EIT Water CLICK BLUE 2026
- slug: blupest
- image: projects/blupest/canvas.jpg
- imageAlt: The BluPest CLICK BLUE canvas
- result: 2nd place
- rank: 2
- project: BluPest
- status: concept
- date: November 2026
- place: Budapest and Vienna
- schedule: Workshop: 9 to 10 November 2026, ELTE Budapest
- schedule: Final pitch: 24 November 2026, TU Wien, Vienna
- organisers: EIT Water
- team: Saeed Khanloo, Simone Mattioli, Andreas Herzinger
- oneLiner: A community-run green floating space on existing Danube pontoons in Budapest, for
  sport, rest and learning, with planted modules that also catch floating litter.
- todo: add the canvas image if it becomes public

### Problem
Few people use or look after the Budapest Danube banks, so litter builds up and washes back
into the river.

### My part
- Made the A3 CLICK BLUE Canvas and the business plan document.
- Took the riverbank photo used on the canvas.
- Raised the point that there are very few "blue jobs" on the river, from my own observation.
- Recorded a video presenting the idea to Budapest residents and collecting their reactions.

### Team work
- Photovoice images.
- The canvas (SHOWeD and DPSIR).
- A non-profit business plan with a three-step rollout and cost estimates.
- The slogan "Our river. Our life."
- A 3-minute pitch in Vienna.

### Concept elements
- Floating wetlands.
- A floating boom and catch basin.
- Recycled-plastic hexagon modules.
- HDPE floating modules.

### Honest limits
- Concept only.
- Nothing was checked with the water authority or suppliers.
- Costs are estimates without quotes.
- The noise level at the site wasn't measured.

### AI assistance
The canvas and business plan were made with Claude's help.

# Projects

<!--
  featured: true -> marked Featured and listed first. coursework: true -> a course assignment;
  left out, it is applied work (thesis, internship). Both are filters on the Projects page.
  languages: what it is written in.
  languages and stack become the filter tags on the Projects page.
  video: optional, on the detail page: a .mp4/.webm in public/assets/ (under 50 MB) or a
    YouTube link (loads only when played). videoPoster: optional thumbnail, else the image.
-->

## What2Wear
- slug: what2wear
- languages: TypeScript, Python, SQL
- video: projects/what2wear/demo.mp4
- subtitle: AI outfit recommendation app
- status: built
- featured: true
- period: Dec 2025 to Mar 2026
- context: BSc thesis, graded 5/5. Supervisor: Dr. Győző Horváth.
- oneLiner: Suggests outfits from your own wardrobe based on the weather and what you're doing
  that day.
- stack: React, TypeScript, FastAPI, Python, PostgreSQL, SQLAlchemy, Docker Compose, MinIO,
  OpenAI API, Open-Meteo API, JWT (python-jose), Argon2, rembg
- repoNote: The repository is private while I develop it into a product.
- image: projects/what2wear/cover.jpg
- imageAlt: What2Wear screens and architecture diagram

### What I built
- Two AI features. Classification: upload a photo, the model reads the clothing attributes, the
  image is background-removed with rembg and compressed before storage in MinIO. Suggestion:
  give an occasion and the weather, the model proposes outfits from items you actually own.
- The model proposes, the code validates. Every AI call uses structured JSON with strict schema
  validation before anything reaches the user.
- Token budgeting. The wardrobe is stored as structured data, not images, so before each call I filter it
  down to items that fit the weather and occasion and send that small JSON payload instead of
  the whole wardrobe.
- PostgreSQL advisory locks to stop multiple server workers from racing on startup
  initialisation. It now runs once cleanly instead of colliding.
- Indexes chosen by reading the queries the app actually runs and checking plans with EXPLAIN
  ANALYZE, not by guessing.
- JWT sessions with Argon2 password hashing.
- One `docker compose up` brings up client, server, PostgreSQL and MinIO.
- 107-page written documentation.

### Honest note
Not everything is perfect: the dev secrets still live in the compose file. Production would
move them out.

## ELTE Cybersecurity Lab Portal
- slug: elte-cybersec-portal
- languages: TypeScript
- video: projects/elte-cybersec-portal/demo.mp4
- subtitle: Internship project
- status: built
- featured: true
- period: Mar to May 2026
- context: ELTE Faculty of Informatics. Supervisor: Dr. Mohammed Alshawki.
- oneLiner: The lab's public website, built so a visitor can learn from it instead of reading a
  list of repository names.
- stack: React, TypeScript, Vite, Material UI, React Router, GitHub Actions, GitHub Pages, SVG
- link: Live site | https://elte-cybersec.github.io
- image: projects/elte-cybersec-portal/cover.jpg
- imageAlt: The ELTE Cybersecurity Lab portal home page

### What I built
- Nine pages plus a companion GitHub organisation landing page.
- A structured Markdown parser that turns each repository's README into a course-like
  walkthrough with its own sidebar and chapter navigation.
- Fully data-driven: every page reads from one typed TypeScript file, so the lab adds people,
  publications or projects without a developer. A component registry binds data entries to
  their React visuals, with a fallback so a missing key never breaks a page.
- Interactive pieces drawn as SVG in React so they scale and follow light and dark themes: a
  clickable research honeycomb, an orbit-style project graph, a role grid, a classical cipher
  playground and a small cybersecurity game.
- CI/CD with GitHub Actions. Pages can't rewrite unknown paths, so I used hash routing to keep
  deep links working without a server.
- Full documentation in LaTeX: user walkthrough, architecture decisions, the parser, and the
  gaps left for whoever continues it.

## Arena Battle Sim
- slug: arena-battle-sim
- coursework: true
- languages: Java
- video: projects/arena-battle-sim/demo.mp4
- image: projects/arena-battle-sim/cover.png
- imageAlt: Arena Battle Sim running in a Swing window
- subtitle: Java concurrency
- status: built
- featured: true
- period: Nov 2024
- context: Solo project.
- oneLiner: A real-time arena simulation where every character runs on its own schedule.
- stack: Java, Swing, ScheduledThreadPoolExecutor, Flow API
- link: Code on GitHub | https://github.com/ELUCKTRON/gui-arena-simulator-univerity

### What I built
- Every character runs on its own schedule through a ScheduledThreadPoolExecutor.
- Shared arena state stays correct through synchronisation and volatile flags.
- Orcs, dragons and a main hero fight in factions, or everyone against everyone in
  free-for-all mode; all combat values are tuned in one config file.
- Battle events are published to the Swing UI over Java's Flow API (reactive streams), with
  updates marshalled onto the event dispatch thread.

## Process Simulation with IPC
- slug: process-simulation-ipc
- coursework: true
- languages: C
- video: projects/process-simulation-ipc/demo.mp4
- image: projects/process-simulation-ipc/cover.jpg
- imageAlt: Terminal output of the two processes exchanging messages
- subtitle: C on Linux
- period: Autumn 2024
- status: built
- featured: true
- context: Solo project, Operating Systems course at ELTE. The story: an Easter Bunny King
  contest, where each contestant is a child process.
- oneLiner: A CLI program where two processes coordinate over pipes with a request and
  acknowledge handshake.
- stack: C, POSIX (fork, pipes, signals)
- link: Code on GitHub | https://github.com/ELUCKTRON/cli-c-bunny-king-election-university

### What I built
- Two processes created by fork(), coordinating over a pair of pipes with a request and
  acknowledge handshake.
- Startup is synchronised with SIGTERM and pause(), and children are reaped with wait().
- State is file-based and memory is managed by hand.

## Learning Management System
- slug: learning-management-system
- coursework: true
- image: projects/learning-management-system/cover.jpg
- imageAlt: Learning Management System: a course page in the Laravel app
- languages: PHP
- video: projects/learning-management-system/demo.mp4
- status: built
- subtitle: Laravel web app
- period: Spring 2025
- context: Web Programming coursework at ELTE, semester 4.
- oneLiner: Teacher and student roles, subjects, tasks, submissions and grading, with auth,
  validation and seeding.
- stack: Laravel, Blade, SQLite, Tailwind
- link: Code on GitHub | https://github.com/ELUCKTRON/web-laravel-learning-management-system-university

### What I built
- Teachers create subjects and tasks, then grade the solutions students hand in.
- Students take subjects, see their tasks, submit solutions and read their grades.
- Sign up, login, password reset and profile editing.

## Family Budget Tracker
- slug: family-budget-tracker
- coursework: true
- image: projects/family-budget-tracker/cover.jpg
- imageAlt: Family Budget Tracker: income and expense entries with live totals
- languages: TypeScript, PHP
- video: projects/family-budget-tracker/demo.mp4
- status: built
- subtitle: React and Laravel web app
- period: Spring 2025
- context: Web Programming coursework at ELTE, semester 4.
- oneLiner: Categorised income and expenses with live summaries and full create and edit flows.
- stack: React, TypeScript, Vite, Laravel REST API, SQLite
- link: Code on GitHub | https://github.com/ELUCKTRON/web-react-laravel-family-budget--university

### What I built
- A React single-page client over a Laravel REST API with SQLite.
- Positive amounts count as income and negative ones as expenses; the home page totals both.
- Add and edit forms that return to the budget list, plus light and dark mode.

## Labyrinth
- slug: labyrinth
- coursework: true
- image: projects/labyrinth/cover.jpg
- imageAlt: Labyrinth: the maze game with its moving hazard
- languages: Java
- video: projects/labyrinth/demo.mp4
- status: built
- subtitle: Java Swing game
- period: Autumn 2024
- context: Programming Technology coursework at ELTE, semester 3.
- oneLiner: A maze-escape game with a randomly moving hazard, limited visibility, high scores
  over JDBC, Javadoc and unit tests.
- stack: Java, Swing, JDBC, JUnit, Javadoc
- link: Code on GitHub | https://github.com/ELUCKTRON/gui-java-labyrinth-university

### What I built
- Each maze is generated by backtracking over a grid graph, so every level is new.
- A monster moves in straight lines and turns at walls; it catches you from a neighbouring tile.
- You see only three tiles around you. Your score is saved to a database over JDBC when you
  are caught.

## iCarRental
- slug: icarental
- coursework: true
- image: projects/icarental/cover.jpg
- imageAlt: iCarRental: the car list with filters
- languages: PHP, JavaScript
- subtitle: Car rental web app
- status: built
- period: Autumn 2024
- context: Web Programming coursework at ELTE, semester 3.
- oneLiner: Car rental in plain PHP: accounts, bookings over AJAX, and an admin panel to add and edit cars with photos.
- stack: HTML, CSS, AJAX
- link: Code on GitHub | https://github.com/ELUCKTRON/web-php-icarental-university
## Hunting
- slug: hunting-game
- coursework: true
- languages: Java
- subtitle: Two-player board game
- status: built
- period: Autumn 2024
- context: Programming Technology coursework at ELTE, semester 3.
- oneLiner: A fugitive in the centre and four hunters in the corners; the hunters must trap the fugitive within 4n turns.
- stack: Swing
- link: Code on GitHub | https://github.com/ELUCKTRON/gui-java-hunting-university
## Smart Tic-Tac-Toe
- slug: smart-tic-tac-toe
- coursework: true
- languages: Python
- subtitle: Game with a rule-based bot
- status: built
- period: Autumn 2024
- context: Programming with Python coursework at ELTE, semester 3.
- oneLiner: Tic-tac-toe against a bot that follows fixed rules: win if it can, block you, then take the centre and corners.
- stack: Tkinter
- link: Code on GitHub | https://github.com/ELUCKTRON/gui-python-smart-tic-tac-toe-university
## Capitaly
- slug: capitaly
- coursework: true
- languages: Java
- subtitle: Board game simulation
- status: built
- period: Autumn 2024
- context: Software Technology coursework at ELTE, semester 3.
- oneLiner: A command-line board game where greedy, careful and tactical players buy properties until one is left.
- stack: CLI
- link: Code on GitHub | https://github.com/ELUCKTRON/cli-java-capitaly-university
## Smart Home IoT Simulator
- slug: smart-home-simulator
- coursework: true
- languages: Python
- subtitle: IoT simulation
- status: built
- period: Autumn 2024
- context: Programming with Python coursework at ELTE, semester 3.
- oneLiner: Simulated lights, a thermostat and a motion camera on a live dashboard, with a rule that turns the lights on at motion.
- stack: Tkinter, Threading
- link: Code on GitHub | https://github.com/ELUCKTRON/gui-python-smart-home-simulator-university
## Sorting Benchmark
- slug: sorting-benchmark
- coursework: true
- languages: Java
- subtitle: Algorithms and Data Structures
- status: built
- period: Spring 2024
- context: Algorithms and Data Structures coursework at ELTE, semester 2.
- oneLiner: Times bubble, selection, insertion, merge and quick sort on random arrays of different lengths.
- stack: Swing
- link: Code on GitHub | https://github.com/ELUCKTRON/gui-java-sorting-university
## Hydrological Cycle Simulation
- slug: hydrological-cycle
- coursework: true
- languages: C#
- subtitle: OOP and design patterns
- status: built
- period: Spring 2024
- context: Object-Oriented Programming coursework at ELTE, semester 2.
- oneLiner: Ten rounds of weather change over plains, grassland and lakes, built with the Singleton and Bridge patterns and unit tests.
- stack: .NET, Unit tests, CLI
- link: Code on GitHub | https://github.com/ELUCKTRON/cli-csharp-hydrological-university
## Walking
- slug: walking-testing
- coursework: true
- languages: Java
- subtitle: Software testing exercise
- status: built
- period: Spring 2024
- context: Software testing coursework at ELTE, semester 2.
- oneLiner: A small command-line program written to be tested: functional, structural and input-based test design.
- stack: CLI, Unit tests
- link: Code on GitHub | https://github.com/ELUCKTRON/cli-java-walking-university
## Bag
- slug: bag-multiset
- coursework: true
- languages: C#
- subtitle: Data structure with tests
- status: built
- period: Autumn 2023
- context: Object-Oriented Programming coursework at ELTE, semester 1.
- oneLiner: A multiset of integers with insert, remove, frequency and largest element, custom exceptions and unit tests.
- stack: .NET, Unit tests, CLI
- link: Code on GitHub | https://github.com/ELUCKTRON/cli-csharp-bag-university
## Settlement Range
- slug: settlement-range
- coursework: true
- languages: C#
- subtitle: First programming assignment
- status: built
- period: Autumn 2023
- context: Programming fundamentals coursework at ELTE, semester 1.
- oneLiner: Reads a grid of numbers, validates it, and finds the row with the largest range.
- stack: .NET, CLI
- link: Code on GitHub | https://github.com/ELUCKTRON/cli-settlement-range-cs-university
## Webshop in C
- slug: c-webshop
- coursework: true
- languages: C
- subtitle: Command-line shop
- status: built
- context: University coursework.
- oneLiner: A command-line webshop built with structs and file I/O.
- stack: CLI, File I/O
- link: Code on GitHub | https://github.com/ELUCKTRON/cli-webshop-c-university
## Course Query Tool
- slug: course-query-tool
- coursework: true
- languages: Shell
- subtitle: Unix scripting
- status: built
- context: Unix scripting coursework at ELTE.
- oneLiner: Answers questions over student, course and teacher files: who teaches a student, and which teacher has the most courses.
- stack: Bash, Unix tools
- link: Code on GitHub | https://github.com/ELUCKTRON/unix-course-query-project
# Coursework

<!--
  Every course, shown as a book on the Education shelves under its degree.
  - degree: slug of the Education entry (msc-ausir, bsc-computer-science,
    associate-electrical-technology)
  - description: what the course covers (shown when the book is opened)
  - loved: what I loved about it (optional)
  - color: book colour (optional): navy, blue, sky, teal, green, olive, amber, orange,
    rust, red, rose, plum, violet, slate, sand, or #rrggbb. Left out, one is picked for you.
  - status: in progress | done (optional: done unless the degree is current)
  - term, school, image, imageAlt, project, link, ### Topics, ### What I built: optional
  Books appear in the order written here: newest course first, so add a new course at the
  top of its degree's group.
-->

## 3D Computer Vision
- degree: msc-ausir
- term: Autumn 2026
- school: ELTE Faculty of Informatics
- status: in progress

### Topics
- Least-squares and RANSAC fitting on point clouds
- Camera models and calibration
- Homography and image stitching
- Stereo and epipolar geometry

## Deep Network Development
- degree: msc-ausir
- term: Autumn 2026
- school: ELTE Faculty of Informatics
- status: in progress
- todo: add what I build in this course

## Principles of Artificial Intelligence
- degree: msc-ausir
- term: Autumn 2026
- school: ELTE Faculty of Informatics
- status: in progress

## Introduction to Vehicles and Sensors
- degree: msc-ausir
- term: Autumn 2026
- school: ELTE Faculty of Informatics
- status: in progress

## I&E Basics
- degree: msc-ausir
- term: Autumn 2026
- school: ELTE Faculty of Informatics
- status: in progress

## Business Development Lab I
- degree: msc-ausir
- term: Autumn 2026
- school: ELTE Faculty of Informatics
- status: in progress

<!-- BSc Computer Science, ELTE (2023 to 2026) newest first -->

## Diploma Work Consultations
- degree: bsc-computer-science
- description: Supervised research, software design, implementation, and academic writing for the BSc thesis project.

## Cryptography and Security
- degree: bsc-computer-science
- description: Symmetric and public-key encryption, cryptographic hash functions, digital signatures, key exchange, and security protocols.

## Telecommunication Networks
- degree: bsc-computer-science
- description: OSI and TCP/IP protocol stacks, routing, switching, transport protocols, DNS, and network troubleshooting.

## Probability and Statistics
- degree: bsc-computer-science
- description: Probability spaces, random variables, common distributions, estimation, hypothesis testing, and regression analysis.

## Fundamentals of Theory of Computation II
- degree: bsc-computer-science
- description: Turing machines, decidability, halting problem, computational complexity classes (P, NP, NP-completeness), and reductions.

## Databases II
- degree: bsc-computer-science
- description: Database internals, indexing structures, query optimization, transaction isolation, concurrency control, and recovery.

## Concurrent Programming
- degree: bsc-computer-science
- description: Parallel execution models, thread safety, locks, deadlock prevention, and asynchronous/concurrent design patterns.

## Artificial Intelligence
- degree: bsc-computer-science
- description: Heuristic search, adversarial game playing, constraint satisfaction, knowledge representation, and automated reasoning.

## Applied Data Science
- degree: bsc-computer-science
- description: End-to-end data analysis workflows including data cleaning, exploratory visualization, statistical modeling, and insight extraction.

## Advanced Java Programming
- degree: bsc-computer-science
- description: Enterprise and advanced Java features including generics, reflection, streams, multithreading, networking, and JVM internals.

## Software Technology
- degree: bsc-computer-science
- description: Team-based software engineering lifecycle, agile workflows, requirements analysis, CI/CD, and system testing.

## Programming Theory
- degree: bsc-computer-science
- description: Formal program semantics, Hoare logic, loop invariants, program verification, and formal specification.

## Operating Systems
- degree: bsc-computer-science
- description: Process and thread management, CPU scheduling, synchronization primitives, virtual memory, and file systems.

## Numerical Methods
- degree: bsc-computer-science
- description: Floating-point error analysis, numerical linear algebra, root-finding, interpolation, and numerical integration.

## Fundamentals of Theory of Computation I
- degree: bsc-computer-science
- description: Formal languages, regular expressions, finite automata, context-free grammars, and pushdown automata.

## Databases I
- degree: bsc-computer-science
- description: Relational database theory, entity-relationship modeling, normalization, relational algebra, and SQL querying.

## Cybersecurity Basics
- degree: bsc-computer-science
- description: Fundamentals of information security, threat modeling, common vulnerabilities, network defenses, and access control.

## Advanced Web Programming
- degree: bsc-computer-science
- description: Modern full-stack web architecture, reactive front-end frameworks, RESTful APIs, authentication, and state management.

## Web Programming
- degree: bsc-computer-science
- description: Interactive client-side and server-side web applications using JavaScript, DOM manipulation, PHP, and asynchronous requests.

## Python
- degree: bsc-computer-science
- description: Idiomatic Python development, built-in data structures, generators, decorators, and standard scientific/utility libraries.

## Programming Technology
- degree: bsc-computer-science
- description: Software design patterns, SOLID principles, unit testing, version control, and maintainable code architecture.

## Introduction to Machine Learning
- degree: bsc-computer-science
- description: Core supervised and unsupervised learning methods, model evaluation, overfitting prevention, and feature engineering.

## Application of Discrete Models
- degree: bsc-computer-science
- description: Practical modeling and algorithmic optimization using graphs, networks, linear programming, and discrete structures.

## Analysis II
- degree: bsc-computer-science
- description: Integral calculus, sequences and series of functions, power series, and introductory multivariable calculus.

## Algorithms and Data Structures II
- degree: bsc-computer-science
- description: Advanced balanced search trees, heaps, graph traversal, shortest-path, minimum spanning tree, and string-matching algorithms.

## Web Development
- degree: bsc-computer-science
- description: Front-end web fundamentals using semantic HTML5, responsive CSS3, web accessibility, and standards-compliant design.

## Programming Languages
- degree: bsc-computer-science
- description: Comparative study of language paradigms, type systems, scoping rules, memory models, and runtime semantics.

## Object-Oriented Programming
- degree: bsc-computer-science
- description: Object-oriented design principles including encapsulation, inheritance, polymorphism, interfaces, and exception handling.

## Discrete Mathematics I
- degree: bsc-computer-science
- description: Combinatorics, number theory, modular arithmetic, induction, and foundational graph theory.

## Analysis I
- degree: bsc-computer-science
- description: Single-variable real analysis covering sequences, series, limits, continuity, and differential calculus.

## Algorithms and Data Structures I
- degree: bsc-computer-science
- description: Asymptotic complexity analysis, arrays, linked lists, stacks, queues, trees, hash tables, and sorting algorithms.

## Programming
- degree: bsc-computer-science
- description: Algorithmic problem-solving, structured program design, specification writing, and implementation of fundamental patterns.

## Learning Methodology
- degree: bsc-computer-science
- description: Academic study strategies, time management, scientific communication, and university learning workflows.

## Imperative Programming
- degree: bsc-computer-science
- description: Low-level procedural programming in C covering pointers, manual memory management, structs, and file I/O.

## Functional Programming
- degree: bsc-computer-science
- description: Declarative programming using pure functions, recursion, higher-order functions, algebraic data types, and lazy evaluation.

## Computer Systems
- degree: bsc-computer-science
- description: Computer architecture, binary representation, assembly basics, shell scripting, and Linux/Windows system fundamentals.

## Business Fundamentals
- degree: bsc-computer-science
- description: Core principles of business administration, organizational structures, finance, marketing, and entrepreneurship.

## Basic Mathematics
- degree: bsc-computer-science
- description: Foundational mathematical logic, set theory, relations, functions, polynomials, and elementary algebra.

<!-- Associate degree, Electrical Technology (Power), Sadra University (2011 to 2014) newest first -->

## AC Electrical Machines
- degree: associate-electrical-technology
- description: Theory, equivalent circuits, torque-speed characteristics, and operation of induction and synchronous machines.

## General Electronics
- degree: associate-electrical-technology
- description: Semiconductor physics, diode applications, bipolar/field-effect transistors, and small-signal amplifiers.

## Internship (Training)
- degree: associate-electrical-technology
- description: Supervised field placement applying electrical power engineering skills in an industrial workplace.

## Splicing and Overhead Power Line Workshop
- degree: associate-electrical-technology
- description: Practical installation, jointing, tensioning, and maintenance of overhead distribution conductors and cables.

## Motor Coiling Workshop
- degree: associate-electrical-technology
- description: Practical rewinding, insulation, and testing of single-phase and three-phase electric motor stators.

## Population and Family Knowledge
- degree: associate-electrical-technology
- description: Sociological overview of family dynamics, demographics, and population health.

## Electrical Systems Protection
- degree: associate-electrical-technology
- description: Fault analysis, protective relays, fuses, and coordination schemes for safeguarding power grids.

## Physical Education I
- degree: associate-electrical-technology
- description: Physical fitness training, exercise fundamentals, and team sports activities.

## Electrical Machines II Lab.
- degree: associate-electrical-technology
- description: Experimental analysis of induction and synchronous AC motors and alternators.

## Industrial Electronics Lab.
- degree: associate-electrical-technology
- description: Practical testing of thyristor/TRIAC firing circuits, power converters, and speed controllers.

## Understanding Catalogues (Technical English Language) Power
- degree: associate-electrical-technology
- description: Interpreting English datasheets, technical manuals, and equipment specifications in power engineering.

## Applied Mathematics
- degree: associate-electrical-technology
- description: Differential equations, Laplace transforms, and complex variables applied to electrical engineering.

## Electric Energy Distribution
- degree: associate-electrical-technology
- description: Design, load calculation, voltage drop analysis, and operation of medium- and low-voltage power distribution networks.

## Computer Programming
- degree: associate-electrical-technology
- description: Fundamentals of algorithmic thinking, control structures, and writing basic computer programs.

## Industrial Electronics
- degree: associate-electrical-technology
- description: Power semiconductor devices, controlled rectifiers, inverters, DC-DC converters, and motor drives.

## Electrical Circuits Lab.
- degree: associate-electrical-technology
- description: Laboratory verification of AC/DC circuit theorems, transient responses, and three-phase power.

## Electrical Machines I Lab.
- degree: associate-electrical-technology
- description: Experimental testing of transformers and DC machines under no-load and loaded conditions.

## Electronics Lab.
- degree: associate-electrical-technology
- description: Hands-on circuit building and testing with diodes, rectifiers, BJTs, and operational amplifiers.

## Electrical Control Circuits Workshop
- degree: associate-electrical-technology
- description: Designing and wiring industrial contactor, relay, timer, and motor-starter control panels.

## DC Electrical Machines
- degree: associate-electrical-technology
- description: Characteristics, speed control, starting, and operation of DC motors and generators.

## Principles of Measurement Lab.
- degree: associate-electrical-technology
- description: Practical calibration and use of oscilloscopes, multimeters, bridges, and power meters.

## Electrical Machine Components
- degree: associate-electrical-technology
- description: Mechanical and electromagnetic construction of motors and generators, including rotors, stators, bearings, and windings.

## Principles of Measurement
- degree: associate-electrical-technology
- description: Theory and operation of analog and digital instruments for measuring voltage, current, power, and impedance.

## Power Station Equipment
- degree: associate-electrical-technology
- description: Components and operation of electrical substations and power plants, including switchgear, busbars, and circuit breakers.

## Transformers
- degree: associate-electrical-technology
- description: Operating principles, equivalent circuits, efficiency, voltage regulation, and testing of single- and three-phase transformers.

## Technical Lighting and Project
- degree: associate-electrical-technology
- description: Design and calculation of indoor and outdoor illumination systems, lamp types, and lighting layouts.

## Electrical Circuits II
- degree: associate-electrical-technology
- description: Advanced AC circuit analysis, three-phase systems, resonance, frequency response, and two-port networks.

## Physics (Mechanics and Heat)
- degree: associate-electrical-technology
- description: Classical mechanics covering kinematics, dynamics, energy, and the laws of thermodynamics.

## Mechanical Workshop
- degree: associate-electrical-technology
- description: Practical introduction to metalworking, hand tools, measuring instruments, and basic machining.

## Electrical Circuits I
- degree: associate-electrical-technology
- description: Analysis of DC and single-phase AC circuits using Ohm's law, Kirchhoff's laws, and network theorems.

## Islamic Ethics
- degree: associate-electrical-technology
- description: Principles of moral philosophy, personal character development, and professional ethics.

## Technical Drawing for Electricity
- degree: associate-electrical-technology
- description: Reading and drafting standardized electrical schematics, wiring diagrams, and industrial blueprints.

## Islamic Thought I
- degree: associate-electrical-technology
- description: Foundational theological concepts covering monotheism, epistemology, and philosophical worldview.

## Electrical Lab.
- degree: associate-electrical-technology
- description: Introductory laboratory experiments verifying basic electrical laws and circuit behavior.

## Persian Literature
- degree: associate-electrical-technology
- description: Study of classical and modern Persian prose, poetry, and literary history.

## Physics (Electricity and Magnetism)
- degree: associate-electrical-technology
- description: Fundamental principles of electrostatics, electric fields, magnetism, and electromagnetic induction.

## General Electrical Workshop
- degree: associate-electrical-technology
- description: Hands-on training in basic electrical tools, wiring techniques, switches, and residential circuit installation.

## General Mathematics
- degree: associate-electrical-technology
- description: Core calculus and algebraic concepts including functions, limits, derivatives, and integrals.

## English Language
- degree: associate-electrical-technology
- description: Foundational academic English grammar, reading comprehension, and technical vocabulary.

# Experience

## Part-time Developer
- org: ELTE Cybersecurity Lab, Budapest
- period: 2026
- start: 2026-06
- end: 2026-09
- endLabel: 2026
- summary: Paid work for the lab after the internship, continuing the work I started there.
- todo: exact start and end months (start/end only place the branch; visitors see 2026)

## Demonstrator, Applications of Discrete Models
- org: ELTE Faculty of Informatics
- period: Autumn 2026 to present
- start: 2026-09
- summary: I support students in the practice sessions of a course I took myself.

## Software Development Intern
- org: ELTE Faculty of Informatics (Cybersecurity Lab)
- period: Mar 2026 to May 2026
- start: 2026-03
- end: 2026-05
- summary: Built and deployed the lab portal, during the sixth and last semester of my BSc.
- project: elte-cybersec-portal

## Blockchain Technology Educator
- org: Self-employed
- period: 2017 to 2023
- start: 2017
- end: 2023
- summary: Taught blockchain fundamentals, self-custody wallet security and practical risk
  management, one-to-one and in groups. Wrote beginner material on how wallets, keys and
  transactions actually work, and the security mistakes that cost people money.

## Founder and Manager
- org: Amore Café, Tehran
- period: 2015 to 2020
- start: 2015
- end: 2020-03
- kind: life
- summary: Founded and ran a café for five years. Hired and trained a team of 10+, handled
  suppliers, inventory and budget myself, grew its Instagram to 13.5K followers. Closed in
  March 2020 when COVID shut hospitality down.

# Education

## MSc Autonomous Systems and Intelligent Robots
- slug: msc-ausir
- current: true
- school: EIT Digital Master School
- period: Sep 2026 to Jun 2028
- result: Full tuition scholarship

### Details
- Double degree, 120 ECTS: ELTE Faculty of Informatics, Budapest (entry year) and KTH Royal
  Institute of Technology, Stockholm (exit year), plus the EIT Label certificate.
- Specialisations: Machine Learning for Robotics (ELTE) and Intelligent Software for
  Autonomous Systems (KTH).
- Includes an innovation and entrepreneurship track and a four-month industry internship.

## BSc Computer Science
- slug: bsc-computer-science
- school: Eötvös Loránd University (ELTE)
- period: Sep 2023 to Jul 2026
- result: 4.73/5.00, classification excellent

### Details
- Thesis 5/5, final exam 5/5.
- 180 credits in six semesters, on time. Final semester 5.00.
- Taught in English.

## Associate degree, Electrical Technology (Power)
- slug: associate-electrical-technology
- school: Sadra University, Tehran
- period: 2011 to 2014
- compact: true

# Recognition

## 1st place, EIT Food Challenge Labs Hungary 2026
- date: November 2026
- place: Budapest
- summary: FridgeMate.
- hackathon: fridgemate

## 2nd place, EIT Water CLICK BLUE 2026
- date: November 2026
- place: Vienna
- summary: BluPest.
- hackathon: blupest

## EIT Digital Master School Scholarship
- date: 2026
- summary: Full tuition scholarship for the double-degree master's, admitted on academic record
  and technical review.

## Graduate Research Assistantship offer, Louisiana State University
- date: 2026
- summary: Funded offer from LSU's Center for Computation and Technology to build digital twin
  models with Unreal Engine, LIDAR and photogrammetry. I was unable to relocate to the US at the
  time and continued my studies in Europe.

## Languages
- kind: note
- summary: English (full professional, IELTS Academic 7.5 / C1, BSc taught in English),
  Persian (native).

## Certificates
- kind: footnote
- summary: Java SE and Java EE, Tehran Institute of Technology, 2018.
