import { memo } from 'react'
import { cn } from '@/lib/utils'
import { LAYER_DELAY } from './layers'
import { useSelectionValue } from './selection'

interface NetworkLineProps {
  from: string
  to: string
  path: string
  color: string
  /** Layer the line starts from: later layers send their signal later. */
  layer: number
  stroke?: number
}

const LINE = { off: 'opacity-15', whole: 'opacity-60', on: 'opacity-100' }

/** One connection, with a signal travelling along it while its path is lit. */
function NetworkLine({ from, to, path, color, layer, stroke = 1.6 }: NetworkLineProps) {
  const state = useSelectionValue((selection) => {
    if (selection.whole()) return 'whole'
    return selection.includes(from) && selection.includes(to) ? 'on' : 'off'
  })
  return (
    <g fill="none" stroke={color} strokeLinecap="round">
      <path
        d={path}
        strokeWidth={state === 'on' ? stroke * 1.4 : stroke}
        className={cn('transition-opacity duration-300', LINE[state])}
      />
      {state !== 'off' && (
        <path
          d={path}
          pathLength={100}
          strokeWidth={stroke * 2.8}
          className="net-signal"
          style={{ animationDelay: `${layer * LAYER_DELAY}s` }}
        />
      )}
    </g>
  )
}

export default memo(NetworkLine)
