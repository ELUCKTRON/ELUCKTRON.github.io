import { ArrowUpRight, Play } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { spineColor } from '@/components/pages/education/bookColors'
import StatusTag from '@/components/ui/StatusTag'
import { hasPage } from '@/data/projectsData'
import { cn } from '@/lib/utils'
import type { Project } from '@/types/portfolio'
import { assetUrl } from '@/utils/assets'

/** App-style icon: the project image, or a coloured monogram until there is one. */
function ProjectIcon({ project }: { project: Project }) {
  const [failed, setFailed] = useState(false)
  const initials = project.title
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
  return (
    <span
      aria-hidden="true"
      className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl font-heading text-xl text-white shadow-md ring-1 ring-white/10"
      style={{ background: spineColor(project.title) }}
    >
      {initials}
      {project.image && !failed && (
        <img
          src={assetUrl(project.image)}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </span>
  )
}

/**
 * One project in the app-store grid. The whole tile opens the project page when it has one,
 * otherwise its code on GitHub when that is public.
 */
export default function ProjectTile({ project }: { project: Project }) {
  const page = hasPage(project)
  const repo = page ? undefined : project.links.find((link) => link.kind === 'external')
  const body = (
    <>
      <ProjectIcon project={project} />
      <div className="min-w-0 flex-1 basis-[calc(100%-5rem)] sm:basis-auto">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h3 className="font-sans text-base font-semibold">{project.title}</h3>
          {project.featured && (
            <span className="rounded-full bg-highlight/15 px-2 py-0.5 font-mono text-[10px] tracking-wide text-highlight">
              FEATURED
            </span>
          )}
        </div>
        <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
          {[project.subtitle, project.period].filter(Boolean).join(' / ') || project.stack[0]}
        </p>
        <p className="mt-2 line-clamp-2 text-sm text-pretty text-muted-foreground">
          {project.oneLiner}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <StatusTag status={project.status} className="px-1.5 py-0 text-[10px]" />
          {project.languages.map((language) => (
            <span key={language} className="font-mono text-[11px] text-foreground/70">
              #{language}
            </span>
          ))}
        </div>
      </div>
      {(page || repo) && (
        <span
          aria-hidden="true"
          className="ml-20 inline-flex shrink-0 items-center gap-1 rounded-full sm:ml-0 sm:self-center bg-highlight/15 px-3.5 py-1.5 text-xs font-semibold text-highlight transition-colors group-hover:bg-highlight group-hover:text-highlight-foreground"
        >
          {repo ? (
            <>
              Code <ArrowUpRight className="size-3" />
            </>
          ) : project.video ? (
            <>
              <Play className="size-3 fill-current" /> Watch
            </>
          ) : (
            'Open'
          )}
        </span>
      )}
    </>
  )

  const tile =
    'flex flex-wrap items-start gap-4 rounded-2xl border border-border bg-card/70 p-4 transition-[transform,box-shadow,border-color] duration-300 sm:flex-nowrap'

  const active =
    'group hover:border-highlight/50 hover:shadow-xl hover:shadow-black/30 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none motion-safe:hover:-translate-y-1'

  if (repo) {
    return (
      <a href={repo.href} target="_blank" rel="noopener noreferrer" className={cn(tile, active)}>
        {body}
        <span className="sr-only"> (code on GitHub, opens in a new tab)</span>
      </a>
    )
  }

  return page ? (
    <Link to={`/projects/${project.slug}`} className={cn(tile, active)}>
      {body}
    </Link>
  ) : (
    <div className={tile}>{body}</div>
  )
}
