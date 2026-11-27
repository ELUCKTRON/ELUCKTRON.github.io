import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'

interface SectionCardProps {
  /** Small numbered label above the heading, e.g. "01 / About". */
  eyebrow?: string
  /** Big heading of the section. */
  title?: string
  /** Id for the heading, so the section is labelled by it. */
  titleId?: string
  /** One short line under the heading. */
  subtitle?: ReactNode
  /** Link on the right of the header, e.g. to a full page. */
  link?: { label: string; to: string }
  className?: string
  children: ReactNode
}

/**
 * A section of the site as a full-width band. Bands alternate between two close shades (odd ones
 * raised), so sections stand apart without boxes; the band colour reaches the window edges while
 * the content stays in the page column.
 */
export default function SectionCard({
  eyebrow,
  title,
  titleId,
  subtitle,
  link,
  className,
  children,
}: SectionCardProps) {
  return (
    <section
      aria-labelledby={titleId}
      aria-label={!titleId ? (title ?? eyebrow) : undefined}
      className={cn(
        // Full-bleed background: a huge shadow in the band colour, clipped to the band's height.
        'py-14 [--band:var(--background)] odd:[--band:var(--band-raised)] sm:py-20',
        'bg-(--band) shadow-[0_0_0_100vmax_var(--band)] [clip-path:inset(0_-100vmax)]',
        className,
      )}
    >
      {(eyebrow || title) && (
        <header className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="max-w-3xl">
            {eyebrow && (
              <p className="flex items-center gap-3 font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
                <span aria-hidden="true" className="h-px w-8 bg-highlight" />
                {eyebrow}
              </p>
            )}
            {title && (
              <h2
                id={titleId}
                className="mt-4 font-sans text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
              >
                {title}
              </h2>
            )}
            {subtitle && <p className="mt-3 text-pretty text-muted-foreground">{subtitle}</p>}
          </div>
          {link && (
            <Link
              to={link.to}
              className="inline-flex items-center gap-1 text-sm text-highlight underline-offset-4 hover:underline"
            >
              {link.label}
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          )}
        </header>
      )}
      {children}
    </section>
  )
}
