import type { RefObject } from 'react'
import AssetImage from '@/components/ui/AssetImage'
import { profile } from '@/data/profileData'

const CORNERS = [
  '-top-2 -left-2 rounded-tl-lg border-t-2 border-l-2',
  '-top-2 -right-2 rounded-tr-lg border-t-2 border-r-2',
  '-bottom-2 -left-2 rounded-bl-lg border-b-2 border-l-2',
  '-right-2 -bottom-2 rounded-br-lg border-r-2 border-b-2',
]

/** The portrait, marked like a detection. The scanner's beams start behind it. */
export default function PhotoCard({ ref }: { ref: RefObject<HTMLDivElement | null> }) {
  return (
    <div
      ref={ref}
      className="glass-panel relative w-34 rounded-2xl p-1.5 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-700 motion-safe:fill-mode-both sm:w-44"
    >
      {CORNERS.map((corner) => (
        <span
          key={corner}
          aria-hidden="true"
          className={`absolute size-5 border-highlight ${corner}`}
        />
      ))}
      {/* Zoomed in on the upper body: at this size the full photo is mostly street. */}
      <AssetImage
        src={profile.photo}
        alt={profile.photoAlt ?? profile.name}
        aspect="aspect-[4/5]"
        className="rounded-xl [&_img]:origin-[21%_4%] [&_img]:scale-150"
      />
      <p className="absolute inset-x-2.5 bottom-2.5 rounded-md bg-background/80 py-0.5 text-center text-[11px] whitespace-nowrap sm:inset-x-3 sm:bottom-3 sm:text-xs">
        {profile.location}
      </p>
    </div>
  )
}
