import { describe, expect, it } from 'vitest'
import { project, viewProjection } from '../src/lib/pointcloud/camera.ts'
import { distanceTo } from '../src/lib/pointcloud/fit.ts'
import { gaussian, seededRandom } from '../src/lib/pointcloud/random.ts'
import { ransac, triesNeeded } from '../src/lib/pointcloud/ransac.ts'
import { ROOM, scanRoom } from '../src/lib/pointcloud/scene.ts'
import { INLIER_THRESHOLD, segmentScan } from '../src/lib/pointcloud/segment.ts'
import {
  momentAt,
  pickGuesses,
  settledAt,
  showLength,
  TIMING,
} from '../src/lib/pointcloud/timeline.ts'

const NOISE = 0.01

/** `onShape` points from `make` with noise, then `outliers` random points in a 4 m cube. */
function cloud(
  seed: number,
  onShape: number,
  outliers: number,
  make: (random: () => number, noise: number) => number[],
) {
  const random = seededRandom(seed)
  const points = Array.from({ length: onShape }, () => make(random, gaussian(random) * NOISE))
  for (let i = 0; i < outliers; i++) points.push([0, 0, 0].map(() => random() * 4 - 2))
  return {
    points: new Float32Array(points.flat()),
    pool: Uint32Array.from({ length: points.length }, (_, i) => i),
  }
}

describe('ransac', () => {
  it('recovers a known plane from noisy points with 40% outliers', () => {
    // 0.6x + 0.8y = 0.5
    const { points, pool } = cloud(7, 600, 400, (random, noise) => {
      const along = random() * 4 - 2
      const z = random() * 4 - 2
      const offset = 0.5 + noise
      return [0.6 * offset - 0.8 * along, 0.8 * offset + 0.6 * along, z]
    })
    const result = ransac(points, pool, 'plane', { random: seededRandom(1), threshold: 0.03 })!
    const [a, b, c, d] = result.model.params
    const sign = Math.sign(b)
    expect(a * sign).toBeCloseTo(0.6, 2)
    expect(b * sign).toBeCloseTo(0.8, 2)
    expect(c * sign).toBeCloseTo(0, 2)
    expect(d * sign).toBeCloseTo(-0.5, 2)
    expect(result.inliers.length).toBeGreaterThan(590)
    expect(result.inliers.length).toBeLessThan(640)
  })

  it('recovers a known sphere from noisy points with 50% outliers', () => {
    const { points, pool } = cloud(11, 500, 500, (random, noise) => {
      const y = random() * 2 - 1
      const phi = random() * 2 * Math.PI
      const flat = Math.sqrt(1 - y * y)
      const r = 0.7 + noise
      return [0.4 + r * flat * Math.cos(phi), -0.3 + r * y, 1 + r * flat * Math.sin(phi)]
    })
    const result = ransac(points, pool, 'sphere', { random: seededRandom(2), threshold: 0.03 })!
    const [x, y, z, r] = result.model.params
    expect(x).toBeCloseTo(0.4, 2)
    expect(y).toBeCloseTo(-0.3, 2)
    expect(z).toBeCloseTo(1, 2)
    expect(r).toBeCloseTo(0.7, 2)
    expect(result.inliers.length).toBeGreaterThan(490)
  })

  it('gives up cleanly when there are too few points or only a line', () => {
    const options = { random: seededRandom(3), threshold: 0.03, maxTries: 20 }
    expect(ransac(new Float32Array(6), [0, 1], 'plane', options)).toBeNull()
    const line = new Float32Array([0, 0, 0, 1, 0, 0, 2, 0, 0, 3, 0, 0])
    expect(ransac(line, [0, 1, 2, 3], 'plane', options)).toBeNull()
  })

  it('needs more tries when inliers are rare', () => {
    expect(triesNeeded(0.5, 3, 0.99)).toBe(35)
    expect(triesNeeded(1, 3, 0.99)).toBe(1)
    expect(triesNeeded(0.2, 4, 0.99)).toBeGreaterThan(triesNeeded(0.4, 4, 0.99))
  })
})

describe('the hero scan', () => {
  // The two sizes the hero uses, over several seeds: "Scan again" must never show a wrong fit.
  for (const [beams, steps] of [
    [88, 340],
    [56, 230],
  ]) {
    it(`finds floor, wall, ball and crate at ${beams} x ${steps}`, () => {
      for (let seed = 1; seed <= 12; seed++) {
        const scan = scanRoom({ seed, beams, steps })
        const { shapes, labels, unassigned } = segmentScan(scan, seed)
        expect(shapes.map((shape) => shape.model.kind)).toEqual([
          'plane',
          'plane',
          'sphere',
          'plane',
        ])
        const big = shapes.slice(0, 2).map((shape) => shape.model.params.map(Math.abs))
        expect(big.some((p) => p[1] > 0.999 && p[3] < 0.02)).toBe(true) // floor: y = 0
        expect(big.some((p) => p[2] > 0.999 && Math.abs(p[3] + ROOM.wall.z) < 0.02)).toBe(true)
        const [x, y, z, r] = shapes[2].model.params
        ROOM.sphere.center.forEach((value, i) => {
          expect(Math.abs([x, y, z][i] - value)).toBeLessThan(0.03)
        })
        expect(Math.abs(r - ROOM.sphere.radius)).toBeLessThan(0.03)

        // The numbers on screen: every point is counted once, and really is on its shape.
        const counted = shapes.reduce((sum, shape) => sum + shape.inliers.length, unassigned)
        expect(counted).toBe(scan.count)
        shapes.forEach(({ model, inliers }, index) => {
          for (const i of inliers) {
            const p = scan.positions.subarray(i * 3, i * 3 + 3)
            if (labels[i] !== index + 1 || distanceTo(model, p[0], p[1], p[2]) >= INLIER_THRESHOLD)
              throw new Error(`point ${i} is counted for the wrong shape`)
          }
        })
      }
    }, 30_000)
  }

  it('repeats exactly for the same seed', () => {
    const options = { seed: 5, beams: 20, steps: 60 }
    expect(scanRoom(options).positions).toEqual(scanRoom(options).positions)
  })
})

describe('camera and timeline', () => {
  it('keeps the target on the principal point from every side', () => {
    const lens = { width: 800, height: 600, focal: 500, centerX: 420, centerY: 350 }
    for (const yaw of [-0.4, 0, 0.7]) {
      const pose = { target: [0, 1.1, 0] as const, distance: 6, yaw, pitch: 0.2 }
      const pixel = project(viewProjection(pose, lens), lens, pose.target)!
      expect(pixel.x).toBeCloseTo(420, 3)
      expect(pixel.y).toBeCloseTo(350, 3)
      expect(pixel.depth).toBeCloseTo(6, 5)
    }
  })

  it('projects right to the right and up to the top', () => {
    const lens = { width: 800, height: 600, focal: 600, centerX: 400, centerY: 300 }
    const pose = { target: [0, 0, 0] as const, distance: 6, yaw: 0, pitch: 0 }
    const matrix = viewProjection(pose, lens)
    expect(project(matrix, lens, [1, 0, 0])!.x).toBeCloseTo(500, 3)
    expect(project(matrix, lens, [0, 1, 0])!.y).toBeCloseTo(200, 3)
    expect(project(matrix, lens, [0, 0, 7])).toBeNull()
  })

  it('starts empty and ends with every shape locked', () => {
    expect(momentAt(0, 4)).toMatchObject({ arrive: 0, sweep: 0, locks: [0, 0, 0, 0], done: false })
    const end = momentAt(showLength(4) + 0.001, 4)
    expect(end.done).toBe(true)
    expect(end.search).toBeNull()
    for (const lock of end.locks) expect(lock).toBeCloseTo(1, 3)
    expect(pickGuesses(100, 42, 5)).toEqual([0, 20, 40, 60, 42])
  })

  it('lets a label count from the moment its shape locks, and ends on the full number', () => {
    const firstLock = TIMING.fitStart + TIMING.search
    expect(momentAt(firstLock - 0.01, 4).counts).toEqual([0, 0, 0, 0])
    const half = momentAt(firstLock + TIMING.count / 2, 4).counts
    expect(half[0]).toBeGreaterThan(0.5)
    expect(half[0]).toBeLessThan(1)
    expect(half[3]).toBe(0)
    // The still picture (reduced motion) is drawn at this time: every number must be whole.
    for (const count of momentAt(settledAt(4), 4).counts) expect(count).toBeCloseTo(1, 6)
    expect(momentAt(settledAt(4), 4).pulse).toBeNull()
  })
})
