// npm run sync:courses [-- <file>]: copies the university's courses.json into content/ after checking
// it, and prints what changed. Nothing is written when the source is missing or not valid.
import { copyFileSync, existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { coursesSource } from '../src/lib/content/sources/courses.ts'

const DEFAULT_SOURCE = 'S:/University/courses.json'

interface Named {
  name: string
}

/** Course names that are new, gone, or have different content. */
export function diffCourses(before: Named[], after: Named[]) {
  const old = new Map(before.map((course) => [course.name, course]))
  const now = new Set(after.map((course) => course.name))
  return {
    added: after.filter((course) => !old.has(course.name)).map((course) => course.name),
    removed: before.filter((course) => !now.has(course.name)).map((course) => course.name),
    changed: after
      .filter((c) => old.has(c.name) && !isDeepStrictEqual(old.get(c.name), c))
      .map((course) => course.name),
  }
}

const readJson = (file: string): unknown => JSON.parse(readFileSync(file, 'utf8'))

/** Current names for the diff; a missing or broken copy counts as empty, since it is replaced. */
function readCopy(file: string): Named[] {
  try {
    const value = readJson(file)
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

function sync(source: string) {
  const root = path.resolve(import.meta.dirname, '..')
  const target = path.join(root, coursesSource.files.synced)
  if (!existsSync(source)) {
    throw new Error(`Source not found: ${source}\ncontent/courses.json was left as it is.`)
  }

  let incoming: unknown
  try {
    incoming = readJson(source)
    // The whole build runs here, so a file that would break the site is never copied.
    coursesSource.build({
      synced: incoming,
      site: readJson(path.join(root, coursesSource.files.site)),
    })
  } catch (error) {
    throw new Error(`${(error as Error).message}\ncontent/courses.json was left as it is.`)
  }

  const diff = diffCourses(readCopy(target), incoming as Named[])
  copyFileSync(source, target)
  console.log(`Copied ${(incoming as Named[]).length} courses from ${source}`)
  for (const [label, names] of Object.entries(diff)) {
    console.log(`  ${label}: ${names.length ? names.join(', ') : 'none'}`)
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  try {
    sync(path.resolve(process.argv[2] ?? DEFAULT_SOURCE))
  } catch (error) {
    console.error((error as Error).message)
    process.exitCode = 1
  }
}
