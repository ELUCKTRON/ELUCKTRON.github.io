import { AnimatePresence, motion } from 'motion/react'
import { useRef, useState } from 'react'
import type { EducationNode, ShelfBook } from '@/data/educationData'
import { cn } from '@/lib/utils'
import BookDialog from './BookDialog'
import BookHoverCard from './BookHoverCard'
import { seed, spineColor } from './bookColors'

/** One shelf row: books stand on a board at the bottom of each row. */
const ROW = 256
const BOARD = 14

/** Wood colours: fixed, so the bookcase looks like wood in both themes. */
const WOOD = {
  frame: 'linear-gradient(180deg, oklch(0.43 0.07 55), oklch(0.34 0.06 50))',
  back: 'oklch(0.21 0.035 45)',
  grain:
    'repeating-linear-gradient(90deg, oklch(1 0 0 / 0.025) 0 1px, transparent 1px 9px), repeating-linear-gradient(90deg, oklch(0 0 0 / 0.06) 0 3px, transparent 3px 37px)',
  board: 'oklch(0.47 0.08 58)',
  edge: 'oklch(0.6 0.08 66)',
  brass: 'linear-gradient(180deg, oklch(0.82 0.1 88), oklch(0.68 0.1 80))',
}

/**
 * Shelf boards repeat every ROW: a soft shadow under the board above, then the board with a lit
 * front edge at the bottom of the row.
 */
const SHELVES = `repeating-linear-gradient(to bottom, oklch(0 0 0 / 0.45) 0, transparent 14px, transparent ${ROW - BOARD}px, ${WOOD.edge} ${ROW - BOARD}px, ${WOOD.edge} ${ROW - BOARD + 2}px, ${WOOD.board} ${ROW - BOARD + 2}px, ${WOOD.board} ${ROW}px)`

function bookKey(node: EducationNode, book: ShelfBook) {
  return `${node.slug}/${book.title}`
}

function spineSize(book: ShelfBook) {
  const n = seed(book.title)
  return {
    height: 168 + (n % 5) * 14,
    width: (book.hasDetails ? 44 : 40) + (n % 3) * 6,
  }
}

function Shelf({ node }: { node: EducationNode }) {
  const [pointed, setPointed] = useState<{ book: ShelfBook; anchor: DOMRect }>()
  const [open, setOpen] = useState<string>()
  /** The book flying back to its slot: drawn above everything until it lands. */
  const [returning, setReturning] = useState<string>()
  const spineRefs = useRef(new Map<string, HTMLButtonElement>())
  const openBook = node.courses.find((book) => bookKey(node, book) === open)

  const closeBook = () => {
    const key = open
    setReturning(key)
    setOpen(undefined)
    window.setTimeout(
      () => setReturning((current) => (current === key ? undefined : current)),
      1500,
    )
    // Give focus back to the book once it is on the shelf again.
    requestAnimationFrame(() => key && spineRefs.current.get(key)?.focus({ preventScroll: true }))
  }

  const point = (book: ShelfBook, element: HTMLElement) =>
    setPointed({ book, anchor: element.getBoundingClientRect() })

  return (
    <section aria-labelledby={`shelf-${node.slug}`}>
      <header className="text-center">
        <p className="font-mono text-xs text-muted-foreground">
          {node.period}
          {node.current && <span className="ml-2 text-primary">now</span>}
          <span className="ml-2">/ {node.courses.length} courses</span>
        </p>
        <h2 id={`shelf-${node.slug}`} className="mt-1.5 text-3xl text-balance">
          {node.title}
        </h2>
        <p className="mt-1 text-muted-foreground">
          {node.school}
          {node.result && <span className="text-foreground"> / {node.result}</span>}
        </p>
        {node.details.length > 0 && (
          <ul className="mx-auto mt-3 max-w-3xl space-y-1 text-sm text-pretty text-muted-foreground">
            {node.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        )}
      </header>

      {node.courses.length > 0 && (
        <>
          <div
            className="relative mx-auto mt-12 max-w-5xl rounded-lg p-3 shadow-[0_24px_48px_-16px_rgb(0_0_0/0.7)] sm:p-4"
            style={{ background: WOOD.frame }}
          >
            <p
              aria-hidden="true"
              className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-sm px-4 py-1 font-mono text-[11px] whitespace-nowrap text-[oklch(0.28_0.04_60)] shadow-md"
              style={{ background: WOOD.brass }}
            >
              {node.period}
            </p>
            <div
              className="rounded-sm shadow-[inset_0_10px_28px_rgb(0_0_0/0.6)]"
              style={{ background: `${WOOD.grain}, ${WOOD.back}` }}
            >
              <ul
                aria-label={`Courses in ${node.title}`}
                className="flex flex-wrap justify-center gap-x-1 px-3 sm:px-5"
                style={{ backgroundImage: SHELVES }}
              >
                {node.courses.map((book) => {
                  const key = bookKey(node, book)
                  const isOpen = key === open
                  return (
                    <li
                      key={key}
                      className="flex items-end"
                      style={{ height: ROW, paddingBottom: BOARD }}
                    >
                      {isOpen ? (
                        // The book is off the shelf: keep its gap.
                        <span aria-hidden="true" style={spineSize(book)} />
                      ) : (
                        <motion.button
                          ref={(element) => {
                            if (element) spineRefs.current.set(key, element)
                            else spineRefs.current.delete(key)
                          }}
                          layoutId={`book-${key}`}
                          transition={{ type: 'spring', stiffness: 170, damping: 24 }}
                          onLayoutAnimationComplete={() => {
                            if (returning === key) setReturning(undefined)
                          }}
                          type="button"
                          aria-haspopup={book.hasDetails ? 'dialog' : undefined}
                          onClick={() => {
                            if (!book.hasDetails) return
                            setPointed(undefined)
                            setOpen(key)
                          }}
                          onPointerEnter={(event) => point(book, event.currentTarget)}
                          onPointerLeave={() => setPointed(undefined)}
                          onFocus={(event) => point(book, event.currentTarget)}
                          onBlur={() => setPointed(undefined)}
                          className={cn(
                            'relative flex items-center justify-center overflow-hidden rounded-t-[3px] rounded-b-[1px] border border-black/30 shadow-[inset_-4px_0_8px_rgb(0_0_0/0.28)] transition-transform duration-200 hover:-translate-y-3 focus-visible:-translate-y-3 focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none',
                            book.hasDetails ? 'cursor-pointer' : 'cursor-default',
                          )}
                          style={{
                            ...spineSize(book),
                            zIndex: returning === key ? 60 : undefined,
                            background: spineColor(book.title, book.course?.color),
                          }}
                        >
                          {/* Printed bands near the top and bottom of the spine. */}
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-1 top-3 h-px bg-white/30"
                          />
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-1 bottom-5 h-px bg-white/30"
                          />
                          {!book.done && (
                            <span
                              aria-hidden="true"
                              className="absolute top-0 right-1.5 h-6 w-2 bg-primary [clip-path:polygon(0_0,100%_0,100%_100%,50%_75%,0_100%)]"
                            />
                          )}
                          <span className="max-h-[78%] rotate-180 overflow-hidden px-0.5 text-[11px] leading-[1.15] font-medium text-balance text-white/90 [writing-mode:vertical-rl]">
                            {book.title}
                          </span>
                          <span className="sr-only">
                            , {book.done ? 'finished' : 'in progress'}
                            {book.course?.description ? `. ${book.course.description}` : ''}
                          </span>
                        </motion.button>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
          <AnimatePresence>
            {openBook && open && (
              <BookDialog
                key={open}
                node={node}
                book={openBook}
                layoutId={`book-${open}`}
                onClosed={closeBook}
              />
            )}
          </AnimatePresence>
        </>
      )}
      {pointed && <BookHoverCard book={pointed.book} anchor={pointed.anchor} />}
    </section>
  )
}

/** Education as bookshelves: one bookcase per degree, newest first; each course is a book. */
export default function Bookshelf({ nodes }: { nodes: EducationNode[] }) {
  return (
    <div className="space-y-24">
      {nodes.map((node) => (
        <Shelf key={node.slug} node={node} />
      ))}
    </div>
  )
}
