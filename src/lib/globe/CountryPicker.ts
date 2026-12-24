import type { CountryIndex, CountryShape } from './countryIndex'
import type { GlobeView } from './GlobeView'

/** Finds the country at a pixel: one ray against the ball, one lookup in the raster. */
export class CountryPicker {
  /** Countries that win when the pointer is merely close: Austria is a few pixels wide. */
  active: readonly CountryShape[] = []
  private readonly index: CountryIndex
  private readonly view: GlobeView
  private readonly altitude: number

  constructor(index: CountryIndex, view: GlobeView, altitude: number) {
    this.index = index
    this.view = view
    this.altitude = altitude
  }

  /** `reach` is how many pixels away a small active country still counts. */
  at(x: number, y: number, reach: number): CountryShape | undefined {
    const place = this.view.placeAt(x, y)
    const under = place ? this.index.byId(this.index.raster.at(place)) : undefined
    if (under && this.active.includes(under)) return under
    let best = under
    let nearest = reach
    for (const shape of this.active) {
      const point = this.view.project(shape.centre, 1 + this.altitude)
      const distance = Math.hypot(point.x - x, point.y - y)
      if (point.presence < 0.5 || distance > nearest) continue
      best = shape
      nearest = distance
    }
    return best
  }
}
