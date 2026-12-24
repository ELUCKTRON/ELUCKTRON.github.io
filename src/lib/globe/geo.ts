/** Sphere maths on plain numbers: no three.js, no DOM, so it runs in tests. Degrees in, unit sphere out. */

/** GeoJSON order: [longitude, latitude]. */
export type Position = number[]
export type Vec3 = [number, number, number]

export interface LatLng {
  lat: number
  lng: number
}

const RAD = Math.PI / 180

/** Latitude 0, longitude 0 faces +z; north is +y; east is +x. */
export function toVector({ lat, lng }: LatLng, radius = 1): Vec3 {
  const cos = Math.cos(lat * RAD) * radius
  return [cos * Math.sin(lng * RAD), Math.sin(lat * RAD) * radius, cos * Math.cos(lng * RAD)]
}

export function toLatLng([x, y, z]: Vec3): LatLng {
  const length = Math.hypot(x, y, z)
  return { lat: Math.asin(y / length) / RAD, lng: Math.atan2(x, z) / RAD }
}

export function dot(a: Vec3, b: Vec3) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

/** Angle between two places, in degrees. */
export function angleBetween(a: LatLng, b: LatLng) {
  return Math.acos(Math.min(1, Math.max(-1, dot(toVector(a), toVector(b))))) / RAD
}

/** Longitude difference taking the short way round, in -180..180. */
export function shortestTurn(from: number, to: number) {
  return ((((to - from) % 360) + 540) % 360) - 180
}

/** Adds points so no edge is longer than `step` degrees; long flat edges would cut into the sphere. */
export function densify(ring: Position[], step = 2): Position[] {
  const result: Position[] = []
  ring.forEach((point, index) => {
    const next = ring[index + 1]
    result.push(point)
    if (!next) return
    const [dx, dy] = [next[0] - point[0], next[1] - point[1]]
    const parts = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / step)
    for (let part = 1; part < parts; part++) {
      result.push([point[0] + (dx * part) / parts, point[1] + (dy * part) / parts])
    }
  })
  return result
}

/** Edges along the 180th meridian or the south pole are cuts in the map data, not borders. */
export function isMapCut(a: Position, b: Position) {
  const onMeridian = Math.abs(a[0]) > 179.98 && Math.abs(b[0]) > 179.98
  return onMeridian || (a[1] < -89.9 && b[1] < -89.9)
}

/** Area (square degrees, corrected for latitude) and centre of a closed ring. */
export function ringCentre(ring: Position[]): LatLng & { area: number } {
  let [twiceArea, x, y] = [0, 0, 0]
  for (let i = 0; i < ring.length - 1; i++) {
    const [ax, ay] = ring[i]
    const [bx, by] = ring[i + 1]
    const cross = ax * by - bx * ay
    twiceArea += cross
    x += (ax + bx) * cross
    y += (ay + by) * cross
  }
  if (Math.abs(twiceArea) < 1e-9) return { lng: ring[0][0], lat: ring[0][1], area: 0 }
  const lat = y / (3 * twiceArea)
  return {
    lng: x / (3 * twiceArea),
    lat,
    area: (Math.abs(twiceArea) / 2) * Math.cos(lat * RAD),
  }
}

/** Points of the great-circle arc between two places, rising to `height` in the middle. */
export function arcPoints(from: LatLng, to: LatLng, height: number, base: number, segments = 48) {
  const [a, b] = [toVector(from), toVector(to)]
  const angle = Math.max(angleBetween(from, to) * RAD, 1e-6)
  return Array.from({ length: segments + 1 }, (_, index): Vec3 => {
    const t = index / segments
    const [wa, wb] = [Math.sin((1 - t) * angle), Math.sin(t * angle)].map(
      (w) => w / Math.sin(angle),
    )
    const radius = 1 + base + height * Math.sin(Math.PI * t)
    return [0, 1, 2].map((axis) => (a[axis] * wa + b[axis] * wb) * radius) as Vec3
  })
}
