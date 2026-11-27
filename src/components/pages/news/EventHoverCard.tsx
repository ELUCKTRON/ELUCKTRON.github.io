import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import AssetImage from '@/components/ui/AssetImage'
import type { TimelineEntry } from '@/data/timelineData'
import { KIND_META } from './kinds'
import KindMarker from './KindMarker'

const WIDTH = 304
const GAP = 14
const HEADER = 72

interface EventHoverCardProps {
  event: TimelineEntry
  /** Screen box of the marker the card belongs to. */
  anchor: DOMRect
}

/**
 * Small preview of an event, floating next to its marker: picture, date, name and description.
 * Decorative for assistive technology: the marker's own label carries the same text.
 */
export default function EventHoverCard({ event, anchor }: EventHoverCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<{ left: number; top: number }>()

  // Beside the gene (right, or left near the window edge), vertically centred on it and kept
  // inside the window, so the gene and its neighbours' dates stay visible.
  useLayoutEffect(() => {
    const height = cardRef.current?.offsetHeight ?? 0
    const right = anchor.right + GAP
    const left = right + WIDTH + 12 <= window.innerWidth ? right : anchor.left - GAP - WIDTH
    const centre = anchor.top + anchor.height / 2
    const top = Math.min(
      Math.max(centre - height / 2, HEADER + 8),
      window.innerHeight - height - 12,
    )
    setPosition({ left: Math.max(12, left), top })
  }, [anchor, event])

  return createPortal(
    <div
      ref={cardRef}
      aria-hidden="true"
      className="pointer-events-none fixed z-50 overflow-hidden rounded-md border border-border bg-popover text-popover-foreground shadow-xl shadow-black/30"
      style={{
        width: WIDTH,
        left: position?.left ?? -9999,
        top: position?.top ?? -9999,
      }}
    >
      {event.image && (
        <AssetImage
          src={event.image}
          alt=""
          className="rounded-none border-0 border-b border-border"
        />
      )}
      <div className="p-4">
        <p className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
          <KindMarker kind={event.kind} hollow={event.upcoming} className="size-3" />
          {KIND_META[event.kind].label} /{' '}
          {event.upcoming ? `Upcoming, ${event.label}` : event.label}
        </p>
        <p className="mt-2 font-heading text-lg leading-snug">{event.title}</p>
        <p className="mt-2 line-clamp-3 text-sm text-pretty text-muted-foreground">
          {event.description[0]}
        </p>
        <p className="mt-3 font-mono text-[11px] text-primary">Click to open</p>
      </div>
    </div>,
    document.body,
  )
}
