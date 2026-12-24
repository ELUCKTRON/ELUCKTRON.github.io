export type Rgb = readonly [number, number, number]

export interface Palette {
  ramp: Rgb[]
  idle: Rgb
  accent: Rgb
  /** One colour per found shape, in search order. */
  shapes: Rgb[]
}

/** Theme token of each shape's colour. The ball is the primary find, so it gets the highlight. */
export const SHAPE_TOKENS = ['--depth-4', '--depth-5', '--highlight', '--depth-3']

/** Reads the colour tokens that apply to `element` as 0..1 RGB. A 1px canvas converts any CSS colour. */
function colorReader(element: Element) {
  const style = getComputedStyle(element)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1
  const context = canvas.getContext('2d', { willReadFrequently: true })
  return (token: string): Rgb => {
    if (!context) return [0.6, 0.7, 0.9]
    context.clearRect(0, 0, 1, 1)
    context.fillStyle = style.getPropertyValue(token).trim()
    context.fillRect(0, 0, 1, 1)
    const [r, g, b] = context.getImageData(0, 0, 1, 1).data
    return [r / 255, g / 255, b / 255]
  }
}

const RAMP_TOKENS = [1, 2, 3, 4, 5].map((step) => `--depth-${step}`)

/** The depth colours that apply to `element`: a dark box keeps its own ramp in the light theme. */
export const readDepthRamp = (element: Element) => RAMP_TOKENS.map(colorReader(element))

/** The colours of the page's theme. */
export function readPalette(): Palette {
  const color = colorReader(document.documentElement)
  return {
    ramp: RAMP_TOKENS.map(color),
    idle: color('--muted-foreground'),
    accent: color('--highlight'),
    shapes: SHAPE_TOKENS.map(color),
  }
}
