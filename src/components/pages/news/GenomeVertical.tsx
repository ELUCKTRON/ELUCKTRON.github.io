import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router'
import { cn } from '@/lib/utils'
import type { TimelineEntry } from '@/data/timelineData'
import EventHoverCard from './EventHoverCard'
import HelixCanvas from './HelixCanvas'
import KindMarker from './KindMarker'

const ROW = 112
const PADDING = 56
const THICKNESS = 150
/** Half the marker hit area: the marker centre sits exactly on the helix axis. */
const HALF_MARKER = 22

const positionOf = (index: number) => PADDING + index * ROW

interface Preview {
  index: number
  anchor: DOMRect
}

/**
 * Desktop: a vertical helix down the middle, newest at the top, events alternating left and right.
 * Hover or focus a gene to preview it, click (or Enter) to open it; Up and Down move through time.
 */
export default function GenomeVertical({ events }: { events: TimelineEntry[] }) {
  const navigate = useNavigate()
  const [preview, setPreview] = useState<Preview>()
  const [focused, setFocused] = useState(0)
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([])

  const length = PADDING * 2 + (events.length - 1) * ROW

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

  const markerOf = (index: number) => buttonRefs.current[index]?.querySelector('[data-marker]')
  const show = (index: number) => {
    const marker = markerOf(index)
    if (marker) setPreview({ index, anchor: marker.getBoundingClientRect() })
  }
  const hide = () => setPreview(undefined)

  // The card floats in the window: keep it on its gene while the page scrolls.
  const previewIndex = preview?.index
  useEffect(() => {
    if (previewIndex === undefined) return
    let frame = 0
    const follow = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const marker = buttonRefs.current[previewIndex]?.querySelector('[data-marker]')
        if (marker) setPreview({ index: previewIndex, anchor: marker.getBoundingClientRect() })
      })
    }
    window.addEventListener('scroll', follow, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', follow)
    }
  }, [previewIndex])

  const moveFocus = (index: number) => {
    const next = Math.max(0, Math.min(events.length - 1, index))
    setFocused(next)
    const button = buttonRefs.current[next]
    button?.focus({ preventScroll: true })
    button?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    show(next)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const keys: Record<string, number> = {
      ArrowDown: focused + 1,
      ArrowUp: focused - 1,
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

  return (
    <div>
      <p className="mb-10 text-center font-mono text-xs text-muted-foreground">
        Newest at the top. Hover a gene to preview it, click to open it. Up and Down keys move
        through time.
      </p>
      <div className="relative" style={{ height: length }}>
        <HelixCanvas
          orientation="vertical"
          length={length}
          thickness={THICKNESS}
          events={helixEvents}
          className="absolute top-0 left-1/2 -translate-x-1/2"
        />
        <ol aria-label="Events, newest first" onKeyDown={onKeyDown}>
          {events.map((event, index) => {
            const onLeft = index % 2 === 1
            const active = index === preview?.index
            return (
              <li
                key={event.slug}
                className="absolute inset-x-0"
                style={{ top: positionOf(index) - ROW / 2, height: ROW }}
              >
                <button
                  ref={(element) => {
                    buttonRefs.current[index] = element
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
                  className={cn(
                    'group absolute top-0 flex h-full max-w-[calc(50%+22px)] cursor-pointer items-center gap-4 focus-visible:outline-none',
                    onLeft ? 'flex-row-reverse text-right' : 'text-left',
                  )}
                  style={
                    onLeft
                      ? { right: `calc(50% - ${HALF_MARKER}px)` }
                      : { left: `calc(50% - ${HALF_MARKER}px)` }
                  }
                >
                  <span
                    data-marker
                    className={cn(
                      'grid size-11 shrink-0 place-items-center rounded-full transition-[transform,background-color] duration-200 group-focus-visible:ring-3 group-focus-visible:ring-ring/60',
                      active ? 'scale-125 bg-background/90' : 'bg-background/70',
                    )}
                  >
                    <KindMarker kind={event.kind} hollow={event.upcoming} />
                  </span>
                  <span className="min-w-0 rounded-sm px-1">
                    <span className="block font-mono text-xs text-muted-foreground">
                      {event.upcoming ? `Upcoming, ${event.label}` : event.label}
                    </span>
                    <span
                      className={cn(
                        'mt-1 block max-w-xs font-heading text-lg leading-snug underline-offset-4 transition-colors',
                        active
                          ? 'text-foreground underline decoration-primary/60'
                          : 'text-foreground/85',
                      )}
                    >
                      {event.title}
                    </span>
                    <span className="sr-only">. {event.description[0]}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>

      {preview && (
        <EventHoverCard
          event={events[preview.index]}
          anchor={preview.anchor}
          prefer={preview.index % 2 === 1 ? 'right' : 'left'}
        />
      )}
    </div>
  )
}
