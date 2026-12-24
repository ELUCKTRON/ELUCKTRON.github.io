import { memo, type CSSProperties } from 'react'
import { depthColor } from '@/utils/depth'
import type { GraphRow, Rail } from './graphLayout'

export interface RailGeometry {
  /** Width of the graph column. */
  width: number
  /** Position of main inside it. */
  main: number
  /** Distance between lanes. */
  lane: number
}

/** Centre of a node from the top of its row: level with the first line of text. */
const NODE = 16
/** Height of the curve between main and a lane. */
const BEND = 48
/** Where main and the open branches stop under the HEAD label. */
const HEAD_MAIN = 30
const HEAD_OPEN = 52

const turn = (at: number) => ({ '--at': at }) as CSSProperties

/** Vertical line from `from` up to `to`; one pixel over the edge hides the seam between rows. */
function Line({ x, from, to, at }: { x: number; from: number | string; to: number; at: number }) {
  return (
    <line className="git-line" pathLength={1} x1={x} y1={from} x2={x} y2={to} style={turn(at)} />
  )
}

/** One branch inside a row. `at` is the turn of the row in the drawing; each row takes two. */
function Branch({ rail, geometry, at }: { rail: Rail; geometry: RailGeometry; at: number }) {
  const { main } = geometry
  const x = main + rail.lane * geometry.lane
  const color = depthColor(rail.depth)
  const curve = (from: number, fromY: number, to: number, toY: number) => (
    <path
      className="git-line"
      pathLength={1}
      d={`M ${from} ${fromY} C ${from} ${fromY - BEND * 0.55}, ${to} ${toY + BEND * 0.55}, ${to} ${toY}`}
      style={turn(rail.part === 'start' ? at : at + 1)}
    />
  )

  return (
    <g data-branch={rail.slug} stroke={color} strokeWidth={2.5} fill="none">
      {rail.part === 'through' && <Line x={x} from="100%" to={-1} at={at} />}
      {rail.part === 'start' && (
        <>
          {curve(main, NODE + BEND, x, NODE)}
          <Line x={x} from={NODE} to={-1} at={at + 1} />
          <circle
            className="git-node"
            cx={x}
            cy={NODE}
            r={7}
            fill={color}
            stroke="var(--background)"
            strokeWidth={3}
            style={turn(at + 1)}
          />
        </>
      )}
      {rail.part === 'end' && (
        <>
          <Line x={x} from="100%" to={NODE + BEND} at={at} />
          {curve(x, NODE + BEND, main, NODE)}
          <circle
            className="git-node"
            cx={main}
            cy={NODE}
            r={5}
            fill="var(--background)"
            strokeWidth={2}
            style={turn(at + 1)}
          />
        </>
      )}
      {rail.part === 'open' && (
        <>
          <Line x={x} from="100%" to={HEAD_OPEN} at={at} />
          <path
            className="git-node"
            d={`M ${x - 5} ${HEAD_OPEN + 6} L ${x} ${HEAD_OPEN - 1} L ${x + 5} ${HEAD_OPEN + 6}`}
            strokeLinecap="round"
            style={turn(at + 1)}
          />
        </>
      )}
    </g>
  )
}

interface RowRailProps {
  row: GraphRow
  geometry: RailGeometry
  /** Rows below this one: it draws after them. */
  below: number
}

/**
 * The piece of the graph behind one row. It is as tall as the row, so when a role opens the lines
 * grow with the text and nothing has to be measured or rendered.
 */
const RowRail = memo(function RowRail({ row, geometry, below }: RowRailProps) {
  const at = below * 2
  const { main } = geometry
  const joint = NODE + BEND

  return (
    <svg
      aria-hidden="true"
      width={geometry.width}
      className="pointer-events-none absolute inset-y-0 left-0 h-full overflow-visible lg:left-1/2 lg:-translate-x-1/2"
    >
      <g
        stroke="color-mix(in oklab, var(--muted-foreground) 50%, var(--background))"
        strokeWidth={2}
      >
        <Line
          x={main}
          from={row.root ? joint : '100%'}
          to={row.type === 'head' ? HEAD_MAIN : -1}
          at={at}
        />
      </g>
      {row.root && <circle cx={main} cy={joint} r={4} fill="var(--muted-foreground)" />}
      {row.rails.map((rail) => (
        <Branch key={rail.slug} rail={rail} geometry={geometry} at={at} />
      ))}
    </svg>
  )
})

export default RowRail
