import { memo } from 'react'
import { totalLabel, type GlobeModeView } from '@/lib/globe/summary'

/** What the colours mean, with live counts. A status shows up once the data has a country for it. */
function Legend({ mode }: { mode: GlobeModeView }) {
  const used = mode.groups.filter(({ countries }) => countries.length > 0)
  return (
    <ul
      aria-label="Legend"
      className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground"
    >
      {used.map(({ key, label, color, countries }) => (
        <li key={key} className="flex items-center gap-2">
          <Swatch color={color} />
          {/* The description already says what a lone colour means. */}
          {used.length > 1 && <span className="text-foreground">{label}:</span>}
          {totalLabel(countries)}
        </li>
      ))}
      {mode.home && (
        <li className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-3 rounded-full border-2 border-highlight bg-highlight/25"
          />
          <span className="text-foreground">{mode.home.label}:</span>
          {mode.home.name}
        </li>
      )}
    </ul>
  )
}

export function Swatch({ color }: { color: string }) {
  return (
    <span
      aria-hidden="true"
      className="size-3 shrink-0 rounded-full ring-1 ring-foreground/25"
      style={{ backgroundColor: color }}
    />
  )
}

export default memo(Legend)
