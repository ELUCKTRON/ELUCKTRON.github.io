import { CLOTH } from '../bookColors'
import { FOIL } from '../shelf/wood'

/**
 * Light on the front board, over the same cloth as the spine: the groove of the hinge beside the
 * spine, the lamp from the upper left, and the edges turning away.
 */
const LIGHT = [
  'linear-gradient(90deg, oklch(0 0 0 / 0.46), oklch(0 0 0 / 0.14) 2%, transparent 4.4%, oklch(0 0 0 / 0.34) 5%, oklch(1 0 0 / 0.13) 6.4%, transparent 9.5%, transparent 93%, oklch(0 0 0 / 0.3))',
  'linear-gradient(180deg, oklch(1 0 0 / 0.16) 0, transparent 5%, transparent 78%, oklch(0 0 0 / 0.22))',
  'linear-gradient(150deg, oklch(1 0 0 / 0.1), transparent 42%, oklch(0 0 0 / 0.24))',
].join(', ')

/** A gilt rule drawn with the gold of the spine. Gradients cannot round a border, tooling is square. */
const rule = (width: number) => ({ border: `${width}px solid`, borderImage: `${FOIL} 1` })

interface BookCoverProps {
  title: string
  shelfTitle: string
  color: string
}

/** Front of the closed book: used by the flying copy and by the reader, so they match exactly. */
export default function BookCover({ title, shelfTitle, color }: BookCoverProps) {
  return (
    <div
      className="flex size-full flex-col items-center justify-center overflow-hidden rounded-r-md rounded-l-sm border border-black/50 px-12 text-center text-white shadow-2xl [text-shadow:0_1px_1px_rgb(0_0_0/0.5)]"
      style={{ background: `${LIGHT}, ${CLOTH}, ${color}` }}
    >
      {/* The double rule of the spine, as a frame: thick outside, thin inside. */}
      <span
        aria-hidden="true"
        className="absolute inset-y-5 right-5 left-9 opacity-90"
        style={rule(2)}
      />
      <span
        aria-hidden="true"
        className="absolute inset-y-[1.625rem] right-[1.625rem] left-[2.625rem] opacity-90"
        style={rule(1)}
      />
      <p className="font-heading text-3xl leading-tight font-semibold text-balance wrap-anywhere">
        {title}
      </p>
      <span aria-hidden="true" className="mt-5 h-0.5 w-12" style={{ background: FOIL }} />
      <p className="mt-5 text-sm text-balance">{shelfTitle}</p>
    </div>
  )
}
