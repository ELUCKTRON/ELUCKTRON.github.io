import { useState, type ReactNode } from 'react'
import ScanCover from './scan/ScanCover'
import { cn } from '@/lib/utils'
import { assetUrl } from '@/utils/assets'

interface AssetImageProps {
  /** Path inside public/assets/, as written in userdata.md. */
  src?: string
  alt: string
  className?: string
  /** Tailwind aspect class for the frame, e.g. "aspect-[4/5]". */
  aspect?: string
  /** Exact shape of the frame, e.g. "16/9"; wins over `aspect`. */
  ratio?: string
  /** Shown while the file does not exist; fills the frame. Default: a drawn scan. */
  fallback?: ReactNode
  /** The first large picture of a page: loaded at once instead of when it scrolls near. */
  priority?: boolean
}

/**
 * Image from public/assets/. Until the file exists the frame shows a drawn cover instead;
 * `npm run assets` lists the files that are still missing.
 */
export default function AssetImage({
  src,
  alt,
  className,
  aspect = 'aspect-[16/10]',
  ratio,
  fallback,
  priority = false,
}: AssetImageProps) {
  const [failedSrc, setFailedSrc] = useState<string>()
  const missing = !src || failedSrc === src

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-md border border-border bg-muted/40',
        aspect,
        className,
      )}
      style={ratio ? { aspectRatio: ratio } : undefined}
    >
      {missing ? (
        (fallback ?? <ScanCover seed={src ?? alt} />)
      ) : (
        <img
          src={assetUrl(src)}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          onError={() => setFailedSrc(src)}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </div>
  )
}
