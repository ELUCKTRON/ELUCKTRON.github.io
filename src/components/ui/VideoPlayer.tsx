import { Play } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { assetUrl } from '@/utils/assets'
import AssetImage from './AssetImage'

interface VideoPlayerProps {
  /** Path inside public/assets/ (.mp4/.webm). */
  src: string
  /** Thumbnail shown before playing (path inside public/assets/). */
  poster?: string
  title: string
  className?: string
  /** Shown instead of a missing poster; fills the frame. */
  fallback?: ReactNode
}

/**
 * Shows a thumbnail with a play button; nothing of the video loads before the visitor clicks.
 * Only our own files: a player of another site would show it the visitor's IP address.
 */
export default function VideoPlayer({ src, poster, title, className, fallback }: VideoPlayerProps) {
  const [playing, setPlaying] = useState(false)

  return (
    <div
      className={cn(
        'relative aspect-video overflow-hidden rounded-2xl border border-border bg-black',
        className,
      )}
    >
      {playing ? (
        <video
          src={assetUrl(src)}
          poster={poster ? assetUrl(poster) : undefined}
          preload="none"
          controls
          autoPlay
          playsInline
          className="absolute inset-0 size-full bg-black object-contain"
        >
          <track kind="captions" />
        </video>
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play the video: ${title}`}
          className="group absolute inset-0 size-full focus-visible:outline-none"
        >
          <AssetImage
            src={poster}
            alt=""
            aspect=""
            fallback={fallback}
            className="absolute inset-0 rounded-none border-0 transition-transform duration-500 group-hover:scale-[1.02]"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/10"
          />
          <span
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-white ring-2 ring-highlight backdrop-blur-sm transition-transform duration-200 group-hover:scale-110 group-focus-visible:ring-4"
          >
            <Play className="ml-1 size-8 fill-current" />
          </span>
        </button>
      )}
    </div>
  )
}
