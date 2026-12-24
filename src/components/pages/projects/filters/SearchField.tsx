import { Search } from 'lucide-react'

interface SearchFieldProps {
  value: string
  onChange: (value: string) => void
  onBlur: () => void
}

export default function SearchField({ value, onChange, onBlur }: SearchFieldProps) {
  return (
    <label className="relative block min-w-0 flex-1 sm:w-52 sm:flex-none">
      <span className="sr-only">Search projects by name or technology</span>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        placeholder="Search"
        className="h-9 w-full rounded-full border border-border bg-background/50 pr-3 pl-9 text-base text-foreground placeholder:text-muted-foreground focus-visible:border-highlight focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:text-sm"
      />
    </label>
  )
}
