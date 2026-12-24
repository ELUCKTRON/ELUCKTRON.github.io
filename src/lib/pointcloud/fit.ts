import { cross, dot, normalize, solveLinear } from './linear.ts'
import type { Model, ModelKind, Vec3, Vec4 } from './types.ts'

export function centroid(points: Float32Array, indices: ArrayLike<number>): Vec3 {
  let x = 0
  let y = 0
  let z = 0
  for (let i = 0; i < indices.length; i++) {
    const at = indices[i] * 3
    x += points[at]
    y += points[at + 1]
    z += points[at + 2]
  }
  return [x / indices.length, y / indices.length, z / indices.length]
}

/**
 * Least-squares plane through three or more points. Solves for the axis the plane faces most,
 * using the covariance of the points; null when they lie on a line.
 */
export function fitPlane(points: Float32Array, indices: ArrayLike<number>): Vec4 | null {
  const center = centroid(points, indices)
  let xx = 0
  let xy = 0
  let xz = 0
  let yy = 0
  let yz = 0
  let zz = 0
  for (let i = 0; i < indices.length; i++) {
    const at = indices[i] * 3
    const x = points[at] - center[0]
    const y = points[at + 1] - center[1]
    const z = points[at + 2] - center[2]
    xx += x * x
    xy += x * y
    xz += x * z
    yy += y * y
    yz += y * z
    zz += z * z
  }
  // The two longest rows of the covariance span the plane; their cross product is its normal.
  const rows: Vec3[] = [
    [xx, xy, xz],
    [xy, yy, yz],
    [xz, yz, zz],
  ]
  let normal: Vec3 = [0, 0, 0]
  for (const [a, b] of [
    [0, 1],
    [0, 2],
    [1, 2],
  ]) {
    const option = cross(rows[a], rows[b])
    if (dot(option, option) > dot(normal, normal)) normal = option
  }
  const unit = normalize(normal)
  return unit && [unit[0], unit[1], unit[2], -dot(unit, center)]
}

/** Least-squares sphere through four or more points: |p|² = 2c·p + (r² - |c|²) is linear in c. */
export function fitSphere(points: Float32Array, indices: ArrayLike<number>): Vec4 | null {
  const rows = Array.from({ length: 4 }, () => [0, 0, 0, 0, 0])
  for (let i = 0; i < indices.length; i++) {
    const at = indices[i] * 3
    const x = points[at]
    const y = points[at + 1]
    const z = points[at + 2]
    const line = [x, y, z, 1, x * x + y * y + z * z]
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) rows[r][c] += line[r] * line[c]
  }
  const solved = solveLinear(rows)
  if (!solved) return null
  const [cx, cy, cz] = [solved[0] / 2, solved[1] / 2, solved[2] / 2]
  const squared = solved[3] + cx * cx + cy * cy + cz * cz
  return squared > 0 ? [cx, cy, cz, Math.sqrt(squared)] : null
}

export function fitModel(kind: ModelKind, points: Float32Array, indices: ArrayLike<number>) {
  const params = (kind === 'plane' ? fitPlane : fitSphere)(points, indices)
  return params && ({ kind, params } satisfies Model)
}

/** Distance from a point to the surface of a model. The vertex shader does the same test. */
export function distanceTo({ kind, params }: Model, x: number, y: number, z: number) {
  const [a, b, c, d] = params
  return kind === 'plane'
    ? Math.abs(a * x + b * y + c * z + d)
    : Math.abs(Math.hypot(x - a, y - b, z - c) - d)
}
