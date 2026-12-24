import { useEffect, useRef, useState } from 'react'
import { globeCodes, homeCode } from '@/data/globeData'
import { useReducedMotion } from '@/hooks/useMediaQuery'
import type { GlobeEngine } from '@/lib/globe/GlobeEngine'
import { palettes } from '@/lib/globe/palette'
import { supportsWebGL } from '@/lib/globe/supportsWebGL'
import { useThemeMode } from '@/providers/themeContext'

/** Dots and outlines are built per country, so another list of countries needs a new engine. */
const countryList = globeCodes.join()

export type GlobeStatus = 'loading' | 'ready' | 'unsupported' | 'failed'

/** Creates the engine in the given elements and keeps it in step with theme and motion settings. */
export function useGlobeEngine(onPick: (code: string | null) => void) {
  const stageRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const [engine, setEngine] = useState<GlobeEngine | null>(null)
  const [problem, setProblem] = useState<'unsupported' | 'failed' | null>(() =>
    supportsWebGL() ? null : 'unsupported',
  )
  const palette = palettes[useThemeMode().mode]
  const still = useReducedMotion()

  // The engine loads once; later changes of these reach it through the effects below.
  const latest = useRef({ palette, still, onPick })
  useEffect(() => {
    latest.current = { palette, still, onPick }
  }, [palette, still, onPick])

  const supported = problem !== 'unsupported'
  const countries = countryList
  useEffect(() => {
    if (!supported) return
    const loading = new AbortController()
    let created: GlobeEngine | null = null

    async function start() {
      const [{ GlobeEngine }, { loadCountries }] = await Promise.all([
        import('@/lib/globe/GlobeEngine'),
        import('@/lib/globe/atlas'),
      ])
      const index = await loadCountries(globeCodes, loading.signal)
      const [stage, overlay] = [stageRef.current, overlayRef.current]
      if (loading.signal.aborted || !stage || !overlay) return
      created = new GlobeEngine({
        stage,
        overlay,
        index,
        codes: globeCodes,
        homeCode,
        palette: latest.current.palette,
        still: latest.current.still,
        onPick: (code) => latest.current.onPick(code),
      })
      setEngine(created)
    }

    start().catch((error: unknown) => {
      if (loading.signal.aborted) return
      console.error('Globe:', error)
      setProblem('failed')
    })
    return () => {
      loading.abort()
      created?.dispose()
      setEngine(null)
    }
  }, [supported, countries])

  useEffect(() => engine?.setPalette(palette), [engine, palette])
  useEffect(() => engine?.setStill(still), [engine, still])

  const status: GlobeStatus = problem ?? (engine ? 'ready' : 'loading')
  return { stageRef, overlayRef, engine, status, still }
}
