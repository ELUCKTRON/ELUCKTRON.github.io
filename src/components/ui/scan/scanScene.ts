/** The drawing area of a scan; the sensor sits at the bottom centre. */
export const SCAN_WIDTH = 1600
export const SCAN_HEIGHT = 1000

const RINGS = 13
const RAYS = 96
const HORIZON_Y = 960
/** How far one laser ring climbs an object above the ring below it. */
const CLIMB = 17

export interface ScanObject {
  /** Direction from the sensor: 0 is right, PI is left. */
  angle: number
  /** 0 at the sensor, 1 at the edge of the scan. */
  distance: number
  /** Half of its width as an angle. */
  spread: number
}

export interface ScanScene {
  /** One SVG path of dots per step of the depth ramp, near (0) to far (4). */
  layers: string[]
  /** Corner marks around the nearest object; empty when there is none. */
  frame: string
}

/** Small repeatable random numbers from a text, so a project always gets the same scene. */
function randomFrom(text: string) {
  let state = 2166136261
  for (const char of text) state = Math.imul(state ^ char.charCodeAt(0), 16777619) >>> 0
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 2 ** 32
  }
}

export function placeObjects(seed: string): ScanObject[] {
  const random = randomFrom(seed)
  // One object in each third of the view, so they never hide each other.
  return [0, 1, 2].map((third) => ({
    angle: Math.PI * (0.1 + third * 0.28 + random() * 0.18),
    distance: 0.38 + random() * 0.34,
    spread: 0.09 + random() * 0.07,
  }))
}

function project(angle: number, distance: number, climb = 0) {
  return {
    x: Math.round(SCAN_WIDTH / 2 + Math.cos(angle) * distance * 940),
    y: Math.round(HORIZON_Y - Math.sin(angle) * distance * 560 - climb * CLIMB),
  }
}

/** Marks at the four corners of the box around an object. */
function cornerMarks({ angle, distance, spread }: ScanObject) {
  const climb = (1 - distance) * RINGS
  const left = project(angle + spread, distance)
  const right = project(angle - spread, distance)
  const x1 = Math.min(left.x, right.x) - 18
  const x2 = Math.max(left.x, right.x) + 18
  const y1 = Math.round(Math.min(left.y, right.y) - climb * CLIMB - 18)
  const y2 = Math.max(left.y, right.y) + 18
  const size = 26
  return [
    `M${x1} ${y1 + size}V${y1}H${x1 + size}`,
    `M${x2 - size} ${y1}H${x2}V${y1 + size}`,
    `M${x1} ${y2 - size}V${y2}H${x1 + size}`,
    `M${x2 - size} ${y2}H${x2}V${y2 - size}`,
  ].join('')
}

/**
 * A LiDAR sweep as dots: rings on the ground around the sensor, and where a ring meets an object
 * it climbs it instead. Colour is the real distance of each dot in the scene.
 */
export function scanScene(objects: ScanObject[]): ScanScene {
  const layers = ['', '', '', '', '']

  for (let ring = 1; ring <= RINGS; ring++) {
    const reach = ring / RINGS
    for (let ray = 0; ray <= RAYS; ray++) {
      const angle = (Math.PI * ray) / RAYS
      const hit = objects.find(
        (object) => reach >= object.distance && Math.abs(angle - object.angle) <= object.spread,
      )
      const distance = hit ? hit.distance : reach
      const climb = hit ? (reach - hit.distance) * RINGS : 0
      const { x, y } = project(angle, distance, climb)
      layers[Math.min(4, Math.floor(distance * 5))] += `M${x} ${y}h0`
    }
  }

  const nearest = objects.length
    ? objects.reduce((a, b) => (b.distance < a.distance ? b : a))
    : undefined
  return { layers, frame: nearest ? cornerMarks(nearest) : '' }
}
