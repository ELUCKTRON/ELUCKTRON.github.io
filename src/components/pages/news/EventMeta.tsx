import { cn } from '@/lib/utils'
import type { TimelineEntry } from '@/data/timelineData'

interface EventMetaProps {
  event: Pick<TimelineEntry, 'label' | 'upcoming'>
  latest?: boolean
}

/** Date of an event. The newest thing that happened carries the gold highlight. */
export default function EventMeta({ event, latest = false }: EventMetaProps) {
  return (
    <span className={cn('font-mono text-xs', latest ? 'text-highlight' : 'text-muted-foreground')}>
      {event.upcoming ? `Upcoming, ${event.label}` : event.label}
    </span>
  )
}
