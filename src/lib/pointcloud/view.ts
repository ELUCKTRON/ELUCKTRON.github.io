import type { CameraLens, CameraPose } from './camera.ts'
import { ROOM } from './scene.ts'

export interface Box {
  x: number
  y: number
  width: number
  height: number
}

/** Everything about the picture that only changes when the page is resized. CSS pixels. */
export interface View {
  lens: CameraLens
  dot: number
  quiet: { x: number; y: number; halfWidth: number; halfHeight: number }
  textBox: Box
  /** Half the photo's width, its corner marks included. */
  photoHalf: number
  /** Height of the caption, which stays free of points. */
  floor: number
  floorZ: number
  wallSpot: readonly [number, number]
}

export const DISTANCE = 6.2
export const PITCH = 0.17
/** Below this width the scan has fewer points and shorter labels. */
export const COMPACT = 640
/** Half the width of the scene that must stay in view, in metres. */
const HALF_SCENE = 2.7
const MAX_HALF_WIDTH = 430
/** The photo's corner marks stick out this far. */
const MARKS = 10

interface HeroBoxes {
  width: number
  height: number
  photo: Box
  text: Box
  caption: Box
}

/**
 * Lays the scene out around the photo: the scanner stands where the photo hangs, so the camera's
 * principal point is the centre of the photo.
 */
export function layoutView({ width, height, photo, text, caption }: HeroBoxes): View {
  const focal = (Math.min(width / 2, MAX_HALF_WIDTH) * DISTANCE) / HALF_SCENE
  const centerX = photo.x + photo.width / 2
  const centerY = photo.y + photo.height / 2
  const eye = ROOM.sensor[1] + DISTANCE * Math.sin(PITCH)
  const reach = DISTANCE * Math.cos(PITCH)

  // Follow the pixel just under the photo back to the floor, for the floor's label.
  const down = Math.atan((photo.height / 2 + 36) / focal) + PITCH
  // The wall's label hangs right of the scene, under the text but at most 150px up.
  const up = Math.min(150, centerY - text.y - text.height - 32)
  const toWall = reach - ROOM.wall.z
  const right = Math.min(480, width / 2 - 80)
  return {
    lens: { width, height, focal, centerX, centerY },
    dot: width < COMPACT ? 1.7 : 2.3,
    quiet: {
      x: text.x + text.width / 2,
      y: text.y + text.height / 2,
      halfWidth: text.width / 2 + 24,
      halfHeight: text.height / 2 + 24,
    },
    textBox: text,
    photoHalf: photo.width / 2 + MARKS,
    floor: height - caption.y,
    floorZ: reach - eye / Math.tan(down),
    wallSpot: [(right * toWall) / focal, eye + toWall * Math.tan(Math.atan(up / focal) - PITCH)],
  }
}

/** Slow sway plus the pointer's pull. `x` and `y` are -1..1 across the hero. */
export function poseAt(time: number, x: number, y: number): CameraPose {
  return {
    target: ROOM.sensor,
    distance: DISTANCE,
    yaw: Math.sin(time * 0.22) * 0.07 - x * 0.22,
    pitch: PITCH + y * 0.05,
  }
}
