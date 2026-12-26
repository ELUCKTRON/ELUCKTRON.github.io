<!--
  userdata.md: pages, profile, news, projects and experience. The rest lives beside it as JSON:
  education.json (shelves and courses), courses.json (synced), cvs.json, globe.json, linkedin.json.

  Format
    # Collection        Pages, Profile, Timeline, Hackathons, Projects,
                        Network, Experience, Recognition, References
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
  The site's pages, in menu order. key: home | news | projects | education | experience |
  references | globe | cv.
  nav: false keeps a page out of the menu. intro: the large line at the top of the page.
  hint: the smaller line under it; on Home, the line under "How I got here".
-->

## Home
- key: home
- nav: false
- hint: What I did, what it taught me, and the part of a robot it leads to. Pick anything to see why.

## News
- key: news
- intro: What I'm doing now and what came before, newest first.

## Projects
- key: projects
- intro: Applied work first, then the coursework behind it.

## Education
- key: education
- intro: Everything I have studied so far.

## Experience
- key: experience
- intro: Where I have worked, and what I built there.
- hint: Newest first, drawn like a Git history: each role is a branch. Open or close any of them.

## References
- key: references
- intro: In their words, not mine.
- hint: Short excerpts from recommendation letters by people who taught or supervised me. The signed letters are available on request.

## Globe
- key: globe
- intro: Where I have been, what I did there, and where I know people.

## CV
- key: cv
- intro: One background, a CV for each direction.

# Profile

## Saeed Khanloo
- fullName: Saeed Fathallah KhanlooBrise
- photo: profile/photo.jpg
- photoAlt: Portrait of Saeed Khanloo
- location: Budapest, Hungary
- headline: Small AIs, smart sensors, helpful robots. I want them running my day, and yours.
- summary: Computer science graduate and backend-leaning full-stack developer. Now an MSc student
  in Autonomous Systems and Intelligent Robots (EIT Digital: ELTE Budapest and KTH Stockholm).
- highlight: 1st place, EIT Food Challenge Labs 2026
- highlight: 2nd place, EIT Water CLICK BLUE 2026
- availability: Open to part-time R&D, computer vision and applied AI work in Budapest and Stockholm.
- privacy: No cookies, no analytics. Your theme choice stays in your browser. The site is hosted on GitHub Pages, which logs IP addresses.
- email: saeedkhanloo@yahoo.com
- action: See my projects | /projects
- selected: 3d-reconstruction, what2wear, elte-cybersec-portal
- link: GitHub | https://github.com/ELUCKTRON
- link: LinkedIn | https://www.linkedin.com/in/saeedkhanloo
- link: Email | mailto:saeedkhanloo@yahoo.com

### About
I like machines that take a chore off someone's hands, and can be trusted to do it again tomorrow.

It began with sensors at home. Before university I experimented with IoT and automated my own home,
for security, energy use and comfort. A robot has far more to notice and
decide, so that is what I study now.

World models are where I'm heading. I want AI that runs on small hardware, learns from its own
sensors and picks the safest response before something goes wrong. I haven't built a robot yet.
In my first master's semester I passed 3D vision, vehicles and sensors, and the principles of AI.
Deep networks has two exams left, in January. Deep Reinforcement Learning and Intelligent Mobile
Robots are next semester.

Building applications is what I already do well. I work front to back, leaning toward the backend:
data models, APIs, the parts that have to be correct. I finished my BSc at ELTE in July 2026 with
4.73/5.00. My thesis, an app where AI proposes outfits and code checks every answer, was graded 5/5.

I came to software later than most. I ran my own café in Tehran for five years with a team of
more than ten, and taught blockchain fundamentals and wallet security for six. This autumn I supported
students in practice sessions at ELTE, where I'd rather ask the question that gets someone there
than give the answer away.

### Contact
I'm in Budapest now and move to Stockholm for the second year of my master's, so I'm open to
part-time work in both cities, up to 30 hours a week, in person or hybrid.

R&D, applied AI, computer vision, automation, autonomous systems, simulation or lab work. Email is
the fastest way to reach me.

# Network

<!--
  The "How I got here" picture on the landing page, read from left to right.
  - layer: start | learned | need | goal
  - glyph: the small drawing next to the name; the list is NETWORK_GLYPHS in src/lib/content/schema.ts.
    The glyph of a need is also the part of the robot it lights up: eye | brain | compass | hand | wheel
  - short: the label in the picture (keep it short); note: optional small line under it
  - feeds: comma list of node titles in the next layer. Every line needs a reason: say it in detail.
  - link: optional page to open, e.g. Education | /education
  A line has the colour of the need it leads to. Order the nodes so that lines do not cross.
-->

## My smart home
- short: My smart home
- note: Back in Iran
- layer: start
- glyph: home
- detail: Back in Iran I experimented with IoT and made my own home smart, with sensors
  for security, energy use and comfort. A home that notices something and reacts works on the same idea as a robot.
- feeds: Vehicles and sensors

## MSc Autonomous Systems and Intelligent Robots
- short: MSc Autonomous Systems
- note: 2026 to now
- layer: start
- glyph: cap
- detail: EIT Digital Master School, ELTE Budapest, then KTH Stockholm. My first semester is about
  what a robot runs on: sensors, 3D vision, deep networks and search.
- feeds: Vehicles and sensors, 3D computer vision, Convolutional networks, Attention and Transformers,
  Search and planning
- link: Education | /education

## BSc Computer Science
- short: BSc Computer Science
- note: 2023 to 2026
- layer: start
- glyph: code
- detail: ELTE, 4.73/5.00. This is where I learned to write software that has to be correct, and where
  I first met search algorithms. It ended with a thesis app in which code checks the AI.
- feeds: Search and planning, AI with a check
- link: Education | /education

## Amore Café
- short: Amore Café
- note: 2015 to 2020
- layer: start
- glyph: cup
- detail: I ran my own café in Tehran for five years. Hiring and training a team of more than ten
  taught me to explain a job clearly.
- feeds: Explaining things clearly
- link: Experience | /experience

## Teaching beginners
- short: Teaching
- note: 2017 to 2023
- layer: start
- glyph: speech
- detail: For six years I taught blockchain fundamentals and wallet security to beginners. In autumn 2026 I
  supported practice sessions at ELTE, where I asked the question that got a student to the answer.
- feeds: Explaining things clearly
- link: Experience | /experience

## Electrical Technology (Power)
- short: Electrical degree
- note: 2011 to 2014
- layer: start
- glyph: bolt
- detail: An associate degree at Sadra University in Tehran, with circuits, electrical machines and
  power electronics, much of it in labs and workshops.
- feeds: Motors and drives
- link: Education | /education

## Vehicles and sensors
- short: Sensors
- note: MSc course
- layer: learned
- glyph: radar
- detail: How each sensor measures the world, and where to place it when cost, latency and bandwidth
  all count. I designed a sensor network for a car. A robot reacts only to what its sensors notice.
- feeds: See
- link: Education | /education

## 3D computer vision
- short: 3D vision
- note: MSc course
- layer: learned
- glyph: cloud
- detail: I calibrated my phone camera and turned its photos into a 3D point cloud. A robot needs the
  same geometry to know where things are and how far away.
- feeds: See
- link: 3D reconstruction | /projects/3d-reconstruction

## Convolutional networks
- short: Convolution
- note: MSc course
- layer: learned
- glyph: kernel
- detail: A small filter slides over an image and learns which patterns matter. I studied it in Deep
  Network Development, in PyTorch. It is how a robot can tell a cup from a hand.
- feeds: Understand
- link: Education | /education

## Attention and Transformers
- short: Transformers
- note: MSc course
- layer: learned
- glyph: attention
- detail: Attention lets a network weigh every part of its input against the rest. I studied it in Deep
  Network Development. It is how a robot can connect a sentence with what it sees.
- feeds: Understand
- link: Education | /education

## Search and planning
- short: Search
- note: BSc and MSc
- layer: learned
- glyph: tree
- detail: Describe a problem as states and steps, then search for the best next one. I met it in my BSc
  and go deeper in Principles of Artificial Intelligence now. A robot can plan before it moves.
- feeds: Decide
- link: Education | /education

## AI with a check
- short: Checked AI
- note: My thesis
- layer: learned
- glyph: check
- detail: In my thesis app the model proposes an outfit, and code checks every answer before anyone sees
  it. A robot needs the same gate between an idea and a movement.
- feeds: Decide
- link: What2Wear | /projects/what2wear

## Explaining things clearly
- short: Explaining
- note: Café and classroom
- layer: learned
- glyph: people
- detail: Training a team and teaching beginners are the same work: making something complicated clear.
  A machine that works next to people has to be just as easy to understand.
- feeds: Help people

## Motors and drives
- short: Motors
- note: Electrical degree
- layer: learned
- glyph: motor
- detail: How electric motors work, how to control their speed, and how to rewind a stator by hand in
  the workshop. The wheels and joints of a robot turn on the same principles.
- feeds: Move
- link: Education | /education

## See
- short: See
- layer: need
- glyph: eye
- detail: Measure the world first. Sensors say that something is there, 3D vision says where it is and
  how far away.
- feeds: Intelligent robots

## Understand
- short: Understand
- layer: need
- glyph: brain
- detail: Turn pixels and words into meaning, such as what this object is and what a person just asked
  for. That is the work of deep networks.
- feeds: Intelligent robots

## Decide
- short: Decide
- layer: need
- glyph: compass
- detail: Pick the next step, and check that it is safe before acting. Learning this from experience is
  the subject of Deep Reinforcement Learning, one of my courses next semester.
- feeds: Intelligent robots

## Help people
- short: Help people
- layer: need
- glyph: hand
- detail: A robot should take over the dull daily work, so people have time for better things. For that,
  they have to understand it and trust it.
- feeds: Intelligent robots

## Move
- short: Move
- layer: need
- glyph: wheel
- detail: Turn a decision into motion, with motors, wheels and joints. Intelligent Mobile Robots, one
  of my courses next semester, is about this part.
- feeds: Intelligent robots

## Intelligent robots
- short: Intelligent robots
- layer: goal
- glyph: robot
- detail: Robots that are reliable in the real world, learn what is likely to happen next, and pick the
  safest response before it does. I haven't built one yet.
- link: What I'm doing now | /news

# Timeline

<!--
  The News section (the genome). Newest first, sorted by date automatically.
  - date: YYYY, YYYY-MM or YYYY-MM-DD (sort key)
  - dateLabel: optional text shown instead of the date, e.g. Autumn 2026
  - kind: study | course | work | hackathon | life (sets colour and shape)
  - upcoming: true for things that have not started yet
  - major: true for the few results that matter most: shown larger, first among equal dates
  - image: path inside public/assets/ (optional); imageAlt: describes it
  - hackathon: <slug> or project: <slug> links the event to its page
  - slug: address of the event page; left out, the title in lowercase-with-dashes
  LinkedIn posts join in from content/linkedin.json: a post with "event": "<slug>" adds its link to
  that event, a post without it becomes an event of its own.
  ### Description is required. ### Courses: optional list, shown under it on the event's page.
-->

## Next semester
- date: 2027-02
- dateLabel: Spring 2027
- kind: course
- upcoming: true

### Description
Deep Reinforcement Learning, Intelligent Mobile Robots, and Image and Video Processing.

## Planning the first FridgeMate prototype
- date: 2026-12-24
- dateLabel: Now
- kind: hackathon
- hackathon: fridgemate

### Description
After the EIT Food win I'm planning the first hardware prototype of FridgeMate. Nothing
physical exists yet.

## 2nd place, EIT Water CLICK BLUE
- slug: eit-water-click-blue-2nd-place
- major: true
- date: 2026-11-24
- dateLabel: 24 Nov 2026
- kind: hackathon
- hackathon: blupest
- image: timeline/eit-water-click-blue.jpg
- imageAlt: Final pitch of EIT Water CLICK BLUE 2026 at TU Wien

### Description
Final pitch at TU Wien in Vienna. Our team placed 2nd with BluPest, a community-run green
floating space on Danube pontoons in Budapest. I made the canvas and the business plan.

## 1st place, EIT Food Challenge Labs Hungary
- slug: eit-food-challenge-labs-hungary-1st-place
- major: true
- date: 2026-11-14
- dateLabel: 14 Nov 2026
- kind: hackathon
- hackathon: fridgemate
- image: timeline/eit-food-challenge-labs.jpg
- imageAlt: EIT Food Challenge Labs Hungary 2026 in Budapest

### Description
Our team took 1st place with FridgeMate, a clip-on camera for any fridge. I designed the device
and the two-stage on-device camera pipeline.

## First semester of my master's, all 5 so far
- slug: first-masters-courses
- project: 3d-reconstruction
- major: true
- date: 2026-12
- dateLabel: Autumn semester 2026
- kind: study
- image: timeline/3d-computer-vision.jpg
- imageAlt: 3D Computer Vision course at ELTE

### Description
Six main courses, from 3D vision and deep networks to sensors, AI and business. 5 out of 5 in everything
graded so far. The last one, Deep Network Development, has its exams in January 2027.

In 3D Computer Vision I fitted planes and spheres to point clouds with RANSAC, calibrated my phone
camera and rebuilt real objects from photos.

Deep Network Development went from regression and one neuron, through backpropagation, up to
Transformers. It is planned for the second year; I took it as an extra course.

### Courses
- 3D Computer Vision
- Deep Network Development
- Principles of Artificial Intelligence
- Introduction to Vehicles and Sensors
- Business Development Lab I
- I&E Basics

## Demonstrator, Applications of Discrete Models
- date: 2026-09-15
- dateLabel: Autumn 2026
- kind: work

### Description
I supported students in the practice sessions of a course I took myself, at ELTE Faculty of
Informatics.

## Started the MSc in Autonomous Systems and Intelligent Robots
- major: true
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
- major: true
- date: 2026-07
- kind: study
- project: what2wear
- image: timeline/bsc-graduation.jpg
- imageAlt: BSc graduation at ELTE

### Description
ELTE, 4.73/5.00, classification excellent. My thesis, What2Wear, was graded 5/5.

## Software development intern, ELTE Cybersecurity Lab
- major: true
- date: 2026-03
- dateLabel: Mar to May 2026
- kind: work
- project: elte-cybersec-portal
- image: projects/elte-cybersec-portal/cover.webp
- imageAlt: The ELTE Cybersecurity Lab portal home page

### Description
Built and deployed the lab's public portal with Dr. Mohammed Alshawki: nine pages, a Markdown
parser that turns repository READMEs into walkthroughs, and CI/CD to GitHub Pages.

## What2Wear, my BSc thesis
- major: true
- date: 2025-12
- dateLabel: Dec 2025 to Mar 2026
- kind: study
- project: what2wear
- image: projects/what2wear/cover.webp
- imageAlt: What2Wear, my BSc thesis app

### Description
An app that suggests outfits from your own wardrobe based on the weather and the day. The model
proposes, the code validates: every AI call is checked against a strict schema.

## Arena Battle Sim
- date: 2024-11
- kind: study
- project: arena-battle-sim
- image: projects/arena-battle-sim/cover.webp
- imageAlt: Arena Battle Sim, the arena simulation in Java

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

<!--
  ### Certificates: images shown on the hackathon page, one per line:
    title | image | width/height | what it shows
    Only web copies with other people's signatures blurred go in public/assets/certificates/;
    the original PDFs stay in private/certificates/.
-->

## EIT Food Challenge Labs Hungary 2026
- slug: fridgemate
- result: 1st place
- rank: 1
- project: FridgeMate
- projectNote: working name
- status: designed
- date: November 2026
- place: Budapest
- schedule: Online opening: 11 November 2026
- schedule: Hackathon day: 14 November 2026, Budapest
- organisers: EIT Food, PANNON Pro Innovation Services, Klímainnovációs Közösség (Climate
  Innovation Community)
- partners: Campden BRI Hungary
- team: Saeed Khanloo, Kostya, Simone Mattioli
- oneLiner: A clip-on camera that logs what goes in and out of any fridge and suggests meals
  that use the food expiring soonest.
- pipelineNote: The planned two-stage pipeline on the ESP32-S3. This is a design: no device has
  been built yet.
- estimatesNote: Estimates from the hackathon, not measured.

<!-- Pipeline: drawn as a diagram on the page. One step per line: stage | title | detail. -->

### Pipeline
- Door open | Track the motion | Cheap motion tracking decides whether the item goes in or out.
- Door open | Keep sharp frames | One or two sharp frames are kept, the rest are dropped.
- Door closed | Label the item | A small int8 classifier labels the kept frames on the device.
- Sent out | Log the event | Only the item, in or out, and the time. No video leaves the device.

### Certificates
- 1st place | certificates/eit-food-2026-first-place.webp | 1108/1600 | First place certificate, EIT Food Challenge Labs Hackathon 2026 Hungary, awarded to Saeed Fathallah KhanlooBrise for FridgeMate on 14 November 2026
- Successful completion | certificates/eit-food-2026-completion.webp | 1108/1600 | Certificate of successful completion, EIT Food Challenge Labs Hackathon 2026 Hungary
- Learning outcomes | certificates/eit-food-2026-learning-outcomes.webp | 1108/1600 | Second page of the completion certificate with the learning outcomes, from food systems and problem solving to technology and data management

### Problem
Households forget food at the back of ordinary fridges and throw it away. Smart fridges that
track food cost around £3,000 or more. When we checked the market on the day, we found no
retrofit fridge camera on sale that tracked items going in and out.

### Idea
A small camera clips on top of the fridge and looks down at the door opening. It logs every item
going in or out, so nothing gets lost at the back, and the app suggests meals that start with
the food expiring first. It fits the fridge people already own.

### My part
- Hardware: I picked an ESP32-S3 with a camera and a rechargeable battery.
- Camera position: on top of the fridge, looking down at the door opening, so it fits any
  fridge.
- Two-stage pipeline: while the door is open, cheap motion tracking decides whether an item goes
  in or out and keeps one or two sharp frames. After the door closes, a small int8 classifier
  labels them. I went this way because YOLO11n takes 6 to 26 seconds per frame on the ESP32-S3,
  far too slow to run live.
- Planned model path: train in PyTorch, export to ONNX, quantise to int8 with ESP-PPQ, deploy
  with ESP-DL. The upgrade path is an ESP32-P4 with a hardware accelerator.
- Simple backend: no AI at runtime. A database and API, lookup tables for shelf life and
  nutrition, and rule-based recipes ranked by expiry. The model is retrained offline and pushed
  over the air.
- Privacy: no video leaves the device. Only the item, in or out, and the time.
- App rules: light mode, green with red accents, and items added automatically with no scanning
  or typing. I rejected two visual versions that didn't meet them.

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

### What I learned
This was my first hackathon. I learned to pivot, to trust my teammates and to stay calm through
a full day under pressure.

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
- pipelineNote: How the planned litter trap would work. This is a concept: nothing has been built.
- todo: add the canvas image if it becomes public

### Pipeline
- On the river | Guide the litter | An angled floating boom lets the current push litter toward the pontoon.
- On the river | Catch it | A basin at the end of the boom collects it. It needs no energy.
- At the pontoon | Hold small pieces | Floating wetland plants line the edge and hold what is left.
- On land | Sort and reuse | Volunteers empty the basin. The plastic becomes new floating modules.

### Certificates
- 2nd prize, pitching session | certificates/eit-water-2026-second-prize.webp | 1600/1039 | Second prize certificate of the CLICK BLUE pitching session, awarded to Saeed Fathallah KhanlooBrise as a member of team BluPest in Vienna on 24 November 2026
- Participation | certificates/eit-water-2026-participation.webp | 1600/1067 | Certificate of participation in the three-day CLICK BLUE workshop, Vienna, 24 November 2026

### Problem
Few people use or look after the Budapest Danube banks, so litter builds up and washes back
into the river. A dirty bank gives people even less reason to come.

### Idea
People take care of places they enjoy. BluPest starts with a pontoon that already exists, adds
greenery, toilets, sport and school workshops, and is run by a community club. More people come,
and they have a reason to keep the river clean.

### My part
- Canvas: I made the A3 CLICK BLUE Canvas that sums up the problem and the plan.
- Business plan: I made the document behind the pitch, with the rollout, the costs and the way
  the place is run.
- Local view: I raised the point that there are very few "blue jobs" on the river, from my own
  observation.
- Field work: I took the riverbank photo used on the canvas, and recorded a video presenting the
  idea to Budapest residents and collecting their reactions.

### Team work
- Photovoice images.
- The canvas (SHOWeD and DPSIR).
- A non-profit business plan with cost estimates and three steps: open one pontoon, grow along
  the bank to a second one, then add floating modules.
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

### What I learned
None of us had a background in water management. We talked to people about the Danube, then had
three minutes in Vienna to make the plan clear. The workshop took us from finding a problem to
planning its impact, and showed how to test an idea against the future.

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
  imageRatio: shape of the image, only when it is far from 16/10, e.g. 16/9.
  A project with featured or a video has its own page and is always listed; the others wait
    behind "Show more".
  ### Pipeline: the main path as a diagram, up to four steps: stage | title | detail.
  Lists: when every line starts with a short name ("Privacy: no video..."), the page shows the
    names as headings.
  ### Clouds: scenes to turn in 3D, one per line:
    title | cloud file | photo | what the photo shows | drawing | caption
    The files come from scripts/convert-cloud.py, which also strips the photo's GPS data.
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
- image: projects/what2wear/cover.webp
- imageRatio: 16/9
- imageAlt: What2Wear start screen with sample outfits in the corners
- pipelineNote: One outfit suggestion, from the wardrobe to the screen.

### Why
Choosing what to wear is a small problem, but it comes back every day, takes time and causes
stress. I wanted structured suggestions that leave the person in control.

### Pipeline
- Before the call | Filter the wardrobe | Only items that fit the weather and the occasion are kept.
- AI call | Ask the model | It gets a small JSON list, never the whole wardrobe.
- After the call | Check the answer | The JSON must match a strict schema and use items you own.
- After the call | Show the outfits | Incomplete or repeated outfits are left out.

### What I built
- Reading clothes: the model reads the attributes from a photo. rembg removes the background, and
  the image is compressed before storage in MinIO.
- Suggesting outfits: give an occasion and the weather, and the model proposes outfits from items
  you actually own.
- Validation: the model proposes, the code validates. Every AI call uses structured JSON with
  strict schema validation before anything reaches the user.
- Token budget: the wardrobe is stored as structured data, not images. Before each call I filter
  it down to items that fit the weather and occasion and send that small JSON payload.
- Clean startup: PostgreSQL advisory locks stop multiple server workers from racing on
  initialisation. It now runs once instead of colliding.
- Indexes: chosen by reading the queries the app actually runs and checking plans with EXPLAIN
  ANALYZE, not by guessing.
- Accounts: JWT sessions with Argon2 password hashing.
- Setup and documentation: one `docker compose up` brings up client, server, PostgreSQL and
  MinIO. 107 pages explain the rest.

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
- link: The lab on GitHub | https://github.com/elte-cybersec
- image: projects/elte-cybersec-portal/cover.webp
- imageAlt: The ELTE Cybersecurity Lab portal home page
- pipelineNote: How a repository becomes a walkthrough in the portal.

### Pipeline
- Repository | Write a README | Each repository describes itself in Markdown.
- Portal | Parse it | A structured parser splits the text into chapters by its headings.
- Portal | Walk through it | A sidebar and chapter navigation lead the visitor step by step.

### What I built
- Size: nine pages, plus a companion GitHub organisation landing page.
- README parser: a structured Markdown parser turns each repository's README into a course-like
  walkthrough with its own sidebar and chapter navigation.
- Data-driven pages: every page reads from typed TypeScript data, so the lab adds a person, a
  publication or a project by editing one file, without a developer.
- Safe fallback: a component registry binds data entries to their React visuals. A missing key
  never breaks a page.
- Interactive pieces: a clickable research honeycomb, an orbit-style project graph, a role grid,
  a classical cipher playground and a small cybersecurity game. All are SVG in React, so they
  scale and follow light and dark themes.
- Deployment: CI/CD with GitHub Actions. GitHub Pages can't rewrite unknown paths, so I used hash
  routing to keep deep links working without a server.

### What I learned
I learned to see the gap between what I thought was best and what was asked for.

After the internship had ended I wrote four chapters of documentation in LaTeX: a user
walkthrough, the architecture decisions, the parser, and the gaps left for whoever continues it.
The next developer should know what was built, and why it was built that way.

## 3D Reconstruction from Phone Photos
- slug: 3d-reconstruction
- coursework: true
- languages: Python
- subtitle: 3D computer vision coursework
- status: built
- featured: true
- period: Dec 2026
- context: Second assignment of the 3D Computer Vision course in my master's at ELTE. The first
  one fitted planes and a sphere to point clouds.
- oneLiner: Turns a handful of overlapping phone photos into one coloured point cloud.
- stack: NumPy, OpenCV, SIFT, RANSAC, Jupyter
- image: projects/3d-reconstruction/scene-1-cloud.webp
- imageAlt: Point cloud of a small keyboard and an instant camera, coloured by depth
- link: Code on GitHub | https://github.com/ELUCKTRON/ELTE-MSC-3D-Computer-Vision/tree/main/homework/assignment-2-3d-reconstruction

### Clouds
- Keyboard and camera | projects/3d-reconstruction/scene-1.cloud |
  projects/3d-reconstruction/scene-1-photo.webp | A small keyboard and an instant camera on a shelf |
  projects/3d-reconstruction/scene-1-cloud.webp | 25,322 points from 5 pairs of photos. I took 10
  photos, but the later pairs failed the error and scale checks, so the cloud stops there.
- Headset and gamepad | projects/3d-reconstruction/scene-2.cloud |
  projects/3d-reconstruction/scene-2-photo.webp | A camouflage headset and a black gamepad on a shelf |
  projects/3d-reconstruction/scene-2-cloud.webp | 21,676 points from 7 photos. All 6 pairs passed the
  checks.

### How it works
- Calibration: 25 photos of a chessboard give the focal length, the centre and the lens distortion
  of my phone camera.
- Matching: SIFT finds points in every photo. A match between two neighbouring photos counts only
  when it is clearly better than the second best (ratio test).
- Two views: RANSAC finds the fundamental matrix, which leads to the essential matrix. Of its four
  possible camera poses, the one with the points in front of both cameras is right.
- Triangulation: each point is the middle of the shortest line between its two viewing rays. Points
  with a large reprojection error or almost parallel rays are dropped.
- Joining: every pair gives a small cloud with its own scale. Points that two clouds share align
  them (RANSAC again), and the clouds are chained into one.
- My own code: triangulation, the checks and the chaining are plain NumPy. OpenCV does the
  calibration, the features, the matrix fitting and the alignment. An earlier version also has the
  eight-point method, its RANSAC loop and the alignment in NumPy.

### Honest note
In the first scene, one later pair had a mean error of 56 pixels and another came out 22 times too
large. The program stops there instead of adding wrong points.

Black plastic and the white shelf stay almost empty, because SIFT finds little to match on them.
Small errors also add up along the chain: there is no final optimisation over all photos.

## Arena Battle Sim
- slug: arena-battle-sim
- coursework: true
- languages: Java
- video: projects/arena-battle-sim/demo.mp4
- image: projects/arena-battle-sim/cover.webp
- imageAlt: Arena Battle Sim running in a Swing window
- subtitle: Java concurrency
- status: built
- featured: true
- period: Nov 2024
- context: Solo coursework, continued in my free time.
- oneLiner: A real-time arena simulation where every character runs on its own schedule.
- stack: Java, Swing, ScheduledThreadPoolExecutor, Flow API
- link: Code on GitHub | https://github.com/ELUCKTRON/gui-arena-simulator-univerity
- pipelineNote: One attack, from a worker thread to the screen.

### Why
It began as a simple university project. I kept building on it in my free time, until every
character in the arena acted on its own.

### Pipeline
- Worker threads | Wake up | Every character has its own schedule.
- Worker threads | Attack | The character locks the arena and picks a random enemy that is still there.
- Event stream | Publish | The battle event goes out over Java's Flow API.
- Swing UI | Redraw | The battle log and the health bars show the result.

### What I built
- Scheduling: every character runs on its own schedule through a ScheduledThreadPoolExecutor.
- Shared state: the arena stays correct through synchronisation and volatile flags.
- Factions: orcs, dragons and a main hero fight in factions, or everyone against everyone in
  free-for-all mode. All combat values are tuned in one config file.
- Live view: battle events are published to the Swing UI over Java's Flow API (reactive streams),
  with updates marshalled onto the event dispatch thread.

## Process Simulation with IPC
- slug: process-simulation-ipc
- coursework: true
- languages: C
- video: projects/process-simulation-ipc/demo.mp4
- image: projects/process-simulation-ipc/cover.webp
- imageAlt: Terminal output of the two processes exchanging messages
- subtitle: C on Linux
- period: Autumn 2024
- status: built
- featured: true
- context: Solo project, Operating Systems course at ELTE. The story: an Easter Bunny King
  contest, judged by the chief bunny in the parent process.
- oneLiner: A CLI program where two processes coordinate over pipes with a request and
  acknowledge handshake.
- stack: C, POSIX (fork, pipes, signals)
- link: Code on GitHub | https://github.com/ELUCKTRON/cli-c-bunny-king-election-university
- pipelineNote: One round of the contest between the two processes.

### Pipeline
- Start | Fork and wait | fork() creates the child. The parent waits in pause().
- Start | Signal | The child sends SIGTERM, so both sides are ready.
- Each contestant | Send the result | The child writes the score to the first pipe.
- Each contestant | Acknowledge | The parent answers on the second pipe, then the next one follows.

### What I built
- Handshake: a parent and the child it forks coordinate over a pair of pipes with a request and
  acknowledge handshake.
- Start and end: startup is synchronised with SIGTERM and pause(), and the child is reaped with
  wait().
- State: it is kept in a file, so the contestants are still there next time.
- Memory: managed by hand.

## Learning Management System
- slug: learning-management-system
- coursework: true
- image: projects/learning-management-system/cover.webp
- imageRatio: 16/9
- imageAlt: Learning Management System: a course page in the Laravel app
- languages: PHP
- video: projects/learning-management-system/demo.mp4
- status: built
- subtitle: Laravel web app
- period: Spring 2025
- context: Advanced Web Programming coursework at ELTE, semester 4.
- oneLiner: Teacher and student roles, subjects, tasks, submissions and grading, with auth,
  validation and seeding.
- stack: Laravel, Blade, SQLite, Tailwind
- link: Code on GitHub | https://github.com/ELUCKTRON/web-laravel-learning-management-system-university

### What I built
- Teachers: create subjects and tasks, then grade the solutions students hand in.
- Students: take subjects, see their tasks, submit solutions and read their grades.
- Accounts: sign-up, login, password reset and profile editing.

## Family Budget Tracker
- slug: family-budget-tracker
- coursework: true
- image: projects/family-budget-tracker/cover.webp
- imageAlt: Family Budget Tracker: income and expense entries with live totals
- languages: TypeScript, PHP
- video: projects/family-budget-tracker/demo.mp4
- status: built
- subtitle: React and Laravel web app
- period: Spring 2025
- context: Advanced Web Programming coursework at ELTE, semester 4.
- oneLiner: Categorised income and expenses with live summaries and full create and edit flows.
- stack: React, TypeScript, Vite, Laravel REST API, SQLite
- link: Code on GitHub | https://github.com/ELUCKTRON/web-react-laravel-family-budget--university

### What I built
- Structure: a React single-page client over a Laravel REST API with SQLite.
- Totals: positive amounts count as income and negative ones as expenses; the home page totals
  both.
- Editing: add and edit forms that return to the budget list.
- Themes: light and dark mode.

## Labyrinth
- slug: labyrinth
- coursework: true
- image: projects/labyrinth/cover.webp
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
- Mazes: each one is generated by backtracking over a grid graph, so every level is new.
- Monster: it moves in straight lines, turns at walls and catches you from a neighbouring tile.
- Limited view: you see only three tiles around you.
- High scores: your score is saved to a database over JDBC when you are caught.

## iCarRental
- slug: icarental
- coursework: true
- image: projects/icarental/cover.webp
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
- oneLiner: A fugitive in the centre and four hunters in the corners; the hunters must trap the fugitive within a fixed number of turns.
- stack: Swing
- link: Code on GitHub | https://github.com/ELUCKTRON/gui-java-hunting-university
## Smart Tic-Tac-Toe
- slug: smart-tic-tac-toe
- coursework: true
- languages: Python
- subtitle: Game with a rule-based bot
- status: built
- period: Autumn 2024
- context: Programming in Python coursework at ELTE, semester 3.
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
- context: Programming in Python coursework at ELTE, semester 3.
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
# Experience

<!--
  Shown as a git graph: each role is a branch from start to end; no end = still going.
  - period: text visitors see; start / end: YYYY or YYYY-MM (they place the branch)
  - endLabel: optional text for the merge line instead of the end date
  - kind: work | study | course | hackathon | life (default work); branch colour follows time
  - project: <slug> or link: Label | https://... are shown when the role is opened
  ### Highlights: 2 to 4 facts, optional
-->

## Demonstrator, Applications of Discrete Models
- org: ELTE Faculty of Informatics
- period: Sep 2026 to Dec 2026
- start: 2026-09
- end: 2026-12
- summary: I supported students in the practice sessions of a course I took myself.

### Highlights
- Students turned number theory into working cryptography in Python, up to Miller-Rabin and Diffie-Hellman.
- I asked the question that got students to the answer, so the last step was theirs.
- I once got stuck in the same places, so I usually knew which step was missing.

## Software Development Intern
- org: ELTE Faculty of Informatics (Cybersecurity Lab)
- period: Mar 2026 to May 2026
- start: 2026-03
- end: 2026-05
- summary: Built and deployed the lab portal, during the sixth and last semester of my BSc.
- project: elte-cybersec-portal
- link: The lab on GitHub | https://github.com/elte-cybersec

### Highlights
- Nine pages and a GitHub organisation landing page. Every page reads from one typed data file, so the lab can update it without a developer.
- A Markdown parser that turns repository READMEs into walkthroughs with chapter navigation.
- Interactive SVG pieces in React: a research honeycomb, a project graph, a cipher playground and a small game.
- CI/CD with GitHub Actions, and four chapters of LaTeX documentation for whoever continues it.

## Blockchain Technology Educator
- org: Self-employed
- period: 2017 to 2023
- start: 2017
- end: 2023
- summary: Taught blockchain fundamentals to beginners for six years, one-to-one and in groups.

### Highlights
- Self-custody wallet security and practical risk management.
- Beginner material on how wallets, keys and transactions actually work.
- The security mistakes that cost people money.

## Founder and Manager
- org: Amore Café, Tehran
- period: 2015 to 2020
- start: 2015
- end: 2020-03
- kind: life
- summary: Founded and ran a café for five years. It closed in March 2020 when COVID shut
  hospitality down.

### Highlights
- Hired and trained a team of 10+.
- Handled purchasing, suppliers, inventory and budget myself.
- Grew its Instagram to 13.5K followers.

# Recognition

## 1st place, EIT Food Challenge Labs Hungary 2026
- date: 14 November 2026
- place: Budapest
- summary: I designed the device for FridgeMate, a clip-on fridge camera, and the two-stage
  pipeline that would run on it.
- hackathon: fridgemate

## 2nd place, EIT Water CLICK BLUE 2026
- date: 24 November 2026
- place: Vienna
- summary: I made the canvas and the business plan for BluPest, a community-run green space
  floating on the Danube.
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

## Spoken languages
- kind: note
- summary: English: full professional, IELTS Academic 7.5 (C1), BSc taught in English.
  Persian: native.

## Certificates
- kind: footnote
- summary: Java SE and Java EE, Tehran Institute of Technology, 2018.

# References

<!--
  Recommendation letters, in excerpts: the References page. The first one is the wide card.
  - role, org: who wrote it; context: how they know me; date: of the letter, optional
  - quote: the sentence that leads the card. ### Excerpt: more of the letter.
  Word for word from the letter; "..." marks a sentence that starts or ends earlier in the original.
  Never here: grades, email addresses, phone numbers, signatures. The files are in private/recommendations/.
-->

## Dr. Mohammed B. Alshawki
- role: Associate Professor
- org: Department of Computer Algebra, ELTE
- context: Supervised my internship at the Cybersecurity Lab
- date: 9 Nov 2026
- quote: He was able to understand the project requirements quickly during our frequent meetings, suggest good solutions, and deliver high-quality work.
- link: The portal I built there | /projects/elte-cybersec-portal

### Excerpt
He did an excellent job in both frontend and backend design and development, showing strong
technical knowledge, creativity, and attention to detail.

His positive attitude, commitment, and ability to work both independently and with others made him a
valuable member of our team.

I highly recommend him without hesitation.

## Dr. Győző Horváth
- role: Associate Professor, Head of Department
- org: Department of Media and Educational Technology, ELTE
- context: Taught me Web Programming and Advanced Web Development
- date: 6 Jan 2026
- quote: ... in terms of both technical competence and attitude, Saeed belongs to the top group of students I have taught in recent years.
- link: My BSc thesis, same supervisor | /projects/what2wear

### Excerpt
He is a reliable and highly independent student with a strong ability to learn new concepts quickly.

He shows clear attention to software design principles, project organization, and code readability.

## Dr. Tibor Nikovits
- role: Lecturer
- org: Department of Information Systems, ELTE
- context: Taught me Databases I
- date: 7 Dec 2025
- quote: His work reflects genuine intellectual curiosity and professional maturity.

### Excerpt
From the very beginning, Saeed was a well-prepared and engaged participant in the practice sessions.

Over the semester, he made visible progress and eventually became very confident in formulating
complex queries on his own, consistently demonstrating both technical growth and intellectual maturity.

He is also comfortable with more abstract concepts such as relational algebra, functional
dependencies, and normalization, and he does not shy away from challenging material.

## Dániel Varga
- role: Assistant Professor
- org: Department of Information Systems, ELTE
- context: Taught me Databases 2
- quote: I hereby recommend him without reservation for any academic or professional opportunity in his field.

### Excerpt
His analytical skills and consistent commitment to excellence were evident throughout the course.

## Zoltán Filipp
- role: Teacher of Mathematics
- org: Department of Numerical Analysis, ELTE
- context: Taught me Analysis 1 and 2
- date: 25 Dec 2025
- quote: ... he always kept asking questions about applications and higher level continuations of our topics.

### Excerpt
I liked his enthusiastic approach of solving problems and active participation at class work.
