import { offsetWithin } from './offsetWithin'

/** Space between the locked element and the corner marks. */
const MARGIN = 5
/** The frame starts this much larger, then closes in on its first target. */
const REACH = 22

/**
 * Moves one detection frame between the [data-detect] elements inside `root`: the one under the
 * pointer, the one with keyboard focus, or on touch screens the one crossing the middle of the
 * screen. It writes CSS variables on the overlay only, so nothing in React re-renders.
 */
export class DetectionLock {
  private readonly root: HTMLElement
  private readonly overlay: HTMLElement
  private readonly label: HTMLElement
  private readonly listeners = new AbortController()
  private readonly resize: ResizeObserver
  private readonly middle?: IntersectionObserver
  private target: HTMLElement | null = null

  constructor(root: HTMLElement, overlay: HTMLElement, label: HTMLElement) {
    this.root = root
    this.overlay = overlay
    this.label = label

    const { signal } = this.listeners
    root.addEventListener('pointerover', this.onPointer, { signal })
    root.addEventListener('pointerleave', this.onLeave, { signal })
    root.addEventListener('focusin', this.onFocus, { signal })
    root.addEventListener('focusout', this.onLeave, { signal })

    this.resize = new ResizeObserver(() => this.refresh())
    this.resize.observe(root)

    if (window.matchMedia('(hover: none)').matches) {
      this.middle = new IntersectionObserver(this.onMiddle, { rootMargin: '-40% 0px -45% 0px' })
    }
    this.watch()
  }

  /** Call after the list changed: follows the target to its new place, or lets go of it. */
  watch() {
    if (this.middle) {
      this.middle.disconnect()
      for (const item of this.root.querySelectorAll('[data-detect]')) this.middle.observe(item)
    }
    this.refresh()
  }

  destroy() {
    this.listeners.abort()
    this.resize.disconnect()
    this.middle?.disconnect()
  }

  private readonly onPointer = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    const item = this.find(event.target)
    if (item) this.lock(item)
  }

  private readonly onFocus = (event: FocusEvent) => {
    if (event.target instanceof Element && event.target.matches(':focus-visible')) {
      const item = this.find(event.target)
      if (item) this.lock(item)
    }
  }

  private readonly onLeave = () => {
    if (!this.middle) this.release()
  }

  private readonly onMiddle = (entries: IntersectionObserverEntry[]) => {
    const entry = entries.find((item) => item.isIntersecting)
    if (entry) this.lock(entry.target as HTMLElement)
  }

  private find(from: EventTarget | null) {
    return from instanceof Element ? from.closest<HTMLElement>('[data-detect]') : null
  }

  private lock(item: HTMLElement) {
    if (item === this.target) return
    const first = this.target === null
    this.target = item
    this.label.textContent = item.dataset.detect ?? ''
    if (first) {
      this.place(item, REACH, true)
      // Applies the large frame before the transition to the tight one starts.
      void this.overlay.offsetWidth
    }
    this.place(item, MARGIN, false)
    this.overlay.dataset.locked = ''
  }

  private release() {
    this.target = null
    delete this.overlay.dataset.locked
  }

  private refresh() {
    if (!this.target) return
    if (this.root.contains(this.target)) this.place(this.target, MARGIN, false)
    else this.release()
  }

  private place(item: HTMLElement, margin: number, instant: boolean) {
    const { x, y } = offsetWithin(this.root, item)
    const { style } = this.overlay
    this.overlay.toggleAttribute('data-instant', instant)
    style.setProperty('--left', `${x - margin}px`)
    style.setProperty('--top', `${y - margin}px`)
    style.setProperty('--right', `${x + item.offsetWidth + margin}px`)
    style.setProperty('--bottom', `${y + item.offsetHeight + margin}px`)
  }
}
