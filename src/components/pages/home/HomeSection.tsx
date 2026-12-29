import { useRef, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { useShown } from './useShown'

interface HomeSectionProps {
  title: string
  id: string
  /**
   * `loud`: the heading leads. `quiet`: a small heading, because something larger below it does.
   */
  tone?: 'loud' | 'quiet'
  subtitle?: string
  /** Width of the content; the centre line is the same for all. */
  className?: string
  children: ReactNode
}

/** A section of the landing page: one shared centre axis, two sizes of heading. */
export default function HomeSection({
  title,
  id,
  tone = 'loud',
  subtitle,
  className = 'max-w-6xl',
  children,
}: HomeSectionProps) {
  const loud = tone === 'loud'
  const section = useRef<HTMLElement>(null)
  const shown = useShown(section)
  return (
    // data-reveal: the heading, then the content, rise in when the section comes into view.
    <section
      ref={section}
      aria-labelledby={id}
      data-reveal={shown ? 'shown' : 'waiting'}
      className={cn('mx-auto w-full px-5 py-10 sm:py-14', className)}
    >
      <header className={cn('text-center', loud ? 'mb-8' : 'mb-5')}>
        <h2
          id={id}
          className={
            loud ? 'text-3xl text-balance sm:text-5xl' : 'text-lg text-muted-foreground sm:text-xl'
          }
        >
          {title}
        </h2>
        {subtitle && <p className="mt-3 text-pretty text-muted-foreground">{subtitle}</p>}
      </header>
      {children}
    </section>
  )
}
