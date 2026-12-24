import type { Vec3 } from './types.ts'

export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

export const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]

/** Unit vector, or null when the input is (almost) zero. */
export function normalize(a: Vec3): Vec3 | null {
  const length = Math.hypot(a[0], a[1], a[2])
  return length < 1e-9 ? null : [a[0] / length, a[1] / length, a[2] / length]
}

/** Solves a square system given as rows [a1, ..., an, b], or null when it has no single answer. */
export function solveLinear(rows: number[][]): number[] | null {
  const n = rows.length
  for (let col = 0; col < n; col++) {
    let pivot = col
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(rows[row][col]) > Math.abs(rows[pivot][col])) pivot = row
    }
    if (Math.abs(rows[pivot][col]) < 1e-9) return null
    ;[rows[col], rows[pivot]] = [rows[pivot], rows[col]]
    for (let row = 0; row < n; row++) {
      if (row === col) continue
      const factor = rows[row][col] / rows[col][col]
      for (let k = col; k <= n; k++) rows[row][k] -= factor * rows[col][k]
    }
  }
  return rows.map((row, i) => row[n] / row[i])
}
