import type { ReactNode } from 'react'
import type { Book } from '@/data/educationData'
import BookSpine from './BookSpine'
import GlassDoors from './GlassDoors'
import Plate from './Plate'
import { ROW } from './spineLayout'
import { SHELF_ROWS, WOOD_BACK, WOOD_FRAME } from './wood'

/** With more unstarred books than this, a shelf counts as long. */
const LONG = 6

interface BookcaseProps {
  label: string
  /** Engraved on the brass plate. */
  plate: string
  books: Book[]
  /** Key of the book that is being read, when it belongs to this case. */
  openKey?: string
  /** Only the first row shows, and none of its books can be reached: `children` covers it. */
  shut?: boolean
  /** Something in front of the glass, e.g. wooden doors. */
  children?: ReactNode
}

/** The wooden case: brass plate, lit shelves full of books, and a glass front. */
export default function Bookcase(props: BookcaseProps) {
  const { label, plate, books, openKey, shut = false, children } = props
  const starred = books.filter((book) => book.starred)
  const others = books.filter((book) => !book.starred)
  const spine = (book: Book) => (
    <BookSpine
      key={book.key}
      bookKey={book.key}
      title={book.name}
      color={book.color}
      done={book.done}
      starred={book.starred}
      out={book.key === openKey}
    />
  )
  return (
    <div
      data-reading={openKey ? '' : undefined}
      className="group/case relative mx-auto w-fit max-w-full min-w-[min(100%,19rem)] rounded-lg p-3 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.75),inset_0_1px_0_rgb(255_255_255/0.18)] sm:p-4"
      style={{ background: WOOD_FRAME }}
    >
      <Plate text={plate} />
      <div className="relative">
        {/* Where a browser cannot animate to `auto`, the case simply has its new height at once. */}
        <div
          inert={shut}
          className="overflow-hidden rounded-sm shadow-[inset_0_0_0_1px_rgb(0_0_0/0.5),inset_0_12px_30px_rgb(0_0_0/0.55)] transition-[height] duration-700 ease-in-out [interpolate-size:allow-keywords] motion-reduce:transition-none"
          style={{ background: WOOD_BACK, height: shut ? `${ROW}rem` : 'auto' }}
        >
          <ul
            aria-label={label}
            className="flex flex-wrap justify-center gap-x-1 px-3 sm:px-6"
            style={{ backgroundImage: SHELF_ROWS }}
          >
            {starred.map(spine)}
            {/* On a wide screen the starred books of a long shelf have a row to themselves. */}
            {starred.length > 0 && others.length > LONG && (
              <li aria-hidden="true" className="hidden h-0 basis-full lg:block" />
            )}
            {others.map(spine)}
          </ul>
        </div>
        {!shut && <GlassDoors />}
        {children}
      </div>
    </div>
  )
}
