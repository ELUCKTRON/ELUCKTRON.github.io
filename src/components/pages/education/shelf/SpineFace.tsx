import { cn } from '@/lib/utils'
import { CLOTH } from '../bookColors'
import { BOOKMARK, FOIL, STAR } from './wood'

/**
 * Light on the rounded back of a book, over its cloth: the head catches the lamp and the foot
 * stands in shade; the sides turn away, the left of the middle shines, and a groove runs along
 * each side where the cover hinges.
 */
const LIGHT = [
  'linear-gradient(180deg, oklch(1 0 0 / 0.3) 0, oklch(1 0 0 / 0.08) 3px, transparent 12%, transparent 80%, oklch(0 0 0 / 0.36))',
  'linear-gradient(90deg, transparent 4px, oklch(0 0 0 / 0.32) 4px, oklch(1 0 0 / 0.1) 5.5px, transparent 7px, transparent calc(100% - 7px), oklch(0 0 0 / 0.3) calc(100% - 5.5px), oklch(1 0 0 / 0.07) calc(100% - 4px), transparent calc(100% - 4px))',
  'linear-gradient(90deg, oklch(0 0 0 / 0.5), oklch(0 0 0 / 0.1) 9%, oklch(1 0 0 / 0.17) 24%, oklch(1 0 0 / 0.05) 38%, transparent 52%, oklch(0 0 0 / 0.16) 78%, oklch(0 0 0 / 0.52))',
].join(', ')

/** A gilt double rule: a thick line and a thin one, the thick one nearer the end of the spine. */
const RULES = {
  head: 'linear-gradient(180deg, #000 0 2px, transparent 2px 4px, #000 4px 5px)',
  foot: 'linear-gradient(0deg, #000 0 2px, transparent 2px 4px, #000 4px 5px)',
}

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
  const band = 'absolute inset-x-0 h-[5px] opacity-90'
  return (
    <span
      className={cn(
        'relative flex size-full items-center justify-center overflow-hidden rounded-t-[4px] rounded-b-[1px] border border-black/50',
        // Room for the gold bands, and for the star.
        starred ? 'pt-[1.375rem] pb-[2.625rem]' : 'py-[1.375rem]',
        className,
      )}
      style={{ background: `${LIGHT}, ${CLOTH}, ${color}` }}
    >
      <span
        aria-hidden="true"
        className={cn(band, 'top-2.5')}
        style={{ background: FOIL, maskImage: RULES.head }}
      />
      <span
        aria-hidden="true"
        className={cn(band, 'bottom-2.5')}
        style={{ background: FOIL, maskImage: RULES.foot }}
      />
      {starred && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-5.5 mx-auto size-3.5"
          style={{ background: FOIL, clipPath: STAR }}
        />
      )}
      {!done && (
        <span
          aria-hidden="true"
          className="absolute top-0 right-1.5 h-7 w-2"
          style={{ background: FOIL, clipPath: BOOKMARK }}
        />
      )}
      {/* Stamped into the cloth: a thin shade under each letter (the text is turned upside down). */}
      <span className="max-h-full rotate-180 overflow-hidden text-center text-[0.8125rem] leading-4 font-medium text-balance wrap-anywhere text-white [text-shadow:0_-1px_1px_rgb(0_0_0/0.5)] [writing-mode:vertical-rl]">
        {title}
      </span>
    </span>
  )
}
