import MarkTile from './MarkTile'

const TOP = 13
const BOTTOM = 83
const WIDTH = 17
const TURNS = 1.25
const RUNGS = 8

/** Where a strand is at height t (0 to 1); the second strand is its mirror image. */
const swing = (t: number) => Math.cos(t * TURNS * 2 * Math.PI) * WIDTH
const height = (t: number) => TOP + t * (BOTTOM - TOP)

function strand(side: 1 | -1) {
  const points = Array.from({ length: 41 }, (_, index) => {
    const t = index / 40
    return `${(48 + side * swing(t)).toFixed(1)} ${height(t).toFixed(1)}`
  })
  return `M${points.join('L')}`
}

const STRANDS = [strand(-1), strand(1)]
const PAIRS = Array.from({ length: RUNGS }, (_, index) => {
  const t = (index + 0.5) / RUNGS
  return { x: swing(t), y: height(t) }
})

/** The helix of the News page, as an icon. */
export default function HelixMark() {
  return (
    <MarkTile from="#234894" to="#060c22">
      <linearGradient
        id="helix-ramp"
        x1="0"
        y1={TOP}
        x2="0"
        y2={BOTTOM}
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0" stopColor="#ff8a66" />
        <stop offset="0.27" stopColor="#ffc95c" />
        <stop offset="0.5" stopColor="#6fe3a6" />
        <stop offset="0.75" stopColor="#5fd0f4" />
        <stop offset="1" stopColor="#a68cff" />
      </linearGradient>
      <g transform="rotate(24 48 48)" fill="none" strokeLinecap="round">
        {PAIRS.map(({ x, y }) => (
          <path
            key={y}
            d={`M${48 - x} ${y}H${48 + x}`}
            stroke="#dbe9ff"
            strokeOpacity="0.55"
            strokeWidth="2.6"
          />
        ))}
        <path d={STRANDS[0]} stroke="url(#helix-ramp)" strokeOpacity="0.6" strokeWidth="5" />
        <path d={STRANDS[1]} stroke="url(#helix-ramp)" strokeWidth="6.4" />
      </g>
    </MarkTile>
  )
}
