import type { ReactNode } from 'react'
import { network } from '@/data/networkData'
import type { NetworkGlyph } from '@/types/portfolio'
import { toneColor } from '../layers'
import { useSelectionValue } from '../selection'

interface RobotPartProps {
  /** The glyph of the need this part stands for. */
  glyph: NetworkGlyph
  children: ReactNode
}

/** A part of the robot in the colour of its need: bright while a path leads to it. */
export default function RobotPart({ glyph, children }: RobotPartProps) {
  const need = network.needs.find((node) => node.glyph === glyph)
  const title = need?.title ?? ''
  const on = useSelectionValue((selection) => selection.includes(title))
  const whole = useSelectionValue((selection) => selection.whole())
  const tone = toneColor(need && network.tone(title))
  return (
    <g
      data-live={(on && !whole) || undefined}
      // Dimmed by colour: with opacity, the parts behind would shine through.
      style={{ color: on ? tone : `color-mix(in oklab, ${tone} 38%, var(--card))` }}
      stroke="currentColor"
      className="transition-colors duration-300"
    >
      {children}
    </g>
  )
}
