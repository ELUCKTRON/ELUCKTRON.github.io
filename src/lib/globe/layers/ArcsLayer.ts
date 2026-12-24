import {
  CatmullRomCurve3,
  Group,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  TubeGeometry,
  Vector3,
} from 'three'
import { angleBetween, arcPoints, toVector, type LatLng } from '../geo'
import type { Rgb } from '../palette'
import type { GlobeUniforms } from './uniforms'

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const arcShader = /* glsl */ `
  uniform vec3 uHome, uColor;
  uniform float uTime, uArcs, uPulse, uDelay;
  varying vec2 vUv;
  void main() {
    // Grows out of home, then carries a pulse to the other end.
    float grown = clamp(uArcs * (1.0 + uDelay) - uDelay, 0.0, 1.0);
    if (vUv.x > grown) discard;
    float pulse = pow(fract(vUv.x - uTime * 0.35 + uDelay * 1.7), 9.0) * uPulse;
    vec3 color = mix(uHome, uColor, smoothstep(0.05, 0.6, vUv.x));
    gl_FragColor = vec4(mix(color, vec3(1.0), pulse * 0.55), (0.6 + 0.4 * pulse) * min(uArcs * 3.0, 1.0));
  }
`

const markerShader = /* glsl */ `
  uniform vec3 uHome;
  uniform float uTime, uArcs, uPulse;
  varying vec2 vUv;
  float ring(float d, float r, float w) {
    float soft = fwidth(d);
    return 1.0 - smoothstep(w, w + soft * 1.5, abs(d - r));
  }
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float wave = fract(uTime * 0.45);
    float alpha = ring(d, 0.0, 0.16) + ring(d, 0.42, 0.03);
    alpha += ring(d, 0.42 + wave * 0.55, 0.02) * (1.0 - wave) * uPulse;
    gl_FragColor = vec4(uHome, min(alpha, 1.0) * uArcs);
  }
`

const layer = { transparent: true, depthWrite: false } as const

export interface ArcTarget extends LatLng {
  color: Rgb
}

/** Arcs from home to every connected country, and the ring that marks home. */
export class ArcsLayer {
  readonly group = new Group()
  private readonly arcs = new Group()
  private readonly marker: Mesh
  private readonly uniforms: GlobeUniforms
  private readonly home: LatLng
  private readonly lift: number
  private shown = false

  constructor(uniforms: GlobeUniforms, home: LatLng, lift: number) {
    this.uniforms = uniforms
    this.home = home
    this.lift = lift
    this.marker = new Mesh(
      new PlaneGeometry(0.1, 0.1),
      new ShaderMaterial({ uniforms, vertexShader, fragmentShader: markerShader, ...layer }),
    )
    this.marker.position.set(...toVector(home, 1 + lift + 0.006))
    this.marker.lookAt(new Vector3(...toVector(home, 2)))
    this.marker.renderOrder = 7
    this.group.add(this.arcs, this.marker)
    this.group.visible = false
  }

  /** `null` hides the layer; the last arcs stay until they have faded out. */
  show(targets: ArcTarget[] | null) {
    this.shown = targets !== null
    if (!targets) return
    this.clear()
    targets.forEach((target, i) => this.arcs.add(this.createArc(target, i / targets.length)))
    this.group.visible = true
  }

  /** True while growing or fading, as opposed to only pulsing. */
  get easing() {
    return this.group.visible && this.uniforms.uArcs.value !== (this.shown ? 1 : 0)
  }

  /** Eases in or out; true while arcs are moving or pulsing. */
  step(dt: number) {
    if (!this.group.visible) return false
    const { uArcs, uPulse } = this.uniforms
    const still = uPulse.value === 0
    const change = still ? 1 : dt * (this.shown ? 0.8 : 3)
    uArcs.value = this.shown ? Math.min(1, uArcs.value + change) : Math.max(0, uArcs.value - change)
    this.group.visible = this.shown || uArcs.value > 0
    return this.group.visible && (!still || this.easing)
  }

  private createArc(target: ArcTarget, delay: number) {
    const height = 0.05 + (angleBetween(this.home, target) / 180) * 0.75
    const points = arcPoints(this.home, target, height, this.lift)
    const curve = new CatmullRomCurve3(points.map((point) => new Vector3(...point)))
    const material = new ShaderMaterial({
      uniforms: {
        ...this.uniforms,
        uColor: { value: new Vector3(...target.color) },
        uDelay: { value: delay },
      },
      vertexShader,
      fragmentShader: arcShader,
      ...layer,
    })
    const arc = new Mesh(new TubeGeometry(curve, 64, 0.0034, 6), material)
    arc.renderOrder = 6
    return arc
  }

  private clear() {
    for (const arc of this.arcs.children as Mesh<TubeGeometry, ShaderMaterial>[]) {
      arc.geometry.dispose()
      arc.material.dispose()
    }
    this.arcs.clear()
  }
}
