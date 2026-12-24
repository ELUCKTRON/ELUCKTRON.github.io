import { z } from 'zod'

/** Keys of the site's pages. The page registry maps each key to a component; "home" is "/". */
export const PAGE_KEYS = [
  'home',
  'news',
  'projects',
  'education',
  'experience',
  'references',
  'globe',
  'cv',
] as const

const text = z.string().trim().min(1)
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'use lowercase-words-with-dashes')
const paragraphs = z.array(text)
const list = z.array(text)

/** Image path relative to public/assets/, e.g. "timeline/eit-food.jpg". */
export const assetPath = z
  .string()
  .regex(
    /^(?!\/)(?!.*\.\.)[A-Za-z0-9/_.-]+\.(jpe?g|png|webp|avif|svg|gif)$/i,
    'use a path inside public/assets/, like "timeline/event.jpg"',
  )

export const LinkSchema = z.object({
  label: text,
  href: text,
  kind: z.enum(['external', 'email', 'route']),
})

export const StatusSchema = z.enum(['built', 'designed', 'concept'])

export const PageSchema = z.object({
  title: text,
  key: z.enum(PAGE_KEYS),
  nav: z.boolean(),
  /** Optional lead sentence under the page heading. */
  intro: text.optional(),
  hint: text.optional(),
})

export const ProfileSchema = z.object({
  name: text,
  fullName: text,
  photo: assetPath.optional(),
  photoAlt: text.optional(),
  location: text,
  headline: text,
  summary: text,
  highlights: list,
  availability: text,
  /** One line in the footer about what the site does with visitor data. */
  privacy: text.optional(),
  email: z.email(),
  actions: z.array(LinkSchema),
  links: z.array(LinkSchema),
  /** Slugs of the projects on the landing page; the first one is the lead piece. */
  selected: z.array(slug),
  about: paragraphs.min(1),
  contact: paragraphs.min(1),
})

/** Left to right: what I did, what I learned, what a robot needs, where I'm heading. */
export const NETWORK_LAYERS = ['start', 'learned', 'need', 'goal'] as const

/** The small drawings of the network, `src/components/pages/home/network/glyphs/`. */
export const NETWORK_GLYPHS = [
  'home',
  'cap',
  'code',
  'cup',
  'speech',
  'bolt',
  'radar',
  'cloud',
  'kernel',
  'attention',
  'tree',
  'check',
  'people',
  'motor',
  'eye',
  'brain',
  'compass',
  'hand',
  'wheel',
  'robot',
] as const

/** A node of the "how I got here" network on the landing page. */
export const NetworkNodeSchema = z.object({
  title: text,
  /** Short label drawn next to the node. */
  short: text,
  layer: z.enum(NETWORK_LAYERS),
  glyph: z.enum(NETWORK_GLYPHS),
  /** Small second line under the label: when or where. */
  note: text.optional(),
  detail: text,
  /** Titles of nodes in the next layer this one feeds into. */
  feeds: list,
  links: z.array(LinkSchema),
})

/** YYYY, YYYY-MM or YYYY-MM-DD. */
const dateKey = z
  .string()
  .regex(/^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/, 'use YYYY, YYYY-MM or YYYY-MM-DD')

export const TIMELINE_KINDS = ['study', 'course', 'work', 'hackathon', 'life'] as const

export const TimelineEventSchema = z.object({
  title: text,
  /** Address of the event page; made from the title when left out. */
  slug: slug.optional(),
  /** Sort key: YYYY, YYYY-MM or YYYY-MM-DD. Newest is shown first. */
  date: dateKey,
  /** What visitors see instead of the formatted date, e.g. "Autumn 2026". */
  dateLabel: text.optional(),
  kind: z.enum(TIMELINE_KINDS),
  upcoming: z.boolean(),
  /** One of the results that matter most: shown larger, and first among equal dates. */
  major: z.boolean(),
  image: assetPath.optional(),
  imageAlt: text.optional(),
  hackathon: slug.optional(),
  project: slug.optional(),
  description: paragraphs.min(1),
  /** What a semester held, listed under the text on the event's page. */
  courses: list,
})

/** One step of a pipeline diagram; neighbours with the same stage are drawn together. */
export const PipelineStepSchema = z.object({ stage: text, title: text, detail: text })

/** A certificate shown as an image; the original file stays private. */
export const CertificateSchema = z.object({
  title: text,
  image: assetPath,
  /** Width/height of the image, so the page keeps its place while it loads. */
  shape: z.string().regex(/^\d+\/\d+$/, 'use a shape like "1108/1600"'),
  alt: text,
})

export const HackathonSchema = z.object({
  title: text,
  slug,
  result: text,
  rank: z.number().int().positive(),
  project: text,
  projectNote: text.optional(),
  estimatesNote: text.optional(),
  status: StatusSchema,
  date: text,
  place: text,
  schedule: list,
  organisers: list.min(1),
  partners: list,
  team: list.min(1),
  oneLiner: text,
  image: assetPath.optional(),
  imageAlt: text.optional(),
  links: z.array(LinkSchema),
  problem: paragraphs,
  /** What the team proposed, next to the problem. */
  idea: paragraphs,
  myPart: list.min(1),
  teamWork: list,
  estimates: list,
  conceptElements: list,
  honestLimits: list.min(1),
  learned: paragraphs,
  aiNote: paragraphs,
  /** Steps of a system the project designs, drawn as a diagram on its page. */
  pipeline: z.array(PipelineStepSchema),
  /** One line under the diagram. */
  pipelineNote: text.optional(),
  certificates: z.array(CertificateSchema),
})

/** Project video: a .mp4/.webm inside public/assets/, or a YouTube watch or youtu.be link. */
const VIDEO_FILE = /^(?!\/)(?!.*\.\.)[A-Za-z0-9/_.-]+\.(mp4|webm)$/i
const YOUTUBE = /^https:\/\/(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[A-Za-z0-9_-]{6,}/

/** One scene of the point-cloud viewer: made by scripts/convert-cloud.py. */
export const CloudSceneSchema = z.object({
  title: text,
  /** The points, a .cloud file in public/assets/. */
  cloud: z
    .string()
    .regex(/^(?!\/)(?!.*\.\.)[A-Za-z0-9/_.-]+\.cloud$/, 'use a .cloud path inside public/assets/'),
  photo: assetPath,
  photoAlt: text,
  /** Drawing of the cloud, shown while loading and without WebGL. */
  drawing: assetPath,
  caption: text,
})

export const ProjectSchema = z.object({
  title: text,
  slug,
  subtitle: text.optional(),
  status: StatusSchema,
  featured: z.boolean(),
  /** A course assignment; left out, it is applied work (thesis, internship, real users). */
  coursework: z.boolean(),
  period: text.optional(),
  context: text.optional(),
  oneLiner: text,
  /** Programming languages the project is written in (filter tags on the Projects page). */
  languages: list,
  stack: list.min(1),
  repoNote: text.optional(),
  image: assetPath.optional(),
  imageAlt: text.optional(),
  /** Shape of the image when it is not close to 16/10, so the card shows all of it. */
  imageRatio: z
    .string()
    .regex(/^\d+\/\d+$/, 'use a shape like "16/9"')
    .optional(),
  /** Reconstructed scenes to turn in 3D at the top of the page. */
  clouds: z.array(CloudSceneSchema),
  /** A video file in public/assets/ (.mp4 or .webm) or a YouTube link. */
  video: z
    .string()
    .refine((value) => VIDEO_FILE.test(value) || YOUTUBE.test(value), {
      message: 'use a .mp4/.webm path inside public/assets/ or a YouTube link',
    })
    .optional(),
  /** Thumbnail before the video plays; the project image when left out. */
  videoPoster: assetPath.optional(),
  links: z.array(LinkSchema),
  built: list,
  /** Why the project exists. */
  why: paragraphs,
  /** The method step by step, when that says more than a list of what was built. */
  howItWorks: list,
  /** The main path through the program, drawn as a diagram. */
  pipeline: z.array(PipelineStepSchema),
  pipelineNote: text.optional(),
  learned: paragraphs,
  honestNote: paragraphs,
})

export const ExperienceSchema = z
  .object({
    title: text,
    org: text,
    /** Text shown to visitors, e.g. "2017 to 2023". */
    period: text,
    /** Where the branch starts and merges in the graph; no end = still going. */
    start: dateKey,
    end: dateKey.optional(),
    /** Shown on the merge line instead of the end date, e.g. "2026". */
    endLabel: text.optional(),
    /** Same kinds as the News timeline. */
    kind: z.enum(TIMELINE_KINDS),
    summary: text,
    /** 2 to 4 facts shown when the role is opened. */
    highlights: list,
    project: slug.optional(),
    links: z.array(LinkSchema),
  })
  .refine(({ start, end }) => !end || end >= start, {
    path: ['end'],
    message: 'must not be before the start; write both in the same way, e.g. YYYY-MM',
  })

export const AwardSchema = z.object({
  title: text,
  kind: z.enum(['award', 'note', 'footnote']),
  date: text.optional(),
  place: text.optional(),
  summary: text.optional(),
  hackathon: slug.optional(),
})

/** A recommendation letter in excerpts. The signed file, with contact details, stays private. */
export const ReferenceSchema = z.object({
  title: text,
  role: text,
  org: text,
  /** How this person knows me. */
  context: text,
  date: text.optional(),
  /** The sentence that leads the card, word for word. */
  quote: text,
  excerpt: paragraphs.min(1),
  links: z.array(LinkSchema),
})

export const PortfolioSchema = z.object({
  pages: z.array(PageSchema).min(1),
  profile: ProfileSchema,
  network: z.array(NetworkNodeSchema),
  timeline: z.array(TimelineEventSchema),
  hackathons: z.array(HackathonSchema),
  projects: z.array(ProjectSchema),
  experience: z.array(ExperienceSchema),
  recognition: z.array(AwardSchema),
  references: z.array(ReferenceSchema),
})

export type PageKey = (typeof PAGE_KEYS)[number]
export type Link = z.infer<typeof LinkSchema>
export type Status = z.infer<typeof StatusSchema>
export type Page = z.infer<typeof PageSchema>
export type NetworkNode = z.infer<typeof NetworkNodeSchema>
export type NetworkLayer = (typeof NETWORK_LAYERS)[number]
export type NetworkGlyph = (typeof NETWORK_GLYPHS)[number]
export type Profile = z.infer<typeof ProfileSchema>
export type TimelineKind = (typeof TIMELINE_KINDS)[number]
export type TimelineEvent = z.infer<typeof TimelineEventSchema>
export type Certificate = z.infer<typeof CertificateSchema>
export type Hackathon = z.infer<typeof HackathonSchema>
export type Project = z.infer<typeof ProjectSchema>
export type Experience = z.infer<typeof ExperienceSchema>
export type Award = z.infer<typeof AwardSchema>
export type Reference = z.infer<typeof ReferenceSchema>
export type Portfolio = z.infer<typeof PortfolioSchema>
