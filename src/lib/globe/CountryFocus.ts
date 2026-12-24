import type { CountryShape } from './countryIndex'
import type { CountryPicker } from './CountryPicker'
import type { GlobeTarget } from './engineTypes'

/** Pixels around a small active country that still count as pointing at it. */
const REACH = { mouse: 9, touch: 20 } as const

/** Which country the visitor is looking at: under the pointer, else the chosen one. */
export class CountryFocus {
  pointer: { x: number; y: number } | null = null
  pinned: CountryShape | undefined
  hovered: CountryShape | undefined
  private target: GlobeTarget | null = null
  private readonly picker: CountryPicker
  private readonly listeners = new Set<() => void>()

  constructor(picker: CountryPicker) {
    this.picker = picker
  }

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => void this.listeners.delete(listener)
  }
  readonly getTarget = () => this.target

  get shape() {
    return this.hovered ?? this.pinned
  }

  /** The pointer is on a country that has something to read. */
  get reading() {
    return this.hovered !== undefined && this.picker.active.includes(this.hovered)
  }

  tap(x: number, y: number, touch: boolean) {
    const shape = this.picker.at(x, y, touch ? REACH.touch : REACH.mouse)
    this.pinned = shape?.code ? shape : undefined
    return this.pinned?.code ?? null
  }

  /** Looks under the pointer again (not while the globe spins fast); listeners only hear when the country changes. */
  update(steady = true) {
    const pointer = steady ? this.pointer : null
    this.hovered = pointer ? this.picker.at(pointer.x, pointer.y, REACH.mouse) : undefined
    const { shape } = this
    if (shape?.name === this.target?.name) return
    this.target = shape ? { code: shape.code, name: shape.name } : null
    for (const listener of this.listeners) listener()
  }

  dispose() {
    this.listeners.clear()
  }
}
