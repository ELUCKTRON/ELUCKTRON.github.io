import type { BookColor } from '../../../lib/content/sources/courses.ts'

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

/** Relative luminance that keeps white text at about 5.5:1, with room for the light on the spine. */
const MAX_LUMINANCE = 0.14

/** Stable small number from a title, so each book keeps its look between visits. */
export function seed(text: string) {
  let hash = 7
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hash
}

const toLinear = (value: number) =>
  value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
const toSrgb = (value: number) =>
  value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055

/** Relative luminance (WCAG) of a "#rrggbb" colour. */
export function luminance(hex: string) {
  const [r, g, b] = channels(hex)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function channels(hex: string) {
  return [1, 3, 5].map((at) => toLinear(parseInt(hex.slice(at, at + 2), 16) / 255))
}

/** The same hue, darkened only as far as white text needs. */
export function forLightText(hex: string) {
  const light = luminance(hex)
  if (light <= MAX_LUMINANCE) return hex
  const scaled = channels(hex).map((value) =>
    // Floor, so rounding never ends up lighter than allowed.
    Math.floor(toSrgb((value * MAX_LUMINANCE) / light) * 255)
      .toString(16)
      .padStart(2, '0'),
  )
  return `#${scaled.join('')}`
}

/** Cloth, not neon: pulls a colour part of the way to the grey of the same brightness. */
export function soften(hex: string, keep = 0.62) {
  const grey = luminance(hex)
  const mixed = channels(hex).map((value) =>
    Math.round(toSrgb(grey + (value - grey) * keep) * 255)
      .toString(16)
      .padStart(2, '0'),
  )
  return `#${mixed.join('')}`
}

/** The colour written in the content (a name or #rrggbb), or one picked from the title. */
export function spineColor(title: string, color?: string) {
  if (color?.startsWith('#')) return forLightText(soften(color))
  return BOOK_COLOR_VALUES[(color as BookColor) ?? NAMES[seed(title) % NAMES.length]]
}
