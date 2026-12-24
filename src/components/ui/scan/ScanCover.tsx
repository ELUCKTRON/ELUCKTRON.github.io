import { memo, useMemo } from 'react'
import { cn } from '@/lib/utils'
import { placeObjects, SCAN_HEIGHT, SCAN_WIDTH, scanScene } from './scanScene'

const DEPTH_STROKES = [
  'stroke-depth-1',
  'stroke-depth-2',
  'stroke-depth-3',
  'stroke-depth-4',
  'stroke-depth-5',
]

interface ScanCoverProps {
  /** Text that decides the scene, e.g. the slug: the same project always looks the same. */
  seed: string
  /** Real facts drawn over the empty upper half. */
  title?: string
  labels?: string[]
  /** Bare ground with nothing on it. */
  empty?: boolean
}

/** Drawn cover for a project without an image: a LiDAR sweep in depth colours. Fills its parent. */
function ScanCover({ seed, title, labels = [], empty = false }: ScanCoverProps) {
  const { layers, frame } = useMemo(() => scanScene(empty ? [] : placeObjects(seed)), [seed, empty])
  const hasText = Boolean(title) || labels.length > 0
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-card">
      <svg
        viewBox={`0 0 ${SCAN_WIDTH} ${SCAN_HEIGHT}`}
        preserveAspectRatio="xMidYMax slice"
        className={cn(
          'absolute inset-0 size-full fill-none',
          // The far rings fade out behind the text, so dots never run through the words.
          hasText && 'mask-linear-0 mask-linear-from-55% mask-linear-to-72%',
        )}
      >
        {layers.map((path, index) => (
          <path
            key={DEPTH_STROKES[index]}
            d={path}
            strokeWidth={6}
            strokeLinecap="round"
            className={DEPTH_STROKES[index]}
          />
        ))}
        <path d={frame} strokeWidth={4} className="stroke-highlight" />
      </svg>
      {hasText && (
        <div className="absolute inset-x-0 top-[9%] px-6 text-center">
          {title && (
            <p className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              {title}
            </p>
          )}
          {labels.length > 0 && (
            <p className="mx-auto mt-1.5 line-clamp-1 max-w-3xl text-sm text-balance text-muted-foreground">
              {labels.join(', ')}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default memo(ScanCover)
