import type { GlobeEngine } from '@/lib/globe/GlobeEngine'
import type { GlobeModeView } from '@/lib/globe/summary'
import GlobeTooltip from './GlobeTooltip'

const CORNERS = [
  'top-0 left-0 border-t-2 border-l-2',
  'top-0 right-0 border-t-2 border-r-2',
  'bottom-0 left-0 border-b-2 border-l-2',
  'right-0 bottom-0 border-r-2 border-b-2',
]

interface GlobeOverlayProps {
  engine: GlobeEngine
  mode: GlobeModeView
}

/**
 * HTML over the globe: the window's rim, numbers on countries, the detection frame around the chosen one and the
 * tooltip. OverlayTracker finds them by their data attributes and moves them.
 */
export default function GlobeOverlay({ engine, mode }: GlobeOverlayProps) {
  return (
    <>
      {/* Glass rim of the round window; fades in when zooming pushes the globe's own edge out. */}
      <div
        data-rim
        className="absolute inset-[2%] rounded-full border border-primary/70 opacity-0 shadow-[inset_0_0_36px_color-mix(in_oklab,var(--primary)_45%,transparent),0_0_28px_color-mix(in_oklab,var(--primary)_40%,transparent)]"
      />
      {/* Clipped: a hidden number past the edge would still make a phone scroll sideways. */}
      <div className="absolute inset-0 overflow-clip">
        {mode.countries.map(
          ({ code, count }) =>
            count !== undefined && (
              <span
                key={code}
                data-badge={code}
                className="absolute top-0 left-0 grid h-4.5 min-w-4.5 place-items-center rounded-full border border-foreground/30 bg-background/85 px-1 font-mono text-[11px] leading-none text-foreground opacity-0"
              >
                {count}
              </span>
            ),
        )}
        <div data-reticle className="absolute top-0 left-0 opacity-0">
          {CORNERS.map((corner) => (
            <span key={corner} className={`absolute size-2.5 border-highlight ${corner}`} />
          ))}
        </div>
      </div>
      <GlobeTooltip engine={engine} mode={mode} />
    </>
  )
}
