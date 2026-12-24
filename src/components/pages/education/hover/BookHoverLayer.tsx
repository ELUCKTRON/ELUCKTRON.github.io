import { useEffect, useSyncExternalStore } from 'react'
import { findBook } from '@/data/educationData'
import BookHoverCard from './BookHoverCard'
import type { HoverCardStore } from './HoverCardStore'

/** Draws the preview card and closes it whenever it could be left behind by the page moving on. */
export default function BookHoverLayer({ store }: { store: HoverCardStore }) {
  const target = useSyncExternalStore(store.subscribe, store.getSnapshot)
  const entry = target && findBook(target.bookKey)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') store.hide()
    }
    // Capture: also catches scrolling inside any container.
    const scrolling = { capture: true, passive: true }
    window.addEventListener('scroll', store.hide, scrolling)
    window.addEventListener('resize', store.hide)
    window.addEventListener('blur', store.hide)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('scroll', store.hide, scrolling)
      window.removeEventListener('resize', store.hide)
      window.removeEventListener('blur', store.hide)
      window.removeEventListener('keydown', onKey)
      store.hide()
    }
  }, [store])

  return entry ? <BookHoverCard book={entry.book} anchor={target.anchor} /> : null
}
