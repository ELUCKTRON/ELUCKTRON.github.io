import { z } from 'zod'
import { slugify } from '../../../utils/slugify.ts'
import { findCopyViolations } from '../copyRules.ts'
import { readJson } from './readJson.ts'
import type { ContentSource } from './types.ts'

/** Named book colours for the site's own courses. A "#rrggbb" value works too. */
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

const text = z.string().trim().min(1)
const key = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'use lowercase-words-with-dashes')
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'use a colour like #5353C6')
const repo = z.url({ protocol: /^https$/, error: 'use an https:// address' })
const topics = z.array(z.object({ name: text, details: text.optional() }))

/**
 * One course as written in courses.json (synced from the university folder; do not edit the copy).
 * Keys the site does not know yet are dropped, so the source can grow without breaking the build.
 */
export const SyncedCourseSchema = z.object({
  name: text,
  color: hex,
  description: text,
  topics,
  /** Repository of the course; "" until it is published. */
  url: z.union([z.literal(''), repo]),
})

/** One bookcase. Synced courses find it by the start of their repository name. */
export const ShelfSchema = z.strictObject({
  key,
  title: text,
  school: text,
  period: text,
  result: text.optional(),
  /** Kept behind wooden doors until the visitor opens them: for a long shelf that matters less. */
  closed: z.boolean().optional(),
  /** Still going: its courses count as in progress unless they say otherwise. */
  current: z.boolean(),
  /** e.g. "ELTE-BSC-": a course at github.com/<user>/ELTE-BSC-Analysis-1 belongs here. */
  repoPrefixes: z.array(text),
  details: z.array(text),
})

/**
 * A course the synced file does not have. When it has one with the same name on the same shelf, the
 * synced text wins and this entry only adds what the synced file cannot say (status, loved, page).
 */
export const SiteCourseSchema = z.strictObject({
  shelf: key,
  name: text,
  description: text.optional(),
  topics: topics.optional(),
  built: z.array(text).optional(),
  loved: text.optional(),
  status: z.enum(['in progress', 'done']).optional(),
  /** Closest to the work I look for: a star on the spine, first on its shelf, in this file's order. */
  starred: z.boolean().optional(),
  term: text.optional(),
  school: text.optional(),
  color: z.union([z.enum(BOOK_COLORS), hex]).optional(),
  url: repo.optional(),
  /** A page of this site about the work, e.g. "/hackathons/fridgemate". */
  page: z
    .string()
    .regex(/^\/(projects|hackathons)\/[a-z0-9-]+$/, 'use /projects/<slug> or /hackathons/<slug>')
    .optional(),
})

export const EducationSchema = z.strictObject({
  /** Shelf for synced courses that have no repository yet. */
  defaultShelf: key,
  shelves: z.array(ShelfSchema).min(1),
  courses: z.array(SiteCourseSchema),
})

export type BookColor = (typeof BOOK_COLORS)[number]
export type SyncedCourse = z.infer<typeof SyncedCourseSchema>
export type SiteCourse = z.infer<typeof SiteCourseSchema>
export type EducationFile = z.infer<typeof EducationSchema>

export interface Book extends Omit<
  SiteCourse,
  'shelf' | 'status' | 'starred' | 'description' | 'topics' | 'built'
> {
  /** Unique on the page: "<shelf>/<name as a slug>". */
  key: string
  description: string
  topics: z.infer<typeof topics>
  built: string[]
  done: boolean
  starred: boolean
}

export interface Shelf extends Omit<z.infer<typeof ShelfSchema>, 'repoPrefixes'> {
  books: Book[]
}

export interface CoursesData {
  shelves: Shelf[]
}

const sameName = (a: string, b: string) => slugify(a) === slugify(b)

/** Repository prefix first, then the shelf of the site's own course of that name, then the default. */
function shelfOf(course: SyncedCourse, file: EducationFile) {
  const repoName = course.url.split('/').at(-1) ?? ''
  const byRepo = file.shelves.find((s) =>
    s.repoPrefixes.some((prefix) => repoName.startsWith(prefix)),
  )
  if (byRepo) return byRepo.key
  return file.courses.find((own) => sameName(own.name, course.name))?.shelf ?? file.defaultShelf
}

/**
 * Both files -> shelves of books. On a shelf, starred courses come first, in file order. Then the
 * courses only the site has, in file order, then the synced ones, newest first (courses.json runs
 * from the first semester to the last).
 */
export function buildShelves(synced: SyncedCourse[], file: EducationFile): Shelf[] {
  const known = new Set(file.shelves.map((shelf) => shelf.key))
  const unknown = [file.defaultShelf, ...file.courses.map((c) => c.shelf)].find(
    (k) => !known.has(k),
  )
  if (unknown) throw new Error(`content/education.json: there is no shelf "${unknown}".`)

  const placed = synced.map((course) => ({ course, shelf: shelfOf(course, file) }))
  return file.shelves.map((shelf) => {
    const fromSync = placed
      .filter((entry) => entry.shelf === shelf.key)
      .map((entry) => entry.course)
    const own = file.courses.filter((course) => course.shelf === shelf.key)

    const toBook = (course: SyncedCourse | undefined, site?: SiteCourse): Book => {
      const {
        shelf: _shelf,
        status,
        starred = false,
        ...extras
      } = site ?? { shelf: shelf.key, name: course!.name }
      const book = { ...extras, ...course, url: course?.url || extras.url }
      if (!book.description) {
        throw new Error(
          `content/education.json: "${book.name}" needs a description (courses.json has no course of that name on "${shelf.title}").`,
        )
      }
      return {
        ...book,
        key: `${shelf.key}/${slugify(book.name)}`,
        description: book.description,
        topics: book.topics ?? [],
        built: extras.built ?? [],
        done: status ? status === 'done' : !shelf.current,
        starred,
      }
    }

    const siteOf = (course: SyncedCourse) => own.find((site) => sameName(site.name, course.name))
    const unsorted = [
      ...own
        .filter((site) => !fromSync.some((course) => sameName(course.name, site.name)))
        .map((site) => toBook(undefined, site)),
      ...fromSync.toReversed().map((course) => toBook(course, siteOf(course))),
    ]
    const inFile = (book: Book) => own.findIndex((site) => sameName(site.name, book.name))
    const books = [
      ...unsorted.filter((book) => book.starred).sort((a, b) => inFile(a) - inFile(b)),
      ...unsorted.filter((book) => !book.starred),
    ]
    const keys = books.map((book) => book.key)
    const twice = books.find((book, index) => keys.indexOf(book.key) !== index)
    if (twice) throw new Error(`"${twice.name}" is on the shelf "${shelf.title}" twice.`)
    const { key, title, school, period, result, closed, current, details } = shelf
    return { key, title, school, period, result, closed, current, details, books }
  })
}

export const coursesSource: ContentSource<CoursesData> = {
  id: 'courses',
  files: { synced: 'content/courses.json', site: 'content/education.json' },
  // The synced text is written elsewhere: warn only. The site's own text is checked in build().
  copyRules: 'warn',
  build(raw) {
    const synced = readJson(z.array(SyncedCourseSchema), raw.synced, 'content/courses.json')
    const site = readJson(EducationSchema, raw.site, 'content/education.json')
    const broken = findCopyViolations(site).map((v) => `  ${v.path}: ${v.rule}`)
    if (broken.length)
      throw new Error(`content/education.json: copy rules broken:\n${broken.join('\n')}`)
    return { shelves: buildShelves(synced, site) }
  },
}
