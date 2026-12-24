/**
 * Runs `onFrame` while it returns true, and only while the element is on screen and the tab is
 * visible. Asleep it costs nothing; `wake` starts it again.
 */
export class FrameLoop {
  private readonly onFrame: (seconds: number) => boolean
  private readonly cleanUp = new AbortController()
  private readonly sight: IntersectionObserver
  private onScreen = false
  private frame = 0
  private last = 0

  constructor(element: HTMLElement, onFrame: (seconds: number) => boolean) {
    this.onFrame = onFrame
    this.sight = new IntersectionObserver((entries) => {
      this.onScreen = entries[entries.length - 1].isIntersecting
      this.wake()
    })
    this.sight.observe(element)
    document.addEventListener('visibilitychange', this.wake, { signal: this.cleanUp.signal })
  }

  readonly wake = () => {
    if (this.frame || !this.visible || this.cleanUp.signal.aborted) return
    this.last = performance.now()
    this.frame = requestAnimationFrame(this.tick)
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.cleanUp.abort()
    this.sight.disconnect()
  }

  private get visible() {
    return this.onScreen && !document.hidden
  }

  private readonly tick = (now: number) => {
    // Long gaps (a busy page) must not make the motion jump.
    const seconds = Math.min(0.05, Math.max(0, (now - this.last) / 1000))
    this.last = now
    const more = this.onFrame(seconds)
    this.frame = more && this.visible ? requestAnimationFrame(this.tick) : 0
  }
}
