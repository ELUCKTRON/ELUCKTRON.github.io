import { useRef, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { CLOTH } from '../bookColors'
import { INK, pageBackground, pageStack } from './paper'
import { useOverflows } from './useOverflows'

interface PaperPageProps {
  /** Name of the page for screen readers, once it is a scrolling region of its own. */
  label: string
  /** Side on which the page is bound. */
  fold: 'left' | 'right'
  /** Colour of the cover, which shows around the paper with its cloth. */
  cover: string
  children: ReactNode
}

/**
 * One side of the open book, filling its parent: the board of the cover, the edges of the pages and
 * the page on top. A long page scrolls, also with the arrow keys.
 */
export default function PaperPage({ label, fold, cover, children }: PaperPageProps) {
  const ref = useRef<HTMLDivElement>(null)
  const scrolls = useOverflows(ref)
  const left = fold === 'left'
  return (
    <div
      className={cn('absolute inset-0 py-1.5 shadow-2xl', left ? 'rounded-r-md' : 'rounded-l-md')}
      style={{ background: `${CLOTH}, ${cover}` }}
    >
      <div
        className={cn('size-full', left ? 'pr-3' : 'pl-3')}
        style={{ background: pageStack(fold) }}
      >
        <div
          ref={ref}
          {...(scrolls && { tabIndex: 0, role: 'region', 'aria-label': label })}
          className="size-full overflow-y-auto overscroll-contain p-7 outline-none focus-visible:ring-3 focus-visible:ring-current focus-visible:ring-inset sm:p-9"
          style={{ background: pageBackground(fold), color: INK }}
        >
          <div className="min-h-full">{children}</div>
        </div>
      </div>
    </div>
  )
}
