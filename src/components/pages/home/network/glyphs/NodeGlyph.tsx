import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { NetworkGlyph } from '@/types/portfolio'
import { learnedGlyphs } from './learnedGlyphs'
import { needGlyphs } from './needGlyphs'
import { startGlyphs } from './startGlyphs'

const GLYPHS: Record<NetworkGlyph, ReactNode> = { ...startGlyphs, ...learnedGlyphs, ...needGlyphs }

/** The small drawing of a node on its tile, in the current text colour. Moves while `live`. */
export default function NodeGlyph({ glyph, live }: { glyph: NetworkGlyph; live: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-live={live || undefined}
      className={cn(
        'grid size-9 shrink-0 place-items-center rounded-xl border bg-card transition-colors duration-300 lg:size-11',
        live ? 'border-current' : 'border-border',
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5.5 lg:size-6.5"
      >
        {GLYPHS[glyph]}
      </svg>
    </span>
  )
}
