import { compactEducation, mainEducation } from '@/data/educationData'
import type { SectionProps } from '../registry'
import SectionShell from '../SectionShell'

export default function EducationSection({ section }: SectionProps) {
  return (
    <SectionShell section={section}>
      <div className="space-y-14">
        {mainEducation.map((entry) => (
          <article
            key={entry.title}
            className="grid gap-2 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-10"
          >
            <p className="font-mono text-xs leading-7 text-muted-foreground">{entry.period}</p>
            <div>
              <h3 className="text-2xl">{entry.title}</h3>
              <p className="mt-1 text-muted-foreground">{entry.school}</p>
              {entry.result && <p className="mt-3 font-medium text-foreground">{entry.result}</p>}
              {entry.details.length > 0 && (
                <ul className="mt-4 max-w-2xl list-disc space-y-1.5 pl-5 text-pretty text-muted-foreground marker:text-primary/60">
                  {entry.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              )}
              {entry.coursework.length > 0 && (
                <p className="mt-4 max-w-2xl text-sm text-pretty text-muted-foreground">
                  <span className="text-foreground">Coursework: </span>
                  {entry.coursework.join(', ')}.
                </p>
              )}
            </div>
          </article>
        ))}

        {compactEducation.map((entry) => (
          <p
            key={entry.title}
            className="grid gap-2 border-t border-border pt-6 text-sm text-muted-foreground md:grid-cols-[12rem_minmax(0,1fr)] md:gap-10"
          >
            <span className="font-mono text-xs leading-5">{entry.period}</span>
            <span>
              {entry.title}, {entry.school}
            </span>
          </p>
        ))}
      </div>
    </SectionShell>
  )
}
