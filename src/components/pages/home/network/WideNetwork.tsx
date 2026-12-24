import { useMemo, useRef } from 'react'
import { network } from '@/data/networkData'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { cn } from '@/lib/utils'
import { LAYER_CAPTION, toneColor } from './layers'
import NetworkLine from './NetworkLine'
import NetworkNode from './NetworkNode'
import { linePath, placeNodes, robotPoint, robotSize, SPACE } from './networkLayout'
import Robot from './robot/Robot'
import { ROBOT } from './robot/robotShape'
import NetworkDetail from './NetworkDetail'
import RobotButton from './RobotButton'
import { usePauseOffscreen } from './usePauseOffscreen'

type Space = (typeof SPACE)[keyof typeof SPACE]

/** Every connection as a drawn line, in the colour of the need it leads to. */
function placeLines(space: Space) {
  const placed = new Map(placeNodes(space).map((item) => [item.node.title, item]))
  return network.edges.flatMap(({ from, to }) => {
    const [a, b] = [placed.get(from), placed.get(to)]
    if (!a) return []
    const start = a.column.x + a.column.width
    const [x, y] = b ? [b.column.x, b.y] : robotPoint(a.node.glyph, space.robot)
    const tone = network.tone(b ? to : from)
    const layer = space.columns.indexOf(a.column)
    return [{ from, to, layer, color: toneColor(tone), path: linePath(start, a.y, x, y) }]
  })
}

/** From 768px: a picture read from left to right, with the nodes as buttons on top of the lines. */
export default function WideNetwork() {
  const box = useRef<HTMLDivElement>(null)
  usePauseOffscreen(box)
  const wide = useMediaQuery('(min-width: 1280px)')
  const medium = useMediaQuery('(min-width: 1024px)')
  const space = wide ? SPACE.wide : medium ? SPACE.medium : SPACE.tablet
  const { placed, lines } = useMemo(
    () => ({ placed: placeNodes(space), lines: placeLines(space) }),
    [space],
  )
  const across = (x: number) => `${(x / space.width) * 100}%`
  const down = (y: number) => `${(y / space.height) * 100}%`
  const { robot, columns } = space
  const size = robotSize(robot.scale)

  return (
    <div ref={box} className="net">
      <div
        aria-hidden="true"
        className="relative mb-3 h-6 text-sm text-muted-foreground lg:text-base"
      >
        {columns.map(({ x }, layer) => (
          <p key={x} className="absolute pl-1 whitespace-nowrap" style={{ left: across(x) }}>
            {network.layers[layer].length > 0 && LAYER_CAPTION[network.layers[layer][0].layer]}
          </p>
        ))}
        <p
          className="absolute text-center whitespace-nowrap"
          style={{ left: across(robot.x), width: across(size.width) }}
        >
          {LAYER_CAPTION.goal}
        </p>
      </div>
      <div className={cn('relative w-full', space.aspect)}>
        <svg
          viewBox={`0 0 ${space.width} ${space.height}`}
          aria-hidden="true"
          className="absolute inset-0 size-full overflow-visible"
        >
          {lines.map((line) => (
            <NetworkLine key={`${line.from}->${line.to}`} {...line} />
          ))}
          <svg
            {...robot}
            {...size}
            viewBox={`0 0 ${ROBOT.width} ${ROBOT.height}`}
            overflow="visible"
          >
            <Robot />
          </svg>
        </svg>
        <ul aria-label="How I got here">
          {placed.map(({ node, column, y }) => (
            <li
              key={node.title}
              className="absolute -translate-y-1/2"
              style={{ left: across(column.x), top: down(y), width: across(column.width) }}
            >
              <NetworkNode node={node} className="w-full" />
            </li>
          ))}
          <li>
            <RobotButton
              className="absolute"
              style={{
                left: across(robot.x),
                top: down(robot.y),
                width: across(size.width),
                height: down(size.height + 32),
              }}
            />
          </li>
        </ul>
      </div>
      <NetworkDetail />
    </div>
  )
}
