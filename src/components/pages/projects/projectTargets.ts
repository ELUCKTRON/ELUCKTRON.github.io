import { hasPage } from '@/data/projectsData'
import type { Project } from '@/types/portfolio'

/** What opening a project does: its page on this site, or its public code. */
export type ProjectTarget = { kind: 'page' | 'code'; href: string }

export function targetOf(project: Project): ProjectTarget | undefined {
  if (hasPage(project)) return { kind: 'page', href: `/projects/${project.slug}` }
  const code = project.links.find((link) => link.kind === 'external')
  return code && { kind: 'code', href: code.href }
}

/** The class label of the detection frame, e.g. "TypeScript, Python / built". */
export function detectionLabel(project: Project) {
  return `${project.languages.join(', ')} / ${project.status}`
}
