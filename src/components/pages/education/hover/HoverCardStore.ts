import type { Box } from '../geometry.ts'

export interface HoverTarget {
  bookKey: string
  anchor: Box
}

/**
 * Which book the preview card belongs to. It lives outside React state so that moving the pointer
 * over the shelves re-renders the card alone, never the books.
 */
export class HoverCardStore {
  #target?: HoverTarget
  #pendingKey?: string
  #timer?: ReturnType<typeof setTimeout>
  readonly #listeners = new Set<() => void>()

  subscribe = (listener: () => void) => {
    this.#listeners.add(listener)
    return () => {
      this.#listeners.delete(listener)
    }
  }

  getSnapshot = () => this.#target

  /**
   * Shows the card for a book, after `delay` ms. `measure` runs only when the card appears, and
   * returns nothing when the book is gone by then.
   */
  show(bookKey: string, measure: () => Box | undefined, delay = 0) {
    if (bookKey === (this.#pendingKey ?? this.#target?.bookKey)) return
    this.#cancel()
    const reveal = () => {
      this.#pendingKey = undefined
      const anchor = measure()
      this.#set(anchor && { bookKey, anchor })
    }
    // Moving from book to book: no need to wait again.
    if (!delay || this.#target) {
      reveal()
      return
    }
    this.#pendingKey = bookKey
    this.#timer = setTimeout(reveal, delay)
  }

  hide = () => {
    this.#cancel()
    this.#set(undefined)
  }

  #cancel() {
    clearTimeout(this.#timer)
    this.#pendingKey = undefined
  }

  #set(target: HoverTarget | undefined) {
    if (target === this.#target) return
    this.#target = target
    for (const listener of this.#listeners) listener()
  }
}
