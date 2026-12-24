/** Radians per pixel dragged and per arrow key. */
const PER_PIXEL = 0.007
const PER_KEY = 0.12

const KEYS: Record<string, [yaw: number, tilt: number]> = {
  ArrowLeft: [-PER_KEY, 0],
  ArrowRight: [PER_KEY, 0],
  ArrowUp: [0, PER_KEY],
  ArrowDown: [0, -PER_KEY],
}

export interface Hand {
  onTurn: (yaw: number, tilt: number) => void
  onHold: (held: boolean) => void
  onReset: () => void
}

/**
 * Dragging and arrow keys on `host`. On touch screens `touch-action: pan-y` leaves up and down to
 * the page, so scrolling over the cloud keeps working; only sideways moves turn it.
 */
export function watchHand(host: HTMLElement, { onTurn, onHold, onReset }: Hand) {
  const events = new AbortController()
  const { signal } = events
  let last: { id: number; x: number; y: number } | null = null

  const release = () => {
    last = null
    onHold(false)
  }
  host.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button !== 0) return
      last = { id: event.pointerId, x: event.clientX, y: event.clientY }
      host.setPointerCapture(event.pointerId)
      onHold(true)
    },
    { signal },
  )
  host.addEventListener(
    'pointermove',
    (event) => {
      if (last?.id !== event.pointerId) return
      const [dx, dy] = [event.clientX - last.x, event.clientY - last.y]
      last = { id: event.pointerId, x: event.clientX, y: event.clientY }
      onTurn(-dx * PER_PIXEL, event.pointerType === 'touch' ? 0 : dy * PER_PIXEL)
    },
    { signal },
  )
  host.addEventListener('pointerup', release, { signal })
  host.addEventListener('pointercancel', release, { signal })
  host.addEventListener(
    'keydown',
    (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (event.key === 'Home') onReset()
      else if (KEYS[event.key]) onTurn(...KEYS[event.key])
      else return
      event.preventDefault()
    },
    { signal },
  )
  return () => events.abort()
}
