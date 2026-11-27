import { z } from 'zod'

/** Keys of the home-page sections. The section registry maps each key to a component. */
export const SECTION_KEYS = [
  'hero',
  'about',
  'news',
  'hackathons',
  'projects',
  'coursework',
  'experience',
  'education',
  'skills',
  'recognition',
  'contact',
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
  kind: z.enum(['external', 'email', 'section', 'route']),
})

export const StatusSchema = z.enum(['built', 'designed', 'concept'])

export const SectionSchema = z.object({
  title: text,
  key: z.enum(SECTION_KEYS),
  nav: z.boolean(),
  /** Optional lead sentence under the section heading. */
  intro: text.optional(),
})

export const CourseSchema = z.object({
  title: text,
  term: text,
  school: text,
  status: z.enum(['in progress', 'done']),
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

export const TIMELINE_KINDS = ['study', 'course', 'work', 'hackathon', 'life'] as const

export const TimelineEventSchema = z.object({
  title: text,
  /** Sort key: YYYY, YYYY-MM or YYYY-MM-DD. Newest is shown first. */
  date: z
    .string()
    .regex(/^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/, 'use YYYY, YYYY-MM or YYYY-MM-DD'),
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

export const ProjectSchema = z.object({
  title: text,
  slug,
  subtitle: text.optional(),
  status: StatusSchema,
  featured: z.boolean(),
  period: text.optional(),
  context: text.optional(),
  oneLiner: text,
  stack: list.min(1),
  repoNote: text.optional(),
  image: assetPath.optional(),
  imageAlt: text.optional(),
  links: z.array(LinkSchema),
  built: list,
  honestNote: paragraphs,
})

export const ExperienceSchema = z.object({
  title: text,
  org: text,
  period: text,
  current: z.boolean(),
  summary: text,
  project: slug.optional(),
})

export const EducationSchema = z.object({
  title: text,
  school: text,
  period: text,
  result: text.optional(),
  compact: z.boolean(),
  details: list,
  coursework: list,
})

export const SkillGroupSchema = z.object({
  title: text,
  note: text.optional(),
  kind: z.enum(['skills', 'studying']),
  tags: list.min(1),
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
  sections: z.array(SectionSchema).min(1),
  profile: ProfileSchema,
  timeline: z.array(TimelineEventSchema),
  hackathons: z.array(HackathonSchema),
  projects: z.array(ProjectSchema),
  experience: z.array(ExperienceSchema),
  education: z.array(EducationSchema),
  coursework: z.array(CourseSchema),
  skills: z.array(SkillGroupSchema),
  recognition: z.array(AwardSchema),
})

export type SectionKey = (typeof SECTION_KEYS)[number]
export type Link = z.infer<typeof LinkSchema>
export type Status = z.infer<typeof StatusSchema>
export type Section = z.infer<typeof SectionSchema>
export type Profile = z.infer<typeof ProfileSchema>
export type TimelineKind = (typeof TIMELINE_KINDS)[number]
export type TimelineEvent = z.infer<typeof TimelineEventSchema>
export type Hackathon = z.infer<typeof HackathonSchema>
export type Project = z.infer<typeof ProjectSchema>
export type Experience = z.infer<typeof ExperienceSchema>
export type Education = z.infer<typeof EducationSchema>
export type SkillGroup = z.infer<typeof SkillGroupSchema>
export type Award = z.infer<typeof AwardSchema>
export type Portfolio = z.infer<typeof PortfolioSchema>
export type Course = z.infer<typeof CourseSchema>
