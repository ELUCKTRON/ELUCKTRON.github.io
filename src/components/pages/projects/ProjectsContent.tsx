import { Play } from 'lucide-react'
import { Link } from 'react-router'
import AssetImage from '@/components/ui/AssetImage'
import SectionCard from '@/components/ui/SectionCard'
import StatusTag from '@/components/ui/StatusTag'
import { featuredProjects, hasPage, moreProjects } from '@/data/projectsData'
import type { PageProps } from '../registry'
import PageShell from '../PageShell'

const STACK_ON_CARD = 4

export default function ProjectsContent({ page }: PageProps) {
  return (
    <PageShell page={page}>
      <>
        <SectionCard eyebrow="01 / Selected work" title="Featured projects">
          <ul className="grid gap-5 md:grid-cols-2">
            {featuredProjects.map((project) => (
              <li key={project.slug}>
                {/* The image fills the card; a small see-through panel carries the text.
                    On hover the card pops: it lifts, grows a little and casts a deeper shadow. */}
                <Link
                  to={`/projects/${project.slug}`}
                  className="group relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-lg border border-border p-2.5 shadow-md shadow-black/20 transition-[transform,box-shadow,border-color] duration-300 ease-out hover:border-primary/60 hover:shadow-2xl hover:shadow-black/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none motion-safe:hover:-translate-y-1.5 motion-safe:hover:scale-[1.025] motion-safe:focus-visible:-translate-y-1.5 motion-safe:focus-visible:scale-[1.025]"
                >
                  <AssetImage
                    src={project.image}
                    alt={project.imageAlt ?? project.title}
                    aspect=""
                    className="absolute inset-0 rounded-none border-0 transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.07]"
                  />
                  <div className="relative max-w-[85%] rounded-md border border-white/15 bg-background/30 px-3 py-2.5 backdrop-blur-[3px] transition-colors duration-300 group-hover:bg-background/45">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] text-foreground/75">
                      <StatusTag status={project.status} className="px-1.5 py-0 text-[10px]" />
                      {project.period && <span>{project.period}</span>}
                    </div>
                    <h3 className="mt-1.5 text-lg leading-snug">{project.title}</h3>
                    <p className="mt-1 line-clamp-2 text-xs text-pretty text-foreground/80">
                      {project.oneLiner}
                    </p>
                    <p className="mt-1.5 font-mono text-[10px] text-foreground/65">
                      {project.stack.slice(0, STACK_ON_CARD).join(' / ')}
                      {project.stack.length > STACK_ON_CARD &&
                        ` +${project.stack.length - STACK_ON_CARD}`}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </SectionCard>

        {moreProjects.length > 0 && (
          <SectionCard eyebrow="02 / Smaller builds" title="More projects">
            <ul className="divide-y divide-border">
              {moreProjects.map((project) => (
                <li
                  key={project.slug}
                  className="grid gap-1.5 py-4 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)_auto] sm:gap-6"
                >
                  {hasPage(project) ? (
                    <Link
                      to={`/projects/${project.slug}`}
                      className="inline-flex items-center gap-1.5 font-medium underline decoration-highlight/60 underline-offset-4 hover:decoration-highlight"
                    >
                      {project.video && (
                        <Play aria-hidden="true" className="size-3.5 fill-current text-highlight" />
                      )}
                      {project.title}
                      {project.video && <span className="sr-only"> (has a video)</span>}
                    </Link>
                  ) : (
                    <p className="font-medium">{project.title}</p>
                  )}
                  <p className="text-sm text-pretty text-muted-foreground">{project.oneLiner}</p>
                  <p className="font-mono text-xs text-muted-foreground sm:text-right">
                    {project.stack.join(', ')}
                    {project.period && ` / ${project.period}`}
                  </p>
                </li>
              ))}
            </ul>
          </SectionCard>
        )}
      </>
    </PageShell>
  )
}
