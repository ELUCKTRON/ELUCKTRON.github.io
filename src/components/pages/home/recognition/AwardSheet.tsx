import type { Certificate } from '@/types/portfolio'
import { assetUrl } from '@/utils/assets'

/**
 * The award itself as a small sheet of paper. Its height is fixed, so sheets of different shapes
 * line up. Decorative: the text beside it already says what it is for.
 */
export default function AwardSheet({ certificate }: { certificate: Certificate }) {
  return (
    <img
      src={assetUrl(certificate.image)}
      alt=""
      loading="lazy"
      decoding="async"
      style={{ aspectRatio: certificate.shape }}
      className="mt-6 h-40 w-auto rounded-sm bg-white shadow-xl ring-1 shadow-black/30 ring-black/10 sm:h-44 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:-translate-y-1 dark:brightness-90"
    />
  )
}
