import { memo } from 'react'
import { Link } from 'react-router'
import type { TimelineEntry } from '@/data/timelineData'
import { cn } from '@/lib/utils'
import EventMarker from './EventMarker'
import EventMeta from './EventMeta'
import type { Age, Gene } from './genomeLayout'
import PostLink from './PostLink'
import { teaser } from './teaser'

/** Half the marker: its centre sits exactly on the helix axis. */
const HALF_MARKER = 22
/** Marker to text: the text starts 88px from the axis, over 20px clear of the helix at its widest. */
const GUTTER = 66
/** Characters of the summary on desktop: two or three lines. */
const SUMMARY = 150
const MAJOR_SUMMARY = 200

export interface Focus {
  event: TimelineEntry
  side: 'left' | 'right'
  pos: number
  /** Text of the event that the row leaves out. */
  rest: string
}

type GeneRowProps = Gene<TimelineEntry & Age> & {
  /** Title and date only. */
  compact: boolean
  /** Stable callbacks: pointer or keyboard focus enters and leaves the event. */
  onEnter: (gene: Focus) => void
  onLeave: () => void
}

/**
 * One event on the helix. Hover state lives in CSS and in the canvas, so moving over the genome
 * renders no rows. The row slides to its new place when the filter changes.
 */
const GeneRow = memo(function GeneRow({
  event,
  pos,
  height,
  side,
  compact,
  onEnter,
  onLeave,
}: GeneRowProps) {
  const left = side === 'left'
  const { major, latest } = event
  const [first, ...others] = event.description
  const summary = teaser(first, major ? MAJOR_SUMMARY : SUMMARY)
  const shown = !compact && summary === first
  const rest = (shown ? others : event.description).join(' ')
  const enter = () => onEnter({ event, side, pos, rest })

  return (
    <li
      className="pointer-events-none absolute inset-x-0 top-0 duration-500 ease-out group-data-settled/list:transition-transform motion-reduce:transition-none"
      style={{ height, transform: `translateY(${pos - height / 2}px)` }}
    >
      <div
        data-row={event.slug}
        onPointerEnter={(pointer) => {
          if (pointer.pointerType !== 'touch') enter()
        }}
        onPointerLeave={onLeave}
        className={cn(
          'group pointer-events-auto absolute top-0 flex min-h-11 max-w-[calc(50%+22px)] animate-in items-center duration-500 fade-in motion-reduce:animate-none',
          left ? 'flex-row-reverse text-right' : 'text-left',
        )}
        style={{ [left ? 'right' : 'left']: `calc(50% - ${HALF_MARKER}px)`, gap: GUTTER }}
      >
        <EventMarker
          event={event}
          className="size-[44px] transition-transform duration-300 ease-out group-hover:scale-125 group-has-[[data-gene]:focus-visible]:scale-125 group-has-[[data-gene]:focus-visible]:ring-3 group-has-[[data-gene]:focus-visible]:ring-ring motion-reduce:transition-none"
        />
        <div className="min-w-0">
          <p
            className={cn(
              'flex min-h-6 flex-wrap items-center gap-x-4',
              left && 'flex-row-reverse',
            )}
          >
            <EventMeta event={event} latest={latest} />
            {event.posts[0] && <PostLink post={event.posts[0]} short className="z-10" />}
          </p>
          <Link
            data-gene
            to={event.href}
            onFocus={(focus) => {
              if (focus.currentTarget.matches(':focus-visible')) enter()
            }}
            onBlur={onLeave}
            className={cn(
              'block max-w-md scroll-my-28 font-heading text-balance decoration-primary/60 underline-offset-4 outline-none group-hover:text-foreground group-hover:underline focus-visible:underline',
              left && 'ml-auto',
              major
                ? 'text-xl font-semibold text-foreground lg:text-2xl'
                : 'text-base text-foreground/90 lg:text-lg',
              // After the size: cn() drops a line height that comes before one.
              'leading-snug lg:leading-snug',
            )}
          >
            {/* Stretched over the row, so the marker and the empty space open the event too. */}
            <span aria-hidden="true" className="absolute inset-0" />
            {event.title}
          </Link>
          <p
            className={cn(
              'mt-1 text-sm text-balance lg:max-w-md',
              left && 'ml-auto',
              major ? 'text-foreground/80' : 'text-muted-foreground',
              compact && 'sr-only',
            )}
          >
            {summary}
          </p>
        </div>
      </div>
    </li>
  )
})

export default GeneRow
