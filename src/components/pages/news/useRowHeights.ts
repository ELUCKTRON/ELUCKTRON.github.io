import { useLayoutEffect, useState, type RefObject } from 'react'

type Heights = Record<string, number>

const same = (a: Heights, b: Heights) =>
  Object.keys(a).length === Object.keys(b).length &&
  Object.entries(b).every(([key, height]) => a[key] === height)

/**
 * Real height of every `[data-row]` in a list, by its name. Measured before the first paint and
 * again when text or window change size; `rows` changes when the list holds other rows.
 */
export function useRowHeights(ref: RefObject<HTMLElement | null>, rows: unknown) {
  const [heights, setHeights] = useState<Heights>()

  useLayoutEffect(() => {
    const list = ref.current
    if (!list) return
    const boxes = [...list.querySelectorAll<HTMLElement>('[data-row]')]
    const measure = () => {
      const next = Object.fromEntries(boxes.map((box) => [box.dataset.row, box.offsetHeight]))
      setHeights((before) => (before && same(before, next) ? before : next))
    }
    measure()
    const observer = new ResizeObserver(measure)
    for (const box of boxes) observer.observe(box)
    // The first places are not a move: rows start to slide only from the next frame on.
    const frame = requestAnimationFrame(() => list.setAttribute('data-settled', ''))
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [ref, rows])

  return heights
}
