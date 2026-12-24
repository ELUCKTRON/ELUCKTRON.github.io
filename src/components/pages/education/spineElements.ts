import { boxOf, type Box } from './geometry'

const SELECTOR = '[data-book]'

/** The book button an event came from, if any. */
export function spineAt(target: EventTarget | null) {
  return target instanceof Element ? target.closest<HTMLElement>(SELECTOR) : null
}

export function spineByKey(root: HTMLElement | null, bookKey: string) {
  return root?.querySelector<HTMLElement>(`[data-book="${CSS.escape(bookKey)}"]`) ?? null
}

/** Where the book is drawn right now, its lift included. */
export function faceBox(spine: HTMLElement): Box {
  return boxOf((spine.firstElementChild ?? spine).getBoundingClientRect())
}
