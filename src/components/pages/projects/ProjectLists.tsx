import { memo, useMemo, useRef } from 'react'
import { useEntryState } from '@/hooks/useEntryState'
import { groupProjects } from '@/lib/models/projectFilters'
import type { Project } from '@/types/portfolio'
import DetectionFrame from './detection/DetectionFrame'
import FeaturedProject from './FeaturedProject'
import FoldButton from './FoldButton'
import ProjectTile from './ProjectTile'
import { useFlip } from './useFlip'

function TileList({
  projects,
  id,
  picture,
}: {
  projects: Project[]
  id?: string
  picture?: boolean
}) {
  return (
    <ul id={id} className="mt-6 flex flex-wrap justify-center gap-4">
      {projects.map((project) => (
        <ProjectTile key={project.slug} project={project} picture={picture} />
      ))}
    </ul>
  )
}

interface ProjectListsProps {
  projects: Project[]
  /** The small projects wait behind a button; off while a filter is on, so nothing found hides. */
  foldable: boolean
}

/**
 * Featured projects as large cards (applied work and 3D scenes fill the row, other coursework takes
 * half), then those with a video, then the small ones, and one detection frame over all of them.
 */
function ProjectLists({ projects, foldable }: ProjectListsProps) {
  const root = useRef<HTMLDivElement>(null)
  const [fold, setFold] = useEntryState<'closed' | 'open'>('projects', 'closed')
  const { featured, main, small } = useMemo(() => groupProjects(projects), [projects])
  // Nothing leads the list: there is nothing to fold the small ones behind.
  const button = foldable && small.length > 0 && featured.length + main.length > 0
  const open = !button || fold === 'open'

  const order = [...featured, ...main, ...(open ? small : [])].map(({ slug }) => slug).join(' ')
  useFlip(root, order)

  return (
    <div ref={root} className="relative">
      {featured.length > 0 && (
        <ul aria-label="Featured projects" className="flex flex-wrap justify-center gap-6">
          {featured.map((project, index) => (
            <FeaturedProject
              key={project.slug}
              project={project}
              size={project.coursework && !project.clouds.length ? 'half' : 'wide'}
              mirrored={index % 2 === 1}
              first={index === 0}
            />
          ))}
        </ul>
      )}
      {main.length + small.length > 0 && (
        <section aria-labelledby="more-projects" className="mt-16 first:mt-0">
          {/* Without large cards above, these are the result of a filter: no visible heading. */}
          <h3
            id="more-projects"
            className={featured.length > 0 ? 'text-center text-2xl' : 'sr-only'}
          >
            {featured.length > 0 ? 'More projects' : 'Projects'}
          </h3>
          {main.length > 0 && <TileList projects={main} picture />}
          {button && (
            <FoldButton
              open={open}
              count={small.length}
              controls="small-projects"
              onToggle={() => setFold(open ? 'closed' : 'open')}
            />
          )}
          {open && small.length > 0 && <TileList id="small-projects" projects={small} />}
        </section>
      )}
      <DetectionFrame root={root} order={order} />
    </div>
  )
}

export default memo(ProjectLists)
