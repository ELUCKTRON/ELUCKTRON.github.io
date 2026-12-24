/** Paper and ink: fixed, so the pages look like paper in both themes. */
const PAPER = 'oklch(0.95 0.018 85)'
export const INK = 'oklch(0.27 0.03 60)'
export const INK_SOFT = 'oklch(0.42 0.03 60)'

/** Edges of the pages below, 6px wide on the outer side, then nothing: the board shows through. */
export function pageStack(fold: 'left' | 'right') {
  const at = fold === 'left' ? 'right 6px top' : 'left 6px top'
  return `repeating-linear-gradient(90deg, oklch(0.9 0.02 85) 0 1px, oklch(0.74 0.03 80) 1px 2px) ${at} / 6px 100% no-repeat`
}

/** A page with the shadow of the fold on the side where the book is bound. */
export function pageBackground(fold: 'left' | 'right') {
  const direction = fold === 'left' ? '90deg' : '270deg'
  return `linear-gradient(${direction}, oklch(0 0 0 / 0.14), transparent 2.5rem), ${PAPER}`
}
