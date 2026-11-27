import { ArrowRight, X } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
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

/** The same spring both ways, so the book returns exactly as it came. */
const FLIGHT = { type: 'spring', stiffness: 170, damping: 24 } as const

/** Screen box (a type alias, so Motion accepts it as an animation target). */
type Box = { left: number; top: number; width: number; height: number }

const boxOf = (rect: DOMRect): Box => ({
  left: rect.left,
  top: rect.top,
  width: rect.width,
  height: rect.height,
})

type Stage = 'flyIn' | 'open' | 'closing' | 'flyOut'

interface BookDialogProps {
  node: EducationNode
  book: ShelfBook
  /** Where the spine stood when it was clicked (screen box). */
  from: DOMRect
  /** Where its empty slot is now, for the flight back. */
  getSlot: () => DOMRect | undefined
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
 * The opened book. A copy of the spine flies from the shelf to the middle of the screen and
 * becomes the closed book; then the cover turns open. Closing turns the cover back and the copy
 * flies from the middle into the empty slot. Both flights are measured and animated the same way.
 */
export default function BookDialog({ node, book, from, getSlot, onClosed }: BookDialogProps) {
  const wide = useMediaQuery('(min-width: 768px)')
  const reduced = useReducedMotion()
  const [stage, setStage] = useState<Stage>(reduced ? 'open' : 'flyIn')
  const [flight, setFlight] = useState<{ from: Box; to: Box }>()
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const faceRef = useRef<HTMLDivElement>(null)
  const closedRef = useRef(false)
  const cover = spineColor(book.title, book.course?.color)

  const finish = useCallback(() => {
    if (closedRef.current) return
    closedRef.current = true
    onClosed()
  }, [onClosed])

  // Fly in: measure where the closed book will sit, then fly the copy there from the shelf.
  useLayoutEffect(() => {
    if (reduced || !faceRef.current) return
    setFlight({ from: boxOf(from), to: boxOf(faceRef.current.getBoundingClientRect()) })
  }, [from, reduced])

  // Fly out: from the closed book in the middle back to the empty slot.
  const flyOut = useCallback(() => {
    const slot = getSlot()
    const face = faceRef.current?.getBoundingClientRect()
    if (reduced || !slot || !face) {
      finish()
      return
    }
    setFlight({ from: boxOf(face), to: boxOf(slot) })
    setStage('flyOut')
  }, [getSlot, reduced, finish])

  const close = () => {
    if (stage === 'open') setStage('closing')
    else if (stage === 'flyIn' || reduced) finish()
  }
  const latestClose = useRef(close)
  useEffect(() => {
    latestClose.current = close
  })

  // Safety nets in case an animation-finished signal never comes.
  useEffect(() => {
    const next: Partial<Record<Stage, () => void>> = {
      flyIn: () => setStage('open'),
      closing: flyOut,
      flyOut: finish,
    }
    const step = next[stage]
    if (!step) return
    const timer = window.setTimeout(step, 1500)
    return () => window.clearTimeout(timer)
  }, [stage, flyOut, finish])

  // Keyboard: Escape closes, Tab stays inside the book. The page stays still behind it.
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
    // Hide the scrollbar without shifting the page, so the shelf stays exactly where it was.
    const { overflow, paddingRight } = document.body.style
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      document.body.style.paddingRight = paddingRight
    }
  }, [])

  useEffect(() => {
    if (stage === 'open') closeRef.current?.focus()
  }, [stage])

  const coverOpen = stage === 'open'
  const bookVisible = stage === 'open' || stage === 'closing'
  const flying = stage === 'flyIn' || stage === 'flyOut'
  // Desktop: a two-page spread, the cover hinged in the middle. Phones: one page, hinged left.
  const pageWidth = wide ? 'min(26rem, calc((100vw - 3rem) / 2))' : 'min(92vw, 28rem)'
  const pageHeight = wide ? 'min(36rem, calc(100vh - 8rem))' : 'min(42rem, calc(100vh - 7rem))'

  return createPortal(
    <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center p-4 [&>*]:pointer-events-auto">
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-black/65 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: stage === 'flyIn' || stage === 'open' ? 1 : 0 }}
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
          // Laid out from the start (so it can be measured), shown while the copy is not flying.
          visibility: bookVisible ? 'visible' : 'hidden',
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
          animate={{ opacity: coverOpen ? 1 : 0 }}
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
              flyOut()
            }
          }}
        >
          <div
            ref={faceRef}
            className="absolute inset-0 flex flex-col items-center justify-center rounded-r-md rounded-l-sm px-8 text-center shadow-2xl [backface-visibility:hidden]"
            style={{ background: cover }}
          >
            <span aria-hidden="true" className="absolute inset-y-0 left-3 w-px bg-white/25" />
            <p className="font-mono text-[11px] tracking-wide text-white/70 uppercase">
              {node.title}
            </p>
            <p className="mt-4 font-heading text-3xl leading-tight text-balance text-white/95">
              {book.title}
            </p>
          </div>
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

      {/* The flying copy: spine-sized on the shelf, book-sized in the middle. */}
      {flying && flight && (
        <motion.div
          key={stage}
          aria-hidden="true"
          className="fixed rounded-r-md rounded-l-sm shadow-2xl"
          style={{ background: cover }}
          initial={flight.from}
          animate={flight.to}
          transition={FLIGHT}
          onAnimationComplete={() => (stage === 'flyIn' ? setStage('open') : finish())}
        />
      )}
    </div>,
    document.body,
  )
}
