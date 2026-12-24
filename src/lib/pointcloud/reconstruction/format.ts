import type { Vec3 } from '../types.ts'

/** A cloud file from scripts/convert-cloud.py, which documents the layout. */
export interface Cloud {
  count: number
  /** xyz triples; times `step` they are positions with the centre at 0 and half the width at 1. */
  positions: Int16Array<ArrayBuffer>
  colors: Uint8Array<ArrayBuffer>
  step: number
  /** Where the first photo was taken. */
  camera: Vec3
  /** Depth from that camera between which nearly all points lie. */
  near: number
  far: number
}

const HEADER = 24

/** Reads the typed arrays straight out of the file, without copying. */
export function decodeCloud(buffer: ArrayBuffer): Cloud {
  const view = new DataView(buffer)
  if (buffer.byteLength < HEADER || view.getUint32(0) !== 0x50434c31) {
    throw new Error('Not a .cloud file')
  }
  const count = view.getUint32(4, true)
  if (buffer.byteLength !== HEADER + count * 9) throw new Error('The .cloud file is not complete')
  const [step, ...camera] = [8, 12, 16, 20].map((at) => view.getFloat32(at, true))
  const positions = new Int16Array(buffer, HEADER, count * 3)

  // The first camera looks along -z, so its depth is a difference in z.
  const depths = new Float32Array(count)
  for (let i = 0; i < count; i++) depths[i] = camera[2] - positions[i * 3 + 2] * step
  depths.sort()
  return {
    count,
    positions,
    colors: new Uint8Array(buffer, HEADER + count * 6, count * 3),
    step,
    camera: [camera[0], camera[1], camera[2]],
    near: depths[Math.floor(count * 0.03)],
    far: depths[Math.floor(count * 0.97)],
  }
}
