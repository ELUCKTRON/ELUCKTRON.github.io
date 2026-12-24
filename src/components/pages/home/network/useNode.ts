import type { PointerEvent } from 'react'
import { useSelection, useSelectionValue } from './selection'

/** Whether a node is the selected one or on its path, and the events that select it. */
export function useNode(title: string) {
  const { select } = useSelection()
  const active = useSelectionValue((selection) => selection.current() === title)
  const on = useSelectionValue((selection) => selection.includes(title))
  const whole = useSelectionValue((selection) => selection.whole())
  const choose = () => select(title)
  return {
    active,
    on,
    whole,
    buttonProps: {
      type: 'button' as const,
      'aria-pressed': active,
      onClick: choose,
      onFocus: choose,
      // Only a mouse hovers: a finger that scrolls past must not change the selection.
      onPointerEnter: (event: PointerEvent) => {
        if (event.pointerType === 'mouse') choose()
      },
    },
  }
}
