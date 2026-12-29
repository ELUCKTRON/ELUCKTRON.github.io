import { anchorFor, type LabelAnchor } from './anchors.ts'
import { viewProjection } from './camera.ts'
import { readPalette } from './palette.ts'
import { placeLabels } from './labels.ts'
import { PointCloudRenderer } from './PointCloudRenderer.ts'
import { ScanSource } from './ScanSource.ts'
import type { Segmentation } from './segment.ts'
import type { ScanReport } from './takeScan.ts'
import { momentAt, pickGuesses, settledAt } from './timeline.ts'
import type { Scan } from './types.ts'
import { COMPACT, DISTANCE, layoutView, poseAt, type Box, type View } from './view.ts'
import { watchHero, type Pull } from './watchHero.ts'

export interface ScanPlayerOptions {
  canvas: HTMLCanvasElement
  /** The hero: sets the canvas size and listens to the pointer. */
  host: HTMLElement
  /** Text the points must stay clear of, and the photo the scanner stands in for. */
  text: HTMLElement
  photo: HTMLElement
  /** The line at the bottom that says what was found. */
  caption: HTMLElement
  /** Its children are the labels, one per shape, in the order they were found. */
  labels: HTMLElement
  /** Draw the finished result once instead of animating. */
  still: boolean
  onScan: (scan: Scan, result: Segmentation) => void
  onDone: () => void
}

interface Show extends ScanReport {
  /** Per shape: the guesses shown while it is being searched. */
  guesses: number[][]
}

/** The largest step the clock takes, so a hiccup never skips part of the show. */
const MAX_STEP = 0.05

/** Runs the hero scan: owns the clock and the camera. React only starts and disposes it. */
export class ScanPlayer {
  private readonly options: ScanPlayerOptions
  private renderer: PointCloudRenderer
  private readonly source: ScanSource
  private readonly unwatch: () => void
  private show: Show | null = null
  private view: View | null = null
  private anchors: LabelAnchor[] = []
  private time = 0
  private last = 0
  private request = 0
  private onScreen = true
  private yielding = false
  private announced = false
  private readonly pull: Pull = { x: 0, y: 0 }
  private readonly eased: Pull = { x: 0, y: 0 }

  /** Throws when the browser has no WebGL. */
  constructor(options: ScanPlayerOptions) {
    this.options = options
    this.renderer = new PointCloudRenderer(options.canvas, readPalette())
    this.source = new ScanSource((report) => this.play(report))
    this.unwatch = watchHero(options, this.pull, {
      onResize: () => {
        // Resizing clears the canvas, so it is drawn again before the browser paints.
        this.layout()
        this.draw(0)
      },
      onScreen: (visible) => {
        this.onScreen = visible
        this.wake()
      },
      onYield: (busy) => {
        this.yielding = busy
        this.wake()
      },
      onTheme: () => {
        this.renderer.setPalette(readPalette())
        this.wake()
      },
      onChange: () => this.wake(),
      onRestore: () => this.restore(),
    })
  }

  /** Takes a new scan; the show starts as soon as it is ready. */
  start(seed: number) {
    const compact = this.options.host.clientWidth < COMPACT
    this.source.request(compact ? { seed, beams: 56, steps: 230 } : { seed, beams: 88, steps: 340 })
  }

  dispose() {
    cancelAnimationFrame(this.request)
    this.unwatch()
    this.source.dispose()
    this.renderer.dispose()
  }

  private play(report: ScanReport) {
    const { scan, result, patches } = report
    const guesses = result.shapes.map(({ candidates, best }) =>
      pickGuesses(candidates.length, best),
    )
    this.show = { ...report, guesses }
    this.renderer.setScan(scan, result, patches)
    this.time = this.options.still ? settledAt(result.shapes.length) : 0
    this.announced = false
    this.options.onScan(scan, result)
    this.layout()
    this.wake()
  }

  /** The browser took the GPU context away and gave it back: everything on it is new. */
  private restore() {
    this.renderer = new PointCloudRenderer(this.options.canvas, readPalette())
    if (this.show) this.renderer.setScan(this.show.scan, this.show.result, this.show.patches)
    this.layout()
    this.wake()
  }

  private layout() {
    const { host, text, photo, caption } = this.options
    const frame = host.getBoundingClientRect()
    if (!frame.width || !frame.height) return
    const box = (element: HTMLElement): Box => {
      const { left, top, width, height } = element.getBoundingClientRect()
      return { x: left - frame.left, y: top - frame.top, width, height }
    }
    const view = layoutView({
      width: frame.width,
      height: frame.height,
      photo: box(photo),
      text: box(text),
      caption: box(caption),
    })
    this.view = view
    this.renderer.resize(frame.width, frame.height)
    if (this.show) {
      const { scan, result, patches } = this.show
      this.anchors = result.shapes.map((shape, i) =>
        anchorFor(shape, scan, view.floorZ, view.wallSpot, patches[i]),
      )
    }
  }

  /** Asks for a frame if there is a reason to draw one. */
  private wake() {
    if (this.request || !this.onScreen || document.hidden) return
    // Once the show is over and another scene has its turn, frames are drawn on request only and
    // the clock stands.
    this.last = performance.now()
    this.request = requestAnimationFrame(this.tick)
  }

  private readonly tick = (now: number) => {
    this.request = 0
    const step = Math.min(MAX_STEP, Math.max(0, (now - this.last) / 1000))
    this.last = now
    // Another scene's turn stops the camera drift and the quiet sweep, never the show itself:
    // a scan stopped half-way stays grey until the visitor scrolls all the way back up.
    const resting = this.yielding && this.announced
    const moving = !this.options.still && !resting
    if (moving) this.time += step
    this.draw(step)
    if (!moving || !this.onScreen || document.hidden) return
    this.request = requestAnimationFrame(this.tick)
  }

  private draw(step: number) {
    const { show, view, pull, eased } = this
    if (!show || !view) return
    const { shapes } = show.result
    const moment = momentAt(this.time, shapes.length)

    const follow = 1 - Math.exp(-step * 4)
    eased.x += (pull.x - eased.x) * follow
    eased.y += (pull.y - eased.y) * follow
    const pose = poseAt(this.options.still ? 0 : this.time, eased.x, eased.y)
    const matrix = viewProjection(pose, view.lens)

    const { search } = moment
    const guess = search
      ? shapes[search.shape].candidates[show.guesses[search.shape][search.guess]]
      : null
    const { lens, dot, quiet, floor } = view
    this.renderer.draw({ matrix, lens, distance: DISTANCE, dot, quiet, floor, moment, guess })
    const { locks, counts } = moment
    placeLabels(this.options.labels.children, this.anchors, matrix, view, locks, counts)

    if (moment.done && !this.announced) {
      this.announced = true
      this.options.onDone()
    }
  }
}
