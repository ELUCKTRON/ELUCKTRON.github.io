import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { useReducedMotion } from '@/hooks/useMediaQuery'
import { ScanPlayer } from '@/lib/pointcloud/ScanPlayer'
import type { ModelKind } from '@/lib/pointcloud/types'

export interface FoundShape {
  kind: ModelKind
  inliers: number
  /** Metres; only for spheres. */
  radius?: number
}

export interface ScanSummary {
  points: number
  unassigned: number
  shapes: FoundShape[]
}

export interface ScanElements {
  host: RefObject<HTMLElement | null>
  text: RefObject<HTMLElement | null>
  photo: RefObject<HTMLElement | null>
}

/** Seeds 1 to 200 were checked: RANSAC finds all four shapes in every one of them. */
const SEEDS = 200

/** Runs the scan on a canvas. React state changes only when a scan starts and when it ends. */
export function useScanPlayer({ host, text, photo }: ScanElements) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const labels = useRef<HTMLUListElement>(null)
  const caption = useRef<HTMLDivElement>(null)
  const player = useRef<ScanPlayer>(null)
  const seed = useRef(1)
  const still = useReducedMotion()
  const [summary, setSummary] = useState<ScanSummary | null>(null)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const own = { canvas: canvas.current, labels: labels.current, caption: caption.current }
    const page = { host: host.current, text: text.current, photo: photo.current }
    if (!own.canvas || !own.labels || !own.caption) return
    if (!page.host || !page.text || !page.photo) return
    let current: ScanPlayer
    try {
      current = new ScanPlayer({
        canvas: own.canvas,
        labels: own.labels,
        caption: own.caption,
        host: page.host,
        text: page.text,
        photo: page.photo,
        still,
        onScan: (scan, { shapes, unassigned }) => {
          setDone(false)
          setSummary({
            points: scan.count,
            unassigned,
            shapes: shapes.map(({ model, inliers }) => ({
              kind: model.kind,
              inliers: inliers.length,
              radius: model.kind === 'sphere' ? model.params[3] : undefined,
            })),
          })
        },
        onDone: () => setDone(true),
      })
    } catch (error) {
      // No WebGL: the hero stays as it is, without a scan.
      console.warn(error)
      return
    }
    player.current = current
    current.start(seed.current)
    return () => {
      player.current = null
      current.dispose()
    }
  }, [host, text, photo, still])

  const scanAgain = useCallback(() => {
    seed.current = (seed.current % SEEDS) + 1
    player.current?.start(seed.current)
  }, [])

  return { canvas, labels, caption, summary, done, scanAgain }
}
