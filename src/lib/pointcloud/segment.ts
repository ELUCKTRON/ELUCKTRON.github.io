import { seededRandom } from './random.ts'
import { ransac, type RansacResult } from './ransac.ts'
import type { ModelKind, Scan } from './types.ts'

/** What to look for, in order. Points of a found shape leave the pool before the next search. */
export const SEARCH_ORDER: ModelKind[] = ['plane', 'plane', 'sphere', 'plane']
export const INLIER_THRESHOLD = 0.035

export interface Segmentation {
  shapes: RansacResult[]
  /** Per point: 0 for unassigned, else 1 + the position of its shape in `shapes`. */
  labels: Float32Array
  unassigned: number
}

/** Takes the scan apart into shapes, one RANSAC search after the other. */
export function segmentScan(scan: Scan, seed: number): Segmentation {
  const random = seededRandom(seed)
  const labels = new Float32Array(scan.count)
  const shapes: RansacResult[] = []
  let pool = Uint32Array.from({ length: scan.count }, (_, i) => i)

  for (const kind of SEARCH_ORDER) {
    const shape = ransac(scan.positions, pool, kind, { random, threshold: INLIER_THRESHOLD })
    if (!shape) continue
    shapes.push(shape)
    for (const index of shape.inliers) labels[index] = shapes.length
    pool = pool.filter((index) => labels[index] === 0)
  }
  return { shapes, labels, unassigned: pool.length }
}
