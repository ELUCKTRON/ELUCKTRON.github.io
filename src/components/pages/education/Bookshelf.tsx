import { ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import AssetImage from '@/components/ui/AssetImage'
import Tag from '@/components/ui/Tag'
import type { EducationNode, ShelfBook } from '@/data/educationData'
import { cn } from '@/lib/utils'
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

function OpenBook({ node, book }: { node: EducationNode; book: ShelfBook }) {
  const course = book.course
  const meta = [node.title, course?.term, course?.school, book.done ? 'finished' : 'in progress']
  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,16rem)]">
      <div>
        <p className="font-mono text-xs text-muted-foreground">
          {meta.filter(Boolean).join(' / ')}
        </p>
        <h3 className="mt-2 text-2xl">{book.title}</h3>
        {course?.description && (
          <p className="mt-3 max-w-2xl text-pretty text-muted-foreground">{course.description}</p>
        )}
        {course?.loved && (
          <div className="mt-5 max-w-2xl border-l-2 border-primary/60 pl-4">
            <p className="font-mono text-xs text-primary">What I loved</p>
            <p className="mt-1 text-pretty">{course.loved}</p>
          </div>
        )}
        {course && course.topics.length > 0 && (
          <ul aria-label="Topics" className="mt-5 flex flex-wrap gap-1.5">
            {course.topics.map((topic) => (
              <li key={topic}>
                <Tag>{topic}</Tag>
              </li>
            ))}
          </ul>
        )}
        {course && course.built.length > 0 && (
          <>
            <p className="mt-5 text-sm font-medium">What I built</p>
            <ul className="mt-1.5 space-y-1.5 text-sm text-pretty text-muted-foreground">
              {course.built.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </>
        )}
        {book.projectHref && (
          <Link
            to={book.projectHref}
            className="mt-5 inline-flex items-center gap-1.5 text-sm underline decoration-primary/60 underline-offset-4 hover:decoration-primary"
          >
            Open the project page
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        )}
      </div>
      {course?.image && <AssetImage src={course.image} alt={course.imageAlt ?? book.title} />}
    </div>
  )
}

function Shelf({ node }: { node: EducationNode }) {
  const [pointed, setPointed] = useState<{ book: ShelfBook; anchor: DOMRect }>()
  const [open, setOpen] = useState<string>()
  const panelRef = useRef<HTMLDivElement>(null)
  const openBook = node.courses.find((book) => bookKey(node, book) === open)

  // Bring the opened book's page into view when it opens below a tall bookcase.
  useEffect(() => {
    if (open) panelRef.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }, [open])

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
              className="overflow-hidden rounded-sm shadow-[inset_0_10px_28px_rgb(0_0_0/0.6)]"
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
                      <button
                        type="button"
                        aria-expanded={book.hasDetails ? isOpen : undefined}
                        onClick={() => book.hasDetails && setOpen(isOpen ? undefined : key)}
                        onPointerEnter={(event) => point(book, event.currentTarget)}
                        onPointerLeave={() => setPointed(undefined)}
                        onFocus={(event) => point(book, event.currentTarget)}
                        onBlur={() => setPointed(undefined)}
                        className={cn(
                          'relative flex items-center justify-center overflow-hidden rounded-t-[3px] rounded-b-[1px] border border-black/30 shadow-[inset_-4px_0_8px_rgb(0_0_0/0.28)] transition-transform duration-200 hover:-translate-y-3 focus-visible:-translate-y-3 focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:outline-none',
                          book.hasDetails ? 'cursor-pointer' : 'cursor-default',
                          isOpen && '-translate-y-4 ring-2 ring-primary/80',
                        )}
                        style={{
                          ...spineSize(book),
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
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
          <div ref={panelRef} className="scroll-mt-24">
            {openBook && (
              <div className="mx-auto mt-6 max-w-5xl rounded-md border border-border bg-card/60 p-6">
                <OpenBook node={node} book={openBook} />
              </div>
            )}
          </div>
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
