import { Link } from 'react-router'
import type { Project } from '@/types/portfolio'
import { targetOf } from './projectTargets'

/** The link covers its whole card (the nearest `relative` box), so its name stays short. */
const cover = 'after:absolute after:inset-0 focus-visible:outline-none'

/** The title of a project as the link that opens it, or plain text when there is nothing to open. */
export default function ProjectLink({ project }: { project: Project }) {
  const target = targetOf(project)
  if (!target) return project.title
  if (target.kind === 'page') {
    return (
      <Link to={target.href} className={cover}>
        {project.title}
      </Link>
    )
  }
  return (
    <a href={target.href} target="_blank" rel="noopener noreferrer" className={cover}>
      {project.title}
      <span className="sr-only"> (code on GitHub, opens in a new tab)</span>
    </a>
  )
}
