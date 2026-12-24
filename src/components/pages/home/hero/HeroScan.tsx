import { lazy, Suspense, useEffect, useState } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { whenIdle } from '../whenIdle'
import type { ScanLayerProps } from './ScanLayer'

const ScanLayer = lazy(() => import('./ScanLayer'))

/** Loads the scan once the text is on screen. If it cannot load, the hero is simply still. */
export default function HeroScan(props: ScanLayerProps) {
  const [ready, setReady] = useState(false)

  useEffect(() => whenIdle(() => setReady(true)), [])

  if (!ready) return null
  return (
    <ErrorBoundary fallback={null}>
      <Suspense fallback={null}>
        <ScanLayer {...props} />
      </Suspense>
    </ErrorBoundary>
  )
}
