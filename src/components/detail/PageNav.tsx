import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'

/** A page to go on to. */
export interface PageLink {
  to: string
  /** What the page is, above its name: "Next project". */
  label: string
  title: string
}

function NeighbourLink({ page, side }: { page: PageLink; side: 'previous' | 'next' }) {
  const next = side === 'next'
  const Arrow = next ? ArrowRight : ArrowLeft
  return (
    <Link
      to={page.to}
      rel={next ? 'next' : 'prev'}
      className={cn(
        'group glass-panel flex items-center gap-4 rounded-xl p-5 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
        next && 'flex-row-reverse text-right',
      )}
    >
      <Arrow
        aria-hidden="true"
        className={cn(
          'size-5 shrink-0 text-muted-foreground group-hover:text-foreground motion-safe:transition-transform motion-safe:duration-200',
          next ? 'motion-safe:group-hover:translate-x-1' : 'motion-safe:group-hover:-translate-x-1',
        )}
      />
      <span className="min-w-0">
        <span className="block text-sm text-muted-foreground">{page.label}</span>
        <span className="block font-heading text-lg font-semibold">{page.title}</span>
      </span>
    </Link>
  )
}

interface PageNavProps {
  /** Name of the navigation for screen readers. */
  label: string
  previous?: PageLink
  next?: PageLink
  /** The full list, below the two neighbours. */
  all: { to: string; label: string }
}

/** Way on from a detail page: its neighbours, or the whole list. */
export default function PageNav({ label, previous, next, all }: PageNavProps) {
  return (
    <nav aria-label={label} className="mt-16">
      {/* A single neighbour sits in the middle instead of leaving half a row empty. */}
      <div className={cn('grid gap-4', previous && next ? 'sm:grid-cols-2' : 'mx-auto max-w-md')}>
        {previous && <NeighbourLink page={previous} side="previous" />}
        {next && <NeighbourLink page={next} side="next" />}
      </div>
      <p className="mt-6 text-center">
        <Link
          to={all.to}
          className="rounded-sm underline decoration-highlight/60 underline-offset-[6px] hover:decoration-highlight focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {all.label}
        </Link>
      </p>
    </nav>
  )
}
