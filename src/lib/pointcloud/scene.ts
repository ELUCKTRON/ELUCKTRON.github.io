import { gaussian, seededRandom } from './random.ts'
import type { Scan, Vec3 } from './types.ts'

/** The room the simulated LiDAR stands in: a floor, a back wall, a ball and a crate. */
export const ROOM = {
  sensor: [0, 1.1, 0] as Vec3,
  range: 9.5,
  floor: { halfWidth: 8, front: 5, back: -4.5 },
  wall: { z: -4.5, halfWidth: 8, height: 3.7 },
  sphere: { center: [-2.15, 0.72, -1.05] as Vec3, radius: 0.72 },
  crate: { center: [2.2, 0.55, -1.1] as Vec3, half: [0.6, 0.55, 0.6] as Vec3, yaw: 0.35 },
}

export interface ScanOptions {
  seed: number
  /** Laser beams stacked vertically. */
  beams: number
  /** Steps in one full turn. */
  steps: number
  /** Standard deviation of the range error, in metres. */
  noise?: number
  /** Share of returns that are stray points. */
  stray?: number
}

const ELEVATION_MIN = (-44 * Math.PI) / 180
const ELEVATION_MAX = (24 * Math.PI) / 180

/** Distance along a unit ray to a sphere, or Infinity. */
export function hitSphere(origin: Vec3, dir: Vec3, center: Vec3, radius: number) {
  const x = origin[0] - center[0]
  const y = origin[1] - center[1]
  const z = origin[2] - center[2]
  const b = x * dir[0] + y * dir[1] + z * dir[2]
  const disc = b * b - (x * x + y * y + z * z - radius * radius)
  if (disc < 0) return Infinity
  const t = -b - Math.sqrt(disc)
  return t > 0 ? t : Infinity
}

/** Distance along a unit ray to a box turned by `yaw` around y (slab test), or Infinity. */
export function hitBox(origin: Vec3, dir: Vec3, center: Vec3, half: Vec3, yaw: number) {
  const cos = Math.cos(yaw)
  const sin = Math.sin(yaw)
  const toLocal = (x: number, y: number, z: number) => [cos * x - sin * z, y, sin * x + cos * z]
  const o = toLocal(origin[0] - center[0], origin[1] - center[1], origin[2] - center[2])
  const d = toLocal(dir[0], dir[1], dir[2])
  let near = -Infinity
  let far = Infinity
  for (let axis = 0; axis < 3; axis++) {
    const a = (-half[axis] - o[axis]) / d[axis]
    const b = (half[axis] - o[axis]) / d[axis]
    near = Math.max(near, Math.min(a, b))
    far = Math.min(far, Math.max(a, b))
  }
  return near > 0 && near <= far ? near : Infinity
}

/** Nearest surface along a ray from the sensor, or Infinity when the beam leaves the room. */
function castRay(dir: Vec3) {
  const { sensor, floor, wall, sphere, crate, range } = ROOM
  let nearest = Math.min(
    hitSphere(sensor, dir, sphere.center, sphere.radius),
    hitBox(sensor, dir, crate.center, crate.half, crate.yaw),
  )
  if (dir[1] < 0) {
    const t = -sensor[1] / dir[1]
    const x = sensor[0] + dir[0] * t
    const z = sensor[2] + dir[2] * t
    if (Math.abs(x) < floor.halfWidth && z < floor.front && z > floor.back) {
      nearest = Math.min(nearest, t)
    }
  }
  if (dir[2] < 0) {
    const t = (wall.z - sensor[2]) / dir[2]
    const x = sensor[0] + dir[0] * t
    const y = sensor[1] + dir[1] * t
    if (Math.abs(x) < wall.halfWidth && y > 0 && y < wall.height) nearest = Math.min(nearest, t)
  }
  return nearest < range ? nearest : Infinity
}

/** One turn of a simulated spinning LiDAR: every point is a beam that hit something. */
export function scanRoom({ seed, beams, steps, noise = 0.012, stray = 0.03 }: ScanOptions): Scan {
  const random = seededRandom(seed)
  const { sensor } = ROOM
  const positions = new Float32Array(beams * steps * 3)
  const angles = new Float32Array(beams * steps)
  let count = 0

  for (let step = 0; step < steps; step++) {
    for (let beam = 0; beam < beams; beam++) {
      // A little jitter, so a repeated scan never lands on exactly the same spots.
      const turn = (step + random() * 0.6) / steps
      const lift = (beam + random() * 0.35) / (beams - 1)
      const elevation = ELEVATION_MIN + (ELEVATION_MAX - ELEVATION_MIN) * lift
      const azimuth = turn * 2 * Math.PI
      const flat = Math.cos(elevation)
      // Turn 0 points at the viewer, so the sweep closes behind the camera.
      const dir: Vec3 = [-Math.sin(azimuth) * flat, Math.sin(elevation), Math.cos(azimuth) * flat]
      const hit = castRay(dir)
      if (hit === Infinity) continue
      // Stray returns stop somewhere short of the surface (dust, edges).
      const distance =
        random() < stray ? hit * (0.35 + 0.6 * random()) : hit + gaussian(random) * noise
      positions[count * 3] = sensor[0] + dir[0] * distance
      positions[count * 3 + 1] = sensor[1] + dir[1] * distance
      positions[count * 3 + 2] = sensor[2] + dir[2] * distance
      angles[count] = turn
      count++
    }
  }
  return {
    positions: positions.slice(0, count * 3),
    angles: angles.slice(0, count),
    count,
    sensor,
  }
}
