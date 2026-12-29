import { Search, X } from 'lucide-react'
import { useRef } from 'react'
import { trackSpot } from '@/utils/pointerEffects'
import { BOOKMARK, FOIL, STAR } from './shelf/wood'

interface ShelfSearchProps {
  query: string
  onQuery: (query: string) => void
  /** Books on the shelves right now. */
  count: number
  /** Whether any book still carries a bookmark, so the legend explains only what is shown. */
  bookmarks: boolean
}

function Gold({ shape, className }: { shape: string; className: string }) {
  return (
    <span aria-hidden="true" className={className} style={{ background: FOIL, clipPath: shape }} />
  )
}

/** Search across every shelf, with the legend below it. */
export default function ShelfSearch({ query, onQuery, count, bookmarks }: ShelfSearchProps) {
  const searching = query.trim() !== ''
  const input = useRef<HTMLInputElement>(null)
  const clear = () => {
    onQuery('')
    input.current?.focus()
  }
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      {/* A well set into the page: a light follows the pointer along its edge, gold while typing. */}
      <label
        onPointerMove={trackSpot}
        className="search-well glass-panel spotlight group flex h-14 w-full max-w-md items-center gap-3 rounded-full pr-2.5 pl-5"
      >
        <Search
          aria-hidden="true"
          className="size-[1.125rem] shrink-0 text-muted-foreground transition-colors group-focus-within:text-highlight"
        />
        <span className="sr-only">Search the books</span>
        <input
          ref={input}
          type="search"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Search by course or topic"
          className="h-full w-full min-w-0 bg-transparent text-base outline-none placeholder:text-muted-foreground"
        />
        {searching && (
          <button
            type="button"
            onClick={clear}
            aria-label="Clear the search"
            className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        )}
      </label>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {!count && 'No book matches. Try a shorter word.'}
        {count > 0 && searching && `${count} ${count === 1 ? 'book matches' : 'books match'}`}
        {count > 0 && !searching && (
          <>
            {count} books.{' '}
            <span className="pointer-coarse:hidden">
              Point at one to preview it, click to open it.
            </span>
            <span className="hidden pointer-coarse:inline">Tap one to open it.</span>
          </>
        )}
      </p>
      <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
        <li className="flex items-center gap-2">
          <Gold shape={STAR} className="size-3.5" />
          Star: closest to the work I look for
        </li>
        {bookmarks && (
          <li className="flex items-center gap-2">
            <Gold shape={BOOKMARK} className="h-5 w-2" />
            Bookmark: still in progress
          </li>
        )}
      </ul>
    </div>
  )
}
