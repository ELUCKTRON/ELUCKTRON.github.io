import { useLayoutEffect, useRef, type RefObject } from 'react'
import { offsetWithin, type Offset } from './detection/offsetWithin'

const TIMING: KeyframeAnimationOptions = { duration: 320, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }

/**
 * When `order` changes, every [data-flip] element inside `root` slides from its old place to the
 * new one, and new elements fade in. Transform and opacity only, no React state.
 */
export function useFlip(root: RefObject<HTMLElement | null>, order: string) {
  const last = useRef<{ width: number; places: Map<Element, Offset> }>(undefined)

  useLayoutEffect(() => {
    const element = root.current
    if (!element) return
    const width = element.offsetWidth
    const places = new Map<Element, Offset>()
    for (const item of element.querySelectorAll<HTMLElement>('[data-flip]')) {
      places.set(item, offsetWithin(element, item))
    }
    const before = last.current
    last.current = { width, places }
    // First render, or the window was resized: the old places mean nothing.
    if (before?.width !== width) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    for (const [item, { x, y }] of places) {
      const from = before.places.get(item)
      if (!from) {
        item.animate([{ opacity: 0, transform: 'scale(0.97)' }, { opacity: 1 }], TIMING)
      } else if (from.x !== x || from.y !== y) {
        item.animate(
          [{ transform: `translate(${from.x - x}px, ${from.y - y}px)` }, { transform: 'none' }],
          TIMING,
        )
      }
    }
  }, [root, order])
}
