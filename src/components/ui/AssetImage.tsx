import { useState } from 'react'
import { cn } from '@/lib/utils'
import { assetUrl } from '@/utils/assets'

interface AssetImageProps {
  /** Path inside public/assets/, as written in userdata.md. */
  src?: string
  alt: string
  className?: string
  /** Tailwind aspect class for the frame, e.g. "aspect-[4/5]". */
  aspect?: string
}

/**
 * Image from public/assets/. Until the file exists it shows a calm empty frame;
 * in development the frame names the file it is waiting for.
 */
export default function AssetImage({
  src,
  alt,
  className,
  aspect = 'aspect-[16/10]',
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
    >
      {missing ? (
        <div
          role="img"
          aria-label={alt}
          className="absolute inset-0 grid place-items-center bg-[repeating-linear-gradient(135deg,transparent_0_11px,color-mix(in_oklch,var(--border),transparent_40%)_11px_12px)] p-4"
        >
          {import.meta.env.DEV && (
            <span className="rounded-sm bg-background/80 px-2 py-1 text-center font-mono text-[11px] text-muted-foreground">
              assets/{src ?? '(no path set)'}
            </span>
          )}
        </div>
      ) : (
        <img
          src={assetUrl(src)}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(src)}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </div>
  )
}
