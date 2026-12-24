import { scanRoom, type ScanOptions } from './scene.ts'
import { segmentScan, type Segmentation } from './segment.ts'
import type { Scan } from './types.ts'
import { planePatch, type PlanePatch } from './wireframe.ts'

/** Everything the hero needs to know about one scan. Plain data, so it can cross threads. */
export interface ScanReport {
  scan: Scan
  result: Segmentation
  /** Per shape: the area a plane covers; null for spheres. */
  patches: (PlanePatch | null)[]
}

/** All the heavy work of one scan: cast the rays, run RANSAC, measure the planes. */
export function takeScan(options: ScanOptions): ScanReport {
  const scan = scanRoom(options)
  const result = segmentScan(scan, options.seed)
  const patches = result.shapes.map(({ model, inliers }) =>
    model.kind === 'plane' ? planePatch(model, scan.positions, inliers) : null,
  )
  return { scan, result, patches }
}
