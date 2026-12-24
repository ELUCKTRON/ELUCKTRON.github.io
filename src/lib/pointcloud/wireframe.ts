import { cross, dot, normalize } from './linear.ts'
import type { Candidate, Model, Vec3 } from './types.ts'

/**
 * Line segments as [x, y, z, t] per end point. t runs 0..1 over the drawing, so a shader can
 * reveal the lines gradually.
 */
export type LineData = Float32Array

const add = (a: Vec3, b: Vec3, scale: number): Vec3 => [
  a[0] + b[0] * scale,
  a[1] + b[1] * scale,
  a[2] + b[2] * scale,
]

/** Two directions inside a plane: the first is level, the second climbs when the plane does. */
export function planeAxes(normal: Vec3): [Vec3, Vec3] {
  const u = Math.abs(normal[1]) > 0.95 ? null : normalize(cross([0, 1, 0], normal))
  const level = u ?? (normalize(cross(normal, [0, 0, 1])) as Vec3)
  const climb = cross(normal, level)
  return [level, climb[1] < 0 ? [-climb[0], -climb[1], -climb[2]] : climb]
}

export interface PlanePatch {
  origin: Vec3
  u: Vec3
  v: Vec3
  /** Extent along u and v from the origin: [min, max]. */
  rangeU: [number, number]
  rangeV: [number, number]
}

/** The rectangle of a plane that its points cover, ignoring the outermost 1%. */
export function planePatch(
  model: Model,
  points: Float32Array,
  inliers: ArrayLike<number>,
): PlanePatch {
  const [a, b, c, d] = model.params
  const normal: Vec3 = [a, b, c]
  const [u, v] = planeAxes(normal)
  const origin: Vec3 = [-a * d, -b * d, -c * d]
  const alongU = new Float32Array(inliers.length)
  const alongV = new Float32Array(inliers.length)
  for (let i = 0; i < inliers.length; i++) {
    const at = inliers[i] * 3
    const p: Vec3 = [points[at] - origin[0], points[at + 1] - origin[1], points[at + 2] - origin[2]]
    alongU[i] = dot(p, u)
    alongV[i] = dot(p, v)
  }
  const range = (values: Float32Array): [number, number] => {
    values.sort()
    const cut = Math.floor(values.length * 0.01)
    return [values[cut], values[values.length - 1 - cut]]
  }
  return { origin, u, v, rangeU: range(alongU), rangeV: range(alongV) }
}

/** A grid over a plane patch, outline included. */
export function planeLines({ origin, u, v, rangeU, rangeV }: PlanePatch, cells = 8): LineData {
  const lines: number[] = []
  const point = (s: number, t: number) =>
    add(
      add(origin, u, rangeU[0] + (rangeU[1] - rangeU[0]) * s),
      v,
      rangeV[0] + (rangeV[1] - rangeV[0]) * t,
    )
  for (let i = 0; i <= cells; i++) {
    const at = i / cells
    lines.push(...point(at, 0), at * 0.5, ...point(at, 1), at * 0.5 + 0.5)
    lines.push(...point(0, at), at * 0.5, ...point(1, at), at * 0.5 + 0.5)
  }
  return new Float32Array(lines)
}

/** Meridians and parallels of a sphere. */
export function sphereLines([cx, cy, cz, r]: Model['params'], rings = 6, detail = 36): LineData {
  const lines: number[] = []
  const point = (theta: number, phi: number): Vec3 => [
    cx + r * Math.sin(theta) * Math.cos(phi),
    cy + r * Math.cos(theta),
    cz + r * Math.sin(theta) * Math.sin(phi),
  ]
  for (let ring = 0; ring < rings; ring++) {
    const phi = (Math.PI * ring) / rings
    const theta = (Math.PI * (ring + 1)) / (rings + 1)
    for (let i = 0; i < detail; i++) {
      const [a, b] = [(i / detail) * 2 * Math.PI, ((i + 1) / detail) * 2 * Math.PI]
      lines.push(...point(a, phi), i / detail, ...point(b, phi), (i + 1) / detail)
      lines.push(...point(theta, a), i / detail, ...point(theta, b), (i + 1) / detail)
    }
  }
  return new Float32Array(lines)
}

/** Lines for a guess: a sphere, or a square patch of the plane around its sample. */
export function candidateLines({ model, center }: Candidate): LineData {
  if (model.kind === 'sphere') return sphereLines(model.params, 3, 28)
  const [u, v] = planeAxes([model.params[0], model.params[1], model.params[2]])
  return planeLines({ origin: center, u, v, rangeU: [-1.7, 1.7], rangeV: [-1.7, 1.7] }, 3)
}
