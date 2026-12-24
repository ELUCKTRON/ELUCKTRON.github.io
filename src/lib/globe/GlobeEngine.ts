import { CameraRig, DISTANCE } from './CameraRig'
import { CountryFocus } from './CountryFocus'
import type { CountryIndex } from './countryIndex'
import { CountryPicker } from './CountryPicker'
import type { CountryLook } from './CountryStates'
import type { GlobeContents, GlobeEngineOptions } from './engineTypes'
import { FrameLoop } from './FrameLoop'
import { GlobeScene } from './GlobeScene'
import { GlobeView } from './GlobeView'
import { OverlayTracker } from './OverlayTracker'
import { limbRadius, LENS_RADIUS } from './lens'
import { hexToRgb, type GlobePalette, type Rgb } from './palette'
import { PointerControls } from './PointerControls'

const ALTITUDE = 0.035
const CLOSE_UP = 2.2
/** Degrees per second above which countries fly by: no hover, and a press only catches the globe. */
const FAST = 30

/** The globe without React: owns the loop, the input and the scene. Create, feed, dispose. */
export class GlobeEngine {
  private readonly index: CountryIndex
  private readonly view = new GlobeView()
  private readonly rig: CameraRig
  private readonly scene: GlobeScene
  private readonly picker: CountryPicker
  private readonly focus: CountryFocus
  private readonly overlay: OverlayTracker
  private readonly controls: PointerControls
  private readonly loop: FrameLoop
  private readonly resizer: ResizeObserver

  private palette: GlobePalette
  private contents: GlobeContents = { countries: [] }
  private playing = true
  /** The globe was spinning when it was pressed. */
  private caught = false

  constructor(options: GlobeEngineOptions) {
    const { stage, index, codes, palette } = options
    this.index = index
    this.palette = palette
    const home = this.shape(options.homeCode).centre
    // Home in the upper middle, so the countries around it are in view.
    this.rig = new CameraRig({ lat: home.lat * 0.75, lng: home.lng + 6 })
    this.scene = new GlobeScene({
      container: stage,
      view: this.view,
      index,
      tracked: new Set(codes.map((code) => this.shape(code).id)),
      home,
      homeAltitude: ALTITUDE,
    })
    this.scene.setPalette(palette)
    this.picker = new CountryPicker(index, this.view, ALTITUDE)
    this.focus = new CountryFocus(this.picker)
    this.loop = new FrameLoop(stage, (seconds) => this.advance(seconds))
    this.overlay = new OverlayTracker(
      options.overlay,
      this.view,
      (code) => index.find(code),
      this.loop.wake,
    )
    this.controls = this.listen(stage, options.onPick)
    this.resizer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (width === 0 || height === 0) return
      this.view.resize(width, height)
      this.scene.resize(width, height)
      // Setting the size clears the canvas: draw again before the browser paints.
      this.advance(0)
      this.loop.wake()
    })
    this.resizer.observe(stage)
    this.setStill(options.still)
  }

  /** For useSyncExternalStore: the country under the pointer, else the chosen one. */
  get subscribe() {
    return this.focus.subscribe
  }
  get getTarget() {
    return this.focus.getTarget
  }

  /** Morphs to another set of countries. Call after React has rendered the overlay for them. */
  show(contents: GlobeContents) {
    this.contents = contents
    const home = contents.arcsFrom === undefined ? undefined : this.shape(contents.arcsFrom)
    const entries = contents.countries.map(({ code, color }) => ({
      shape: this.shape(code),
      color: this.shade(color),
    }))
    const looks = new Map<number, CountryLook>()
    if (home) looks.set(home.id, { color: this.palette.home, altitude: ALTITUDE })
    for (const { shape, color } of entries) looks.set(shape.id, { color, altitude: ALTITUDE })
    const arcs = entries
      .filter(({ shape }) => shape !== home)
      .map(({ shape, color }) => ({ ...shape.centre, color }))
    this.picker.active = [...entries.map(({ shape }) => shape), ...(home ? [home] : [])]
    this.scene.show(looks, home ? arcs : null)
    this.overlay.refresh()
    this.loop.wake()
  }

  setPalette(palette: GlobePalette) {
    if (palette === this.palette) return
    this.palette = palette
    this.scene.setPalette(palette)
    this.show(this.contents)
  }

  /** Reduced motion: no spin, no drift, no pulses, camera and colours jump. */
  setStill(still: boolean) {
    this.rig.instant = still
    this.scene.setStill(still)
    this.setPlaying(this.playing)
  }

  /** Pauses or resumes the drift and the arc pulses. Pausing also stops a spin or a flight. */
  setPlaying(playing: boolean) {
    this.playing = playing
    this.rig.drifting = playing && !this.rig.instant
    if (!this.rig.drifting) this.rig.halt()
    this.loop.wake()
  }

  /** Marks a country; with `fly` the camera goes there. */
  pin(code: string | null, fly = false) {
    const shape = code === null ? undefined : this.index.find(code)
    this.focus.pinned = shape
    this.rig.parked = shape !== undefined
    if (shape && fly) {
      const back = Math.min(1, shape.radius / 30) * (DISTANCE.max - CLOSE_UP)
      this.rig.flyTo(shape.centre, CLOSE_UP + back)
    }
    this.loop.wake()
  }

  /** Factor above 1 moves away, below 1 moves closer. */
  zoom(factor: number) {
    this.rig.zoom(factor)
    this.loop.wake()
  }

  dispose() {
    this.loop.dispose()
    this.resizer.disconnect()
    this.controls.dispose()
    this.overlay.dispose()
    this.scene.dispose()
    this.focus.dispose()
  }

  private listen(stage: HTMLElement, onPick: GlobeEngineOptions['onPick']) {
    const point = (pointer: CountryFocus['pointer']) => {
      this.focus.pointer = pointer
      this.loop.wake()
    }
    return new PointerControls(stage, {
      onGrab: () => {
        this.caught = this.rig.speed > FAST
        this.rig.grab()
        this.loop.wake()
      },
      onDrag: (dx, dy, seconds) => {
        point(null)
        const degrees = this.view.degreesPerPixel
        const squeeze = Math.max(0.35, Math.cos((this.rig.lat * Math.PI) / 180))
        this.rig.drag((-dx * degrees) / squeeze, dy * degrees, seconds)
      },
      onRelease: (rested) => {
        this.rig.release(rested)
        this.loop.wake()
      },
      onHover: (x, y) => point({ x, y }),
      onLeave: () => point(null),
      onTap: (x, y, touch) => {
        this.rig.release(Infinity)
        if (!this.caught) onPick(this.focus.tap(x, y, touch))
        this.loop.wake()
      },
      onZoom: (factor) => this.zoom(factor),
      takesWheel: (x, y, factor) => {
        const half = stage.clientWidth / 2
        const radius = Math.min(LENS_RADIUS, limbRadius(this.rig.distance)) * half
        return Math.hypot(x - half, y - half) <= radius && this.rig.canZoom(factor)
      },
    })
  }

  private shape(code: string) {
    const shape = this.index.find(code)
    if (!shape) throw new Error(`No map shape for "${code}".`)
    return shape
  }

  private shade(hex: string): Rgb {
    const [r, g, b] = hexToRgb(hex)
    const { statusShade: by } = this.palette
    return [r * by, g * by, b * by]
  }

  /** One frame; true while there is more to animate. */
  private advance(seconds: number) {
    const moving = this.rig.step(seconds)
    this.view.follow(this.rig)
    this.focus.update(this.rig.speed < FAST)
    this.rig.held = this.focus.reading
    this.scene.states.hover(this.focus.shape?.id ?? 0)
    const animating = this.scene.step(seconds, this.playing)
    this.overlay.update(this.focus, (id) => this.scene.states.altitude(id))
    this.scene.render()
    return moving || animating
  }
}
