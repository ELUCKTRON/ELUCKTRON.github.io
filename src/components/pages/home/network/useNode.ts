import type { PointerEvent } from 'react'
import { useSelection, useSelectionValue } from './selection'

/** Whether a node is the selected one or on its path, and the events that select it. */
export function useNode(title: string) {
  const { preview, pin } = useSelection()
  const active = useSelectionValue((selection) => selection.current() === title)
  const on = useSelectionValue((selection) => selection.includes(title))
  const whole = useSelectionValue((selection) => selection.whole())
  return {
    active,
    on,
    whole,
    buttonProps: {
      type: 'button' as const,
      'aria-pressed': active,
      // Focus alone selects nothing: Tab must be able to pass the nodes on its way to the link.
      onClick: () => pin(title),
      // Only a mouse hovers: a finger that scrolls past must not change the selection.
      onPointerEnter: (event: PointerEvent) => {
        if (event.pointerType === 'mouse') preview(title)
      },
    },
  }
}
