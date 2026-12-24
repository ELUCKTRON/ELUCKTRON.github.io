export interface PointerHandlers {
  /** First finger or button down. */
  onGrab(): void
  /** Pixels moved and seconds since the last move. */
  onDrag(dx: number, dy: number, seconds: number): void
  /**
   * Seconds the pointer had been resting, beyond the usual gap between two moves (longer on a busy
   * computer). Infinity when it was taken away or had pinched.
   */
  onRelease(rested: number): void
  onHover(x: number, y: number): void
  onLeave(): void
  onTap(x: number, y: number, touch: boolean): void
  /** Factor above 1 moves away from the globe. */
  onZoom(factor: number): void
  /** Whether a scroll that starts here should zoom; otherwise the page scrolls. */
  takesWheel(x: number, y: number, factor: number): boolean
}

const TAP_SLOP = 5
/** Wheel events closer together than this are one scroll. */
const SCROLL_GAP_MS = 220

/**
 * Mouse, touch and pen on one element. The wheel zooms when the scroll starts on the globe. One that
 * starts elsewhere keeps moving the page, also when the globe slides under the pointer. Vertical
 * swipes stay with the browser (`touch-action: pan-y`).
 */
export class PointerControls {
  private readonly element: HTMLElement
  private readonly handlers: PointerHandlers
  private readonly listeners = new AbortController()
  private readonly active = new Map<number, { x: number; y: number }>()
  private travelled = 0
  private lastMove = 0
  /** Seconds between the last two moves. */
  private moveGap = 0
  private pinched = false
  private lastWheel = -Infinity
  /** Who has the current scroll; null until its first event reaches the globe. */
  private scroll: 'globe' | 'page' | null = null

  constructor(element: HTMLElement, handlers: PointerHandlers) {
    this.element = element
    this.handlers = handlers
    element.style.touchAction = 'pan-y'
    const { signal } = this.listeners
    element.addEventListener('pointerdown', this.down, { signal })
    element.addEventListener('pointermove', this.move, { signal })
    element.addEventListener('pointerup', this.up, { signal })
    element.addEventListener('pointercancel', this.cancel, { signal })
    element.addEventListener('pointerleave', () => handlers.onLeave(), { signal })
    window.addEventListener('wheel', this.noteWheel, { signal, passive: true, capture: true })
    element.addEventListener('wheel', this.wheel, { signal, passive: false })
  }

  dispose() {
    this.listeners.abort()
    this.active.clear()
  }

  private position(event: MouseEvent) {
    const box = this.element.getBoundingClientRect()
    return { x: event.clientX - box.left, y: event.clientY - box.top }
  }

  private spread() {
    const [a, b] = [...this.active.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }

  private readonly down = (event: PointerEvent) => {
    if (event.button !== 0) return
    this.active.set(event.pointerId, this.position(event))
    this.element.setPointerCapture(event.pointerId)
    this.lastMove = event.timeStamp
    if (this.active.size === 1) {
      this.travelled = 0
      this.moveGap = 0
      this.pinched = false
      this.handlers.onGrab()
    } else {
      this.pinched = true
    }
  }

  private readonly move = (event: PointerEvent) => {
    const to = this.position(event)
    const from = this.active.get(event.pointerId)
    if (!from) {
      if (event.pointerType !== 'touch') this.handlers.onHover(to.x, to.y)
      return
    }
    // The button came up where this page could not see it, for example over a menu.
    if (event.pointerType === 'mouse' && event.buttons === 0) {
      this.cancel(event)
      return
    }
    if (this.active.size >= 2) {
      const before = this.spread()
      this.active.set(event.pointerId, to)
      this.handlers.onZoom(before / Math.max(this.spread(), 1))
      return
    }
    this.active.set(event.pointerId, to)
    const [dx, dy] = [to.x - from.x, to.y - from.y]
    this.travelled += Math.hypot(dx, dy)
    if (this.travelled < TAP_SLOP) return
    this.moveGap = (event.timeStamp - this.lastMove) / 1000
    this.handlers.onDrag(dx, dy, this.moveGap)
    this.lastMove = event.timeStamp
  }

  private readonly up = (event: PointerEvent) => {
    if (!this.active.delete(event.pointerId) || this.active.size > 0) return
    if (this.travelled < TAP_SLOP && !this.pinched) {
      const { x, y } = this.position(event)
      this.handlers.onTap(x, y, event.pointerType === 'touch')
      return
    }
    const still = (event.timeStamp - this.lastMove) / 1000
    this.handlers.onRelease(this.pinched ? Infinity : Math.max(0, still - this.moveGap))
  }

  private readonly cancel = (event: PointerEvent) => {
    if (this.active.delete(event.pointerId) && this.active.size === 0) {
      this.handlers.onRelease(Infinity)
    }
  }

  /** Sees every wheel event of the page first, to know where a scroll began. */
  private readonly noteWheel = (event: WheelEvent) => {
    if (event.timeStamp - this.lastWheel > SCROLL_GAP_MS) {
      this.scroll = this.element.contains(event.target as Node) ? null : 'page'
    }
    this.lastWheel = event.timeStamp
  }

  private readonly wheel = (event: WheelEvent) => {
    // Purely sideways: not a zoom, and it must not decide who gets the rest of the scroll.
    if (event.deltaY === 0) return
    const pixels = event.deltaMode === 0 ? event.deltaY : event.deltaY * 30
    const factor = Math.exp(Math.max(-120, Math.min(120, pixels)) * 0.0022)
    // Ctrl (and a pinch on a trackpad) is always taken, or the browser would zoom the whole page.
    if (!event.ctrlKey && !event.metaKey) {
      const { x, y } = this.position(event)
      this.scroll ??= this.handlers.takesWheel(x, y, factor) ? 'globe' : 'page'
      if (this.scroll === 'page') return
    }
    event.preventDefault()
    this.handlers.onZoom(factor)
  }
}
