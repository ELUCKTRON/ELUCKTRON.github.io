import type { Link } from '@/types/portfolio'
import { slugify } from '@/utils/slugify'
import portfolio from './portfolio'
import { getProject } from './projectsData'

/** A short, stable, made-up commit hash for a role (decoration only). */
function shortHash(text: string) {
  let hash = 2166136261
  for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  return (hash >>> 0).toString(16).padStart(8, '0').slice(0, 7)
}

/** Every role of "# Experience", joined with the project it produced. */
export const roles = portfolio.experience.map((job) => {
  const project = job.project ? getProject(job.project) : undefined
  const projectLink: Link[] = project
    ? [{ label: `See ${project.title}`, href: `/projects/${project.slug}`, kind: 'route' }]
    : []
  const links = [...projectLink, ...job.links]
  return {
    ...job,
    slug: slugify(job.title),
    hash: shortHash(`${job.title}${job.start}`),
    current: !job.end,
    /** The work has a page of its own on this site. */
    shown: Boolean(project),
    /** What the work was built with, from its project. */
    stack: project?.stack ?? [],
    links,
    hasDetails: job.highlights.length > 0 || links.length > 0,
  }
})

export type GraphRole = (typeof roles)[number]

const bySlug = new Map(roles.map((role) => [role.slug, role]))

export function getRole(slug?: string) {
  return slug ? bySlug.get(slug) : undefined
}
