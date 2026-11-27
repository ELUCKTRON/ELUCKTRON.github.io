/**
 * Decorative point cloud with a fitted plane, drawn once from a fixed seed.
 * Points near a tilted plane are "inliers" (accent colour); the rest are scattered noise.
 */

// Small deterministic PRNG so the picture is the same on every load.
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface Point {
  x: number
  y: number
  r: number
}

// The plane seen in perspective: origin plus two edge vectors (a parallelogram).
const ORIGIN = { x: 70, y: 250 }
const EDGE_U = { x: 250, y: -70 }
const EDGE_V = { x: 90, y: 95 }

function buildCloud() {
  const random = mulberry32(7)
  const inliers: Point[] = []
  const outliers: Point[] = []

  for (let i = 0; i < 170; i++) {
    const u = random()
    const v = random()
    const noise = (random() - 0.5) * 7
    inliers.push({
      x: ORIGIN.x + u * EDGE_U.x + v * EDGE_V.x,
      y: ORIGIN.y + u * EDGE_U.y + v * EDGE_V.y + noise,
      r: 1.3 + random() * 1.2,
    })
  }
  for (let i = 0; i < 55; i++) {
    outliers.push({ x: 20 + random() * 400, y: 40 + random() * 330, r: 1 + random() * 1.1 })
  }
  return { inliers, outliers }
}

const { inliers, outliers } = buildCloud()

const corners = [
  ORIGIN,
  { x: ORIGIN.x + EDGE_U.x, y: ORIGIN.y + EDGE_U.y },
  { x: ORIGIN.x + EDGE_U.x + EDGE_V.x, y: ORIGIN.y + EDGE_U.y + EDGE_V.y },
  { x: ORIGIN.x + EDGE_V.x, y: ORIGIN.y + EDGE_V.y },
]
const planePath = corners.map((c) => `${c.x},${c.y}`).join(' ')

// Plane normal drawn from the plane centre.
const centre = { x: ORIGIN.x + (EDGE_U.x + EDGE_V.x) / 2, y: ORIGIN.y + (EDGE_U.y + EDGE_V.y) / 2 }

export default function PointCloudMotif({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 440 400" aria-hidden="true" focusable="false" className={className}>
      <polygon
        points={planePath}
        className="fill-primary/[0.06] stroke-primary/50"
        strokeWidth={1}
        strokeDasharray="4 4"
      />
      <line
        x1={centre.x}
        y1={centre.y}
        x2={centre.x - 18}
        y2={centre.y - 78}
        className="stroke-primary/60"
        strokeWidth={1.25}
      />
      <circle cx={centre.x - 18} cy={centre.y - 78} r={2.5} className="fill-primary/70" />
      <text x={centre.x - 10} y={centre.y - 84} className="fill-primary/70 font-mono text-[10px]">
        n
      </text>

      {outliers.map((p, i) => (
        <circle key={`o${i}`} cx={p.x} cy={p.y} r={p.r} className="fill-muted-foreground/35" />
      ))}
      {inliers.map((p, i) => (
        <circle key={`i${i}`} cx={p.x} cy={p.y} r={p.r} className="fill-primary/70" />
      ))}

      <text
        x={corners[1].x - 46}
        y={corners[1].y - 10}
        className="fill-muted-foreground font-mono text-[10px]"
      >
        ransac: plane
      </text>
    </svg>
  )
}
