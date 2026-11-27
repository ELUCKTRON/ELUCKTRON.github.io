import { Link } from 'react-router'
import AssetImage from '@/components/ui/AssetImage'
import StatusTag from '@/components/ui/StatusTag'
import Tag from '@/components/ui/Tag'
import { featuredProjects, moreProjects } from '@/data/projectsData'
import type { SectionProps } from '../registry'
import SectionShell from '../SectionShell'

const STACK_ON_CARD = 6

export default function ProjectsSection({ section }: SectionProps) {
  return (
    <SectionShell section={section}>
      <ul className="grid gap-x-8 gap-y-14 md:grid-cols-2">
        {featuredProjects.map((project) => (
          <li key={project.slug}>
            <Link
              to={`/projects/${project.slug}`}
              className="group block rounded-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <AssetImage
                src={project.image}
                alt={project.imageAlt ?? project.title}
                className="transition-colors group-hover:border-primary/50"
              />
              <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted-foreground">
                <StatusTag status={project.status} />
                {project.period && <span>{project.period}</span>}
                {project.subtitle && <span>{project.subtitle}</span>}
              </div>
              <h3 className="mt-3 text-2xl underline-offset-[6px] group-hover:underline group-hover:decoration-primary/60">
                {project.title}
              </h3>
              <p className="mt-2 text-pretty text-muted-foreground">{project.oneLiner}</p>
              <ul aria-label="Stack" className="mt-4 flex flex-wrap gap-1.5">
                {project.stack.slice(0, STACK_ON_CARD).map((item) => (
                  <li key={item}>
                    <Tag>{item}</Tag>
                  </li>
                ))}
                {project.stack.length > STACK_ON_CARD && (
                  <li>
                    <Tag>+{project.stack.length - STACK_ON_CARD}</Tag>
                  </li>
                )}
              </ul>
            </Link>
          </li>
        ))}
      </ul>

      {moreProjects.length > 0 && (
        <div className="mt-20">
          <h3 className="text-2xl">More projects</h3>
          <ul className="mt-6 divide-y divide-border border-y border-border">
            {moreProjects.map((project) => (
              <li
                key={project.slug}
                className="grid gap-2 py-5 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_auto] sm:gap-6"
              >
                <p className="font-medium">{project.title}</p>
                <p className="text-pretty text-muted-foreground">{project.oneLiner}</p>
                <p className="font-mono text-xs text-muted-foreground sm:text-right">
                  {project.stack.join(', ')}
                  {project.period && ` / ${project.period}`}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </SectionShell>
  )
}
