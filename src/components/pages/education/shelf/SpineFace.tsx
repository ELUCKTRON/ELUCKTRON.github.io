import { cn } from '@/lib/utils'
import { BOOKMARK, GILT, STAR } from './wood'

/** Rounded back of the book: darker sides, light catching the left of the middle. */
const ROUNDING =
  'linear-gradient(90deg, oklch(0 0 0 / 0.38), oklch(1 0 0 / 0.16) 14%, transparent 30%, transparent 62%, oklch(0 0 0 / 0.34)), linear-gradient(180deg, oklch(1 0 0 / 0.1), transparent 22%)'

interface SpineFaceProps {
  title: string
  color: string
  done: boolean
  starred: boolean
  className?: string
}

/**
 * The printed back of a book. The same component stands on the shelf and flies to the middle of the
 * screen, so the two match exactly at the moment one replaces the other.
 */
export default function SpineFace({ title, color, done, starred, className }: SpineFaceProps) {
  const band = 'absolute inset-x-0 h-1.5 border-y border-[oklch(0.86_0.09_88/0.75)]'
  return (
    <span
      className={cn(
        'relative flex size-full items-center justify-center overflow-hidden rounded-t-[3px] rounded-b-[1px] border border-black/40',
        // Room for the gold bands, and for the star.
        starred ? 'pt-[1.375rem] pb-[2.625rem]' : 'py-[1.375rem]',
        className,
      )}
      style={{ background: `${ROUNDING}, ${color}` }}
    >
      <span aria-hidden="true" className={cn(band, 'top-2.5')} />
      <span aria-hidden="true" className={cn(band, 'bottom-2.5')} />
      {starred && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-5.5 mx-auto size-3.5"
          style={{ background: GILT, clipPath: STAR }}
        />
      )}
      {!done && (
        <span
          aria-hidden="true"
          className="absolute top-0 right-1.5 h-7 w-2"
          style={{ background: GILT, clipPath: BOOKMARK }}
        />
      )}
      <span className="max-h-full rotate-180 overflow-hidden text-center text-[0.8125rem] leading-4 font-medium text-balance wrap-anywhere text-white [writing-mode:vertical-rl]">
        {title}
      </span>
    </span>
  )
}
