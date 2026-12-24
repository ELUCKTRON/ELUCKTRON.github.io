import { cn } from '@/lib/utils'
import type { TimelineKind } from '@/types/portfolio'
import KindMarker from './KindMarker'
import { KIND_META } from './kinds'

export type KindChoice = TimelineKind | 'all'

interface KindFilterProps {
  /** Kinds in use, with the number of events of each. */
  counts: { kind: KindChoice; count: number }[]
  value: KindChoice
  onChange: (kind: KindChoice) => void
}

/** Legend and filter in one: each kind shows its marker, and a click keeps only that kind. */
export default function KindFilter({ counts, value, onChange }: KindFilterProps) {
  return (
    <div
      role="group"
      aria-label="Show events of one kind"
      className="flex flex-wrap justify-center gap-2"
    >
      {counts.map(({ kind, count }) => (
        <button
          key={kind}
          type="button"
          aria-pressed={kind === value}
          onClick={() => onChange(kind)}
          className={cn(
            'glass-panel inline-flex min-h-9 pointer-coarse:min-h-11 items-center gap-1.5 rounded-full px-3 sm:gap-2 sm:px-3.5 text-sm transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
            kind === value
              ? 'border-highlight text-foreground'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {kind !== 'all' && <KindMarker kind={kind} className="size-3.5" />}
          {kind === 'all' ? 'All' : KIND_META[kind].label}
          <span className="font-mono text-xs">{count}</span>
        </button>
      ))}
    </div>
  )
}
