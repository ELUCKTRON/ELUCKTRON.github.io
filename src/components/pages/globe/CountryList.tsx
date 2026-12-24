import { memo } from 'react'
import { cn } from '@/lib/utils'
import { peopleLabel, type CountryEntry, type GlobeModeView } from '@/lib/globe/summary'
import { Swatch } from './Legend'

interface CountryListProps {
  mode: GlobeModeView
  selected?: string
  onSelect: (code: string) => void
}

/** Every country of the mode as a button: the way to read the globe by keyboard or screen reader. */
function CountryList({ mode, selected, onSelect }: CountryListProps) {
  if (mode.countries.length === 0) return null
  return (
    <ul
      aria-label={`${mode.label}: countries`}
      className="mt-6 flex max-w-3xl flex-wrap justify-center gap-2"
    >
      {mode.countries.map((country) => (
        <li key={country.code}>
          <CountryButton
            country={country}
            selected={country.code === selected}
            onSelect={onSelect}
          />
        </li>
      ))}
    </ul>
  )
}

interface CountryButtonProps {
  country: CountryEntry
  selected: boolean
  onSelect: (code: string) => void
}

const CountryButton = memo(function CountryButton({
  country: { code, name, status, color, count, note },
  selected,
  onSelect,
}: CountryButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(code)}
      className={cn(
        'glass-panel inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full px-4 text-sm transition-transform outline-none hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring motion-reduce:transition-none',
        selected && 'border-highlight',
      )}
    >
      <Swatch color={color} />
      <span className="font-medium">{name}</span>
      <span className="sr-only">, {status}</span>
      {count !== undefined && (
        <span className="text-xs text-muted-foreground">
          <span className="sr-only">, </span>
          {peopleLabel(count)}
        </span>
      )}
      {note && <span className="sr-only">, {note}</span>}
    </button>
  )
})

export default memo(CountryList)
