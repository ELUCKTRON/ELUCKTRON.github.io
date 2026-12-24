import { useState } from 'react'
import AssetImage from '@/components/ui/AssetImage'
import { cn } from '@/lib/utils'
import type { CloudScene } from './types'
import CloudStage from './CloudStage'

interface ScenePickerProps {
  scenes: CloudScene[]
  index: number
  onChange: (index: number) => void
}

function ScenePicker({ scenes, index, onChange }: ScenePickerProps) {
  return (
    <div role="group" aria-label="Scene" className="flex flex-wrap justify-center gap-1">
      {scenes.map((scene, at) => (
        <button
          key={scene.cloud}
          type="button"
          aria-pressed={at === index}
          onClick={() => onChange(at)}
          className={cn(
            'rounded-full px-2.5 py-1.5 text-sm sm:px-3.5 font-medium text-foreground/80 transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
            at === index && 'bg-highlight/12 text-foreground ring-1 ring-highlight/70 ring-inset',
          )}
        >
          {scene.title}
        </button>
      ))}
    </div>
  )
}

/** Reconstructed scenes to turn by hand, next to one of the photos they were made from. */
export default function CloudViewer({ scenes }: { scenes: CloudScene[] }) {
  const [index, setIndex] = useState(0)
  const scene = scenes[index]

  return (
    <section aria-label="3D view" className="mt-10">
      {scenes.length > 1 && <ScenePicker scenes={scenes} index={index} onChange={setIndex} />}
      <div className="mt-4 grid items-center gap-4 md:grid-cols-[2fr_1fr]">
        <CloudStage scene={scene} />
        <figure>
          <AssetImage
            src={scene.photo}
            alt={scene.photoAlt}
            aspect="aspect-[4/3]"
            className="rounded-2xl"
          />
          <figcaption className="mt-2 text-center text-sm text-muted-foreground">
            The first photo of this scene
          </figcaption>
        </figure>
      </div>
      <p
        aria-live="polite"
        className="mx-auto mt-5 max-w-[65ch] text-center text-pretty text-muted-foreground"
      >
        {scene.caption}
      </p>
    </section>
  )
}
