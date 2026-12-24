import { useLayoutEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { assetUrl } from '@/utils/assets'

interface EventPictureProps {
  src?: string
  alt?: string
  className?: string
  /** Called once the picture takes up space. */
  onReady?: () => void
}

/** Picture of an event. Takes no space until it has loaded, so a missing file leaves no hole. */
export default function EventPicture({ src, alt = '', className, onReady }: EventPictureProps) {
  const [readySrc, setReadySrc] = useState<string>()
  const ready = Boolean(src) && readySrc === src

  // After the commit that shows the picture, so the caller measures its real height.
  useLayoutEffect(() => {
    if (ready) onReady?.()
  }, [ready, onReady])

  if (!src) return null

  return (
    <img
      src={assetUrl(src)}
      alt={alt}
      decoding="async"
      onLoad={() => setReadySrc(src)}
      className={cn('object-cover', className, !ready && 'hidden')}
    />
  )
}
