import { Link } from 'react-router'
import { experience } from '@/data/experienceData'
import { getProject } from '@/data/projectsData'
import type { SectionProps } from '../registry'
import SectionShell from '../SectionShell'

export default function ExperienceSection({ section }: SectionProps) {
  return (
    <SectionShell section={section}>
      <ol className="divide-y divide-border border-y border-border">
        {experience.map((job) => {
          const project = job.project ? getProject(job.project) : undefined
          return (
            <li
              key={`${job.title}-${job.period}`}
              className="grid gap-2 py-7 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-10"
            >
              <p className="font-mono text-xs leading-6 text-muted-foreground">
                {job.period}
                {job.current && (
                  <span className="ml-2 rounded-sm border border-primary/40 px-1.5 py-0.5 text-primary">
                    now
                  </span>
                )}
              </p>
              <div>
                <h3 className="text-xl">{job.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{job.org}</p>
                <p className="mt-3 max-w-2xl text-pretty text-muted-foreground">
                  {job.summary}
                  {project && (
                    <>
                      {' '}
                      <Link
                        to={`/projects/${project.slug}`}
                        className="text-foreground underline decoration-primary/60 underline-offset-4 hover:decoration-primary"
                      >
                        See {project.title}
                      </Link>
                    </>
                  )}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </SectionShell>
  )
}
