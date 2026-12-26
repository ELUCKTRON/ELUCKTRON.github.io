import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { findBook, shelves } from '@/data/educationData'
import { useEntryState } from '@/hooks/useEntryState'
import type { Box } from './geometry'
import BookHoverLayer from './hover/BookHoverLayer'
import { HoverCardStore } from './hover/HoverCardStore'
import BookReader from './reader/BookReader'
import ShelfSearch from './ShelfSearch'
import { filterShelves } from './shelf/filterShelves'
import ShelfSection from './shelf/ShelfSection'
import { faceBox, spineByKey } from './spineElements'
import { useLibraryEvents } from './useLibraryEvents'

/** Shelves with at most this many books share a row on wide screens. */
const SMALL = 3
const smallShelves = new Set(shelves.filter((s) => s.books.length <= SMALL).map((s) => s.key))
const bookmarks = shelves.some((shelf) => shelf.books.some((book) => !book.done))

/**
 * Every bookcase, the search, the preview card and the open book. State is split so that hovering
 * renders only the card, and opening a book renders only its shelf and its own spine.
 */
export default function Library() {
  const [hoverCard] = useState(() => new HoverCardStore())
  const [query, setQuery] = useEntryState<string>('search', '')
  const [open, setOpen] = useState<{ bookKey: string; from: Box }>()
  const rootRef = useRef<HTMLDivElement>(null)
  const lastOpen = useRef<string>(undefined)

  const wanted = useDeferredValue(query)
  const shown = useMemo(() => filterShelves(shelves, wanted), [wanted])
  const count = shown.reduce((sum, shelf) => sum + shelf.books.length, 0)

  const openBook = useCallback((bookKey: string, from: Box) => {
    lastOpen.current = bookKey
    setOpen({ bookKey, from })
  }, [])
  const events = useLibraryEvents(hoverCard, openBook)

  const search = useCallback(
    (next: string) => {
      hoverCard.hide()
      setQuery(next)
    },
    [hoverCard, setQuery],
  )

  const openKey = open?.bookKey
  const getSlot = useCallback(() => {
    const spine = openKey ? spineByKey(rootRef.current, openKey) : null
    return spine ? faceBox(spine) : undefined
  }, [openKey])
  const onClosed = useCallback(() => setOpen(undefined), [])

  // Give focus back once the book stands on the shelf again, without its preview card.
  useEffect(() => {
    if (openKey || !lastOpen.current) return
    spineByKey(rootRef.current, lastOpen.current)?.focus({ preventScroll: true })
    lastOpen.current = undefined
    hoverCard.hide()
  }, [openKey, hoverCard])

  const entry = openKey ? findBook(openKey) : undefined
  return (
    <>
      <ShelfSearch query={query} onQuery={search} count={count} bookmarks={bookmarks} />
      <div
        ref={rootRef}
        className="mt-16 flex flex-wrap justify-center gap-x-8 gap-y-20"
        {...events}
      >
        {shown.map((shelf) => (
          <ShelfSection
            key={shelf.key}
            shelf={shelf}
            small={smallShelves.has(shelf.key)}
            openKey={openKey?.startsWith(`${shelf.key}/`) ? openKey : undefined}
            searching={!!shelf.closed && wanted.trim() !== ''}
          />
        ))}
      </div>
      <BookHoverLayer store={hoverCard} />
      {entry && open && (
        <BookReader
          key={open.bookKey}
          book={entry.book}
          shelf={entry.shelf}
          from={open.from}
          getSlot={getSlot}
          onClosed={onClosed}
        />
      )}
    </>
  )
}
