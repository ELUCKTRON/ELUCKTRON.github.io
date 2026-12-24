import { useMemo, useRef, type FocusEvent, type MouseEvent, type PointerEvent } from 'react'
import type { HoverCardStore } from './hover/HoverCardStore'
import { boxOf, type Box } from './geometry'
import { faceBox, spineAt } from './spineElements'

/** Long enough that the card does not flash while the pointer only passes by or the page scrolls. */
const HOVER_DELAY = 90

/**
 * Pointer, focus and click handling for every book, attached once to the library element.
 * A focused book shows its card only when the browser would draw a focus ring (keyboard), so giving
 * focus back to a book after a mouse click never leaves a card behind.
 */
export function useLibraryEvents(
  store: HoverCardStore,
  onOpen: (bookKey: string, from: Box) => void,
) {
  // Where the last click left the pointer. Books that move under it there were not asked for.
  const resting = useRef<{ x: number; y: number }>(undefined)

  return useMemo(() => {
    // Clicks report whole pixels and pointer events fractions, so a pixel of difference is no move.
    const isResting = ({ clientX, clientY }: MouseEvent) =>
      resting.current !== undefined &&
      Math.abs(resting.current.x - clientX) <= 1 &&
      Math.abs(resting.current.y - clientY) <= 1

    const show = (spine: HTMLElement, delay: number) =>
      store.show(
        spine.dataset.book ?? '',
        () => (spine.isConnected ? boxOf(spine.getBoundingClientRect()) : undefined),
        delay,
      )

    return {
      onPointerOver(event: PointerEvent) {
        const spine = spineAt(event.target)
        if (spine && event.pointerType !== 'touch' && !isResting(event)) show(spine, HOVER_DELAY)
      },
      onPointerMove(event: PointerEvent) {
        if (!resting.current || isResting(event)) return
        resting.current = undefined
        const spine = spineAt(event.target)
        if (spine && event.pointerType !== 'touch') show(spine, HOVER_DELAY)
      },
      onPointerOut(event: PointerEvent) {
        const spine = spineAt(event.target)
        if (spine && spine !== spineAt(event.relatedTarget)) store.hide()
      },
      onFocus(event: FocusEvent) {
        const spine = spineAt(event.target)
        if (spine?.matches(':focus-visible')) show(spine, 0)
      },
      onBlur: store.hide,
      onClick(event: MouseEvent) {
        resting.current = { x: event.clientX, y: event.clientY }
        const spine = spineAt(event.target)
        if (!spine?.dataset.book) return
        store.hide()
        onOpen(spine.dataset.book, faceBox(spine))
      },
    }
  }, [store, onOpen])
}
