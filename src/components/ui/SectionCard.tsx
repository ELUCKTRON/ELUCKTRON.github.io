import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'

interface SectionCardProps {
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
 * A section of the site: a centred heading with its content below. Sections are open (no band or
 * box) so the ambient light shows through; put `glass-panel` surfaces inside for contained content.
 */
export default function SectionCard({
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
      aria-label={!titleId ? title : undefined}
      className={cn('py-14 sm:py-20', className)}
    >
      {title && (
        <header className="mx-auto mb-10 flex max-w-3xl flex-col items-center gap-4 text-center">
          <div>
            <h2 id={titleId} className="text-3xl text-balance sm:text-5xl">
              {title}
            </h2>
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
