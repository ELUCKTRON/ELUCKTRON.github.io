import { viewProjection } from '../camera.ts'
import type { Rgb } from '../palette.ts'
import { CloudRenderer } from './CloudRenderer.ts'
import { decodeCloud, type Cloud } from './format.ts'
import { fitLens, Turntable } from './turntable.ts'
import { watchHand } from './watchHand.ts'

/** Seconds in which the points appear, in the order the photo pairs were joined. */
const BUILD = 2.2
/** Seconds of the change between depth and photo colours. */
const RECOLOR = 0.45

export interface CloudPlayerOptions {
  /** Receives the pointer and the keys; the canvas fills it. */
  host: HTMLElement
  canvas: HTMLCanvasElement
  ramp: Rgb[]
  /** Reduced motion: no idle turn, no build-up; it only moves when the visitor turns it. */
  still: boolean
  /** The browser took the graphics context away. */
  onLost: () => void
}

/** Shows one cloud at a time. The loop runs only while something moves on a visible screen. */
export class CloudPlayer {
  private readonly renderer: CloudRenderer
  private readonly hand: Turntable
  private readonly still: boolean
  private readonly host: HTMLElement
  private readonly stops: (() => void)[] = []
  private cloud: Cloud | null = null
  private visible = false
  private frame = 0
  private last = 0
  private built = 0
  private photo = 0
  private photoAim = 0

  /** Throws when the browser has no WebGL. */
  constructor({ host, canvas, ramp, still, onLost }: CloudPlayerOptions) {
    this.host = host
    this.still = still
    this.renderer = new CloudRenderer(canvas, ramp)
    this.hand = new Turntable(!still)

    const resize = new ResizeObserver(() => {
      this.renderer.resize(host.clientWidth, host.clientHeight)
      this.draw()
    })
    resize.observe(host)
    const screen = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting
      this.wake()
    })
    screen.observe(host)
    const onTab = () => this.wake()
    document.addEventListener('visibilitychange', onTab)
    canvas.addEventListener('webglcontextlost', onLost)
    this.stops.push(
      () => resize.disconnect(),
      () => screen.disconnect(),
      () => document.removeEventListener('visibilitychange', onTab),
      () => canvas.removeEventListener('webglcontextlost', onLost),
      watchHand(host, {
        onTurn: (yaw, tilt) => {
          this.hand.turn(yaw, tilt)
          if (still) this.draw()
        },
        onHold: (held) => this.hand.hold(held),
        onReset: () => {
          this.hand.reset()
          if (still) this.draw()
        },
      }),
    )
  }

  /** Loads a cloud file and shows it. */
  async load(url: string, signal: AbortSignal) {
    const response = await fetch(url, { signal })
    if (!response.ok) throw new Error(`${url}: ${response.status}`)
    const cloud = decodeCloud(await response.arrayBuffer())
    signal.throwIfAborted()
    this.cloud = cloud
    this.renderer.setCloud(cloud)
    this.hand.reset()
    this.built = this.still ? 1 : 0
    this.draw()
    this.wake()
  }

  setPhotoColors(on: boolean) {
    this.photoAim = on ? 1 : 0
    if (this.still || !this.cloud) {
      this.photo = this.photoAim
      this.draw()
    }
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    for (const stop of this.stops) stop()
    this.renderer.dispose()
  }

  private wake() {
    cancelAnimationFrame(this.frame)
    if (this.still || !this.cloud || !this.visible || document.hidden) return
    this.last = performance.now()
    this.frame = requestAnimationFrame(this.tick)
  }

  private readonly tick = (now: number) => {
    // The first frame can carry a time from just before wake(), hence the lower limit.
    const delta = Math.min(0.1, Math.max(0, (now - this.last) / 1000))
    this.last = now
    this.hand.step(delta)
    this.built = Math.min(1, this.built + delta / BUILD)
    const change = Math.min(Math.abs(this.photoAim - this.photo), delta / RECOLOR)
    this.photo += Math.sign(this.photoAim - this.photo) * change
    this.draw()
    this.frame = requestAnimationFrame(this.tick)
  }

  private draw() {
    const { cloud, host } = this
    if (!cloud || !host.clientWidth) return
    const pose = this.hand.pose(cloud.camera)
    const lens = fitLens(host.clientWidth, host.clientHeight, pose.distance, this.hand.turned)
    this.renderer.draw({
      matrix: viewProjection(pose, lens),
      lens,
      distance: pose.distance,
      count: Math.round(cloud.count * this.built),
      photo: this.photo,
    })
  }
}
