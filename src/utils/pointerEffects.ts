import type { PointerEvent } from 'react'

/** Tells the `spotlight` class (theme.css) where the pointer is, in the element's own pixels. */
export function trackSpot(event: PointerEvent<HTMLElement>) {
  const element = event.currentTarget
  const box = element.getBoundingClientRect()
  element.style.setProperty('--spot-x', `${event.clientX - box.left}px`)
  element.style.setProperty('--spot-y', `${event.clientY - box.top}px`)
}

/**
 * Tells the `tilt` class (theme.css) inside the element which way to lean: -0.5 to 0.5 across it,
 * 0 in the middle. A mouse only: a finger would leave the cover leaning.
 */
export function trackTilt(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return
  const element = event.currentTarget
  const box = element.getBoundingClientRect()
  const across = (event.clientX - box.left) / box.width - 0.5
  const down = (event.clientY - box.top) / box.height - 0.5
  element.style.setProperty('--tilt-x', across.toFixed(3))
  element.style.setProperty('--tilt-y', down.toFixed(3))
}

/** The pointer left: the cover settles flat again. */
export function dropTilt(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.removeProperty('--tilt-x')
  event.currentTarget.style.removeProperty('--tilt-y')
}
