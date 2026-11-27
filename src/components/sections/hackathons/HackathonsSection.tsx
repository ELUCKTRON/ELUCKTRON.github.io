import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import StatusTag from '@/components/ui/StatusTag'
import { hackathons } from '@/data/hackathonsData'
import type { SectionProps } from '../registry'
import SectionShell from '../SectionShell'

export default function HackathonsSection({ section }: SectionProps) {
  return (
    <SectionShell section={section}>
      <ul className="grid gap-6 md:grid-cols-2">
        {hackathons.map((hackathon) => (
          <li key={hackathon.slug}>
            <Link
              to={`/hackathons/${hackathon.slug}`}
              className="group flex h-full flex-col rounded-md border border-border bg-card/50 p-6 transition-colors hover:border-primary/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <p className="font-heading text-4xl text-kind-hackathon sm:text-5xl">
                  {hackathon.result}
                </p>
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                />
              </div>
              <h3 className="mt-4 font-sans text-base font-medium">{hackathon.title}</h3>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                {hackathon.date} / {hackathon.place}
              </p>

              <p className="mt-6 flex flex-wrap items-center gap-2">
                <span className="font-heading text-2xl">{hackathon.project}</span>
                {hackathon.projectNote && (
                  <span className="text-sm text-muted-foreground">({hackathon.projectNote})</span>
                )}
                <StatusTag status={hackathon.status} />
              </p>
              <p className="mt-3 text-pretty text-muted-foreground">{hackathon.oneLiner}</p>

              <p className="mt-auto pt-6 text-sm text-muted-foreground">
                Team: {hackathon.team.join(', ')}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </SectionShell>
  )
}
