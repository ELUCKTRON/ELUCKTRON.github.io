import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Book } from '@/data/educationData'
import type { Box } from '../geometry'

const MARGIN = 12
/** Clears the 12px the book rises when it is pointed at. */
const GAP = 24
const HEADER = 72

/** Small preview above a book (below it near the top of the window), kept inside the window. */
export default function BookHoverCard({ book, anchor }: { book: Book; anchor: Box }) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<{ left: number; top: number }>()

  useLayoutEffect(() => {
    const { offsetHeight: height, offsetWidth: width } = cardRef.current!
    const centre = anchor.left + anchor.width / 2
    const right = document.documentElement.clientWidth - width - MARGIN
    const above = anchor.top - height - GAP
    setPosition({
      left: Math.max(MARGIN, Math.min(centre - width / 2, right)),
      top: above > HEADER ? above : anchor.top + anchor.height + MARGIN,
    })
  }, [anchor, book])

  return createPortal(
    <div
      ref={cardRef}
      aria-hidden="true"
      className="glass pointer-events-none fixed top-0 left-0 z-30 w-72 max-w-[calc(100vw-24px)] rounded-lg bg-popover/85 p-4 text-popover-foreground"
      style={{
        transform: `translate(${position?.left ?? 0}px, ${position?.top ?? 0}px)`,
        visibility: position ? 'visible' : 'hidden',
      }}
    >
      <p className="text-xs text-muted-foreground">{book.done ? 'Finished' : 'In progress'}</p>
      <p className="mt-1 font-heading text-lg leading-snug font-semibold">{book.name}</p>
      <p className="mt-2 line-clamp-3 text-sm text-pretty text-muted-foreground">
        {book.description}
      </p>
      <p className="mt-3 text-xs font-medium text-highlight">Click to open</p>
    </div>,
    document.body,
  )
}
