import type { TimelineKind } from '@/types/portfolio'
import { DEPTH_STEPS } from '@/utils/depth'
import { HelixScene, type HelixColors, type HelixEvent } from './helixScene'
import { KIND_META, KIND_ORDER } from './kinds'

/** Radians per millisecond: one full turn takes about 24 seconds. */
const TURN_SPEED = (2 * Math.PI) / 24000
/** Radians per scrolled pixel: scrolling through time also turns the helix. */
const SCROLL_TURN = 0.004
/** Extra pixels drawn above and below the window, so quick scrolling finds a fresh helix. */
const OVERDRAW = 160
/** Longest step after a pause, in milliseconds. */
const MAX_STEP = 64
/** With `pauseOnScroll`: how long the page must stand still before the helix turns again. */
const SCROLL_REST = 150
/** With `pauseOnScroll`: shortest time between two drawings, about 30 a second on any screen. */
const CALM_FRAME = 29

function readColors(): HelixColors {
  const style = getComputedStyle(document.documentElement)
  const value = (token: string) => style.getPropertyValue(token).trim()
  return {
    ramp: Array.from({ length: DEPTH_STEPS }, (_, index) => value(`--depth-${index + 1}`)),
    rung: value('--foreground'),
    kinds: Object.fromEntries(
      KIND_ORDER.map((kind): [TimelineKind, string] => [kind, value(KIND_META[kind].token)]),
    ) as HelixColors['kinds'],
  }
}

/**
 * Runs a HelixScene on a canvas. The loop only runs while the canvas is on screen, the tab is
 * visible and motion is welcome; otherwise changes are drawn once, at rest.
 *
 * Phones scroll the page without waiting for scripts, so a helix redrawn on the way lags behind
 * the text. With `pauseOnScroll` it is drawn whole when scrolling starts and then stands still.
 */
export class HelixAnimator {
  private readonly canvas: HTMLCanvasElement
  private readonly ctx: CanvasRenderingContext2D
  private readonly scene: HelixScene
  private readonly observer: IntersectionObserver
  private width = 0
  private length = 0
  private turn = 0.6
  private last = 0
  private frame = 0
  private onScreen = false
  private reducedMotion = false
  private pauseOnScroll = false
  private scrolling = false
  private scrollTimer = 0

  constructor(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
    this.canvas = canvas
    this.ctx = ctx
    this.scene = new HelixScene(ctx, readColors())
    this.observer = new IntersectionObserver((entries) => {
      this.onScreen = entries.at(-1)?.isIntersecting ?? false
      this.refresh()
    })
    this.observer.observe(canvas)
    document.addEventListener('visibilitychange', this.refresh)
    // A still helix has no next frame: draw again once its font has arrived.
    void document.fonts.load("12px 'Martian Mono Variable'").then(() => this.drawAll())
  }

  update(events: HelixEvent[], width: number, length: number) {
    if (width !== this.width || length !== this.length) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      this.width = width
      this.length = length
      this.canvas.width = Math.round(width * dpr)
      this.canvas.height = Math.round(length * dpr)
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    this.scene.setEvents(events, width, length)
    this.drawAll()
  }

  setActive(id?: string) {
    this.scene.setActive(id)
    if (!this.frame) this.drawAll()
  }

  setReducedMotion(reduced: boolean) {
    this.reducedMotion = reduced
    this.refresh()
  }

  setPauseOnScroll(pause: boolean) {
    this.pauseOnScroll = pause
    this.endScroll()
    if (pause) window.addEventListener('scroll', this.onScroll, { passive: true })
    else window.removeEventListener('scroll', this.onScroll)
  }

  /** Reads the theme colours again. */
  recolor() {
    this.scene.setColors(readColors())
    this.drawAll()
  }

  dispose() {
    this.stop()
    this.observer.disconnect()
    document.removeEventListener('visibilitychange', this.refresh)
    window.removeEventListener('scroll', this.onScroll)
    clearTimeout(this.scrollTimer)
  }

  private readonly onScroll = () => {
    clearTimeout(this.scrollTimer)
    this.scrollTimer = window.setTimeout(this.endScroll, SCROLL_REST)
    if (this.scrolling) return
    this.scrolling = true
    this.refresh()
  }

  private readonly endScroll = () => {
    clearTimeout(this.scrollTimer)
    this.scrolling = false
    this.refresh()
  }

  private readonly refresh = () => {
    const run = this.onScreen && !document.hidden && !this.reducedMotion && !this.scrolling
    if (run && !this.frame) {
      this.last = performance.now()
      this.frame = requestAnimationFrame(this.tick)
    } else if (!run && this.frame) {
      this.stop()
      this.drawAll()
    }
  }

  private stop() {
    cancelAnimationFrame(this.frame)
    this.frame = 0
  }

  private readonly tick = (now: number) => {
    if (this.pauseOnScroll && now - this.last < CALM_FRAME) {
      this.frame = requestAnimationFrame(this.tick)
      return
    }
    const dt = Math.min(Math.max(now - this.last, 0), MAX_STEP)
    this.last = now
    this.turn += dt * TURN_SPEED
    this.scene.step(dt)
    // Only the part in the window is drawn, so the cost does not grow with the timeline.
    const { top } = this.canvas.getBoundingClientRect()
    const from = Math.max(0, -top - OVERDRAW)
    const to = Math.min(this.length, window.innerHeight - top + OVERDRAW)
    this.scene.draw(this.phase, from, to)
    this.frame = requestAnimationFrame(this.tick)
  }

  private get phase() {
    const still = this.reducedMotion || this.pauseOnScroll
    return this.turn + (still ? 0 : window.scrollY * SCROLL_TURN)
  }

  private drawAll() {
    if (!this.frame) this.scene.settle()
    this.scene.draw(this.phase, 0, this.length)
  }
}
