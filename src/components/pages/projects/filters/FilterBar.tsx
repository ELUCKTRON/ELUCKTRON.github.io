import { ChevronDown, X } from 'lucide-react'
import { useId, useState } from 'react'
import { cn } from '@/lib/utils'
import { projects } from '@/data/projectsData'
import type { ProjectFilterState } from '@/lib/models/projectFilters'
import type { ProjectFilterActions } from '../useProjectFilters'
import KindPicker from './KindPicker'
import SearchField from './SearchField'
import TagPanel from './TagPanel'

interface FilterBarProps {
  filters: ProjectFilterState
  /** How many projects the list shows. */
  count: number
  actions: ProjectFilterActions
}

/** One centred row: kind, search and a button for the tags. Selected tags stay visible below. */
export default function FilterBar({ filters, count, actions }: FilterBarProps) {
  const [tagsOpen, setTagsOpen] = useState(false)
  const panelId = useId()
  const active = filters.quick !== 'all' || filters.search !== '' || filters.tags.length > 0

  return (
    <search className="block">
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
        <KindPicker value={filters.quick} onChange={actions.setQuick} />
        <div className="flex w-full max-w-sm items-center gap-2 sm:w-auto">
          <SearchField value={filters.search} onChange={actions.setSearch} onBlur={actions.flush} />
          <button
            type="button"
            aria-expanded={tagsOpen}
            aria-controls={tagsOpen ? panelId : undefined}
            onClick={() => setTagsOpen((open) => !open)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-3.5 text-sm font-medium text-foreground/80 transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            Tags
            <ChevronDown
              aria-hidden="true"
              className={cn(
                'size-4 motion-safe:transition-transform motion-safe:duration-200',
                tagsOpen && 'rotate-180',
              )}
            />
          </button>
        </div>
      </div>

      {tagsOpen && <TagPanel id={panelId} selected={filters.tags} onToggle={actions.toggle} />}

      <div className="mt-5 flex min-h-8 flex-wrap items-center justify-center gap-2 text-sm text-muted-foreground">
        <p role="status">
          {active ? `${count} of ${projects.length} projects` : `${projects.length} projects`}
        </p>
        {filters.tags.map((tag) => (
          <button
            key={tag}
            type="button"
            aria-label={`Remove the tag ${tag}`}
            onClick={() => actions.toggle(tag)}
            className="inline-flex items-center gap-1 rounded-full border border-highlight bg-highlight/12 px-2.5 py-1 text-[13px] text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {tag}
            <X aria-hidden="true" className="size-3.5" />
          </button>
        ))}
        {active && (
          <button
            type="button"
            onClick={actions.clear}
            className="rounded-sm text-foreground underline decoration-highlight underline-offset-4 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            Clear filters
          </button>
        )}
      </div>
    </search>
  )
}
