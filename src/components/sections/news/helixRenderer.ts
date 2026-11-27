import type { TimelineKind } from '@/types/portfolio'

/** The two strands are written in code: one from computer vision, one from the backend. */
const STRAND_A =
  'ransac(points, iters=1000) -> plane; K = calibrate(board); F = fundamental(x1, x2); H = homography(src, dst); fit_sphere(cloud); '
const STRAND_B =
  'SELECT item FROM wardrobe WHERE fits(weather); docker compose up; fork(); pipe(fd); lock = pg_advisory_lock(42); '

const GLYPH_STEP = 11
const WAVELENGTH = 300

export interface HelixEvent {
  /** Position along the helix in CSS pixels. */
  pos: number
  kind: TimelineKind
  upcoming: boolean
  active: boolean
}

export interface HelixColors {
  strandA: string
  strandB: string
  rung: string
  kinds: Record<TimelineKind, string>
}

export interface HelixFrame {
  width: number
  height: number
  dpr: number
  orientation: 'horizontal' | 'vertical'
  /** Rotation angle in radians. */
  phase: number
  events: HelixEvent[]
  colors: HelixColors
}

export function drawHelix(ctx: CanvasRenderingContext2D, frame: HelixFrame) {
  const { width, height, dpr, orientation, phase, events, colors } = frame
  const horizontal = orientation === 'horizontal'
  const length = horizontal ? width : height
  const thickness = horizontal ? height : width
  const centre = thickness / 2
  const amplitude = thickness * 0.32
  const k = (2 * Math.PI) / WAVELENGTH
  // (along, across) -> canvas (x, y)
  const at = (along: number, across: number): [number, number] =>
    horizontal ? [along, across] : [across, along]
  const strandsAt = (along: number) => {
    const offset = amplitude * Math.sin(k * along + phase)
    return [centre + offset, centre - offset]
  }
  const line = (along: number, from: number, to: number) => {
    ctx.beginPath()
    ctx.moveTo(...at(along, from))
    ctx.lineTo(...at(along, to))
    ctx.stroke()
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, width, height)

  // Faint rungs between the strands.
  ctx.strokeStyle = colors.rung
  ctx.lineWidth = 1
  ctx.globalAlpha = 0.14
  for (let along = 0; along < length; along += GLYPH_STEP * 2) {
    const [a, b] = strandsAt(along)
    line(along, a, b)
  }

  // Event rungs in the colour of their kind.
  for (const event of events) {
    const [a, b] = strandsAt(event.pos)
    ctx.strokeStyle = colors.kinds[event.kind]
    ctx.globalAlpha = event.active ? 1 : 0.5
    ctx.lineWidth = event.active ? 2.25 : 1.25
    ctx.setLineDash(event.upcoming ? [3, 4] : [])
    line(event.pos, a, b)
  }
  ctx.setLineDash([])

  // Strand glyphs: size and brightness follow depth, so the helix reads as 3D.
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  let font = ''
  for (let i = 0, along = 0; along < length; i++, along += GLYPH_STEP) {
    const angle = k * along + phase
    for (const strand of [0, 1] as const) {
      const sign = strand === 0 ? 1 : -1
      const across = centre + sign * amplitude * Math.sin(angle)
      const nearness = (sign * Math.cos(angle) + 1) / 2 // 0 = back, 1 = front
      const size = Math.round(8 + 5 * nearness)
      const nextFont = `${size}px 'Geist Mono Variable', ui-monospace, monospace`
      if (nextFont !== font) {
        ctx.font = nextFont
        font = nextFont
      }
      const text = strand === 0 ? STRAND_A : STRAND_B
      ctx.fillStyle = strand === 0 ? colors.strandA : colors.strandB
      ctx.globalAlpha = 0.12 + 0.68 * nearness
      ctx.fillText(text[i % text.length], ...at(along, across))
    }
  }
  ctx.globalAlpha = 1
}
