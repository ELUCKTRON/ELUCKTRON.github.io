import { z } from 'zod'
import { TIMELINE_KINDS } from '../schema.ts'
import { readJson } from './readJson.ts'
import type { ContentSource } from './types.ts'

const text = z.string().trim().min(1)
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const isoDate = z.string().regex(/^\d{4}(-\d{2}){0,2}$/)

export const LinkedInPostSchema = z.strictObject({
  slug,
  /** Slug of the "# Timeline" event this post is about; left out, the post is its own News event. */
  event: slug.optional(),
  date: isoDate,
  type: z.enum(['post', 'repost']),
  kind: z.enum(TIMELINE_KINDS),
  title: text,
  summary: text,
  /** More paragraphs for the event page. */
  body: z.array(text).optional(),
  tags: z.array(text),
  url: z.url({ protocol: /^https$/, hostname: /(^|\.)linkedin\.com$/ }),
})

export const SkillGroupSchema = z.strictObject({
  group: text,
  note: text.optional(),
  items: z.array(text).min(1),
})

export const LinkedInSchema = z.strictObject({
  profileUrl: z.url(),
  updated: isoDate,
  posts: z.array(LinkedInPostSchema),
  skills: z.array(SkillGroupSchema),
  certifications: z.array(z.strictObject({ title: text, issuer: text, date: isoDate })),
  languages: z.array(z.strictObject({ name: text, level: text })),
})

export type LinkedInPost = z.infer<typeof LinkedInPostSchema>
export type SkillGroup = z.infer<typeof SkillGroupSchema>
export type LinkedInData = z.infer<typeof LinkedInSchema>

/** Public LinkedIn facts in my own words, newest post first. */
export const linkedinSource: ContentSource<LinkedInData> = {
  id: 'linkedin',
  files: { linkedin: 'content/linkedin.json' },
  copyRules: 'error',
  build(raw) {
    const data = readJson(LinkedInSchema, raw.linkedin, 'content/linkedin.json')
    return { ...data, posts: data.posts.toSorted((a, b) => b.date.localeCompare(a.date)) }
  },
}
