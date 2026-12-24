/** A box on the screen, in CSS pixels. */
export interface Box {
  left: number
  top: number
  width: number
  height: number
}

export function boxOf({ left, top, width, height }: Box): Box {
  return { left, top, width, height }
}
