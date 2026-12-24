import { network } from '@/data/networkData'
import type { NetworkGlyph, NetworkNode } from '@/types/portfolio'
import { spread } from '@/utils/spread'
import { ROBOT, robotAnchor } from './robot/robotShape'

interface Column {
  x: number
  width: number
}

/** Drawing space of the picture from 768px; the box keeps this aspect ratio on screen. */
interface Space {
  width: number
  height: number
  aspect: string
  /** start, learned, need */
  columns: Column[]
  robot: { x: number; y: number; scale: number }
}

export const SPACE: Record<'wide' | 'medium' | 'tablet', Space> = {
  /** From 1280px. */
  wide: {
    width: 1240,
    height: 536,
    aspect: 'aspect-[1240/536]',
    columns: [
      { x: 0, width: 282 },
      { x: 374, width: 212 },
      { x: 684, width: 182 },
    ],
    robot: { x: 934, y: 6, scale: 1 },
  },
  /** From 1024px. */
  medium: {
    width: 984,
    height: 536,
    aspect: 'aspect-[984/536]',
    columns: [
      { x: 0, width: 200 },
      { x: 264, width: 200 },
      { x: 530, width: 164 },
    ],
    robot: { x: 728, y: 60, scale: 0.86 },
  },
  /** Tablets, from 768px. */
  tablet: {
    width: 780,
    height: 640,
    aspect: 'aspect-[780/640]',
    columns: [
      { x: 0, width: 146 },
      { x: 188, width: 150 },
      { x: 378, width: 148 },
    ],
    robot: { x: 540, y: 150, scale: 0.8 },
  },
}

export interface PlacedNode {
  node: NetworkNode
  column: Column
  /** Centre line of the node. */
  y: number
}

/** Closest two needs may stand, from middle to middle. */
const NEED_GAP = 56

/**
 * Nodes of a layer spread evenly from top to bottom, except the needs: each stands at the middle
 * height of what feeds it, so the lines run on in calm strands, but never on top of another.
 */
export function placeNodes({ columns, height }: Space): PlacedNode[] {
  const y = new Map<string, number>()
  return network.layers.slice(0, 3).flatMap((nodes, layer) => {
    const even = nodes.map((_, slot) => ((slot + 0.5) / nodes.length) * height)
    const middles = nodes.map(({ title }, slot) => {
      const before = layer === 2 ? network.feeders(title).map((node) => y.get(node.title) ?? 0) : []
      return before.length ? before.reduce((sum, at) => sum + at, 0) / before.length : even[slot]
    })
    const places = layer === 2 ? spread(middles, NEED_GAP, height) : middles
    nodes.forEach(({ title }, slot) => y.set(title, places[slot]))
    return nodes.map((node, slot) => ({ node, column: columns[layer], y: places[slot] }))
  })
}

/** A smooth line that leaves and enters sideways. */
export function linePath(x1: number, y1: number, x2: number, y2: number) {
  const mid = (x1 + x2) / 2
  return `M${x1} ${y1}C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`
}

/** Where the line of a need plugs into the robot. */
export function robotPoint(glyph: NetworkGlyph, { x, y, scale }: Space['robot']) {
  const [px, py] = robotAnchor(glyph)
  return [x + px * scale, y + py * scale] as const
}

export const robotSize = (scale: number) => ({
  width: ROBOT.width * scale,
  height: ROBOT.height * scale,
})
