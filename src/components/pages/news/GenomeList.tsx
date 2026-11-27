import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import AssetImage from '@/components/ui/AssetImage'
import type { TimelineEntry } from '@/data/timelineData'
import HelixCanvas from './HelixCanvas'
import KindMarker from './KindMarker'

const COLUMN = 84

/** Phones: a vertical helix down the left edge, each event beside it. Tap an event to open it. */
export default function GenomeList({ events }: { events: TimelineEntry[] }) {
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
        active: false,
      })),
    [events, layout.positions],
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
        {events.map((event, index) => (
          <li
            key={event.slug}
            className="grid gap-x-3 py-3"
            style={{ gridTemplateColumns: `${COLUMN}px minmax(0, 1fr)` }}
          >
            <span className="flex justify-center pt-3">
              <span
                ref={(element) => {
                  markerRefs.current[index] = element
                }}
                className="grid size-8 place-items-center rounded-full bg-background/85"
              >
                <KindMarker kind={event.kind} hollow={event.upcoming} />
              </span>
            </span>
            <Link
              to={event.href}
              className="flex min-w-0 gap-3 rounded-md p-2 transition-colors hover:bg-card focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:bg-card"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-mono text-xs text-muted-foreground">
                  {event.upcoming ? `Upcoming, ${event.label}` : event.label}
                </span>
                <span className="mt-1 block font-heading text-lg leading-snug">{event.title}</span>
                <span className="mt-1 line-clamp-2 block text-sm text-muted-foreground">
                  {event.description[0]}
                </span>
              </span>
              {event.image && (
                <AssetImage
                  src={event.image}
                  alt=""
                  aspect="aspect-square"
                  className="w-16 shrink-0"
                />
              )}
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}
