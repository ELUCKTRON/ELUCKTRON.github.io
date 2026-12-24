import { useSyncExternalStore } from 'react'
import { cn } from '@/lib/utils'
import type { GlobeEngine } from '@/lib/globe/GlobeEngine'
import { peopleLabel, type GlobeModeView } from '@/lib/globe/summary'
import { Swatch } from './Legend'

interface GlobeTooltipProps {
  engine: GlobeEngine
  mode: GlobeModeView
}

/**
 * Glass card for the country under the pointer or the chosen one. Subscribes to the engine itself,
 * so only this card renders when the country changes; the engine moves it.
 */
export default function GlobeTooltip({ engine, mode }: GlobeTooltipProps) {
  const target = useSyncExternalStore(engine.subscribe, engine.getTarget)
  const country = mode.countries.find(({ code }) => code === target?.code)
  const isHome = mode.home !== undefined && mode.home.code === target?.code

  return (
    <div
      data-tooltip
      className={cn(
        'glass absolute top-0 left-0 w-max max-w-56 rounded-xl px-3.5 py-2.5 text-sm transition-opacity duration-150',
        target ? 'opacity-100' : 'opacity-0',
      )}
    >
      <p className="font-medium">{target?.name}</p>
      {country && (
        <p className="mt-0.5 flex items-center gap-2 text-xs text-foreground/85">
          <Swatch color={country.color} />
          {country.status}
          {country.count !== undefined && <span>({peopleLabel(country.count)})</span>}
        </p>
      )}
      {isHome && <p className="mt-0.5 text-xs text-highlight">{mode.home?.label}</p>}
      {country?.story && (
        <p className="mt-1 text-xs text-foreground/85">
          {country.story.place}, {country.story.when}
        </p>
      )}
      {country?.note && <p className="mt-1 text-xs text-foreground/85">{country.note}</p>}
    </div>
  )
}
