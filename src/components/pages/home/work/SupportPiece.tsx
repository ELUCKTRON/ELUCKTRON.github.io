import { Link } from 'react-router'
import AssetImage from '@/components/ui/AssetImage'
import type { Project } from '@/types/portfolio'
import { dropTilt, trackTilt } from '@/utils/pointerEffects'
import { ratioOf } from '@/utils/ratio'

/** A supporting piece: the cover without a frame, leaning toward the mouse, its name and one line. */
export default function SupportPiece({ project }: { project: Project }) {
  const ratio = project.imageRatio ?? '16/10'
  return (
    // Growing by its shape gives neighbours covers of the same height.
    <article
      onPointerMove={trackTilt}
      onPointerLeave={dropTilt}
      className="group relative min-w-0 md:basis-0"
      style={{ flexGrow: ratioOf(ratio) }}
    >
      <div className="tilt overflow-hidden rounded-xl">
        <AssetImage
          src={project.image}
          alt={project.imageAlt ?? project.title}
          ratio={ratio}
          className="rounded-xl transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </div>
      <h3 className="mt-4 text-xl text-balance sm:text-2xl">
        <Link
          to={`/projects/${project.slug}`}
          className="underline-offset-[6px] group-hover:underline group-hover:decoration-highlight after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-3 focus-visible:after:ring-ring"
        >
          {project.title}
        </Link>
      </h3>
      <p className="mt-1.5 text-pretty text-muted-foreground">{project.oneLiner}</p>
    </article>
  )
}
