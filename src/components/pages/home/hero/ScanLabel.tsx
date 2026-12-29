import { memo } from 'react'
import { SHAPE_TOKENS } from '@/lib/pointcloud/palette'
import { cn } from '@/lib/utils'
import type { FoundShape } from './useScanPlayer'

/** The wall, always found second, has no room for a label on phones. */
const WALL = 1

/** Data label of a found shape. Invisible until the player places it. */
function ScanLabel({ shape, index }: { shape: FoundShape; index: number }) {
  const inliers = shape.inliers.toLocaleString('en')
  return (
    <li
      className={cn(
        'absolute top-0 left-0 rounded-md border bg-background/85 px-1.5 py-1 text-center font-mono text-[11px] leading-snug whitespace-nowrap will-change-transform sm:px-2',
        index === WALL && 'max-sm:hidden',
      )}
      style={{ borderColor: `var(${SHAPE_TOKENS[index]})`, opacity: 0 }}
    >
      <span className="block">
        {shape.kind === 'sphere' ? 'Sphere' : 'Plane'}
        {shape.radius && <span className="hidden sm:inline"> r {shape.radius.toFixed(2)} m</span>}
      </span>
      <span className="block text-foreground/80">
        {/* The player counts this up as the shape locks on; the width is kept for the full number. */}
        <span
          data-count={shape.inliers}
          className="inline-block text-right"
          style={{ minWidth: `${inliers.length}ch` }}
        >
          {inliers}
        </span>
        <span className="hidden sm:inline"> inliers</span>
      </span>
    </li>
  )
}

export default memo(ScanLabel)
