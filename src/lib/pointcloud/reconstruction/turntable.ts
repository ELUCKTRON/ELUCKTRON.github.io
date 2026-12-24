import type { CameraLens, CameraPose } from '../camera.ts'
import type { Vec3 } from '../types.ts'

/** How far the idle turn swings to each side, and how fast. */
const SWING = 0.42
const SWING_SPEED = 0.32
/** Seconds without input before the idle turn takes over again. */
const REST = 4
const MAX_TILT = 0.8
/** Half the width and height that must fit in view; half the cloud's width is 1. */
const HALF_WIDTH = 1.2
const HALF_HEIGHT = 0.68
/** Turned sideways, the near half looks bigger and pulls the middle of the cloud off centre. */
const DRIFT = 0.62

/**
 * The visitor's hand on the cloud. Angles are relative to where the first photo was taken, so 0,0
 * is the view in the photo. Without `idle` it only moves when it is turned.
 */
export class Turntable {
  private readonly idle: boolean
  private aim = { yaw: 0, tilt: 0 }
  private at = { yaw: 0, tilt: 0 }
  private clock = 0
  private rested = REST
  private held = false

  constructor(idle: boolean) {
    this.idle = idle
  }

  /** How far it is turned from the view in the photo. */
  get turned() {
    return this.at.yaw
  }

  turn(yaw: number, tilt: number) {
    this.rested = 0
    this.aim.yaw += yaw
    this.aim.tilt = Math.max(-MAX_TILT, Math.min(MAX_TILT, this.aim.tilt + tilt))
    if (!this.idle) this.at = { ...this.aim }
  }

  hold(held: boolean) {
    this.held = held
    this.rested = 0
  }

  reset() {
    this.aim = { yaw: 0, tilt: 0 }
    this.rested = REST
    this.clock = 0
    if (!this.idle) this.at = { ...this.aim }
  }

  /** Moves on by `delta` seconds. */
  step(delta: number) {
    if (!this.idle) return
    if (!this.held) this.rested += delta
    if (this.rested > REST) {
      // Whole turns made by hand are forgotten, so it never unwinds.
      const turns = Math.round(this.aim.yaw / (2 * Math.PI)) * 2 * Math.PI
      this.aim.yaw -= turns
      this.at.yaw -= turns
      this.clock += delta
      const back = 1 - Math.exp(-delta * 1.4)
      this.aim.yaw += (Math.sin(this.clock * SWING_SPEED) * SWING - this.aim.yaw) * back
      this.aim.tilt += (0.06 - this.aim.tilt) * back
    }
    const follow = 1 - Math.exp(-delta * 11)
    this.at.yaw += (this.aim.yaw - this.at.yaw) * follow
    this.at.tilt += (this.aim.tilt - this.at.tilt) * follow
  }

  pose([x, y, z]: Vec3): CameraPose {
    const distance = Math.hypot(x, y, z)
    return {
      target: [0, 0, 0],
      distance,
      yaw: Math.atan2(x, z) + this.at.yaw,
      pitch: Math.asin(y / distance) + this.at.tilt,
    }
  }
}

/** Fits the cloud into the canvas and keeps it in the middle while it turns. Sizes in CSS pixels. */
export function fitLens(width: number, height: number, distance: number, turned = 0): CameraLens {
  const scale = Math.min(width / 2 / HALF_WIDTH, height / 2 / HALF_HEIGHT)
  return {
    width,
    height,
    focal: scale * distance,
    centerX: width / 2 - DRIFT * Math.sin(turned) * scale,
    centerY: height * 0.52,
  }
}
