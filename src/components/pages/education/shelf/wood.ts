import { BOARD, ROW } from './spineLayout'

/** Wood and brass: fixed colours, so the bookcase looks the same in both themes. */
export const WOOD_FRAME =
  'repeating-linear-gradient(92deg, oklch(0 0 0 / 0.07) 0 2px, transparent 2px 13px), linear-gradient(180deg, oklch(0.45 0.075 55), oklch(0.32 0.06 48))'

export const WOOD_BACK =
  'repeating-linear-gradient(90deg, oklch(1 0 0 / 0.025) 0 1px, transparent 1px 9px), repeating-linear-gradient(90deg, oklch(0 0 0 / 0.07) 0 3px, transparent 3px 37px), oklch(0.2 0.035 45)'

export const BRASS =
  'linear-gradient(175deg, oklch(0.9 0.09 92), oklch(0.76 0.11 84) 45%, oklch(0.83 0.1 88) 60%, oklch(0.66 0.1 78))'

/** The knob of a door. */
export const KNOB = 'radial-gradient(circle at 35% 30%, oklch(0.95 0.07 92), oklch(0.62 0.1 78))'

/** Gold leaf: the star on a book, its bands, a bookmark and the focus ring. */
export const GILT = 'oklch(0.82 0.13 86)'

const FRONT = ROW - BOARD

/**
 * Repeats every row: a warm lamp under the board above that fades down the back wall, then the
 * board with a lit front edge.
 */
export const SHELF_ROWS = `repeating-linear-gradient(to bottom, oklch(0.93 0.08 88 / 0.75) 0, oklch(0.85 0.1 80 / 0.3) 3px, oklch(0.8 0.1 75 / 0.12) 40px, transparent 120px, oklch(0 0 0 / 0.35) ${FRONT}rem, oklch(0.66 0.085 68) ${FRONT}rem, oklch(0.66 0.085 68) calc(${FRONT}rem + 2px), oklch(0.48 0.08 58) calc(${FRONT}rem + 2px), oklch(0.4 0.07 54) ${ROW}rem)`

/** Shapes cut out of the gold, the same on the books and in the legend. */
export const BOOKMARK = 'polygon(0 0, 100% 0, 100% 100%, 50% 75%, 0 100%)'
export const STAR =
  'polygon(50% 0, 62% 35%, 98% 35%, 69% 57%, 79% 91%, 50% 70%, 21% 91%, 31% 57%, 2% 35%, 38% 35%)'

/** Solid doors: a frame a little lighter than the case, and the panel set into it. */
export const WOOD_DOOR =
  'repeating-linear-gradient(91deg, oklch(0 0 0 / 0.06) 0 2px, transparent 2px 11px), linear-gradient(180deg, oklch(0.47 0.078 56), oklch(0.36 0.066 50))'
export const WOOD_PANEL =
  'repeating-linear-gradient(90.6deg, oklch(0 0 0 / 0.08) 0 1px, transparent 1px 7px), repeating-linear-gradient(89.5deg, oklch(1 0 0 / 0.025) 0 5px, transparent 5px 29px), linear-gradient(180deg, oklch(0.42 0.074 53), oklch(0.33 0.062 48))'
