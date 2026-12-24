import { centroid, distanceTo, fitModel } from './fit.ts'
import type { Random } from './random.ts'
import type { Candidate, Model, ModelKind } from './types.ts'

export interface RansacOptions {
  random: Random
  /** A point this close to the surface (metres) counts as an inlier. */
  threshold: number
  /** Wanted chance that at least one sample held only inliers. */
  confidence?: number
  maxTries?: number
  /** Largest sphere worth considering, in metres. */
  maxRadius?: number
}

export interface RansacResult {
  model: Model
  /** Indices of the points on the surface. */
  inliers: number[]
  /** How many random samples it took. */
  tries: number
  /** Every usable guess, in the order it was tried. */
  candidates: Candidate[]
  /** Position in `candidates` of the winning guess. */
  best: number
}

const REFINE_ROUNDS = 8
const SAMPLE_SIZE: Record<ModelKind, number> = { plane: 3, sphere: 4 }

/** Samples needed to hit an all-inlier one with the given confidence. */
export function triesNeeded(inlierShare: number, sampleSize: number, confidence: number) {
  const good = inlierShare ** sampleSize
  if (good >= 1) return 1
  if (good <= 0) return Infinity
  return Math.ceil(Math.log(1 - confidence) / Math.log(1 - good))
}

function inliersOf(model: Model, points: Float32Array, pool: ArrayLike<number>, limit: number) {
  const inliers: number[] = []
  for (let i = 0; i < pool.length; i++) {
    const at = pool[i] * 3
    if (distanceTo(model, points[at], points[at + 1], points[at + 2]) < limit) inliers.push(pool[i])
  }
  return inliers
}

function drawSample(pool: ArrayLike<number>, size: number, random: Random) {
  const sample = new Set<number>()
  while (sample.size < size) sample.add(pool[Math.floor(random() * pool.length)])
  return [...sample]
}

/**
 * Least squares over the inliers shifts the surface, which changes who agrees: repeat, and keep
 * the version with the most inliers.
 */
function refine(
  model: Model,
  inliers: number[],
  points: Float32Array,
  pool: ArrayLike<number>,
  threshold: number,
) {
  let agreeing = inliers
  for (let round = 0; round < REFINE_ROUNDS; round++) {
    const refined = fitModel(model.kind, points, agreeing)
    if (!refined) break
    agreeing = inliersOf(refined, points, pool, threshold)
    if (agreeing.length >= inliers.length) {
      model = refined
      inliers = agreeing
    }
  }
  return { model, inliers }
}

/**
 * RANSAC: fit a shape to a few random points, count how many others agree, keep the best guess.
 * Each new leader is refined with least squares; the search stops once a better one is unlikely.
 */
export function ransac(
  points: Float32Array,
  pool: ArrayLike<number>,
  kind: ModelKind,
  { random, threshold, confidence = 0.999, maxTries = 800, maxRadius = 2 }: RansacOptions,
): RansacResult | null {
  const size = SAMPLE_SIZE[kind]
  if (pool.length < size) return null

  const candidates: Candidate[] = []
  let winner: { model: Model; inliers: number[]; index: number } | null = null
  let needed = maxTries
  let tries = 0
  while (tries < needed) {
    tries++
    const sample = drawSample(pool, size, random)
    const model = fitModel(kind, points, sample)
    if (!model || (kind === 'sphere' && model.params[3] > maxRadius)) continue
    candidates.push({ model, center: centroid(points, sample) })
    const inliers = inliersOf(model, points, pool, threshold)
    if (inliers.length > (winner?.inliers.length ?? 0)) {
      winner = { ...refine(model, inliers, points, pool, threshold), index: candidates.length - 1 }
      const share = winner.inliers.length / pool.length
      needed = Math.min(maxTries, triesNeeded(share, size, confidence))
    }
  }
  return (
    winner && {
      model: winner.model,
      inliers: winner.inliers,
      tries,
      candidates,
      best: winner.index,
    }
  )
}
