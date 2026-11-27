import { ArrowRight, X } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router'
import AssetImage from '@/components/ui/AssetImage'
import type { EducationNode, ShelfBook } from '@/data/educationData'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { spineColor } from './bookColors'

/** Paper and ink: fixed, so the pages look like paper in both themes. */
const PAPER = 'oklch(0.95 0.018 85)'
const INK = 'oklch(0.27 0.03 60)'
const INK_SOFT = 'oklch(0.42 0.03 60)'

interface BookDialogProps {
  node: EducationNode
  book: ShelfBook
  /** Shared with the spine on the shelf, so the book flies from its place. */
  layoutId: string
  onClosed: () => void
}

function PageLabel({ children }: { children: ReactNode }) {
  return (
    <p className="font-mono text-[11px] tracking-wide uppercase" style={{ color: INK_SOFT }}>
      {children}
    </p>
  )
}

function FrontMatter({ node, book }: { node: EducationNode; book: ShelfBook }) {
  const course = book.course
  const meta = [course?.term, course?.school, book.done ? 'finished' : 'in progress']
  return (
    <>
      <PageLabel>{node.title}</PageLabel>
      <h2 className="mt-3 text-3xl leading-tight text-balance">{book.title}</h2>
      <p className="mt-2 font-mono text-xs" style={{ color: INK_SOFT }}>
        {meta.filter(Boolean).join(' / ')}
      </p>
      {course?.description && (
        <p className="mt-6 text-[1.05rem] leading-relaxed text-pretty">{course.description}</p>
      )}
      {course?.loved && (
        <div className="mt-6 border-l-2 pl-4" style={{ borderColor: INK_SOFT }}>
          <PageLabel>What I loved</PageLabel>
          <p className="mt-1 font-heading text-lg leading-snug text-pretty italic">
            {course.loved}
          </p>
        </div>
      )}
    </>
  )
}

function BackMatter({ book }: { book: ShelfBook }) {
  const course = book.course
  const hasBack = Boolean(
    course && (course.topics.length || course.built.length || course.image || book.projectHref),
  )
  if (!hasBack) {
    // An empty right page reads as the end of a short chapter.
    return (
      <div className="grid h-full place-items-center">
        <p className="font-heading text-2xl" style={{ color: INK_SOFT }}>
          ~
        </p>
      </div>
    )
  }
  return (
    <>
      {course && course.topics.length > 0 && (
        <>
          <PageLabel>Topics</PageLabel>
          <ul className="mt-2 space-y-1">
            {course.topics.map((topic) => (
              <li key={topic} className="text-pretty">
                {topic}
              </li>
            ))}
          </ul>
        </>
      )}
      {course && course.built.length > 0 && (
        <div className="mt-6">
          <PageLabel>What I built</PageLabel>
          <ul className="mt-2 space-y-2">
            {course.built.map((line) => (
              <li key={line} className="text-pretty">
                {line}
              </li>
            ))}
          </ul>
        </div>
      )}
      {course?.image && (
        <AssetImage
          src={course.image}
          alt={course.imageAlt ?? book.title}
          className="mt-6 border-[oklch(0.27_0.03_60/0.2)]"
        />
      )}
      {book.projectHref && (
        <Link
          to={book.projectHref}
          className="mt-6 inline-flex items-center gap-1.5 underline underline-offset-4"
          style={{ color: INK }}
        >
          Open the project page
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      )}
    </>
  )
}

/**
 * The opened book. The spine flies to the middle of the screen and becomes the closed book;
 * then the cover turns open. Closing turns the cover back and the book returns to its shelf.
 */
export default function BookDialog({ node, book, layoutId, onClosed }: BookDialogProps) {
  const wide = useMediaQuery('(min-width: 768px)')
  const reduced = useReducedMotion()
  const [stage, setStage] = useState<'arriving' | 'open' | 'closing'>(reduced ? 'open' : 'arriving')
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const closedRef = useRef(false)
  const cover = spineColor(book.title, book.course?.color)

  const finish = useCallback(() => {
    if (closedRef.current) return
    closedRef.current = true
    onClosed()
  }, [onClosed])
  // Before the cover has opened there is nothing to turn back: close at once.
  const close = () => {
    if (stage === 'arriving' || reduced) finish()
    else setStage('closing')
  }

  const latestClose = useRef(close)
  useEffect(() => {
    latestClose.current = close
  })

  // Safety nets in case an animation-finished signal never comes.
  useEffect(() => {
    if (stage === 'arriving') {
      // The flight takes about 0.8s; start turning the cover as the book lands.
      const timer = window.setTimeout(() => setStage('open'), 850)
      return () => window.clearTimeout(timer)
    }
    if (stage === 'closing') {
      const timer = window.setTimeout(finish, 1200)
      return () => window.clearTimeout(timer)
    }
  }, [stage, finish])

  // Keyboard: Escape closes, Tab stays inside the book.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') latestClose.current()
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>('a[href], button')
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [])

  useEffect(() => {
    if (stage === 'open') closeRef.current?.focus()
  }, [stage])

  const coverOpen = stage === 'open'
  // Desktop: a two-page spread, the cover hinged in the middle. Phones: one page, hinged left.
  const pageWidth = wide ? 'min(26rem, calc((100vw - 3rem) / 2))' : 'min(92vw, 28rem)'
  const pageHeight = wide ? 'min(36rem, calc(100vh - 8rem))' : 'min(42rem, calc(100vh - 7rem))'

  return createPortal(
    // Kept on screen for a moment after closing (AnimatePresence) so the spine can measure where
    // the book was and fly back from there.
    <motion.div
      className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-4 [&>*]:pointer-events-auto"
      exit={{ opacity: 1 }}
      transition={{ duration: 0.05 }}
    >
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-black/65 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: stage === 'closing' ? 0 : 1 }}
        transition={{ duration: 0.4 }}
        onClick={close}
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={book.title}
        className="relative"
        style={{
          width: wide ? `calc(${pageWidth} * 2)` : pageWidth,
          height: pageHeight,
          perspective: 2200,
        }}
      >
        {/* Right page (desktop) or the only page (phones), under the cover. */}
        <motion.div
          className="absolute top-0 h-full overflow-y-auto rounded-r-md p-7 shadow-2xl sm:p-9"
          style={{
            left: wide ? '50%' : 0,
            width: wide ? '50%' : '100%',
            background: `linear-gradient(90deg, oklch(0 0 0 / 0.12), transparent 2.5rem), ${PAPER}`,
            color: INK,
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: stage === 'open' ? 1 : 0 }}
          transition={{ duration: 0.2 }}
        >
          {wide ? (
            <BackMatter book={book} />
          ) : (
            <>
              <FrontMatter node={node} book={book} />
              <div className="mt-8">
                <BackMatter book={book} />
              </div>
            </>
          )}
        </motion.div>

        {/* The cover, hinged on its left edge: front = cover, back = left page (desktop). */}
        {/* A CSS transition turns the cover (reliable in both directions). */}
        <div
          className="absolute top-0 h-full transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none"
          style={{
            left: wide ? '50%' : 0,
            width: wide ? '50%' : '100%',
            transformStyle: 'preserve-3d',
            transformOrigin: 'left center',
            transform: `rotateY(${coverOpen ? -180 : 0}deg)`,
            opacity: !wide && coverOpen ? 0 : 1,
          }}
          onTransitionEnd={(event) => {
            if (
              event.target === event.currentTarget &&
              event.propertyName === 'transform' &&
              stage === 'closing'
            ) {
              finish()
            }
          }}
        >
          <motion.div
            layoutId={layoutId}
            exit={{ opacity: 0, transition: { duration: 0 } }}
            className="absolute inset-0 flex flex-col items-center justify-center rounded-r-md rounded-l-sm px-8 text-center shadow-2xl [backface-visibility:hidden]"
            style={{ background: cover }}
            transition={{ type: 'spring', stiffness: 170, damping: 24 }}
            onLayoutAnimationComplete={() =>
              setStage((current) => (current === 'arriving' ? 'open' : current))
            }
          >
            <span aria-hidden="true" className="absolute inset-y-0 left-3 w-px bg-white/25" />
            <p className="font-mono text-[11px] tracking-wide text-white/70 uppercase">
              {node.title}
            </p>
            <p className="mt-4 font-heading text-3xl leading-tight text-balance text-white/95">
              {book.title}
            </p>
          </motion.div>
          {wide && (
            <div
              className="absolute inset-0 overflow-y-auto rounded-l-md p-9 [backface-visibility:hidden]"
              style={{
                transform: 'rotateY(180deg)',
                background: `linear-gradient(270deg, oklch(0 0 0 / 0.12), transparent 2.5rem), ${PAPER}`,
                color: INK,
              }}
            >
              <FrontMatter node={node} book={book} />
            </div>
          )}
        </div>

        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label="Close the book"
          className="absolute -top-11 right-0 grid size-9 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:ring-3 focus-visible:ring-white/60 focus-visible:outline-none"
        >
          <X className="size-5" />
        </button>
      </div>
    </motion.div>,
    document.body,
  )
}
