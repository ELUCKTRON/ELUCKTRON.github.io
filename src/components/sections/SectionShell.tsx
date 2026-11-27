import type { ReactNode } from 'react'
import type { Section } from '@/types/portfolio'

interface SectionShellProps {
  section: Section
  className?: string
  children: ReactNode
}

/** Common frame of a home-page section: anchor id and heading. */
export default function SectionShell({ section, className, children }: SectionShellProps) {
  const titleId = `${section.key}-title`

  return (
    <section id={section.key} aria-labelledby={titleId} className={className}>
      <div className="mx-auto max-w-6xl px-5 py-20 sm:py-28">
        <h2 id={titleId} tabIndex={-1} className="text-3xl outline-none sm:text-4xl">
          {section.title}
        </h2>
        {section.intro && (
          <p className="mt-4 max-w-2xl text-lg text-pretty text-muted-foreground">
            {section.intro}
          </p>
        )}
        <div className="mt-12">{children}</div>
      </div>
    </section>
  )
}
