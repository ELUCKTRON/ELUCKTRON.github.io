import { useCallback, useEffect, useMemo, useRef, type KeyboardEvent } from 'react'
import type { TimelineEntry } from '@/data/timelineData'
import EventPreview, { type PreviewHandle } from './EventPreview'
import GeneRow, { type Focus } from './GeneRow'
import { compactEvents, layoutGenome, type Age } from './genomeLayout'
import HelixCanvas, { type HelixHandle } from './HelixCanvas'
import { useRowHeights } from './useRowHeights'
import YearChip from './YearChip'

const THICKNESS = 160
/** Height of a row before it is measured: on the high side, so a restored scroll position fits. */
const GUESS = 160

/**
 * Tablet and desktop: a vertical helix on the page's centre axis, newest at the top, events alternating
 * between its sides. Hover or focus an event to preview it; Up and Down move through time.
 */
export default function GenomeVertical({ events }: { events: (TimelineEntry & Age)[] }) {
  const helixRef = useRef<HelixHandle>(null)
  const previewRef = useRef<PreviewHandle>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const heights = useRowHeights(listRef, events)
  const { genes, years, length } = useMemo(
    () => layoutGenome(events, (event) => heights?.[event.slug] ?? GUESS),
    [events, heights],
  )
  const compact = useMemo(() => compactEvents(events), [events])
  const helixEvents = useMemo(
    () =>
      genes.map(({ event, pos }) => ({
        id: event.slug,
        pos,
        depth: event.depth,
        kind: event.kind,
        upcoming: event.upcoming,
        major: event.major,
      })),
    [genes],
  )

  const enter = useCallback((focus: Focus) => {
    helixRef.current?.setActive(focus.event.slug)
    previewRef.current?.show(focus)
  }, [])
  const leave = useCallback(() => {
    helixRef.current?.setActive()
    previewRef.current?.hide()
  }, [])

  // A new filter moves the rows: no preview may stay behind.
  useEffect(leave, [events, leave])

  const onKeyDown = (event: KeyboardEvent<HTMLOListElement>) => {
    if (event.key === 'Escape') {
      leave()
      return
    }
    const links = [...event.currentTarget.querySelectorAll<HTMLElement>('[data-gene]')]
    const current = links.findIndex((link) => link === event.target)
    if (current === -1) return
    const targets: Record<string, number> = {
      ArrowDown: current + 1,
      ArrowUp: current - 1,
      Home: 0,
      End: links.length - 1,
    }
    if (!(event.key in targets)) return
    event.preventDefault()
    const next = links[targets[event.key]]
    next?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    next?.focus({ preventScroll: true })
  }

  return (
    <div className="relative" style={{ height: length }}>
      <HelixCanvas
        ref={helixRef}
        // Nothing to draw before the rows have their real places.
        length={heights ? length : 0}
        thickness={THICKNESS}
        events={helixEvents}
        className="absolute top-0 left-1/2 -translate-x-1/2"
      />
      {years.map(({ year, pos }) => (
        <YearChip key={year} year={year} className="absolute left-1/2 -translate-1/2" top={pos} />
      ))}
      <ol
        ref={listRef}
        aria-label="Events, newest first"
        onKeyDown={onKeyDown}
        className="group/list"
      >
        {/* The side is part of the key: a row that changes side fades in instead of jumping over. */}
        {genes.map(({ event, pos, height, side }) => (
          <GeneRow
            key={`${event.slug}-${side}`}
            event={event}
            pos={pos}
            height={height}
            side={side}
            compact={compact.has(event.slug)}
            onEnter={enter}
            onLeave={leave}
          />
        ))}
      </ol>
      <EventPreview ref={previewRef} />
    </div>
  )
}
