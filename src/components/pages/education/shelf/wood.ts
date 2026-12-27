import { BOARD, ROW } from './spineLayout'

/*
 * Wood and brass: fixed colours, so the bookcase looks the same in both themes. The wood is a warm
 * walnut; the light comes from a lamp strip under each board.
 */

/** Grain: dark fibres that run down or across the wood, as one tile that repeats without a seam. */
const grain = (strength: number, across = false) => {
  const [frequency, width, height] = across ? ['0.006 0.55', 640, 320] : ['0.55 0.006', 320, 640]
  const alpha = `${strength} ${strength} 0 0 -${(strength * 0.9).toFixed(2)}`
  return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}'%3E%3Cfilter id='g' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='${frequency}' numOctaves='3' seed='11' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${alpha}'/%3E%3C/filter%3E%3Crect width='${width}' height='${height}' filter='url(%23g)'/%3E%3C/svg%3E") 0 0 / ${width}px ${height}px`
}

const FRAME_TOP = 'oklch(0.47 0.105 52)'
const FRAME_FOOT = 'oklch(0.33 0.09 45)'

/** The two uprights of the case, as tall as the case: their grain runs down. */
export const WOOD_FRAME = `${grain(0.8)}, linear-gradient(180deg, ${FRAME_TOP}, ${FRAME_FOOT})`

/** The rails between the uprights, above and below the shelves: their grain runs across. */
export const WOOD_RAIL = {
  top: `${grain(0.8, true)}, ${FRAME_TOP}`,
  foot: `${grain(0.8, true)}, ${FRAME_FOOT}`,
}

/** The back wall: darker planks with thin seams between them. */
export const WOOD_BACK = `${grain(0.6)}, repeating-linear-gradient(90deg, oklch(0 0 0 / 0.4) 0 1px, oklch(1 0 0 / 0.035) 1px 2px, transparent 2px 5.5rem), oklch(0.24 0.06 43)`

export const BRASS =
  'linear-gradient(175deg, oklch(0.92 0.1 94), oklch(0.78 0.13 86) 45%, oklch(0.86 0.115 90) 60%, oklch(0.66 0.115 78))'

/** The knob of a door. */
export const KNOB = 'radial-gradient(circle at 35% 30%, oklch(0.96 0.08 94), oklch(0.62 0.115 78))'

/** Gold leaf that catches the lamp: the star on a book, its bands and a bookmark. */
export const FOIL =
  'linear-gradient(115deg, oklch(0.93 0.1 96), oklch(0.83 0.14 88) 45%, oklch(0.7 0.13 76))'

/** Where the books stand: the far edge of a board. */
const FRONT = ROW - BOARD
/** Top of a board, seen from a little above: the strip in front of the books. */
const TOP = 0.3125

/**
 * Repeats every row, top to bottom: the dark underside of the board above, its warm lamp fading
 * down the back wall, shade behind the feet of the books, then the board (lit top, bright front
 * edge, front face that turns away from the light).
 */
export const SHELF_ROWS = `repeating-linear-gradient(to bottom, oklch(0.16 0.04 40) 0, oklch(0.16 0.04 40) 1px, oklch(0.9 0.11 86 / 0.72) 1px, oklch(0.83 0.13 76 / 0.3) 4px, oklch(0.76 0.13 66 / 0.13) 44px, transparent 130px, transparent calc(${FRONT}rem - 28px), oklch(0 0 0 / 0.5) ${FRONT}rem, oklch(0.36 0.085 46) ${FRONT}rem, oklch(0.6 0.115 62) ${FRONT + TOP}rem, oklch(0.76 0.115 76) ${FRONT + TOP}rem, oklch(0.76 0.115 76) calc(${FRONT + TOP}rem + 1.5px), oklch(0.52 0.11 55) calc(${FRONT + TOP}rem + 1.5px), oklch(0.37 0.095 46) calc(${ROW}rem - 1px), oklch(0.2 0.05 40) calc(${ROW}rem - 1px), oklch(0.2 0.05 40) ${ROW}rem)`

/** Shapes cut out of the gold, the same on the books and in the legend. */
export const BOOKMARK = 'polygon(0 0, 100% 0, 100% 100%, 50% 75%, 0 100%)'
export const STAR =
  'polygon(50% 0, 62% 35%, 98% 35%, 69% 57%, 79% 91%, 50% 70%, 21% 91%, 31% 57%, 2% 35%, 38% 35%)'
