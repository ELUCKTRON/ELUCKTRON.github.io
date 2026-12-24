export interface Size {
  width: number
  height: number
}

/** What the tooltip points at: a middle and the half size it must keep clear of. */
export interface TipAnchor {
  x: number
  y: number
  clear: number
}

/** Room kept to the edge of the stage. */
const EDGE = 8
const GAP = 10

/** Side of the detection frame, in pixels: never so big that no tooltip fits beside it. */
export function frameSize(pixels: number, stage: Size) {
  const largest = Math.min(220, stage.height * 0.5)
  return Math.min(largest, Math.max(26, pixels))
}

/**
 * Top left corner of the tooltip: above the anchor, else below, right or left, whichever fits first.
 * If none does, it takes the roomier of above and below. Always inside the stage.
 */
export function placeTip(tip: Size, { x, y, clear }: TipAnchor, stage: Size) {
  const reach = clear + GAP
  const centred = { left: x - tip.width / 2, top: y - tip.height / 2 }
  const above = { left: centred.left, top: y - reach - tip.height }
  const below = { left: centred.left, top: y + reach }
  const right = { left: x + reach, top: centred.top }
  const left = { left: x - reach - tip.width, top: centred.top }

  const best =
    (above.top >= EDGE && above) ||
    (below.top + tip.height <= stage.height - EDGE && below) ||
    (right.left + tip.width <= stage.width - EDGE && right) ||
    (left.left >= EDGE && left) ||
    (y > stage.height / 2 ? above : below)

  const inside = (value: number, size: number, limit: number) =>
    Math.max(EDGE, Math.min(limit - size - EDGE, value))
  return {
    left: inside(best.left, tip.width, stage.width),
    top: inside(best.top, tip.height, stage.height),
  }
}
