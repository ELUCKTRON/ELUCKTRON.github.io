import { memo } from 'react'
import { cn } from '@/lib/utils'
import { projectTags } from '@/data/projectsData'
import { sameTag, type TagCount } from '@/lib/models/projectFilters'

interface TagPanelProps {
  id: string
  selected: string[]
  onToggle: (tag: string) => void
}

function TagGroup({
  label,
  tags,
  selected,
  onToggle,
}: Omit<TagPanelProps, 'id'> & { label: string; tags: TagCount[] }) {
  return (
    <fieldset>
      <legend className="mx-auto text-sm text-muted-foreground">{label}</legend>
      <div className="mt-2.5 flex flex-wrap justify-center gap-1.5">
        {tags.map(({ tag, count }) => {
          const on = selected.some((value) => sameTag(value, tag))
          return (
            <button
              key={tag}
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(tag)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[13px] transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
                on
                  ? 'border-highlight bg-highlight/12 text-foreground'
                  : 'border-border text-muted-foreground hover:border-highlight/60 hover:text-foreground',
              )}
            >
              {tag}
              <span className="font-mono text-[11px]">{count}</span>
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

/** Every language and technology as a filter; a project must have all selected ones. */
function TagPanel({ id, selected, onToggle }: TagPanelProps) {
  return (
    <div
      id={id}
      // On phones it scrolls inside itself, so the projects stay close.
      className="glass-panel mx-auto mt-4 max-h-[55dvh] max-w-4xl space-y-5 overflow-y-auto rounded-2xl p-5 sm:max-h-none motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in motion-safe:slide-in-from-top-2 sm:p-6"
    >
      <TagGroup
        label="Languages"
        tags={projectTags.languages}
        selected={selected}
        onToggle={onToggle}
      />
      <TagGroup label="Stack" tags={projectTags.stack} selected={selected} onToggle={onToggle} />
    </div>
  )
}

export default memo(TagPanel)
