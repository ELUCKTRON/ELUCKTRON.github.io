import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import type { TimelineEntry } from '@/data/timelineData'
import EventDetails from './EventDetails'
import HelixCanvas from './HelixCanvas'
import KindMarker from './KindMarker'

const COLUMN = 84

interface GenomeListProps {
  events: TimelineEntry[]
  initialIndex: number
}

/** Phones: a vertical helix down the left edge, events beside it. Tap an event to open it. */
export default function GenomeList({ events, initialIndex }: GenomeListProps) {
  const [open, setOpen] = useState(initialIndex)
  const listRef = useRef<HTMLOListElement>(null)
  const markerRefs = useRef<(HTMLSpanElement | null)[]>([])
  const [layout, setLayout] = useState({ length: 0, positions: [] as number[] })

  // The helix follows the list: measure where each marker sits whenever the list changes size.
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const measure = () => {
      const top = list.getBoundingClientRect().top
      setLayout({
        length: list.offsetHeight,
        positions: markerRefs.current.map((marker) => {
          const box = marker?.getBoundingClientRect()
          return box ? box.top - top + box.height / 2 : 0
        }),
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    return () => observer.disconnect()
  }, [])

  const helixEvents = useMemo(
    () =>
      events.map((event, index) => ({
        pos: layout.positions[index] ?? 0,
        kind: event.kind,
        upcoming: event.upcoming,
        active: index === open,
      })),
    [events, layout.positions, open],
  )

  return (
    <div className="relative">
      <HelixCanvas
        orientation="vertical"
        length={layout.length}
        thickness={COLUMN}
        events={helixEvents}
        className="absolute top-0 left-0"
      />
      <ol ref={listRef} aria-label="Events, newest first" className="relative">
        {events.map((event, index) => {
          const expanded = index === open
          const panelId = `news-event-${index}`
          return (
            <li
              key={`${event.date}-${event.title}`}
              className="grid gap-x-3 py-4"
              style={{ gridTemplateColumns: `${COLUMN}px minmax(0, 1fr)` }}
            >
              <span className="flex justify-center pt-1.5">
                <span
                  ref={(element) => {
                    markerRefs.current[index] = element
                  }}
                  className={cn(
                    'grid size-8 place-items-center rounded-full bg-background/85 transition-transform',
                    expanded && 'scale-125',
                  )}
                >
                  <KindMarker kind={event.kind} hollow={event.upcoming} />
                </span>
              </span>
              <div className="min-w-0">
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  onClick={() => setOpen(expanded ? -1 : index)}
                  className="w-full rounded-sm text-left focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <span className="block font-mono text-xs text-muted-foreground">
                    {event.label}
                  </span>
                  <span className="mt-1 block font-heading text-lg leading-snug">
                    {event.title}
                  </span>
                </button>
                {expanded && (
                  <div id={panelId} className="mt-4 animate-in fade-in">
                    <EventDetails event={event} showTitle={false} />
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
