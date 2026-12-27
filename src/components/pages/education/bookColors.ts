import type { BookColor } from '../../../lib/content/sources/courses.ts'

/** Spine colours: deep dyed tones, dark enough for the light spine text in both themes. */
export const BOOK_COLOR_VALUES: Record<BookColor, string> = {
  navy: 'oklch(0.36 0.125 264)',
  blue: 'oklch(0.45 0.155 258)',
  sky: 'oklch(0.5 0.115 232)',
  teal: 'oklch(0.47 0.085 195)',
  green: 'oklch(0.46 0.125 150)',
  olive: 'oklch(0.48 0.1 115)',
  amber: 'oklch(0.54 0.115 80)',
  orange: 'oklch(0.54 0.145 52)',
  rust: 'oklch(0.46 0.14 38)',
  red: 'oklch(0.45 0.165 25)',
  rose: 'oklch(0.47 0.15 0)',
  plum: 'oklch(0.4 0.13 330)',
  violet: 'oklch(0.43 0.155 295)',
  slate: 'oklch(0.42 0.05 260)',
  sand: 'oklch(0.55 0.065 80)',
}

/**
 * The weave of book cloth: fine noise that only darkens, as one small tile shared by every book.
 * Goes between the light on a book and its colour.
 */
export const CLOTH = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96'%3E%3Cfilter id='n' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.1' numOctaves='2' seed='7' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.55 0.55 0 0 -0.49'/%3E%3C/filter%3E%3Crect width='96' height='96' filter='url(%23n)'/%3E%3C/svg%3E") 0 0 / 96px 96px`

const NAMES = Object.keys(BOOK_COLOR_VALUES) as BookColor[]

/** Relative luminance that keeps white text at about 5.5:1, with room for the light on the spine. */
const MAX_LUMINANCE = 0.14

/** Range of a dyed cloth, in OKLCH: never grey, never neon, never pale. */
const CHROMA = { min: 0.085, max: 0.16 }
const LIGHTNESS = { min: 0.38, max: 0.5 }
/** Below this a colour is a grey on purpose, and has no hue worth strengthening. */
const GREY = 0.03

/** Stable small number from a title, so each book keeps its look between visits. */
export function seed(text: string) {
  let hash = 7
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return hash
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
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

/** Linear channels (0 to 1) -> "#rrggbb". `round` is Math.floor where the result must not get lighter. */
function toHex(linear: number[], round = Math.round) {
  return `#${linear
    .map((value) =>
      round(toSrgb(clamp(value, 0, 1)) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`
}

/** Lightness, colourfulness and hue angle (radians) of linear channels, in OKLCH. */
function toOklch([r, g, b]: number[]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return {
    light: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    chroma: Math.hypot(a, bb),
    hue: Math.atan2(bb, a),
  }
}

function fromOklch(light: number, chroma: number, hue: number) {
  const a = chroma * Math.cos(hue)
  const b = chroma * Math.sin(hue)
  const l = (light + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (light - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (light - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}

const displayable = (linear: number[]) => linear.every((value) => value >= -0.0005 && value <= 1)

/** The same hue, darkened only as far as white text needs. */
export function forLightText(hex: string) {
  const light = luminance(hex)
  if (light <= MAX_LUMINANCE) return hex
  // Floor, so rounding never ends up lighter than allowed.
  return toHex(
    channels(hex).map((value) => (value * MAX_LUMINANCE) / light),
    Math.floor,
  )
}

/**
 * Cloth, not neon and not grey: the hue stays; brightness and colourfulness move into the range of
 * a dyed cover. A pale colour gets deeper, a dull one stronger, a loud one calmer.
 */
export function dye(hex: string) {
  const { light, chroma, hue } = toOklch(channels(hex))
  if (chroma < GREY) return hex
  const deep = clamp(0.2 + 0.45 * light, LIGHTNESS.min, LIGHTNESS.max)
  let strong = clamp(chroma * 1.1, CHROMA.min, CHROMA.max)
  // Some hues (teal, olive) cannot be that strong at this depth on a screen: step back until they can.
  while (strong > GREY && !displayable(fromOklch(deep, strong, hue))) strong *= 0.96
  return toHex(fromOklch(deep, strong, hue))
}

/** The colour written in the content (a name or #rrggbb), or one picked from the title. */
export function spineColor(title: string, color?: string) {
  if (color?.startsWith('#')) return forLightText(dye(color))
  return BOOK_COLOR_VALUES[(color as BookColor) ?? NAMES[seed(title) % NAMES.length]]
}
