import type { Project } from '../content/schema.ts'

export const QUICK_FILTERS = ['all', 'applied', 'coursework', 'video'] as const
export type QuickFilter = (typeof QUICK_FILTERS)[number]

export interface ProjectFilterState {
  quick: QuickFilter
  search: string
  /** Every selected tag must be present (languages or stack). */
  tags: string[]
}

export const EMPTY_FILTERS: ProjectFilterState = { quick: 'all', search: '', tags: [] }

const normal = (value: string) => value.trim().toLowerCase()

export const sameTag = (a: string, b: string) => normal(a) === normal(b)

/** Address (?show=…&q=…&tag=…&tag=…) -> filters. Unknown values are ignored. */
export function filtersFromParams(params: URLSearchParams): ProjectFilterState {
  const show = params.get('show')
  return {
    quick: QUICK_FILTERS.find((value) => value === show) ?? 'all',
    search: params.get('q') ?? '',
    tags: params.getAll('tag'),
  }
}

/** Filters -> address. Filters that are off are left out, so the plain page has a plain address. */
export function filtersToParams({ quick, search, tags }: ProjectFilterState) {
  const params = new URLSearchParams()
  if (quick !== 'all') params.set('show', quick)
  if (search) params.set('q', search)
  tags.forEach((tag) => params.append('tag', tag))
  return params
}

/** No filter is on: the page shows its own order and may fold the small projects away. */
export function isUnfiltered({ quick, search, tags }: ProjectFilterState) {
  return quick === 'all' && normal(search) === '' && tags.length === 0
}

export function toggleTag(tags: string[], tag: string) {
  return tags.some((value) => sameTag(value, tag))
    ? tags.filter((value) => !sameTag(value, tag))
    : [...tags, tag]
}

/** All tags of a project: its languages, then its stack, each once. */
export function tagsOf(project: Project) {
  const languages = new Set(project.languages.map(normal))
  return [...project.languages, ...project.stack.filter((tag) => !languages.has(normal(tag)))]
}

/** Featured projects and those with a video have their own page and lead the list. */
export function isMain(project: Project) {
  return project.featured || Boolean(project.video)
}

/** The three groups of the Projects page, in order; the small ones have no page and may fold away. */
export function groupProjects(projects: Project[]) {
  return {
    featured: projects.filter((project) => project.featured),
    main: projects.filter((project) => !project.featured && isMain(project)),
    small: projects.filter((project) => !isMain(project)),
  }
}

/** Every word of the search has to appear somewhere in the title, the short texts or the tags. */
function found(project: Project, search: string) {
  const text = normal(
    [project.title, project.subtitle, project.oneLiner, ...tagsOf(project)].join(' '),
  )
  return normal(search)
    .split(/\s+/)
    .every((word) => text.includes(word))
}

export function matches(project: Project, filters: ProjectFilterState) {
  if (filters.quick === 'video' && !project.video) return false
  if (filters.quick === 'applied' && project.coursework) return false
  if (filters.quick === 'coursework' && !project.coursework) return false
  const own = tagsOf(project)
  if (!found(project, filters.search)) return false
  return filters.tags.every((tag) => own.some((value) => sameTag(value, tag)))
}

/** Applied work first, then featured, then the ones with a video, then the order of userdata.md. */
export function filterProjects(projects: Project[], filters: ProjectFilterState) {
  return projects
    .filter((project) => matches(project, filters))
    .sort(
      (a, b) =>
        Number(a.coursework) - Number(b.coursework) ||
        Number(b.featured) - Number(a.featured) ||
        Number(isMain(b)) - Number(isMain(a)),
    )
}

export interface TagCount {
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
