import { useRef, useState } from 'react'
import { network } from '@/data/networkData'
import { cn } from '@/lib/utils'
import { LAYER_CAPTION, toneColor } from './layers'
import NetworkDetail from './NetworkDetail'
import NetworkLine from './NetworkLine'
import NetworkNode from './NetworkNode'
import { linePath, robotPoint, robotSize } from './networkLayout'
import { PHONE } from './phoneLayout'
import PhoneStrand from './PhoneStrand'
import Robot from './robot/Robot'
import { ROBOT } from './robot/robotShape'
import RobotButton from './RobotButton'
import { useSelectionValue } from './selection'
import { usePauseOffscreen } from './usePauseOffscreen'

const { needs, goal } = network
const rowHeight = PHONE.height / needs.length

/**
 * Below 768px: the robot and its needs, and under them the strand of the chosen need. Every need
 * has at most two steps behind it, so the story of one strand fits on the screen.
 */
export default function PhoneNetwork() {
  const box = useRef<HTMLDivElement>(null)
  usePauseOffscreen(box)
  const current = useSelectionValue((selection) => selection.current())
  const [strand, setStrand] = useState(needs[0].title)
  // A step or the robot keeps the open strand; only another need changes it.
  if (current !== strand && needs.some(({ title }) => title === current)) setStrand(current)

  return (
    <div ref={box} className="net mx-auto max-w-sm">
      <div aria-hidden="true" className="flex justify-between px-1 text-sm text-muted-foreground">
        <p>{LAYER_CAPTION.need}</p>
        <p>{LAYER_CAPTION.goal}</p>
      </div>
      <div className={cn('relative mt-3', PHONE.aspect)}>
        <svg
          viewBox={`0 0 ${PHONE.width} ${PHONE.height}`}
          aria-hidden="true"
          className="absolute inset-0 size-full overflow-visible"
        >
          {needs.map(({ title, glyph }, slot) => (
            <NetworkLine
              key={title}
              from={title}
              to={goal?.title ?? ''}
              layer={1}
              color={toneColor(slot)}
              path={linePath(
                PHONE.needs,
                (slot + 0.5) * rowHeight,
                ...robotPoint(glyph, PHONE.robot),
              )}
            />
          ))}
          <svg
            {...PHONE.robot}
            {...robotSize(PHONE.robot.scale)}
            viewBox={`0 0 ${ROBOT.width} ${ROBOT.height}`}
            overflow="visible"
          >
            <Robot />
          </svg>
        </svg>
        <ul
          aria-label={LAYER_CAPTION.need}
          className="absolute inset-y-0 left-0 grid auto-rows-fr items-center"
          style={{ width: `${(PHONE.needs / PHONE.width) * 100}%` }}
        >
          {needs.map((node) => (
            <li key={node.title}>
              <NetworkNode node={node} className="w-full" />
            </li>
          ))}
        </ul>
        <RobotButton className="absolute inset-y-0 right-0 w-[49%]" />
      </div>
      <NetworkDetail />
      <PhoneStrand need={strand} />
    </div>
  )
}
