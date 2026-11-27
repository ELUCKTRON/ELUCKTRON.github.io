import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { ShelfBook } from '@/data/educationData'

const WIDTH = 280
const GAP = 12
const HEADER = 72

/** Small preview above a book (below it near the top of the window), kept inside the window. */
export default function BookHoverCard({ book, anchor }: { book: ShelfBook; anchor: DOMRect }) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<{ left: number; top: number }>()

  useLayoutEffect(() => {
    const height = cardRef.current?.offsetHeight ?? 0
    const centre = anchor.left + anchor.width / 2
    const left = Math.min(Math.max(centre - WIDTH / 2, 12), window.innerWidth - WIDTH - 12)
    const above = anchor.top - height - GAP
    setPosition({ left, top: above > HEADER ? above : anchor.bottom + GAP })
  }, [anchor, book])

  return createPortal(
    <div
      ref={cardRef}
      aria-hidden="true"
      className="pointer-events-none fixed z-50 rounded-md border border-border bg-popover p-4 text-popover-foreground shadow-xl shadow-black/30"
      style={{ width: WIDTH, left: position?.left ?? -9999, top: position?.top ?? -9999 }}
    >
      <p className="font-mono text-[11px] text-muted-foreground">
        {book.done ? 'finished' : 'in progress'}
      </p>
      <p className="mt-1 font-heading text-lg leading-snug">{book.title}</p>
      {book.course?.description && (
        <p className="mt-2 line-clamp-3 text-sm text-pretty text-muted-foreground">
          {book.course.description}
        </p>
      )}
      {book.hasDetails && <p className="mt-3 font-mono text-[11px] text-primary">Click to open</p>}
    </div>,
    document.body,
  )
}
