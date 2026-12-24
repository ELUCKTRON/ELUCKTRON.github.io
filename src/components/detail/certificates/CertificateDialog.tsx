import { X } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'
import { useScrollLock } from '@/hooks/useScrollLock'
import type { Certificate } from '@/types/portfolio'
import { assetUrl } from '@/utils/assets'
import { ratioOf } from '@/utils/ratio'

interface CertificateDialogProps {
  certificate: Certificate
  onClose: () => void
}

/** One certificate large. The native dialog traps focus, closes on Escape and returns focus. */
export default function CertificateDialog({ certificate, onClose }: CertificateDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  useScrollLock()
  // A layout effect closes the dialog while it is still on the page, which returns the focus.
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={certificate.title}
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="m-auto max-h-none max-w-none overflow-visible bg-transparent p-0 text-white backdrop:bg-black/80 backdrop:backdrop-blur-sm motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in motion-safe:zoom-in-95"
    >
      {/* The line above keeps a readable width when the sheet is narrow (a phone on its side). */}
      <figure className="flex min-w-[min(94vw,20rem)] flex-col items-center">
        <div className="flex w-full items-center justify-between gap-4 pb-3">
          <figcaption className="text-sm text-balance">
            {certificate.title}
            <span className="block text-white/70">Signatures are blurred on this copy.</span>
          </figcaption>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-11 shrink-0 place-items-center rounded-full border border-white/40 bg-black/50 hover:bg-black/80 focus-visible:ring-3 focus-visible:ring-white/70 focus-visible:outline-none"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>
        <img
          src={assetUrl(certificate.image)}
          alt={certificate.alt}
          style={{
            aspectRatio: certificate.shape,
            // 6rem: the line above and some air.
            width: `min(94vw, ${ratioOf(certificate.shape)} * (100dvh - 6rem))`,
          }}
          className="rounded-md bg-white"
        />
      </figure>
    </dialog>
  )
}
