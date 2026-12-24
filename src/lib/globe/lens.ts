import { FIELD_OF_VIEW } from './CameraRig.ts'
import { dot, toVector, type LatLng, type Vec3 } from './geo.ts'

/**
 * The globe is seen through a round window. Lengths here are in half stage sizes: 0 is the middle,
 * 1 the edge of the square stage. Must match the mask and the rim in GlobeCanvas and GlobeOverlay.
 */
export const LENS_RADIUS = 0.96

const RAD = Math.PI / 180
const HALF_VIEW = Math.tan((FIELD_OF_VIEW / 2) * RAD)

export interface CameraPose extends LatLng {
  distance: number
}

export interface LensPoint {
  x: number
  /** Upwards. */
  y: number
  /** 1 in clear view, falling to 0 before the horizon of the globe and before the window's edge. */
  presence: number
}

export function smoothstep(from: number, to: number, value: number) {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)))
  return t * t * (3 - 2 * t)
}

/** Where a place, raised to `radius`, appears in the window, and how clearly it can be seen. */
export function throughLens(place: LatLng, camera: CameraPose, radius = 1): LensPoint {
  const [sin, cos] = [Math.sin(camera.lat * RAD), Math.cos(camera.lat * RAD)]
  const [east, north] = [Math.sin(camera.lng * RAD), Math.cos(camera.lng * RAD)]
  const right: Vec3 = [north, 0, -east]
  const up: Vec3 = [-sin * east, cos, -sin * north]
  const point = toVector(place)
  const toEye = dot(point, toVector(camera))
  const scale = radius / (camera.distance - radius * toEye) / HALF_VIEW
  const [x, y] = [dot(point, right) * scale, dot(point, up) * scale]
  // 0 on the horizon, 1 right below the camera.
  const height = (toEye * camera.distance - 1) / (camera.distance - 1)
  const inside = 1 - smoothstep(LENS_RADIUS - 0.16, LENS_RADIUS - 0.06, Math.hypot(x, y))
  return { x, y, presence: smoothstep(0.04, 0.2, height) * inside }
}

/** Apparent radius of the globe; above LENS_RADIUS the window crops it. */
export function limbRadius(distance: number) {
  return Math.tan(Math.asin(1 / distance)) / HALF_VIEW
}

/** Strength of the window's own rim: it takes over as the lit edge of the globe leaves the window. */
export function rimPresence(distance: number) {
  return smoothstep(LENS_RADIUS - 0.08, LENS_RADIUS + 0.06, limbRadius(distance))
}
