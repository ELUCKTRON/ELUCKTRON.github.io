import { useCallback, useState } from 'react'
import type { Certificate } from '@/types/portfolio'
import CertificateDialog from './CertificateDialog'
import CertificateThumb from './CertificateThumb'

/** The certificates of an event, side by side at one height; a click opens one large. */
export default function CertificateGallery({ certificates }: { certificates: Certificate[] }) {
  const [open, setOpen] = useState<Certificate>()
  const close = useCallback(() => setOpen(undefined), [])
  if (certificates.length === 0) return null

  return (
    <section aria-labelledby="certificates-title" className="mt-14">
      <h2 id="certificates-title" className="text-center text-2xl">
        Certificates
      </h2>
      <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-7">
        {certificates.map((certificate) => (
          <CertificateThumb key={certificate.image} certificate={certificate} onOpen={setOpen} />
        ))}
      </ul>
      {open && <CertificateDialog certificate={open} onClose={close} />}
    </section>
  )
}
