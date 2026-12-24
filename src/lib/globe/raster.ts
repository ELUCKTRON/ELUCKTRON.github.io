import type { LatLng, Position } from './geo.ts'

const EMPTY = 0

/**
 * World map as a grid of country ids (0 = sea), row 0 at the south pole. One lookup answers "which
 * country is here?", for the pointer, for placing dots and, as a texture, for the sphere shader.
 */
export class CountryRaster {
  readonly width: number
  readonly height: number
  readonly cells: Uint8Array

  constructor(width = 2048) {
    this.width = width
    this.height = width / 2
    this.cells = new Uint8Array(this.width * this.height)
  }

  at({ lat, lng }: LatLng) {
    const x = Math.floor(((((lng + 180) % 360) + 360) % 360) * (this.width / 360))
    const y = Math.floor((lat + 90) * (this.height / 180))
    if (y < 0 || y >= this.height) return EMPTY
    return this.cells[y * this.width + Math.min(x, this.width - 1)]
  }

  /** Fills one polygon (outer ring plus holes) with an id, row by row with the even-odd rule. */
  fill(id: number, rings: Position[][]) {
    const crossings = new Map<number, number[]>()
    for (const ring of rings) {
      for (let i = 0; i < ring.length - 1; i++) this.collect(ring[i], ring[i + 1], crossings)
    }
    for (const [row, xs] of crossings) {
      xs.sort((a, b) => a - b)
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const start = Math.max(0, Math.ceil(xs[i] - 0.5))
        const end = Math.min(this.width, Math.ceil(xs[i + 1] - 0.5))
        if (end > start) this.cells.fill(id, row * this.width + start, row * this.width + end)
      }
    }
  }

  /** Where an edge crosses the middle of each row it spans. */
  private collect(a: Position, b: Position, crossings: Map<number, number[]>) {
    const scale = this.width / 360
    const [ax, ay] = [(a[0] + 180) * scale, (a[1] + 90) * scale]
    const [bx, by] = [(b[0] + 180) * scale, (b[1] + 90) * scale]
    if (ay === by) return
    const first = Math.max(0, Math.ceil(Math.min(ay, by) - 0.5))
    const last = Math.min(this.height, Math.ceil(Math.max(ay, by) - 0.5))
    for (let row = first; row < last; row++) {
      const x = ax + ((row + 0.5 - ay) / (by - ay)) * (bx - ax)
      const xs = crossings.get(row)
      if (xs) xs.push(x)
      else crossings.set(row, [x])
    }
  }
}

export interface MapDot extends LatLng {
  id: number
}

/**
 * Dots over land in rings of equal latitude, like the scan lines of a spinning LiDAR.
 * `spacing` is in degrees; `only` limits them to some countries.
 */
export function scanDots(raster: CountryRaster, spacing: number, only?: ReadonlySet<number>) {
  const dots: MapDot[] = []
  const rows = Math.round(180 / spacing)
  for (let row = 0; row < rows; row++) {
    const lat = -90 + ((row + 0.5) * 180) / rows
    const count = Math.max(1, Math.round((360 * Math.cos((lat * Math.PI) / 180)) / spacing))
    // Shift each ring by the golden ratio so the columns never line up.
    const shift = (row * 0.618) % 1
    for (let column = 0; column < count; column++) {
      const lng = -180 + ((column + shift) * 360) / count
      const id = raster.at({ lat, lng })
      if (id !== EMPTY && (!only || only.has(id))) dots.push({ lat, lng, id })
    }
  }
  return dots
}
