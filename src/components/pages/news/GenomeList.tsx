import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { TimelineEntry } from '@/data/timelineData'
import GenomeListItem from './GenomeListItem'
import { compactEvents, yearStarts, type Age } from './genomeLayout'
import HelixPicture from './HelixPicture'

const COLUMN = 72

interface Layout {
  length: number
  positions: number[]
}

/** Less than half a pixel is rounding, which changes with the scroll position. */
function sameLayout(a: Layout, b: Layout): boolean {
  return (
    a.length === b.length &&
    a.positions.length === b.positions.length &&
    a.positions.every((pos, index) => Math.abs(pos - b.positions[index]) < 0.5)
  )
}

/** Phones: the helix runs down the left edge with each event beside it. Tap an event to open it. */
export default function GenomeList({ events }: { events: (TimelineEntry & Age)[] }) {
  const listRef = useRef<HTMLOListElement>(null)
  const [layout, setLayout] = useState<Layout>({ length: 0, positions: [] })
  const starts = useMemo(() => yearStarts(events), [events])
  const compact = useMemo(() => compactEvents(events), [events])

  // The helix follows the text: measure the markers whenever the list or its size changes.
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const measure = () => {
      const { top, height } = list.getBoundingClientRect()
      const positions = Array.from(list.querySelectorAll('[data-marker]'), (marker) => {
        const box = marker.getBoundingClientRect()
        return box.top - top + box.height / 2
      })
      const next = { length: Math.round(height), positions }
      // The observer also fires once at the start: the same layout must not redraw the picture.
      setLayout((previous) => (sameLayout(previous, next) ? previous : next))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    return () => observer.disconnect()
  }, [events])

  const helixEvents = useMemo(
    () =>
      events.map((event, index) => ({
        id: event.slug,
        pos: layout.positions[index] ?? 0,
        depth: event.depth,
        kind: event.kind,
        upcoming: event.upcoming,
        major: event.major,
      })),
    [events, layout.positions],
  )

  return (
    <div className="relative">
      <HelixPicture
        length={layout.length}
        thickness={COLUMN}
        events={helixEvents}
        className="pointer-events-none absolute top-0 left-0"
      />
      <ol ref={listRef} aria-label="Events, newest first" className="relative">
        {events.map((event) => (
          <GenomeListItem
            key={event.slug}
            event={event}
            compact={compact.has(event.slug)}
            year={starts.get(event.slug)}
          />
        ))}
      </ol>
    </div>
  )
}
