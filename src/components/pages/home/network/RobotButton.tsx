import type { CSSProperties } from 'react'
import { network } from '@/data/networkData'
import { cn } from '@/lib/utils'
import { LAYER_CAPTION } from './layers'
import { useNode } from './useNode'

/** The goal: an invisible button over the drawn robot, with its name below. */
export default function RobotButton({
  className,
  style,
}: {
  className?: string
  style?: CSSProperties
}) {
  const goal = network.goal
  const { active, buttonProps } = useNode(goal?.title ?? '')
  if (!goal) return null
  return (
    <button
      {...buttonProps}
      style={style}
      className={cn(
        'flex items-end justify-center rounded-3xl outline-none focus-visible:ring-3 focus-visible:ring-ring',
        className,
      )}
    >
      <span
        className={cn(
          'font-heading text-base font-semibold transition-colors duration-300 lg:text-lg',
          active ? 'text-highlight' : 'text-foreground',
        )}
      >
        <span className="sr-only">{LAYER_CAPTION.goal}: </span>
        {goal.short}
      </span>
    </button>
  )
}
