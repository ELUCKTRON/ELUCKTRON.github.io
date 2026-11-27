import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { cn } from '@/lib/utils'
import type { TimelineEntry } from '@/data/timelineData'
import EventDetails from './EventDetails'
import HelixCanvas from './HelixCanvas'
import KindMarker from './KindMarker'

const SPACING = 150
const PADDING = 90
const THICKNESS = 240
const TOP = 8

const positionOf = (index: number) => PADDING + index * SPACING

interface GenomeTimelineProps {
  events: TimelineEntry[]
  initialIndex: number
}

/** Desktop: a horizontal helix, newest on the left. Hover, focus, drag or arrow keys move through time. */
export default function GenomeTimeline({ events, initialIndex }: GenomeTimelineProps) {
  const [selected, setSelected] = useState(initialIndex)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const markerRefs = useRef<(HTMLButtonElement | null)[]>([])
  const drag = useRef({ active: false, moved: false, startX: 0, startScroll: 0 })

  const length = PADDING * 2 + (events.length - 1) * SPACING

  const helixEvents = useMemo(
    () =>
      events.map((event, index) => ({
        pos: positionOf(index),
        kind: event.kind,
        upcoming: event.upcoming,
        active: index === selected,
      })),
    [events, selected],
  )

  const focusMarker = (index: number) => {
    const next = Math.max(0, Math.min(events.length - 1, index))
    setSelected(next)
    const marker = markerRefs.current[next]
    marker?.focus({ preventScroll: true })
    marker?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const keys: Record<string, number> = {
      ArrowRight: selected + 1,
      ArrowLeft: selected - 1,
      Home: 0,
      End: events.length - 1,
    }
    if (event.key in keys) {
      event.preventDefault()
      focusMarker(keys[event.key])
    }
  }

  // Drag to scroll with a mouse; touch and trackpads scroll natively.
  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || !scrollerRef.current) return
    drag.current = {
      active: true,
      moved: false,
      startX: event.clientX,
      startScroll: scrollerRef.current.scrollLeft,
    }
  }
  const onPointerMove = (event: PointerEvent) => {
    const state = drag.current
    if (!state.active || !scrollerRef.current) return
    const delta = event.clientX - state.startX
    if (Math.abs(delta) > 4) state.moved = true
    scrollerRef.current.scrollLeft = state.startScroll - delta
  }
  const endDrag = () => {
    drag.current.active = false
  }

  return (
    <div>
      <div className="relative">
        <div
          ref={scrollerRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          onClickCapture={(event) => {
            // A drag that ends on a marker is not a click.
            if (drag.current.moved) {
              event.stopPropagation()
              drag.current.moved = false
            }
          }}
          className="cursor-grab overflow-x-auto overscroll-x-contain pb-2 select-none [scrollbar-width:thin] active:cursor-grabbing"
        >
          <div className="relative" style={{ width: length, height: TOP + THICKNESS + 40 }}>
            <HelixCanvas
              orientation="horizontal"
              length={length}
              thickness={THICKNESS}
              events={helixEvents}
              className="absolute left-0"
            />
            <ol aria-label="Events, newest first" onKeyDown={onKeyDown}>
              {events.map((event, index) => {
                const active = index === selected
                return (
                  <li
                    key={`${event.date}-${event.title}`}
                    className="absolute -translate-x-1/2"
                    style={{ left: positionOf(index), top: TOP }}
                  >
                    <button
                      ref={(element) => {
                        markerRefs.current[index] = element
                      }}
                      type="button"
                      tabIndex={active ? 0 : -1}
                      aria-current={active ? 'true' : undefined}
                      aria-controls="news-details"
                      onPointerEnter={() => setSelected(index)}
                      onFocus={() => setSelected(index)}
                      onClick={() => setSelected(index)}
                      className="group grid place-items-center rounded-full focus-visible:outline-none"
                      style={{ height: THICKNESS, width: 44 }}
                    >
                      <span
                        className={cn(
                          'grid size-9 place-items-center rounded-full transition-[transform,background-color] duration-200 group-focus-visible:ring-3 group-focus-visible:ring-ring/60',
                          active ? 'scale-125 bg-background/90' : 'bg-background/60',
                        )}
                      >
                        <KindMarker kind={event.kind} hollow={event.upcoming} />
                      </span>
                      <span className="sr-only">
                        {event.label}: {event.title}
                      </span>
                    </button>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute left-1/2 mt-2 -translate-x-1/2 font-mono text-[11px] whitespace-nowrap transition-colors',
                        active ? 'text-foreground' : 'text-muted-foreground/80',
                      )}
                    >
                      {event.shortLabel}
                    </span>
                  </li>
                )
              })}
            </ol>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-background"
        />
      </div>

      <p className="mt-2 font-mono text-xs text-muted-foreground">
        Newest on the left. Hover, drag or use the arrow keys to go back in time.
      </p>

      <div id="news-details" className="mt-10 min-h-64 border-t border-border pt-10">
        <EventDetails event={events[selected]} />
      </div>
    </div>
  )
}
