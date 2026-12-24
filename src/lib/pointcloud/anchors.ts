import type { RansacResult } from './ransac.ts'
import type { Scan, Vec3 } from './types.ts'
import { planePatch, type PlanePatch } from './wireframe.ts'

/** Where a shape's label hangs: `above` its point, or centred `on` it. */
export interface LabelAnchor {
  point: Vec3
  placement: 'above' | 'on'
}

/** A plane wider than this is part of the room (floor, wall); smaller ones are objects. */
const ROOM_SIZE = 2.5

/**
 * Picks a point on the shape itself for its label. `floorZ` says how far out on the floor the
 * label should lie, `wallSpot` where on the wall (x and height). `patch`: the plane's area, if known.
 */
export function anchorFor(
  { model, inliers }: RansacResult,
  scan: Scan,
  floorZ: number,
  [wallX, wallY]: readonly [number, number],
  patch?: PlanePatch | null,
): LabelAnchor {
  const [a, b, c, d] = model.params
  if (model.kind === 'sphere') return { point: [a, b + d, c], placement: 'above' }

  const { origin, u, v, rangeU, rangeV } = patch ?? planePatch(model, scan.positions, inliers)
  if (rangeU[1] - rangeU[0] < ROOM_SIZE) {
    const across = (rangeU[0] + rangeU[1]) / 2
    const at = (axis: 0 | 1 | 2) => origin[axis] + u[axis] * across + v[axis] * rangeV[1]
    return { point: [at(0), at(1), at(2)], placement: 'above' }
  }
  // Solve n·p + d = 0 for the one coordinate the plane faces.
  return Math.abs(b) > 0.7
    ? { point: [0, -(c * floorZ + d) / b, floorZ], placement: 'on' }
    : { point: [wallX, wallY, -(a * wallX + b * wallY + d) / c], placement: 'on' }
}
