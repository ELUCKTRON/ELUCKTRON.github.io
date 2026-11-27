import type { BookColor } from '@/types/portfolio'

/** Spine colours: mid-dark tones so the light spine text reads in both themes. */
export const BOOK_COLOR_VALUES: Record<BookColor, string> = {
  navy: 'oklch(0.34 0.09 264)',
  blue: 'oklch(0.45 0.12 255)',
  sky: 'oklch(0.5 0.1 230)',
  teal: 'oklch(0.46 0.08 195)',
  green: 'oklch(0.45 0.1 150)',
  olive: 'oklch(0.47 0.08 115)',
  amber: 'oklch(0.53 0.11 80)',
  orange: 'oklch(0.53 0.13 55)',
  rust: 'oklch(0.45 0.12 40)',
  red: 'oklch(0.44 0.14 25)',
  rose: 'oklch(0.47 0.12 0)',
  plum: 'oklch(0.39 0.1 330)',
  violet: 'oklch(0.42 0.12 295)',
  slate: 'oklch(0.41 0.03 260)',
  sand: 'oklch(0.55 0.05 80)',
}

const NAMES = Object.keys(BOOK_COLOR_VALUES) as BookColor[]

/** Stable small number from a title, so each book keeps its look between visits. */
export function seed(text: string) {
  let hash = 7
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hash
}

/** The colour written in userdata.md, or one picked from the title. */
export function spineColor(title: string, color?: string) {
  if (color) return color.startsWith('#') ? color : BOOK_COLOR_VALUES[color as BookColor]
  return BOOK_COLOR_VALUES[NAMES[seed(title) % NAMES.length]]
}
