import type { CountryIndex } from './countryIndex'
import type { GlobePalette } from './palette'

export interface GlobeContents {
  countries: readonly { code: string; color: string }[]
  /** Set to draw arcs from this country. */
  arcsFrom?: string
}

/** Country the tooltip talks about. */
export interface GlobeTarget {
  code?: string
  name: string
}

export interface GlobeEngineOptions {
  /** Gets the canvas and the pointer events. */
  stage: HTMLElement
  /** Holds the HTML over the globe. */
  overlay: HTMLElement
  index: CountryIndex
  /** Every country that may become active. */
  codes: readonly string[]
  homeCode: string
  palette: GlobePalette
  still: boolean
  /** A country with a code was tapped, or anything else (null). */
  onPick: (code: string | null) => void
}
