import { DataTexture, FloatType, NearestFilter, RedFormat, RGBAFormat, Vector3 } from 'three'
import { STATE_WIDTH, type CountryStates } from '../CountryStates'
import type { GlobePalette, Rgb } from '../palette'
import type { CountryRaster } from '../raster'

/** Reads the look of a country in any shader. */
export const COUNTRY_GLSL = /* glsl */ `
  uniform highp sampler2D uState;
  vec4 countryTint(float id) { return texelFetch(uState, ivec2(int(id + 0.5), 0), 0); }
  vec2 countryLift(float id) { return texelFetch(uState, ivec2(int(id + 0.5), 1), 0).xy; }
`

/** The intro scan runs from the north to the south pole: 0 where it has not been yet. */
export const REVEAL_GLSL = /* glsl */ `
  uniform float uReveal;
  float scanFront() { return 1.15 - 2.4 * uReveal; }
  float revealed(float y) { return smoothstep(scanFront(), scanFront() + 0.06, y); }
  float scanGlow(float y) { return exp(-abs(y - scanFront()) * 26.0) * (1.0 - step(1.0, uReveal)); }
`

const color = () => ({ value: new Vector3() })
const number = (value = 0) => ({ value })

/** Uniform objects shared by reference between all layers: set once, every material sees it. */
export function createUniforms(raster: CountryRaster, states: CountryStates) {
  const ids = new DataTexture(raster.cells, raster.width, raster.height, RedFormat)
  ids.magFilter = ids.minFilter = NearestFilter
  ids.needsUpdate = true

  const state = new DataTexture(states.data, STATE_WIDTH, 2, RGBAFormat, FloatType)
  state.magFilter = state.minFilter = NearestFilter
  state.needsUpdate = true

  return {
    uIds: { value: ids },
    uState: { value: state },
    uCore: color(),
    uRim: color(),
    uLand: color(),
    uLine: color(),
    uLineAlpha: number(),
    uAtmosphere: color(),
    uAtmosphereAlpha: number(),
    uSheen: number(),
    uHome: color(),
    uReveal: number(),
    uTime: number(),
    /** Presence of the arcs and the home marker, 0..1. */
    uArcs: number(),
    /** 1 while arcs may move, 0 with reduced motion. */
    uPulse: number(1),
    /** Device pixels per unit at distance 1. */
    uScale: number(1),
  }
}

export type GlobeUniforms = ReturnType<typeof createUniforms>

export function applyPalette(uniforms: GlobeUniforms, palette: GlobePalette) {
  const set = (uniform: { value: Vector3 }, rgb: Rgb) => uniform.value.set(...rgb)
  set(uniforms.uCore, palette.core)
  set(uniforms.uRim, palette.rim)
  set(uniforms.uLand, palette.land)
  set(uniforms.uLine, palette.line)
  set(uniforms.uAtmosphere, palette.atmosphere)
  set(uniforms.uHome, palette.home)
  uniforms.uLineAlpha.value = palette.lineAlpha
  uniforms.uAtmosphereAlpha.value = palette.atmosphereAlpha
  uniforms.uSheen.value = palette.sheen
}
