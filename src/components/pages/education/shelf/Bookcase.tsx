import type { Book } from '@/data/educationData'
import BookSpine from './BookSpine'
import GlassDoors from './GlassDoors'
import Plate from './Plate'
import { SHELF_ROWS, WOOD_BACK, WOOD_FRAME, WOOD_RAIL } from './wood'

/** With more unstarred books than this, a shelf counts as long. */
const LONG = 6

/** The frame is a moulding: light on its top and left edges, shade on the others. */
const FRAME =
  'shadow-[0_30px_60px_-20px_rgb(0_0_0/0.75),inset_0_1px_0_rgb(255_255_255/0.28),inset_1px_0_0_rgb(255_255_255/0.1),inset_0_-2px_3px_rgb(0_0_0/0.45),inset_-1px_0_2px_rgb(0_0_0/0.35)]'

/** A rail fills the frame between the two uprights; a thin dark line shows each joint. */
const RAIL = 'absolute inset-x-3 h-3 border-x border-black/35 sm:inset-x-4 sm:h-4'

/** The opening: a dark lip all round, and shade that gathers under the top and in the corners. */
const INSIDE =
  'shadow-[0_0_0_1px_rgb(0_0_0/0.55),0_1px_0_1px_rgb(255_255_255/0.14),inset_0_12px_30px_rgb(0_0_0/0.5),inset_18px_0_26px_-14px_rgb(0_0_0/0.75),inset_-18px_0_26px_-14px_rgb(0_0_0/0.75)]'

interface BookcaseProps {
  label: string
  /** Engraved on the brass plate. */
  plate: string
  books: Book[]
  /** Key of the book that is being read, when it belongs to this case. */
  openKey?: string
}

/** The wooden case: brass plate, lit shelves full of books, and a glass front. */
export default function Bookcase({ label, plate, books, openKey }: BookcaseProps) {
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
      className={`group/case relative mx-auto w-fit max-w-full min-w-[min(100%,19rem)] rounded-lg p-3 sm:p-4 ${FRAME}`}
      style={{ background: WOOD_FRAME }}
    >
      <span
        aria-hidden="true"
        className={`${RAIL} top-0 shadow-[inset_0_1px_0_rgb(255_255_255/0.28)]`}
        style={{ background: WOOD_RAIL.top }}
      />
      <span
        aria-hidden="true"
        className={`${RAIL} bottom-0 shadow-[inset_0_-2px_3px_rgb(0_0_0/0.45)]`}
        style={{ background: WOOD_RAIL.foot }}
      />
      <Plate text={plate} />
      <div className="relative">
        <div className={`overflow-hidden rounded-sm ${INSIDE}`} style={{ background: WOOD_BACK }}>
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
        <GlassDoors />
      </div>
    </div>
  )
}
