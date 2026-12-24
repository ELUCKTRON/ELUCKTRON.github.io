import { X } from 'lucide-react'
import { motion, useTransform, type MotionValue } from 'motion/react'
import { useEffect, useRef, type RefObject } from 'react'
import type { Book, Shelf } from '@/data/educationData'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import BookCover from './BookCover'
import { BackMatter, FrontMatter } from './BookPages'
import PaperPage from './PaperPage'

interface OpenBookProps {
  book: Book
  shelf: Shelf
  color: string
  /** False while the flying copy stands in for it: laid out (to be measured), not drawn. */
  visible: boolean
  /** 0 cover closed, 1 cover open. */
  cover: MotionValue<number>
  coverRef: RefObject<HTMLDivElement | null>
  onClose: () => void
}

/**
 * The book in the middle of the screen. Wide screens: a two-page spread with the cover hinged in
 * the middle, its back being the left page. Phones: one page, hinged on the left.
 */
export default function OpenBook(props: OpenBookProps) {
  const { book, shelf, color, visible, cover, coverRef, onClose } = props
  const wide = useMediaQuery('(min-width: 768px)')
  const closeRef = useRef<HTMLButtonElement>(null)
  const hinge = useTransform(cover, (open) => `rotateY(${open * -180}deg)`)
  // The paper appears once the cover has lifted, so no edge shows around the closed book.
  const paper = useTransform(cover, [0, 0.06], [0, 1])

  useEffect(() => {
    if (visible) closeRef.current?.focus({ preventScroll: true })
  }, [visible])

  const half = wide ? { left: '50%', width: '50%' } : { left: 0, width: '100%' }
  return (
    <div
      className="relative h-[min(42rem,calc(100dvh-7rem))] w-[min(92vw,28rem)] md:h-[min(36rem,calc(100dvh-8rem))] md:w-[min(52rem,calc(100vw-3rem))] [@media(max-height:30rem)]:h-[calc(100dvh-1.5rem)] [@media(max-height:30rem)]:max-w-[calc(100vw-8rem)]"
      style={{ perspective: 2200, visibility: visible ? 'visible' : 'hidden' }}
    >
      <motion.div className="absolute inset-y-0" style={{ ...half, opacity: paper }}>
        <PaperPage label={wide ? 'Right page' : 'Page'} fold="left" cover={color}>
          {!wide && <FrontMatter book={book} shelf={shelf} />}
          <BackMatter book={book} alone={wide} />
        </PaperPage>
      </motion.div>

      <motion.div
        className="pointer-events-none absolute inset-y-0 origin-left"
        style={{ ...half, transform: hinge, transformStyle: 'preserve-3d' }}
      >
        <div ref={coverRef} aria-hidden="true" className="absolute inset-0 backface-hidden">
          <BookCover title={book.name} shelfTitle={shelf.title} color={color} />
        </div>
        {wide && (
          <div
            className="pointer-events-auto absolute inset-0 backface-hidden"
            style={{ transform: 'rotateY(180deg)' }}
          >
            <PaperPage label="Left page" fold="right" cover={color}>
              <FrontMatter book={book} shelf={shelf} />
            </PaperPage>
          </div>
        )}
      </motion.div>

      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close the book"
        className="absolute -top-12 right-0 [@media(max-height:30rem)]:top-0 [@media(max-height:30rem)]:-right-13 grid size-10 place-items-center rounded-full border border-white/20 bg-white/10 text-white transition-colors outline-none hover:bg-white/25 focus-visible:ring-3 focus-visible:ring-white/70"
      >
        <X aria-hidden="true" className="size-5" />
      </button>
    </div>
  )
}
