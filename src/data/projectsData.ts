import portfolio from './portfolio'

export const projects = portfolio.projects
export const featuredProjects = projects.filter((project) => project.featured)
export const moreProjects = projects.filter((project) => !project.featured)

/** Featured projects have a detail page, and so does any project with a video to play. */
export function hasPage(project: (typeof projects)[number]) {
  return project.featured || Boolean(project.video)
}

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug && hasPage(project))
}
