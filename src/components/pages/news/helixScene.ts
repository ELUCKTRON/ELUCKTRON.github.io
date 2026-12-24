import type { TimelineKind } from '@/types/portfolio'
import { rampColor } from '@/utils/depth'

/** The two strands are written in code: one from computer vision, one from the backend. */
const STRANDS = [
  'ransac(points, iters=1000) -> plane; K = calibrate(board); F = fundamental(x1, x2); H = homography(src, dst); fit_sphere(cloud); ',
  'SELECT item FROM wardrobe WHERE fits(weather); docker compose up; fork(); pipe(fd); lock = pg_advisory_lock(42); ',
] as const

const GLYPH_STEP = 11
const RUNG_STEP = GLYPH_STEP * 2
/** Radians per pixel: one full twist every 300 pixels. */
const TWIST = (2 * Math.PI) / 300
/** How far the helix opens around the event in focus, in pixels. */
const SWELL_REACH = 64
/** Extra width of the helix there. Rows keep their text clear of the open helix. */
const SWELL = 0.2
/** The helix fades in and out over this many pixels at its ends. */
const FADE = 72
/** Time constants of the two easings, in milliseconds. */
const MOVE_TIME = 130
const GLOW_TIME = 110

export interface HelixEvent {
  id: string
  /** Position along the helix in CSS pixels. */
  pos: number
  kind: TimelineKind
  upcoming: boolean
  major: boolean
  /** 0 = now, 1 = the oldest event. */
  depth: number
}

export interface HelixColors {
  /** Depth ramp, near to far. */
  ramp: string[]
  rung: string
  kinds: Record<TimelineKind, string>
}

interface HelixGene extends HelixEvent {
  /** Where the gene is drawn now; eases to `pos`. */
  at: number
  /** 0 = at rest, 1 = in focus. */
  glow: number
}

/** The double helix: owns its state and draws itself. Knows nothing about React or timing. */
export class HelixScene {
  private readonly ctx: CanvasRenderingContext2D
  private colors: HelixColors
  private genes: HelixGene[] = []
  private activeId?: string
  private width = 0
  private length = 0
  private strand: CanvasGradient | string = ''

  constructor(ctx: CanvasRenderingContext2D, colors: HelixColors) {
    this.ctx = ctx
    this.colors = colors
  }

  setColors(colors: HelixColors) {
    this.colors = colors
    this.updateGradient()
  }

  setActive(id?: string) {
    this.activeId = id
  }

  /** Genes that stay slide to their new place; new ones start in place. */
  setEvents(events: HelixEvent[], width: number, length: number) {
    const known = new Map(this.genes.map((gene) => [gene.id, gene]))
    this.genes = events.map((event) => {
      const before = known.get(event.id)
      return { ...event, at: before?.at ?? event.pos, glow: before?.glow ?? 0 }
    })
    this.width = width
    this.length = length
    this.updateGradient()
  }

  /** Moves the easings forward by `dt` milliseconds. */
  step(dt: number) {
    const move = 1 - Math.exp(-dt / MOVE_TIME)
    const light = 1 - Math.exp(-dt / GLOW_TIME)
    for (const gene of this.genes) {
      gene.at += (gene.pos - gene.at) * move
      gene.glow += ((gene.id === this.activeId ? 1 : 0) - gene.glow) * light
    }
  }

  /** Jumps to the end of every easing (reduced motion). */
  settle() {
    this.step(Number.POSITIVE_INFINITY)
  }

  /** Draws the part between `from` and `to`, turned by `phase` radians. */
  draw(phase: number, from: number, to: number) {
    const { ctx } = this
    if (to <= from) return
    ctx.clearRect(0, from, this.width, to - from)
    this.drawStrands(phase, from, to, false)
    this.drawRungs(phase, from, to)
    this.drawGenes(phase, from, to)
    this.drawStrands(phase, from, to, true)
    ctx.globalAlpha = 1
  }

  /** Colour runs with time: each event pins the ramp to its own age at its own position. */
  private updateGradient() {
    const { genes, length, colors } = this
    if (!length || !genes.length) {
      this.strand = colors.ramp[0]
      return
    }
    const gradient = this.ctx.createLinearGradient(0, 0, 0, length)
    for (const gene of genes) {
      const offset = Math.min(Math.max(gene.pos / length, 0), 1)
      gradient.addColorStop(offset, rampColor(colors.ramp, gene.depth))
    }
    this.strand = gradient
  }

  private swellAt(along: number) {
    let swell = 0
    for (const gene of this.genes) {
      if (gene.glow > 0.01) swell += gene.glow * Math.exp(-(((along - gene.at) / SWELL_REACH) ** 2))
    }
    return Math.min(swell, 1)
  }

  private fadeAt(along: number) {
    return Math.max(0, Math.min(1, along / FADE, (this.length - along) / FADE))
  }

  /** Signed distance of strand 0 from the axis; strand 1 mirrors it. */
  private offsetAt(along: number, phase: number, swell: number) {
    return this.width * 0.3 * (1 + SWELL * swell) * Math.sin(TWIST * along + phase)
  }

  private line(along: number, offset: number) {
    const { ctx } = this
    ctx.beginPath()
    ctx.moveTo(this.width / 2 - offset, along)
    ctx.lineTo(this.width / 2 + offset, along)
    ctx.stroke()
  }

  private drawRungs(phase: number, from: number, to: number) {
    const { ctx } = this
    ctx.strokeStyle = this.colors.rung
    ctx.lineWidth = 1
    for (let along = Math.ceil(from / RUNG_STEP) * RUNG_STEP; along < to; along += RUNG_STEP) {
      const swell = this.swellAt(along)
      ctx.globalAlpha = (0.12 + 0.22 * swell) * this.fadeAt(along)
      this.line(along, this.offsetAt(along, phase, swell))
    }
  }

  private drawGenes(phase: number, from: number, to: number) {
    const { ctx } = this
    for (const gene of this.genes) {
      if (gene.at < from || gene.at > to) continue
      ctx.strokeStyle = this.colors.kinds[gene.kind]
      const strength = Math.max(gene.glow, gene.major ? 0.6 : 0)
      ctx.globalAlpha = 0.5 + 0.5 * strength
      ctx.lineWidth = 1.25 + 1.25 * strength
      ctx.setLineDash(gene.upcoming ? [3, 4] : [])
      this.line(gene.at, this.offsetAt(gene.at, phase, gene.glow))
    }
    ctx.setLineDash([])
  }

  /** Glyph size and strength follow depth. The far half is drawn first, the near half on top. */
  private drawStrands(phase: number, from: number, to: number, near: boolean) {
    const { ctx } = this
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = this.strand
    let font = ''
    for (let i = Math.ceil(from / GLYPH_STEP); i * GLYPH_STEP < to; i++) {
      const along = i * GLYPH_STEP
      const facing = Math.cos(TWIST * along + phase)
      const swell = this.swellAt(along)
      const fade = this.fadeAt(along)
      const offset = this.offsetAt(along, phase, swell)
      for (const strand of [0, 1] as const) {
        const sign = strand === 0 ? 1 : -1
        const nearness = (sign * facing + 1) / 2
        if (nearness >= 0.5 !== near) continue
        // Half-pixel steps: smooth enough to the eye, few enough fonts for the browser to cache.
        const size = Math.round((7 + 5 * nearness + 1.5 * swell) * 2) / 2
        const nextFont = `${size}px 'Martian Mono Variable', ui-monospace, monospace`
        if (nextFont !== font) {
          ctx.font = nextFont
          font = nextFont
        }
        ctx.globalAlpha = Math.min(0.16 + 0.74 * nearness + 0.15 * swell, 1) * fade
        const text = STRANDS[strand]
        ctx.fillText(text[i % text.length], this.width / 2 + sign * offset, along)
      }
    }
  }
}
