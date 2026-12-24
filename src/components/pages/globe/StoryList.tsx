import { memo } from 'react'
import { Link } from 'react-router'
import type { StoryStop } from '@/lib/globe/summary'
import { cn } from '@/lib/utils'
import { Swatch } from './Legend'
import './stories.css'

/** More cards than this no longer fit beside the globe: they stay below it. */
const MOST_BESIDE = 6

interface StoryListProps {
  stories: readonly StoryStop[]
  selected?: string
  onSelect: (code: string) => void
}

/** What I did in some of the countries: cards beside the globe on wide screens, below it on others. */
function StoryList({ stories, selected, onSelect }: StoryListProps) {
  if (stories.length === 0) return null
  const perSide = Math.ceil(stories.length / 2)
  return (
    <ol
      aria-label="What I did there"
      className={cn(
        'mt-10 grid w-full max-w-3xl gap-3 sm:grid-cols-2',
        stories.length <= MOST_BESIDE && 'globe-stories',
      )}
    >
      {stories.map((story, i) => (
        <li key={story.code} data-side={i < perSide ? 'left' : 'right'}>
          <StoryCard story={story} selected={story.code === selected} onSelect={onSelect} />
        </li>
      ))}
    </ol>
  )
}

interface StoryCardProps {
  story: StoryStop
  selected: boolean
  onSelect: (code: string) => void
}

const StoryCard = memo(function StoryCard({ story, selected, onSelect }: StoryCardProps) {
  const { code, place, when, text, links, color } = story
  return (
    <div
      className={cn(
        'glass-panel h-full rounded-2xl px-4 py-3.5 text-sm transition-colors motion-reduce:transition-none',
        selected && 'border-highlight',
      )}
    >
      <button
        type="button"
        aria-pressed={selected}
        title="Show on the globe"
        onClick={() => onSelect(code)}
        className="-mx-1.5 -my-1 flex min-h-9 w-[calc(100%+0.75rem)] cursor-pointer items-center gap-2.5 rounded-lg px-1.5 text-left outline-none hover:text-highlight focus-visible:ring-3 focus-visible:ring-ring"
      >
        <Swatch color={color} />
        <span className="font-heading text-base font-semibold">{place}</span>
        <span className="sr-only">, </span>
        <span className="ml-auto shrink-0 font-mono text-[11px] text-muted-foreground">{when}</span>
      </button>
      <p className="mt-1.5 text-pretty text-foreground/85">{text}</p>
      <p className="mt-2 flex flex-wrap gap-x-4">
        {links.map(({ label, to }) => (
          <Link
            key={to}
            to={to}
            className="inline-flex min-h-8 items-center rounded text-highlight underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring"
          >
            {label}
          </Link>
        ))}
      </p>
    </div>
  )
})

export default memo(StoryList)
