import { memo } from 'react'
import { cn } from '@/lib/utils'
import type { QuickFilter } from '@/lib/models/projectFilters'

const KINDS: { value: QuickFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'applied', label: 'Applied' },
  { value: 'coursework', label: 'Coursework' },
  { value: 'video', label: 'With video' },
]

interface KindPickerProps {
  value: QuickFilter
  onChange: (value: QuickFilter) => void
}

function KindPicker({ value, onChange }: KindPickerProps) {
  return (
    <div
      role="group"
      aria-label="Kind of project"
      className="flex flex-wrap justify-center gap-y-1"
    >
      {KINDS.map((kind) => (
        <button
          key={kind.value}
          type="button"
          aria-pressed={kind.value === value}
          onClick={() => onChange(kind.value)}
          className={cn(
            'rounded-full px-2.5 py-1.5 text-sm font-medium whitespace-nowrap text-foreground/80 transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:px-3.5',
            kind.value === value &&
              'bg-highlight/12 text-foreground ring-1 ring-highlight/70 ring-inset',
          )}
        >
          {kind.label}
        </button>
      ))}
    </div>
  )
}

export default memo(KindPicker)
