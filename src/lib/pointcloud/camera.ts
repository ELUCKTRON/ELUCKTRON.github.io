import type { Vec3 } from './types.ts'

/** Pinhole camera that orbits a target and keeps it at a chosen pixel of the canvas. */
export interface CameraPose {
  target: Vec3
  distance: number
  /** Radians: turn around the vertical axis, and tilt downwards. */
  yaw: number
  pitch: number
}

export interface CameraLens {
  /** Canvas size, focal length and principal point, all in CSS pixels. */
  width: number
  height: number
  focal: number
  centerX: number
  centerY: number
}

export const NEAR = 0.5
const FAR = 40

/** World to clip space, column-major for WebGL. Clip w is the distance along the view axis. */
export function viewProjection(pose: CameraPose, lens: CameraLens): Float32Array {
  const [sy, cy] = [Math.sin(pose.yaw), Math.cos(pose.yaw)]
  const [sp, cp] = [Math.sin(pose.pitch), Math.cos(pose.pitch)]
  // Camera axes in the world: right, up, and back (from the target towards the camera).
  const right: Vec3 = [cy, 0, -sy]
  const back: Vec3 = [sy * cp, sp, cy * cp]
  const up: Vec3 = [-sy * sp, cp, -cy * sp]
  const [tx, ty, tz] = pose.target
  const offset = (axis: Vec3) => -(axis[0] * tx + axis[1] * ty + axis[2] * tz)
  const x = [...right, offset(right)]
  const y = [...up, offset(up)]
  const w = [-back[0], -back[1], -back[2], pose.distance - offset(back)]

  const { width, height, focal, centerX, centerY } = lens
  const scaleX = (2 * focal) / width
  const scaleY = (2 * focal) / height
  const shiftX = (2 * centerX) / width - 1
  const shiftY = 1 - (2 * centerY) / height
  const depthScale = (FAR + NEAR) / (FAR - NEAR)
  const depthShift = (-2 * FAR * NEAR) / (FAR - NEAR)

  const matrix = new Float32Array(16)
  for (let col = 0; col < 4; col++) {
    matrix[col * 4] = scaleX * x[col] + shiftX * w[col]
    matrix[col * 4 + 1] = scaleY * y[col] + shiftY * w[col]
    matrix[col * 4 + 2] = depthScale * w[col] + (col === 3 ? depthShift : 0)
    matrix[col * 4 + 3] = w[col]
  }
  return matrix
}

/** Pixel of a world point and its depth, or null behind the camera. */
export function project(matrix: Float32Array, lens: CameraLens, [x, y, z]: Vec3) {
  const at = (row: number) =>
    matrix[row] * x + matrix[4 + row] * y + matrix[8 + row] * z + matrix[12 + row]
  const depth = at(3)
  if (depth < NEAR) return null
  return {
    x: ((at(0) / depth + 1) / 2) * lens.width,
    y: ((1 - at(1) / depth) / 2) * lens.height,
    depth,
  }
}
