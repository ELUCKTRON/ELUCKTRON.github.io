import { cn } from '@/lib/utils'
import type { TimelineKind } from '@/types/portfolio'
import { KIND_META } from './kinds'

const SHAPES = {
  circle: <circle r="6" />,
  diamond: <polygon points="0,-7.5 7.5,0 0,7.5 -7.5,0" />,
  square: <rect x="-5.5" y="-5.5" width="11" height="11" />,
  triangle: <polygon points="0,-7.5 7,5.5 -7,5.5" />,
  hexagon: <polygon points="6.8,0 3.4,5.9 -3.4,5.9 -6.8,0 -3.4,-5.9 3.4,-5.9" />,
}

interface KindMarkerProps {
  kind: TimelineKind
  /** Upcoming events are drawn hollow. */
  hollow?: boolean
  className?: string
}

export default function KindMarker({ kind, hollow = false, className }: KindMarkerProps) {
  const meta = KIND_META[kind]
  const color = `var(${meta.token})`

  return (
    <svg
      viewBox="-10 -10 20 20"
      aria-hidden="true"
      focusable="false"
      className={cn('size-4 shrink-0 overflow-visible', className)}
      fill={hollow ? 'none' : color}
      stroke={color}
      strokeWidth={hollow ? 1.6 : 0}
    >
      {SHAPES[meta.shape]}
    </svg>
  )
}
