import type { Project } from '../lib/content/schema.ts'

export const QUICK_FILTERS = ['all', 'applied', 'coursework', 'featured', 'video'] as const
export type QuickFilter = (typeof QUICK_FILTERS)[number]

export interface ProjectFilterState {
  quick: QuickFilter
  search: string
  /** Every selected tag must be present (languages or stack). */
  tags: string[]
}

export const EMPTY_FILTERS: ProjectFilterState = { quick: 'all', search: '', tags: [] }

const normal = (value: string) => value.trim().toLowerCase()

/** All tags of a project: its languages and its stack. */
export function tagsOf(project: Project) {
  return [...project.languages, ...project.stack]
}

export function matches(project: Project, filters: ProjectFilterState) {
  if (filters.quick === 'featured' && !project.featured) return false
  if (filters.quick === 'video' && !project.video) return false
  if (filters.quick === 'applied' && project.coursework) return false
  if (filters.quick === 'coursework' && !project.coursework) return false
  const search = normal(filters.search)
  if (search) {
    const name = normal(`${project.title} ${project.subtitle ?? ''}`)
    if (!name.includes(search)) return false
  }
  const own = new Set(tagsOf(project).map(normal))
  return filters.tags.every((tag) => own.has(normal(tag)))
}

/** Applied work first, then featured, then the order of userdata.md. */
export function filterProjects(projects: Project[], filters: ProjectFilterState) {
  return projects
    .filter((project) => matches(project, filters))
    .sort(
      (a, b) =>
        Number(a.coursework) - Number(b.coursework) || Number(b.featured) - Number(a.featured),
    )
}

interface TagCount {
  tag: string
  count: number
}

function countTags(values: string[]): TagCount[] {
  const counts = new Map<string, TagCount>()
  for (const value of values) {
    const key = normal(value)
    const entry = counts.get(key) ?? { tag: value, count: 0 }
    entry.count++
    counts.set(key, entry)
  }
  return [...counts.values()].sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
}

/** Tag chips in two groups; a language is not repeated in the stack group. */
export function tagGroups(projects: Project[]) {
  const languages = countTags(projects.flatMap((project) => project.languages))
  const languageKeys = new Set(languages.map((entry) => normal(entry.tag)))
  const stack = countTags(
    projects.flatMap((project) => project.stack).filter((tag) => !languageKeys.has(normal(tag))),
  )
  return { languages, stack }
}
