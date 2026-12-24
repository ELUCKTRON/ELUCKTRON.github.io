import { ArrowRight, ArrowUpRight, Play } from 'lucide-react'
import { memo } from 'react'
import AssetImage from '@/components/ui/AssetImage'
import ScanCover from '@/components/ui/scan/ScanCover'
import type { Project } from '@/types/portfolio'
import CoverShade from './CoverShade'
import ProjectLink from './ProjectLink'
import { detectionLabel, targetOf } from './projectTargets'

function TargetIcon({ project }: { project: Project }) {
  const target = targetOf(project)
  if (!target) return null
  const Icon = project.video ? Play : target.kind === 'code' ? ArrowUpRight : ArrowRight
  return (
    <Icon
      aria-hidden="true"
      className="mt-1 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
    />
  )
}

interface ProjectTileProps {
  project: Project
  /** Shows the cover on top; without it the tile is text only and loads nothing. */
  picture?: boolean
}

/** One project in the compact lists. */
function ProjectTile({ project, picture = false }: ProjectTileProps) {
  return (
    <li
      data-flip
      data-detect={detectionLabel(project)}
      className="w-full sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]"
    >
      <article className="group glass-panel relative flex h-full flex-col overflow-hidden rounded-xl has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
        {picture && (
          <div className="relative">
            <AssetImage
              src={project.image}
              alt=""
              className="rounded-none border-0"
              fallback={
                <ScanCover
                  seed={project.slug}
                  title={project.languages.join(', ')}
                  labels={project.stack}
                />
              }
            />
            <CoverShade />
          </div>
        )}
        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-start justify-between gap-3">
            <h4 className="font-heading text-lg leading-snug font-semibold text-balance">
              <ProjectLink project={project} />
            </h4>
            <TargetIcon project={project} />
          </div>
          {project.subtitle && (
            <p className="mt-0.5 text-sm text-muted-foreground">{project.subtitle}</p>
          )}
          <p className="mt-3 text-sm leading-relaxed text-pretty text-foreground/85">
            {project.oneLiner}
          </p>
          <p className="mt-auto flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 pt-4 text-[13px] text-muted-foreground">
            <span>{project.languages.join(', ')}</span>
            {project.period && <span className="font-mono text-[11px]">{project.period}</span>}
          </p>
        </div>
      </article>
    </li>
  )
}

export default memo(ProjectTile)
