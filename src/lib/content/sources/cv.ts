import { z } from 'zod'
import { EducationSchema } from './courses.ts'
import { LinkedInSchema, type LinkedInData } from './linkedin.ts'
import { readJson } from './readJson.ts'
import type { ContentSource } from './types.ts'

const text = z.string().trim().min(1)
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'use lowercase-words-with-dashes')
const bullets = z.array(text).min(1).optional()

/** Sections a sheet can show. `sections` of a CV picks them and sets their order. */
export const CV_SECTIONS = [
  'profile',
  'coursework',
  'projects',
  'experience',
  'education',
  'skills',
  'recognition',
  'languages',
] as const

/**
 * References point to facts that live elsewhere: `project`, `hackathon`, `experience` and
 * `recognition` to content/userdata.md (its slug, or the title written as a slug), `education` to a
 * shelf key in content/education.json, skill `group` and `certificates` to content/linkedin.json.
 * Everything next to a reference overrides it.
 */
const projectOverrides = {
  note: text.optional(),
  stack: z.array(text).optional(),
  bullets,
  /** Text of a link to the project's own page on this site, instead of its first outside link. */
  page: text.optional(),
}
const ProjectRefSchema = z.union([
  z.strictObject({ project: slug, ...projectOverrides }),
  z.strictObject({ hackathon: slug, ...projectOverrides }),
  // Built work without an entry in userdata.md yet.
  z.strictObject({
    title: text,
    period: text.optional(),
    note: text.optional(),
    stack: z.array(text).optional(),
    /** Where the code is. */
    link: z.url({ protocol: /^https$/ }).optional(),
    bullets: z.array(text).min(1),
  }),
])

const SkillRefSchema = z.strictObject({
  group: text,
  /** Which skills of the group, in this order; left out, all of them. */
  items: z.array(text).min(1).optional(),
})

const CvSchema = z.strictObject({
  slug,
  label: text,
  /** One line for the CV menu and the page. */
  summary: text,
  /** true shows a "Work in progress" tag on the page. */
  draft: z.boolean().default(false),
  headline: text,
  /** What I am looking for, in the head of the sheet. */
  seeking: text,
  profile: text,
  sections: z.array(z.enum(CV_SECTIONS)).min(1),
  coursework: z.array(z.strictObject({ title: text, period: text.optional(), text })).default([]),
  projects: z.array(ProjectRefSchema).default([]),
  experience: z
    .array(z.strictObject({ experience: slug, page: projectOverrides.page, bullets }))
    .default([]),
  education: z.array(z.strictObject({ education: slug, bullets })).default([]),
  skills: z.array(SkillRefSchema).default([]),
  recognition: z.array(slug).default([]),
  certificates: z.array(text).default([]),
})

export const CvsSchema = z
  .strictObject({
    /** Address of this site, printed in the contact line. */
    site: z.url({ protocol: /^https$/ }),
    cvs: z.array(CvSchema).min(1),
  })
  .superRefine(({ cvs }, ctx) => {
    const seen = new Set<string>()
    for (const cv of cvs) {
      if (seen.has(cv.slug)) ctx.addIssue(`two CVs share the slug "${cv.slug}"`)
      seen.add(cv.slug)
      if (new Set(cv.sections).size !== cv.sections.length) {
        ctx.addIssue(`${cv.slug}: a section appears twice`)
      }
    }
  })

type CvSpec = z.infer<typeof CvSchema>

export type CvSectionKey = (typeof CV_SECTIONS)[number]
export type CvProjectRef = z.infer<typeof ProjectRefSchema>

export interface CvSkillGroup {
  group: string
  note?: string
  items: string[]
}

// Only the parts a CV uses, so changes elsewhere in those files cannot break this page.
const { skills, languages, certifications } = LinkedInSchema.shape
const FactsSchema = z.object({ skills, languages, certifications })
const DegreesSchema = z.object({ shelves: EducationSchema.shape.shelves })

type Facts = z.infer<typeof FactsSchema> & z.infer<typeof DegreesSchema>

export interface CvDegree {
  title: string
  school: string
  period: string
  result?: string
  bullets: string[]
}

/** A CV with its JSON references filled in; the userdata.md ones stay references. */
export type BuiltCv = Omit<CvSpec, 'skills' | 'certificates' | 'education'> & {
  education: CvDegree[]
  skills: CvSkillGroup[]
  languages: LinkedInData['languages']
  certificates: LinkedInData['certifications']
}

export interface CvData {
  site: string
  cvs: BuiltCv[]
}

function find<T>(items: T[], matches: (item: T) => boolean, problem: string): T {
  const found = items.find(matches)
  if (!found) throw new Error(problem)
  return found
}

function buildCv(cv: CvSpec, facts: Facts): BuiltCv {
  const skills = cv.skills.map(({ group, items }) => {
    const source = find(
      facts.skills,
      (entry) => entry.group === group,
      `${cv.slug}: no skill group "${group}" in content/linkedin.json`,
    )
    const unknown = items?.find((item) => !source.items.includes(item))
    if (unknown) throw new Error(`${cv.slug}: "${unknown}" is not a skill in "${group}"`)
    return { ...source, items: items ?? source.items }
  })
  const certificates = cv.certificates.map((title) =>
    find(
      facts.certifications,
      (entry) => entry.title === title,
      `${cv.slug}: no certificate "${title}" in content/linkedin.json`,
    ),
  )
  const education = cv.education.map((ref) => {
    const { title, school, period, result, details } = find(
      facts.shelves,
      (shelf) => shelf.key === ref.education,
      `${cv.slug}: no degree "${ref.education}" in content/education.json`,
    )
    return { title, school, period, result, bullets: ref.bullets ?? details }
  })
  return { ...cv, skills, certificates, education, languages: facts.languages }
}

export const cvSource: ContentSource<CvData> = {
  id: 'cv',
  files: {
    cvs: 'content/cvs.json',
    linkedin: 'content/linkedin.json',
    education: 'content/education.json',
  },
  copyRules: 'error',
  build(raw) {
    const { site, cvs } = readJson(CvsSchema, raw.cvs, 'content/cvs.json')
    const facts = { ...FactsSchema.parse(raw.linkedin), ...DegreesSchema.parse(raw.education) }
    return { site, cvs: cvs.map((cv) => buildCv(cv, facts)) }
  },
}
