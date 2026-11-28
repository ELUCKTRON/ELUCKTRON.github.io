import { z } from 'zod'

/** Keys of the site's pages. The page registry maps each key to a component; "home" is "/". */
export const PAGE_KEYS = ['home', 'news', 'projects', 'education', 'experience'] as const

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

/** PDF path relative to public/assets/, e.g. "cv/saeed-khanloo-cv.pdf". */
export const documentPath = z
  .string()
  .regex(/^(?!\/)(?!.*\.\.)[A-Za-z0-9/_.-]+\.pdf$/i, 'use a PDF path inside public/assets/, like "cv/cv.pdf"')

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
})

/** Book colours on the Education shelves. A "#rrggbb" value works too. */
export const BOOK_COLORS = [
  'navy',
  'blue',
  'sky',
  'teal',
  'green',
  'olive',
  'amber',
  'orange',
  'rust',
  'red',
  'rose',
  'plum',
  'violet',
  'slate',
  'sand',
] as const

const bookColor = z.union([
  z.enum(BOOK_COLORS),
  z.string().regex(/^#[0-9a-fA-F]{6}$/, `use one of ${BOOK_COLORS.join(', ')} or #rrggbb`),
])

export const CourseSchema = z.object({
  title: text,
  /** Slug of the Education entry this course belongs to. */
  degree: slug,
  term: text.optional(),
  school: text.optional(),
  /** Left out: finished, unless the degree is current. */
  status: z.enum(['in progress', 'done']).optional(),
  description: text.optional(),
  /** "What I loved" about the course. */
  loved: text.optional(),
  /** Book colour; left out, one is picked from the title. */
  color: bookColor.optional(),
  image: assetPath.optional(),
  imageAlt: text.optional(),
  project: slug.optional(),
  links: z.array(LinkSchema),
  topics: list,
  built: list,
})

export const ProfileSchema = z.object({
  name: text,
  fullName: text,
  photo: assetPath.optional(),
  photoAlt: text.optional(),
  /** CV to download; removed at build time when the file is missing. */
  cv: documentPath.optional(),
  location: text,
  headline: text,
  summary: text,
  highlights: list,
  availability: text,
  email: z.email(),
  actions: z.array(LinkSchema),
  links: z.array(LinkSchema),
  about: paragraphs.min(1),
  contact: paragraphs.min(1),
})

export const NETWORK_LAYERS = ['input', 'hidden', 'output'] as const

/** A node of the "how I got here" network on the landing page. */
export const NetworkNodeSchema = z.object({
  title: text,
  /** Short label drawn next to the node. */
  short: text,
  layer: z.enum(NETWORK_LAYERS),
  period: text.optional(),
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
  image: assetPath.optional(),
  imageAlt: text.optional(),
  hackathon: slug.optional(),
  project: slug.optional(),
  description: paragraphs.min(1),
})

export const HackathonSchema = z.object({
  title: text,
  slug,
  result: text,
  rank: z.number().int().positive(),
  project: text,
  projectNote: text.optional(),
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
  myPart: list.min(1),
  teamWork: list,
  estimates: list,
  conceptElements: list,
  honestLimits: list.min(1),
  aiNote: paragraphs,
})

/** Project video: a .mp4/.webm inside public/assets/, or a YouTube watch or youtu.be link. */
const VIDEO_FILE = /^(?!\/)(?!.*\.\.)[A-Za-z0-9/_.-]+\.(mp4|webm)$/i
const YOUTUBE = /^https:\/\/(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[A-Za-z0-9_-]{6,}/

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
  honestNote: paragraphs,
})

export const ExperienceSchema = z.object({
  title: text,
  org: text,
  /** Text shown to visitors, e.g. "2017 to 2023". */
  period: text,
  /** Where the branch starts and merges in the graph; no end = still going. */
  start: dateKey,
  end: dateKey.optional(),
  /** Shown on the merge line instead of the end date, e.g. "2026". */
  endLabel: text.optional(),
  /** Colour of the branch (same kinds as the News timeline). */
  kind: z.enum(TIMELINE_KINDS),
  summary: text,
  project: slug.optional(),
})

export const EducationSchema = z.object({
  title: text,
  /** Courses point to their degree with this; made from the title when left out. */
  slug: slug.optional(),
  /** Still studying: its courses are drawn as in progress. */
  current: z.boolean(),
  school: text,
  period: text,
  result: text.optional(),
  compact: z.boolean(),
  details: list,
  coursework: list,
})

export const AwardSchema = z.object({
  title: text,
  kind: z.enum(['award', 'note', 'footnote']),
  date: text.optional(),
  place: text.optional(),
  summary: text.optional(),
  hackathon: slug.optional(),
})

export const PortfolioSchema = z.object({
  pages: z.array(PageSchema).min(1),
  profile: ProfileSchema,
  network: z.array(NetworkNodeSchema),
  timeline: z.array(TimelineEventSchema),
  hackathons: z.array(HackathonSchema),
  projects: z.array(ProjectSchema),
  experience: z.array(ExperienceSchema),
  education: z.array(EducationSchema),
  coursework: z.array(CourseSchema),
  recognition: z.array(AwardSchema),
})

export type PageKey = (typeof PAGE_KEYS)[number]
export type Link = z.infer<typeof LinkSchema>
export type Status = z.infer<typeof StatusSchema>
export type Page = z.infer<typeof PageSchema>
export type NetworkNode = z.infer<typeof NetworkNodeSchema>
export type NetworkLayer = (typeof NETWORK_LAYERS)[number]
export type Profile = z.infer<typeof ProfileSchema>
export type TimelineKind = (typeof TIMELINE_KINDS)[number]
export type TimelineEvent = z.infer<typeof TimelineEventSchema>
export type Hackathon = z.infer<typeof HackathonSchema>
export type Project = z.infer<typeof ProjectSchema>
export type Experience = z.infer<typeof ExperienceSchema>
export type Education = z.infer<typeof EducationSchema>
export type Award = z.infer<typeof AwardSchema>
export type Portfolio = z.infer<typeof PortfolioSchema>
export type Course = z.infer<typeof CourseSchema>
export type BookColor = (typeof BOOK_COLORS)[number]
