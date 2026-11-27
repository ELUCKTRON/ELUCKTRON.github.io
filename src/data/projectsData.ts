import portfolio from './portfolio'

export const projects = portfolio.projects
export const featuredProjects = projects.filter((project) => project.featured)
export const moreProjects = projects.filter((project) => !project.featured)

/** Only featured projects have a detail page. */
export function getProject(slug: string) {
  return featuredProjects.find((project) => project.slug === slug)
}
