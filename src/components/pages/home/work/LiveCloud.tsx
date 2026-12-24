import { lazy, Suspense, useRef } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import type { Project } from '@/types/portfolio'
import { assetUrl } from '@/utils/assets'
import ScenePhoto from './ScenePhoto'
import { useNearViewport, useSceneTurn } from './useNearViewport'

const CloudStage = lazy(() => import('@/components/detail/cloud/CloudStage'))

/** Low and wide on large screens: the piece fills the page without filling the window. */
const SHAPE = 'w-full aspect-[4/3] sm:aspect-[16/9] lg:aspect-[2.3/1] max-h-[78svh]'

/** The drawing of the cloud, in the same shape: before the 3D view loads, or instead of it. */
function CloudDrawing({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-[oklch(0.155_0.036_264)] pb-12">
      <div className={`relative ${SHAPE}`}>
        <img
          src={assetUrl(src)}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover opacity-30"
        />
      </div>
    </div>
  )
}

interface LiveCloudProps {
  scene: Project['clouds'][number]
}

/** The point cloud to turn by hand, with one of its photos in the corner. Loads when it is close; paper shows only the photo. */
export default function LiveCloud({ scene }: LiveCloudProps) {
  const box = useRef<HTMLDivElement>(null)
  const near = useNearViewport(box)
  useSceneTurn(box)
  const drawing = <CloudDrawing src={scene.drawing} alt={`Point cloud: ${scene.title}`} />

  return (
    <div ref={box} className="relative print:hidden">
      {near ? (
        <ErrorBoundary fallback={drawing}>
          <Suspense fallback={drawing}>
            <CloudStage scene={scene} aspect={SHAPE} />
          </Suspense>
        </ErrorBoundary>
      ) : (
        drawing
      )}
      {/* Wide screens leave room beside the cloud; on narrow ones the photo sits by the number. */}
      <ScenePhoto
        scene={scene}
        className="dark pointer-events-none absolute top-5 left-5 hidden w-44 text-foreground lg:block xl:w-52"
      />
    </div>
  )
}
