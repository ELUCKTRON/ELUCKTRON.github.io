export type Vec3 = readonly [number, number, number]
export type Vec4 = readonly [number, number, number, number]

export type ModelKind = 'plane' | 'sphere'

/**
 * A fitted shape. `params` holds a plane as [nx, ny, nz, d] with n·p + d = 0,
 * or a sphere as [cx, cy, cz, radius].
 */
export interface Model {
  kind: ModelKind
  params: Vec4
}

/** One guess RANSAC tried, and where its sample sat (so a plane can be drawn in place). */
export interface Candidate {
  model: Model
  center: Vec3
}

export interface Scan {
  /** xyz triples in metres, y up, floor at 0, ordered by scan angle. */
  positions: Float32Array
  /** Scan angle of each point, 0..1 of one turn. */
  angles: Float32Array
  count: number
  /** Where the sensor stands. */
  sensor: Vec3
}
