import type { Box } from '../geometry.ts'

/** The two ends of a flight: the spine on the shelf and the closed book in the middle. */
export interface FlightPath {
  spine: Box
  cover: Box
}

/** Share of the flight spent travelling flat before the book starts to turn, and after it has. */
const FLAT = 0.08

const mix = (from: number, to: number, t: number) => from + (to - from) * t
const centre = (box: Box) => ({ x: box.left + box.width / 2, y: box.top + box.height / 2 })

function smoothstep(value: number) {
  const t = Math.min(1, Math.max(0, value))
  return t * t * (3 - 2 * t)
}

/** Size of the spine relative to the open-size book: the scale the flight starts with. */
export function spineScale({ spine, cover }: FlightPath) {
  return spine.height / cover.height
}

/**
 * The flying book is a box of cover size with the cover on its front and the spine on its left
 * side. At t = 0 it shows the spine at shelf size, at t = 1 the cover at full size; in between it
 * travels, grows and turns, so one of the two titles always faces the reader.
 */
export function flightPose(path: FlightPath, t: number) {
  const from = centre(path.spine)
  const to = centre(path.cover)
  const scale = spineScale(path)
  const angle = 90 * (1 - smoothstep((t - FLAT) / (1 - 2 * FLAT)))
  const radians = (angle * Math.PI) / 180
  const thickness = path.spine.width / scale
  return {
    x: mix(from.x - to.x, 0, t),
    y: mix(from.y - to.y, 0, t),
    scale: mix(scale, 1, t),
    angle,
    /** How far the nearest edge would stick out: pushing back by it keeps both ends undistorted. */
    depth: (thickness / 2) * Math.cos(radians) + (path.cover.width / 2) * Math.sin(radians),
  }
}

export function travelTransform(path: FlightPath, t: number) {
  const { x, y, scale } = flightPose(path, t)
  return `translate3d(${x}px, ${y}px, 0) scale(${scale})`
}

export function turnTransform(path: FlightPath, t: number) {
  const { angle, depth } = flightPose(path, t)
  return `translateZ(${-depth}px) rotateY(${angle}deg)`
}
