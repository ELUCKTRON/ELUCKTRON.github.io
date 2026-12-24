/** Number of colours in the LiDAR depth ramp (--depth-1 near to --depth-5 far). */
export const DEPTH_STEPS = 5

const RAMP = Array.from({ length: DEPTH_STEPS }, (_, index) => `var(--depth-${index + 1})`)

/** CSS colour at `t` (0 = near, 1 = far) on a ramp of CSS colours. */
export function rampColor(ramp: string[], t: number) {
  const position = Math.min(Math.max(t, 0), 1) * (ramp.length - 1)
  const index = Math.min(Math.floor(position), ramp.length - 2)
  const share = Math.round((position - index) * 100)
  if (share === 0) return ramp[index]
  if (share === 100) return ramp[index + 1]
  return `color-mix(in oklab, ${ramp[index + 1]} ${share}%, ${ramp[index]})`
}

/** Theme-aware colour of a depth, for DOM and SVG. */
export const depthColor = (t: number) => rampColor(RAMP, t)
