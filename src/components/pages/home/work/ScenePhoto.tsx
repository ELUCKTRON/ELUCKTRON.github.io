import type { Project } from '@/types/portfolio'
import { assetUrl } from '@/utils/assets'

interface ScenePhotoProps {
  scene: Project['clouds'][number]
  className?: string
}

/** One of the photos the cloud was made from, to compare the two. */
export default function ScenePhoto({ scene, className }: ScenePhotoProps) {
  return (
    <figure className={className}>
      <img
        src={assetUrl(scene.photo)}
        alt={scene.photoAlt}
        loading="lazy"
        decoding="async"
        className="aspect-[4/3] w-full rounded-lg border border-foreground/25 object-cover"
      />
      <figcaption className="mt-1.5 text-xs text-muted-foreground">One of the photos</figcaption>
    </figure>
  )
}
