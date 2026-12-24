import { cn } from '@/lib/utils'

interface YearChipProps {
  year: string
  /** Place along the helix, in CSS pixels. */
  top?: number
  className?: string
}

/** Year on the helix axis, where a new year of events begins. Rows carry their dates themselves. */
export default function YearChip({ year, top, className }: YearChipProps) {
  return (
    <span
      aria-hidden="true"
      style={{ top }}
      className={cn(
        'rounded-full border border-border bg-background px-2.5 py-0.5 font-heading text-sm leading-5 font-semibold text-foreground/85',
        className,
      )}
    >
      {year}
    </span>
  )
}
