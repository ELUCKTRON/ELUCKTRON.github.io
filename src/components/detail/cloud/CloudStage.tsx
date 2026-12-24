import { Move3d } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import type { CloudScene } from './types'
import { assetUrl } from '@/utils/assets'
import { useCloudPlayer } from './useCloudPlayer'

/** Near to far, the same ramp the points use. */
function DepthLegend() {
  return (
    <p className="flex items-center gap-2 text-xs text-muted-foreground">
      Near
      <span
        aria-hidden="true"
        className="h-1.5 w-20 rounded-full bg-[linear-gradient(90deg,var(--depth-1),var(--depth-2),var(--depth-3),var(--depth-4),var(--depth-5))]"
      />
      Far
    </p>
  )
}

interface ControlsProps {
  photoColors: boolean
  onToggle: () => void
}

function Controls({ photoColors, onToggle }: ControlsProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border px-4 py-2.5">
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Move3d aria-hidden="true" className="size-4" />
        Drag to turn
      </p>
      <div className="flex items-center gap-3">
        {!photoColors && <DepthLegend />}
        <button
          type="button"
          aria-pressed={photoColors}
          onClick={onToggle}
          className={cn(
            'rounded-full border border-border px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors hover:border-highlight focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
            photoColors && 'border-highlight bg-highlight/12',
          )}
        >
          Photo colours
        </button>
      </div>
    </div>
  )
}

/** The cloud itself. Always dark, in both themes: points need a dark ground to read as light. */
export default function CloudStage({
  scene,
  aspect = 'aspect-[4/3] sm:aspect-[16/10]',
}: {
  scene: CloudScene
  /** Tailwind classes for the shape of the picture. */
  aspect?: string
}) {
  const [photoColors, setPhotoColors] = useState(false)
  const { host, canvas, status } = useCloudPlayer(scene.cloud, photoColors)
  const live = status !== 'failed'

  return (
    <div className="dark overflow-hidden rounded-2xl border border-border bg-[oklch(0.155_0.036_264)] text-foreground">
      <div className={cn('relative', aspect)}>
        <img
          src={assetUrl(scene.drawing)}
          alt={live ? '' : `Point cloud: ${scene.title}`}
          className={cn(
            'absolute inset-0 size-full object-cover transition-opacity duration-500',
            status === 'ready' ? 'opacity-0' : live ? 'opacity-30' : 'opacity-100',
          )}
        />
        <div
          ref={host}
          role="application"
          aria-roledescription="3D view"
          aria-label={`Point cloud: ${scene.title}. Turn it with the arrow keys, Home goes back to the view of the photo.`}
          tabIndex={0}
          hidden={!live}
          className="absolute inset-0 cursor-grab touch-pan-y rounded-t-2xl select-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset active:cursor-grabbing"
        >
          <canvas
            ref={canvas}
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-0 size-full transition-opacity duration-500',
              status !== 'ready' && 'opacity-0',
            )}
          />
        </div>
      </div>
      {live && <Controls photoColors={photoColors} onToggle={() => setPhotoColors((on) => !on)} />}
    </div>
  )
}
