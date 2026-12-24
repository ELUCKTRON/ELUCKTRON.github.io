import { ArrowRight, Play } from 'lucide-react'
import { memo } from 'react'
import ScanCover from '@/components/ui/scan/ScanCover'
import AssetImage from '@/components/ui/AssetImage'
import StatusTag from '@/components/ui/StatusTag'
import { cn } from '@/lib/utils'
import type { Project } from '@/types/portfolio'
import CoverShade from './CoverShade'
import ProjectLink from './ProjectLink'
import { detectionLabel } from './projectTargets'

interface FeaturedProjectProps {
  project: Project
  /** "wide" fills the row with the image beside the text; "half" stacks them. */
  size: 'wide' | 'half'
  /** Wide cards only: image on the right. */
  mirrored?: boolean
  /** The first card, on screen from the start. */
  first?: boolean
}

function callToAction(project: Project) {
  if (project.clouds.length > 0) return 'Turn it in 3D'
  return project.video ? 'Watch it run' : 'Open the project'
}

/** A large card: the real cover, what it is, and the way in. */
function FeaturedProject({ project, size, mirrored = false, first = false }: FeaturedProjectProps) {
  const wide = size === 'wide'
  return (
    <li
      data-flip
      data-detect={detectionLabel(project)}
      className={cn('w-full', !wide && 'md:w-[calc(50%-0.75rem)]')}
    >
      <article
        className={cn(
          'group glass-panel relative grid h-full overflow-hidden rounded-2xl has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
          wide ? 'lg:grid-cols-[3fr_2fr]' : 'grid-rows-[auto_1fr]',
          wide && mirrored && 'lg:grid-cols-[2fr_3fr]',
        )}
      >
        <div className={cn('relative', wide && mirrored && 'lg:order-last')}>
          <AssetImage
            src={project.image}
            alt=""
            ratio={project.imageRatio}
            priority={first}
            className="rounded-none border-0"
            fallback={
              <ScanCover
                seed={project.slug}
                title={project.languages.join(', ')}
                labels={project.stack.filter((item) => !project.languages.includes(item))}
              />
            }
          />
          <CoverShade />
        </div>

        <div className={cn('flex flex-col p-6 sm:p-8', wide && 'justify-center')}>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
            <StatusTag status={project.status} />
            {project.subtitle}
          </p>
          <h3
            className={cn(
              'mt-4 text-balance',
              wide ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl',
            )}
          >
            <ProjectLink project={project} />
          </h3>
          <p className={cn('mt-3 text-pretty text-muted-foreground', wide && 'text-lg')}>
            {project.oneLiner}
          </p>
          <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <span className="inline-flex items-center gap-1.5 font-medium underline decoration-highlight/60 underline-offset-[6px] group-hover:decoration-highlight">
              {project.video && <Play aria-hidden="true" className="size-3.5 fill-current" />}
              {callToAction(project)}
              <ArrowRight
                aria-hidden="true"
                className="size-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-x-1"
              />
            </span>
            {project.period && (
              <span className="font-mono text-[11px] text-muted-foreground">{project.period}</span>
            )}
          </p>
        </div>
      </article>
    </li>
  )
}

export default memo(FeaturedProject)
