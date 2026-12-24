import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import AssetImage from '@/components/ui/AssetImage'
import type { Project } from '@/types/portfolio'
import LiveCloud from './LiveCloud'
import ScenePhoto from './ScenePhoto'

/** "25,322 points from 5 pairs of photos. ..." -> the number, and what it counts. */
function headlineNumber(caption: string) {
  const [, number, rest] = /^([\d,]+)\s+([^.]+)\./.exec(caption) ?? []
  return number ? { number, rest } : undefined
}

/** The dominant piece: its 3D scene when it has one, else its image, with one number and one line. */
export default function LeadPiece({ project }: { project: Project }) {
  const scene = project.clouds.at(0)
  const fact = scene && headlineNumber(scene.caption)

  return (
    <article>
      {scene ? (
        <LiveCloud scene={scene} />
      ) : (
        <AssetImage
          src={project.image}
          alt={project.imageAlt ?? project.title}
          aspect="aspect-[16/9] lg:aspect-[2.3/1]"
          className="rounded-2xl"
        />
      )}
      <div className="mx-auto mt-6 grid max-w-[69.5rem] items-center gap-x-8 lg:gap-x-12 gap-y-4 text-center md:grid-cols-[auto_1fr] md:text-left">
        {scene && fact && (
          <div className="flex items-center justify-center gap-5 md:justify-start">
            <ScenePhoto scene={scene} className="w-28 shrink-0 sm:w-36 lg:hidden" />
            <p className="text-left leading-tight">
              <span className="block font-heading text-5xl font-semibold tracking-tight max-[22rem]:text-4xl lg:text-7xl">
                {fact.number}
              </span>
              <span className="text-sm text-muted-foreground">{fact.rest}</span>
            </p>
          </div>
        )}
        <div className="md:border-l md:border-border md:pl-8 lg:pl-12">
          <h3 className="text-2xl text-balance sm:text-3xl">
            <Link
              to={`/projects/${project.slug}`}
              className="group rounded-sm focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              {project.title}
              <ArrowRight
                aria-hidden="true"
                className="ml-2 inline size-6 text-highlight transition-transform group-hover:translate-x-1"
              />
            </Link>
          </h3>
          <p className="mt-2 text-lg text-pretty text-muted-foreground">{project.oneLiner}</p>
        </div>
      </div>
    </article>
  )
}
