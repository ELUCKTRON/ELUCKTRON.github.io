import type { Scan } from './types.ts'
import type { LineData } from './wireframe.ts'

/** First point with a scan angle of at least `angle` (angles are sorted per step). */
function firstAt({ angles, count }: Scan, angle: number) {
  let low = 0
  let high = count
  while (low < high) {
    const middle = (low + high) >> 1
    if (angles[middle] < angle) low = middle + 1
    else high = middle
  }
  return low
}

/** Laser beams of the moment: from the sensor to every point the scanner is hitting right now. */
export function beamLines(scan: Scan, angle: number, width = 0.006): LineData {
  const from = firstAt(scan, angle - width)
  const to = firstAt(scan, angle)
  const data = new Float32Array(Math.max(0, to - from) * 8)
  for (let i = from; i < to; i++) {
    data.set([...scan.sensor, 0], (i - from) * 8)
    data.set(scan.positions.subarray(i * 3, i * 3 + 3), (i - from) * 8 + 4)
    data[(i - from) * 8 + 7] = 1
  }
  return data
}
