import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useNavigate } from 'react-router'
import { cn } from '@/lib/utils'
import type { TimelineEntry } from '@/data/timelineData'
import EventHoverCard from './EventHoverCard'
import HelixCanvas from './HelixCanvas'
import KindMarker from './KindMarker'

const SPACING = 150
const PADDING = 90
const THICKNESS = 240
const TOP = 8

const positionOf = (index: number) => PADDING + index * SPACING

interface Preview {
  index: number
  anchor: DOMRect
}

/**
 * Desktop: a horizontal helix, newest on the left.
 * Hover or focus a gene to preview it, click (or Enter) to open it. Drag or arrow keys move through time.
 */
export default function GenomeTimeline({ events }: { events: TimelineEntry[] }) {
  const navigate = useNavigate()
  const [preview, setPreview] = useState<Preview>()
  const [focused, setFocused] = useState(0)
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
        active: index === preview?.index,
      })),
    [events, preview?.index],
  )

  const show = (index: number) => {
    const marker = markerRefs.current[index]?.querySelector('[data-marker]')
    if (marker) setPreview({ index, anchor: marker.getBoundingClientRect() })
  }
  const hide = () => setPreview(undefined)

  // The card floats in the window: keep it on its gene while the page or the track scrolls.
  const previewIndex = preview?.index
  useEffect(() => {
    if (previewIndex === undefined) return
    const scroller = scrollerRef.current
    let frame = 0
    const follow = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const marker = markerRefs.current[previewIndex]?.querySelector('[data-marker]')
        if (marker) setPreview({ index: previewIndex, anchor: marker.getBoundingClientRect() })
      })
    }
    window.addEventListener('scroll', follow, { passive: true })
    scroller?.addEventListener('scroll', follow, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', follow)
      scroller?.removeEventListener('scroll', follow)
    }
  }, [previewIndex])

  const moveFocus = (index: number) => {
    const next = Math.max(0, Math.min(events.length - 1, index))
    setFocused(next)
    const marker = markerRefs.current[next]
    marker?.focus({ preventScroll: true })
    marker?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' })
    show(next)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const keys: Record<string, number> = {
      ArrowRight: focused + 1,
      ArrowLeft: focused - 1,
      Home: 0,
      End: events.length - 1,
    }
    if (event.key in keys) {
      event.preventDefault()
      moveFocus(keys[event.key])
    } else if (event.key === 'Escape') {
      hide()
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
            // A drag that ends on a gene is not a click.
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
                const active = index === preview?.index
                return (
                  <li
                    key={event.slug}
                    className="absolute -translate-x-1/2"
                    style={{ left: positionOf(index), top: TOP }}
                  >
                    <button
                      ref={(element) => {
                        markerRefs.current[index] = element
                      }}
                      type="button"
                      tabIndex={index === focused ? 0 : -1}
                      onPointerEnter={() => show(index)}
                      onPointerLeave={hide}
                      onFocus={() => {
                        setFocused(index)
                        show(index)
                      }}
                      onBlur={hide}
                      onClick={() => navigate(event.href)}
                      className="group grid cursor-pointer place-items-center rounded-full focus-visible:outline-none"
                      style={{ height: THICKNESS, width: 44 }}
                    >
                      <span
                        data-marker
                        className={cn(
                          'grid size-9 place-items-center rounded-full transition-[transform,background-color] duration-200 group-focus-visible:ring-3 group-focus-visible:ring-ring/60',
                          active ? 'scale-125 bg-background/90' : 'bg-background/60',
                        )}
                      >
                        <KindMarker kind={event.kind} hollow={event.upcoming} />
                      </span>
                      <span className="sr-only">
                        {event.label}: {event.title}. {event.description[0]}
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
        Newest on the left. Hover a gene to preview it, click to open it. Drag or use the arrow keys
        to go back in time.
      </p>

      {preview && <EventHoverCard event={events[preview.index]} anchor={preview.anchor} />}
    </div>
  )
}
