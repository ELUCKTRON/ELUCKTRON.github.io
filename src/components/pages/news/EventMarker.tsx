import type { TimelineEntry } from '@/data/timelineData'
import { cn } from '@/lib/utils'
import type { Age } from './genomeLayout'
import KindMarker from './KindMarker'
import { KIND_META } from './kinds'

interface EventMarkerProps {
  event: TimelineEntry & Age
  className?: string
}

/** Marker of an event on the helix: gold ring for the newest, a ring in its colour for major ones. */
export default function EventMarker({ event, className }: EventMarkerProps) {
  const { kind, major, latest, upcoming } = event
  const ring = major ? `var(${KIND_META[kind].token})` : 'transparent'

  return (
    <span
      data-marker
      className={cn(
        'grid shrink-0 place-items-center rounded-full border bg-background/80',
        className,
      )}
      style={{ borderColor: latest ? 'var(--highlight)' : ring }}
    >
      <KindMarker kind={kind} hollow={upcoming} className={cn(major && 'size-5')} />
    </span>
  )
}
