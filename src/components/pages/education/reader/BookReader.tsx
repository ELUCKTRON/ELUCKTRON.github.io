import { motion } from 'motion/react'
import { useRef } from 'react'
import { createPortal } from 'react-dom'
import type { Book, Shelf } from '@/data/educationData'
import { spineColor } from '../bookColors'
import type { Box } from '../geometry'
import FlyingBook from './FlyingBook'
import OpenBook from './OpenBook'
import { useBookFlight } from './useBookFlight'
import { useFocusTrap } from './useFocusTrap'
import { useScrollLock } from '@/hooks/useScrollLock'

interface BookReaderProps {
  book: Book
  shelf: Shelf
  from: Box
  getSlot: () => Box | undefined
  onClosed: () => void
}

/** Takes one book from the shelf to the reader and back (see useBookFlight for the stages). */
export default function BookReader({ book, shelf, from, getSlot, onClosed }: BookReaderProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const coverRef = useRef<HTMLDivElement>(null)
  const { stage, path, flight, cover, close } = useBookFlight({ from, getSlot, coverRef, onClosed })
  useScrollLock()
  useFocusTrap(dialogRef, close)

  const color = spineColor(book.name, book.color)
  const flying = stage === 'flyIn' || stage === 'flyOut'
  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={book.name}
      className="fixed inset-0 z-50 grid place-items-center"
    >
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-black/70"
        style={{ opacity: flight }}
        onClick={close}
      />
      <OpenBook
        book={book}
        shelf={shelf}
        color={color}
        visible={!flying}
        cover={cover}
        coverRef={coverRef}
        onClose={close}
      />
      {flying && path && (
        <FlyingBook
          path={path}
          flight={flight}
          title={book.name}
          shelfTitle={shelf.title}
          color={color}
          done={book.done}
          starred={book.starred}
        />
      )}
    </div>,
    document.body,
  )
}
