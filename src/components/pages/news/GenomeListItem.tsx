import { memo } from 'react'
import { Link } from 'react-router'
import type { TimelineEntry } from '@/data/timelineData'
import { cn } from '@/lib/utils'
import EventMarker from './EventMarker'
import EventMeta from './EventMeta'
import type { Age } from './genomeLayout'
import PostLink from './PostLink'
import YearChip from './YearChip'

interface GenomeListItemProps {
  event: TimelineEntry & Age
  /** Older event: title and date only. */
  compact: boolean
  /** Set on the first event of each year. */
  year?: string
}

/** One event beside the phone helix. */
const GenomeListItem = memo(function GenomeListItem({ event, compact, year }: GenomeListItemProps) {
  const { major, latest } = event

  return (
    <li>
      {year && (
        <span className="flex w-[72px] justify-center py-2.5">
          <YearChip year={year} />
        </span>
      )}
      <div
        className={cn('grid grid-cols-[72px_minmax(0,1fr)] gap-x-1', compact ? 'py-0.5' : 'py-1')}
      >
        <span className="flex justify-center pt-1.5">
          <EventMarker event={event} className="size-[32px]" />
        </span>
        <div className="relative min-w-0 rounded-lg p-2 transition-colors active:bg-card">
          <p className="flex min-h-6 flex-wrap items-center justify-between gap-x-4">
            <EventMeta event={event} latest={latest} />
            {event.posts[0] && <PostLink post={event.posts[0]} short className="z-10" />}
          </p>
          <Link
            to={event.href}
            className={cn(
              'mt-0.5 block font-heading text-balance outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-3 focus-visible:after:ring-ring',
              major ? 'text-xl font-semibold' : 'text-base text-foreground/90',
              // After the size: cn() drops a line height that comes before one.
              'leading-snug',
            )}
          >
            {event.title}
          </Link>
          {!compact && (
            <p
              className={cn(
                'mt-1 text-sm',
                major ? 'line-clamp-3 text-foreground/80' : 'line-clamp-2 text-muted-foreground',
              )}
            >
              {event.description[0]}
            </p>
          )}
        </div>
      </div>
    </li>
  )
})

export default GenomeListItem
