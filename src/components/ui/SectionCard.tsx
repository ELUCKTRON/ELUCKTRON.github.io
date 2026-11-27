import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface SectionCardProps {
  /** Optional heading, centred at the top of the card. */
  title?: string
  /** Id for the heading, so the section can be labelled by it. */
  titleId?: string
  /** Small label style (mono, uppercase) instead of a serif heading. */
  label?: boolean
  className?: string
  children: ReactNode
}

/** Every section of the site sits in one of these, so text never floats on the page background. */
export default function SectionCard({
  title,
  titleId,
  label = false,
  className,
  children,
}: SectionCardProps) {
  return (
    <section
      aria-labelledby={titleId}
      aria-label={title && !titleId ? title : undefined}
      className={cn(
        'rounded-2xl border border-border bg-card p-5 shadow-[0_24px_48px_-28px_rgb(0_0_0/0.7)] sm:p-8',
        className,
      )}
    >
      {title &&
        (label ? (
          <h2
            id={titleId}
            className="mb-6 text-center font-mono text-xs tracking-wide text-muted-foreground uppercase"
          >
            {title}
          </h2>
        ) : (
          <h2 id={titleId} className="mb-8 text-center text-3xl">
            {title}
          </h2>
        ))}
      {children}
    </section>
  )
}
