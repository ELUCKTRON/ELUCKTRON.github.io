import { memo, useEffect } from 'react'
import type { GlobeModeView } from '@/lib/globe/summary'
import { bringIntoView } from './bringIntoView'
import GlobeControls from './GlobeControls'
import GlobeOverlay from './GlobeOverlay'
import { useGlobeEngine, type GlobeStatus } from './useGlobeEngine'

export interface Selection {
  code: string
  /** Move the camera there; false when the visitor picked it on the globe itself. */
  fly: boolean
}

interface GlobeCanvasProps {
  mode: GlobeModeView
  selection: Selection | null
  onPick: (code: string | null) => void
}

const NOTES: Record<Exclude<GlobeStatus, 'ready'>, string> = {
  loading: 'Loading the map.',
  unsupported: 'Your browser cannot draw the 3D globe, so here is everything as a list.',
  failed: 'The globe did not load. Everything on it is in the list below.',
}

/** The round window the globe sits in. The engine draws; React only renders on mode changes. */
function GlobeCanvas({ mode, selection, onPick }: GlobeCanvasProps) {
  const { stageRef, overlayRef, engine, status, still } = useGlobeEngine(onPick)

  useEffect(() => {
    engine?.show({ countries: mode.countries, arcsFrom: mode.home?.code })
  }, [engine, mode])
  useEffect(() => {
    engine?.pin(selection?.code ?? null, selection?.fly)
  }, [engine, selection])
  useEffect(() => {
    if (selection?.fly) bringIntoView(stageRef.current, still)
  }, [selection, stageRef, still])

  if (status === 'unsupported' || status === 'failed') {
    return (
      <p
        role="status"
        className="glass-panel mt-6 max-w-md rounded-xl px-5 py-4 text-center text-sm"
      >
        {NOTES[status]}
      </p>
    )
  }
  return (
    <>
      <div data-globe-stage className="relative mt-2 aspect-square w-full max-w-(--globe)">
        <div
          ref={stageRef}
          role="img"
          aria-label={`Globe, ${mode.label}. The same countries are listed below as buttons.`}
          className="absolute inset-0 cursor-grab mask-[radial-gradient(closest-side,black_95.6%,transparent_96.4%)] select-none active:cursor-grabbing"
        />
        <div ref={overlayRef} aria-hidden="true" className="pointer-events-none absolute inset-0">
          {engine && <GlobeOverlay engine={engine} mode={mode} />}
        </div>
        {status === 'loading' && (
          <p
            role="status"
            className="absolute inset-[9%] grid place-items-center rounded-full border border-border text-sm text-muted-foreground"
          >
            {NOTES.loading}
          </p>
        )}
      </div>
      {/* Keeps its space while loading, so the list below does not jump. */}
      <div className="min-h-20">{engine && <GlobeControls engine={engine} still={still} />}</div>
    </>
  )
}

export default memo(GlobeCanvas)
