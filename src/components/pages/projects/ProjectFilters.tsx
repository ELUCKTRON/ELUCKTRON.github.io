import { Search, X } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import type { ProjectFilterState, QuickFilter } from '@/utils/projectFilters'

const QUICK: { value: QuickFilter; label: string }[] = [
  { value: 'all', label: 'ALL' },
  { value: 'applied', label: 'APPLIED' },
  { value: 'coursework', label: 'COURSEWORK' },
  { value: 'featured', label: 'FEATURED' },
  { value: 'video', label: 'WITH VIDEO' },
]

/** How many stack tags show before "show all". */
const STACK_PREVIEW = 12

const chip =
  'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[11px] tracking-wide transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none'
const chipIdle = 'border-border text-muted-foreground hover:border-highlight hover:text-foreground'
const chipOn = 'border-highlight bg-highlight/15 text-highlight'

interface ProjectFiltersProps {
  filters: ProjectFilterState
  groups: { languages: { tag: string; count: number }[]; stack: { tag: string; count: number }[] }
  onQuick: (value: QuickFilter) => void
  onSearch: (value: string) => void
  onToggleTag: (tag: string) => void
  onClearAll: () => void
}

function TagGroup({
  label,
  tags,
  selected,
  onToggle,
  limit,
}: {
  label: string
  tags: { tag: string; count: number }[]
  selected: string[]
  onToggle: (tag: string) => void
  limit?: number
}) {
  const [showAll, setShowAll] = useState(false)
  const visible = limit && !showAll ? tags.slice(0, limit) : tags
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 w-20 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
        {label}
      </span>
      {visible.map(({ tag, count }) => {
        const on = selected.some((value) => value.toLowerCase() === tag.toLowerCase())
        return (
          <button
            key={tag}
            type="button"
            aria-pressed={on}
            onClick={() => onToggle(tag)}
            className={cn(chip, on ? chipOn : chipIdle)}
          >
            #{tag}
            <span className="text-[10px] opacity-60">{count}</span>
          </button>
        )
      })}
      {limit && tags.length > limit && (
        <button
          type="button"
          onClick={() => setShowAll((value) => !value)}
          className="px-1 font-mono text-[11px] text-highlight underline-offset-4 hover:underline"
        >
          {showAll ? 'show less' : `+${tags.length - limit} more`}
        </button>
      )}
    </div>
  )
}

/** Quick filters, name search, hashtag chips, and the active filters with Clear all. */
export default function ProjectFilters({
  filters,
  groups,
  onQuick,
  onSearch,
  onToggleTag,
  onClearAll,
}: ProjectFiltersProps) {
  const activeCount =
    filters.tags.length + (filters.search ? 1 : 0) + (filters.quick !== 'all' ? 1 : 0)

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Show" className="flex flex-wrap gap-1.5">
          {QUICK.map((option) => {
            const on = filters.quick === option.value
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={on}
                onClick={() => onQuick(option.value)}
                className={cn(
                  'rounded-md border px-3 py-1.5 font-mono text-[11px] font-semibold tracking-wider transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
                  on ? chipOn : chipIdle,
                )}
              >
                {option.label}
              </button>
            )
          })}
        </div>
        <label className="relative block sm:w-72">
          <span className="sr-only">Search by name</span>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="search"
            value={filters.search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search by name"
            className="h-9 w-full rounded-md border border-border bg-background/60 pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-highlight focus:outline-none"
          />
        </label>
      </div>

      <div className="space-y-2">
        <TagGroup
          label="Languages"
          tags={groups.languages}
          selected={filters.tags}
          onToggle={onToggleTag}
        />
        <TagGroup
          label="Stack"
          tags={groups.stack}
          selected={filters.tags}
          onToggle={onToggleTag}
          limit={STACK_PREVIEW}
        />
      </div>

      {activeCount > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-border pt-3">
          <span className="mr-1 font-mono text-[10px] tracking-[0.12em] text-muted-foreground">
            ACTIVE:
          </span>
          {filters.quick !== 'all' && (
            <button type="button" onClick={() => onQuick('all')} className={cn(chip, chipOn)}>
              {QUICK.find((option) => option.value === filters.quick)?.label}
              <X aria-label="remove" className="size-3" />
            </button>
          )}
          {filters.search && (
            <button type="button" onClick={() => onSearch('')} className={cn(chip, chipOn)}>
              &ldquo;{filters.search}&rdquo;
              <X aria-label="remove" className="size-3" />
            </button>
          )}
          {filters.tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onToggleTag(tag)}
              className={cn(chip, chipOn)}
            >
              #{tag}
              <X aria-label="remove" className="size-3" />
            </button>
          ))}
          {activeCount >= 2 && (
            <button
              type="button"
              onClick={onClearAll}
              className="ml-1 rounded-full px-2 py-1 font-mono text-[10px] font-semibold tracking-wider text-muted-foreground transition-colors hover:text-destructive"
            >
              CLEAR ALL
            </button>
          )}
        </div>
      )}
    </div>
  )
}
