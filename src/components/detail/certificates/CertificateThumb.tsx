import { memo } from 'react'
import type { Certificate } from '@/types/portfolio'
import { assetUrl } from '@/utils/assets'
import { ratioOf } from '@/utils/ratio'

interface CertificateThumbProps {
  certificate: Certificate
  onOpen: (certificate: Certificate) => void
}

/** One certificate as a sheet of paper. Growing by its shape keeps a row at one height. */
function CertificateThumb({ certificate, onOpen }: CertificateThumbProps) {
  const ratio = ratioOf(certificate.shape)
  return (
    <li
      style={{ flex: `${ratio} 1 ${ratio * 10}rem` }}
      // Upright sheets stay two to a row on phones, so a last one never grows past the first.
      className={ratio < 1 ? 'max-w-[calc(50%-0.625rem)] sm:max-w-60' : 'max-w-lg'}
    >
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => onOpen(certificate)}
        className="group block w-full cursor-zoom-in rounded-md text-center focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:ring-offset-4 focus-visible:ring-offset-background focus-visible:outline-none"
      >
        <img
          src={assetUrl(certificate.image)}
          alt={certificate.alt}
          loading="lazy"
          decoding="async"
          style={{ aspectRatio: certificate.shape }}
          className="w-full rounded-md bg-white shadow-xl ring-1 shadow-black/30 ring-black/10 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:-translate-y-1"
        />
        <span className="mt-3 block text-sm text-balance text-muted-foreground transition-colors group-hover:text-foreground">
          {certificate.title}
        </span>
      </button>
    </li>
  )
}

export default memo(CertificateThumb)
