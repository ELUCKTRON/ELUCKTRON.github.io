import { PerspectiveCamera, Vector3 } from 'three'
import { FIELD_OF_VIEW, type CameraRig } from './CameraRig'
import { toLatLng, toVector, type LatLng, type Vec3 } from './geo'
import { LENS_RADIUS, throughLens, type CameraPose } from './lens'

export interface ScreenPoint {
  x: number
  y: number
  /** 0 behind the globe or outside the round window, 1 in clear view. */
  presence: number
}

/** The camera, and the conversions between places on the globe and pixels on the stage. */
export class GlobeView {
  readonly camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 10)
  width = 1
  height = 1
  pose: CameraPose = { lat: 0, lng: 0, distance: 3 }
  private readonly scratch = new Vector3()

  resize(width: number, height: number) {
    this.width = Math.max(1, width)
    this.height = Math.max(1, height)
    this.camera.aspect = this.width / this.height
    this.camera.updateProjectionMatrix()
  }

  follow(rig: CameraRig) {
    this.pose = { lat: rig.lat, lng: rig.lng, distance: rig.distance }
    this.camera.position.set(...toVector(rig, rig.distance))
    this.camera.lookAt(0, 0, 0)
    this.camera.updateMatrixWorld()
  }

  /** Pixels covered by a length of 1 seen from a distance of 1. */
  get focal() {
    return this.height / 2 / Math.tan((FIELD_OF_VIEW * Math.PI) / 360)
  }

  /** Degrees the globe turns per dragged pixel, so the surface stays under the pointer. */
  get degreesPerPixel() {
    return ((this.pose.distance - 1) / this.focal) * (180 / Math.PI)
  }

  project(place: LatLng, radius = 1): ScreenPoint {
    const { x, y, presence } = throughLens(place, this.pose, radius)
    const half = this.height / 2
    return { x: this.width / 2 + x * half, y: half - y * half, presence }
  }

  /** Place under a pixel, or null beside the globe and outside the round window. */
  placeAt(x: number, y: number): LatLng | null {
    const half = this.height / 2
    if (Math.hypot(x - this.width / 2, y - half) > LENS_RADIUS * half) return null
    const eye = this.camera.position
    const ray = this.scratch
      .set((x / this.width) * 2 - 1, 1 - (y / this.height) * 2, 0.5)
      .unproject(this.camera)
      .sub(eye)
      .normalize()
    const along = ray.dot(eye)
    const root = along * along - (eye.lengthSq() - 1)
    if (root < 0) return null
    const distance = -along - Math.sqrt(root)
    const hit: Vec3 = [eye.x + ray.x * distance, eye.y + ray.y * distance, eye.z + ray.z * distance]
    return toLatLng(hit)
  }
}
