import { Scene, WebGLRenderer, type BufferGeometry, type Material, type Object3D } from 'three'
import type { CountryIndex } from './countryIndex'
import { CountryStates, type CountryLook } from './CountryStates'
import type { GlobeView } from './GlobeView'
import { ArcsLayer, type ArcTarget } from './layers/ArcsLayer'
import { createBordersLayer } from './layers/bordersLayer'
import { createDotsLayer } from './layers/dotsLayer'
import { createSphereLayer } from './layers/sphereLayer'
import { applyPalette, createUniforms, type GlobeUniforms } from './layers/uniforms'
import type { GlobePalette } from './palette'
import type { LatLng } from './geo'

const MAX_PIXEL_RATIO = 2
const REVEAL_SECONDS = 1.9

export interface SceneOptions {
  container: HTMLElement
  view: GlobeView
  index: CountryIndex
  /** Raster ids of every country a mode may switch on. */
  tracked: ReadonlySet<number>
  home: LatLng
  homeAltitude: number
}

/** Everything on the GPU: renderer, layers and shared uniforms. Draws only when asked to. */
export class GlobeScene {
  readonly states = new CountryStates()
  private readonly renderer: WebGLRenderer
  private readonly scene = new Scene()
  private readonly uniforms: GlobeUniforms
  private readonly arcs: ArcsLayer
  private readonly view: GlobeView
  private still = false

  constructor({ container, view, index, tracked, home, homeAltitude }: SceneOptions) {
    this.view = view
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true })
    // Its own canvas, so a second mount (StrictMode) never meets a lost context.
    const canvas = this.renderer.domElement
    canvas.style.cssText = 'display:block;width:100%;height:100%'
    container.append(canvas)

    this.uniforms = createUniforms(index.raster, this.states)
    this.arcs = new ArcsLayer(this.uniforms, home, homeAltitude)
    this.scene.add(
      ...createSphereLayer(this.uniforms),
      ...createBordersLayer(this.uniforms, index, tracked),
      createDotsLayer(this.uniforms, index, tracked),
      this.arcs.group,
    )
    this.scene.traverse((object) => (object.frustumCulled = false))
  }

  setPalette(palette: GlobePalette) {
    applyPalette(this.uniforms, palette)
  }

  setStill(still: boolean) {
    this.still = still
    this.uniforms.uPulse.value = still ? 0 : 1
  }

  show(looks: ReadonlyMap<number, CountryLook>, arcs: ArcTarget[] | null) {
    this.states.show(looks)
    this.arcs.show(arcs)
  }

  resize(width: number, height: number) {
    const ratio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO)
    this.renderer.setPixelRatio(ratio)
    this.renderer.setSize(width, height, false)
    this.uniforms.uScale.value = this.view.focal * ratio
  }

  /** Advances the animations; true while the picture still changes. `ambient` allows endless ones. */
  step(dt: number, ambient: boolean) {
    const { uReveal, uTime, uState } = this.uniforms
    const revealing = uReveal.value < 1
    if (revealing) uReveal.value = this.still ? 1 : Math.min(1, uReveal.value + dt / REVEAL_SECONDS)
    if (this.still) this.states.settle()
    const morphing = this.states.step(dt)
    uState.value.needsUpdate = true
    if (ambient && !this.still) uTime.value += dt
    const arcing = this.arcs.step(dt)
    return revealing || morphing || (arcing && (ambient || this.arcs.easing))
  }

  render() {
    this.renderer.render(this.scene, this.view.camera)
  }

  dispose() {
    this.scene.traverse((object: Object3D & { geometry?: BufferGeometry; material?: Material }) => {
      object.geometry?.dispose()
      object.material?.dispose()
    })
    this.uniforms.uIds.value.dispose()
    this.uniforms.uState.value.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss()
    this.renderer.domElement.remove()
  }
}
