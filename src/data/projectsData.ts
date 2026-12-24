import type { Project } from '@/types/portfolio'
import { EMPTY_FILTERS, filterProjects, isMain, tagGroups } from '@/lib/models/projectFilters'
import portfolio from './portfolio'

/** Every project in the order the Projects page shows them. */
export const projects = filterProjects(portfolio.projects, EMPTY_FILTERS)

/** Tags of all projects with how often they appear, for the filters. */
export const projectTags = tagGroups(portfolio.projects)

/** Projects that lead the list have a detail page; the others open their code. */
export const hasPage: (project: Project) => boolean = isMain

const withPage = projects.filter(hasPage)

export function getProject(slug: string) {
  return withPage.find((project) => project.slug === slug)
}

/** The project pages before and after this one, in page order. */
export function projectNeighbours(slug: string): { previous?: Project; next?: Project } {
  const at = withPage.findIndex((project) => project.slug === slug)
  return at < 0 ? {} : { previous: withPage[at - 1], next: withPage[at + 1] }
}
