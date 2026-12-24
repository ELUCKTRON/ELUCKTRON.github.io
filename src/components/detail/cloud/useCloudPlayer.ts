import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '@/hooks/useMediaQuery'
import type { CloudPlayer } from '@/lib/pointcloud/reconstruction/CloudPlayer'
import { readDepthRamp } from '@/lib/pointcloud/palette'
import { assetUrl } from '@/utils/assets'

export type CloudStatus = 'loading' | 'ready' | 'failed'

/**
 * Runs the WebGL player on a canvas. The player's code and the points load when this mounts;
 * until then, and when either fails, the status tells the stage to show the drawing.
 */
export function useCloudPlayer(cloud: string, photoColors: boolean) {
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const still = useReducedMotion()
  const [player, setPlayer] = useState<CloudPlayer | null>(null)
  /** The scene on screen, or why there is none. */
  const [state, setState] = useState<{ cloud: string; status: CloudStatus }>()

  useEffect(() => {
    let current: CloudPlayer | undefined
    let gone = false
    const fail = () => setState({ cloud: '', status: 'failed' })
    import('@/lib/pointcloud/reconstruction/CloudPlayer')
      .then(({ CloudPlayer }) => {
        if (gone || !host.current || !canvas.current) return
        current = new CloudPlayer({
          host: host.current,
          canvas: canvas.current,
          ramp: readDepthRamp(host.current),
          still,
          onLost: fail,
        })
        setPlayer(current)
      })
      .catch(() => {
        if (!gone) fail()
      })
    return () => {
      gone = true
      current?.dispose()
      setPlayer(null)
    }
  }, [still])

  useEffect(() => {
    if (!player) return
    const loading = new AbortController()
    player
      .load(assetUrl(cloud), loading.signal)
      .then(() => setState({ cloud, status: 'ready' }))
      .catch(() => {
        if (!loading.signal.aborted) setState({ cloud: '', status: 'failed' })
      })
    return () => loading.abort()
  }, [player, cloud])

  useEffect(() => player?.setPhotoColors(photoColors), [player, photoColors])

  const status: CloudStatus =
    state?.status === 'failed' ? 'failed' : state?.cloud === cloud ? 'ready' : 'loading'
  return { host, canvas, status }
}
