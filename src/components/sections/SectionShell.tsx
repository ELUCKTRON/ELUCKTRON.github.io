import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { Section } from '@/types/portfolio'

interface SectionShellProps {
  section: Section
  /** "01", "02"... matching the menu; empty for sections outside the menu. */
  number: string
  className?: string
  children: ReactNode
}

/** Common frame of a home-page section: anchor id, numbered label, heading. */
export default function SectionShell({ section, number, className, children }: SectionShellProps) {
  const titleId = `${section.key}-title`

  return (
    <section
      id={section.key}
      aria-labelledby={titleId}
      className={cn('border-t border-border/60', className)}
    >
      <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
        <header className="mb-10 flex items-baseline gap-3">
          {number && <span className="font-mono text-xs text-primary">{number}</span>}
          <h2
            id={titleId}
            tabIndex={-1}
            className="text-2xl font-semibold tracking-tight outline-none sm:text-3xl"
          >
            {section.title}
          </h2>
        </header>
        {children}
      </div>
    </section>
  )
}
