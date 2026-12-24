import type { ThemeMode } from '@/types/theme'

export type Rgb = readonly [number, number, number]

/** Colours of the globe that do not carry data. Status colours come from content/globe.json. */
export interface GlobePalette {
  /** Glass ball: the middle, and the lit rim. */
  core: Rgb
  rim: Rgb
  land: Rgb
  line: Rgb
  lineAlpha: number
  atmosphere: Rgb
  atmosphereAlpha: number
  sheen: number
  /** Same gold as --highlight: marks home and the scan line. */
  home: Rgb
  /** Status colours are multiplied by this, so they keep contrast on the light ball. */
  statusShade: number
}

export function hexToRgb(hex: string): Rgb {
  const value = Number.parseInt(hex.slice(1), 16)
  return [(value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255]
}

export const palettes: Record<ThemeMode, GlobePalette> = {
  dark: {
    core: hexToRgb('#0a1124'),
    rim: hexToRgb('#2f4a8c'),
    land: hexToRgb('#6480c8'),
    line: hexToRgb('#8fa9e8'),
    lineAlpha: 0.13,
    atmosphere: hexToRgb('#4d7dff'),
    atmosphereAlpha: 0.55,
    sheen: 0.16,
    home: hexToRgb('#e3ac45'),
    statusShade: 1,
  },
  light: {
    core: hexToRgb('#f3f7fe'),
    rim: hexToRgb('#a9bce6'),
    land: hexToRgb('#3a5290'),
    line: hexToRgb('#3a5290'),
    lineAlpha: 0.14,
    atmosphere: hexToRgb('#7898e0'),
    atmosphereAlpha: 0.4,
    sheen: 0.5,
    home: hexToRgb('#a8690a'),
    statusShade: 0.68,
  },
}
