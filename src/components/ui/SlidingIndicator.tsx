import { cn } from '@/lib/utils'

interface SlidingIndicatorProps {
  /** Position of the current item; -1 hides the indicator. */
  index: number
  count: number
}

/**
 * The gold ring around the current item of a row of equal-width items (grid auto-cols-fr).
 * Place it before the list, inside a `relative` box with the size of the list. Only its
 * transform changes, so moving it needs no measuring and no layout.
 */
export default function SlidingIndicator({ index, count }: SlidingIndicatorProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-y-0 left-0 rounded-full bg-highlight/12 ring-1 ring-highlight/70 ring-inset motion-safe:transition-[transform,opacity] motion-safe:duration-300 motion-safe:ease-out',
        index < 0 && 'opacity-0',
      )}
      style={{ width: `${100 / count}%`, transform: `translateX(${Math.max(index, 0) * 100}%)` }}
    />
  )
}
