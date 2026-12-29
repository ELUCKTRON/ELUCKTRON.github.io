import { Search, X } from 'lucide-react'
import { useRef } from 'react'
import { trackSpot } from '@/utils/pointerEffects'

interface SearchFieldProps {
  value: string
  onChange: (value: string) => void
  onBlur: () => void
}

/** The search of the filter row: the same well as on Education, in the row's height. */
export default function SearchField({ value, onChange, onBlur }: SearchFieldProps) {
  const input = useRef<HTMLInputElement>(null)
  const clear = () => {
    onChange('')
    input.current?.focus()
  }
  return (
    <label
      onPointerMove={trackSpot}
      className="search-well glass-panel spotlight group flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full pr-1 pl-3 sm:w-60 sm:flex-none"
    >
      <span className="sr-only">Search projects by name or technology</span>
      <Search
        aria-hidden="true"
        className="size-4 shrink-0 text-muted-foreground transition-colors group-focus-within:text-highlight"
      />
      <input
        ref={input}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        placeholder="Search"
        className="h-full w-full min-w-0 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground sm:text-sm"
      />
      {value !== '' && (
        <button
          type="button"
          onClick={clear}
          aria-label="Clear the search"
          className="grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
        >
          <X aria-hidden="true" className="size-3.5" />
        </button>
      )}
    </label>
  )
}
