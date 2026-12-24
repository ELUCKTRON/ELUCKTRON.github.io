import { shortestTurn, type LatLng } from './geo.ts'

export const FIELD_OF_VIEW = 35
/** Distance from the centre of a globe of radius 1. The far limit frames globe and atmosphere. */
export const DISTANCE = { min: 1.9, max: 3.92 } as const

const MAX_TILT = 82
const FLIGHT_SECONDS = 1.3
const ZOOM_EASE = 9
/** Chosen while it spins faster than this, a country comes round instead of the globe turning back. */
const KEEP_TURNING = 90

/** The slow turn of a globe nobody touches, degrees per second from afar. */
const DRIFT = 4
/** While drifting, the globe rights itself until no pole is closer to the middle than this. */
const DRIFT_TILT = 50
const MAX_SPEED = { lng: 1080, lat: 400 } as const
/** Slowing down: air drag grows with speed, the bearing always takes the same. */
const AIR = 0.35
const BEARING = 7
/** Tilting has more friction than turning. */
const TILT_FRICTION = 4
/** The speed of a drag follows the hand this closely, in seconds. */
const HAND_SECONDS = 0.03
/** A hand that rests this long before it lets go gives no push. */
const REST = { from: 0.02, to: 0.08 } as const
/** Catch and flick again within this time, and part of the old speed is kept. */
const CARRY_SECONDS = 0.4
const CARRY = 0.75
/** After the globe was put somewhere on purpose it rests before it drifts again. */
const PAUSE_SECONDS = 2.5

interface Flight {
  from: LatLng & { distance: number }
  turn: number
  tilt: number
  to: number
  /** Extra height in the middle of long trips. */
  climb: number
  /** Turning speed at the start: a spinning globe runs on into the flight. */
  push: number
  time: number
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)

/** One step of `value` towards `target`: fast when far away, and it does arrive. */
function settle(value: number, target: number, bearing: number, dt: number) {
  const gap = target - value
  const change = (Math.abs(gap) * AIR + bearing) * dt
  return Math.abs(gap) <= change ? target : value + Math.sign(gap) * change
}

/**
 * Where the camera is and how it moves. The globe turns like a real one on its stand: a flick spins
 * it, a harder flick spins it faster and longer, more flicks add up, a hand stops it. Left alone it
 * slows down to a slow drift in the direction it was last sent.
 */
export class CameraRig {
  lat: number
  lng: number
  distance: number = DISTANCE.max
  /** Drifts when left alone. */
  drifting = false
  /** No drift while a country is being read. */
  held = false
  /** No drift after a flight, so the country it went to stays in view. */
  parked = false
  /** Skips flights, inertia and zoom easing. */
  instant = false
  private zoomTarget: number = DISTANCE.max
  private velocity = { lat: 0, lng: 0 }
  private flight: Flight | null = null
  private grabbed = false
  private direction = 1
  private rest = 0
  /** Speed at the moment the globe was caught, and how long ago that was. */
  private caught = { speed: 0, ago: Infinity }

  constructor(start: LatLng) {
    this.lat = start.lat
    this.lng = start.lng
  }

  /** Degrees per second. */
  get speed() {
    return Math.hypot(this.velocity.lat, this.velocity.lng)
  }

  /** A hand on the globe: it stops at once. */
  grab() {
    this.caught = { speed: this.velocity.lng, ago: 0 }
    this.grabbed = true
    this.halt()
  }

  /**
   * The hand lets go. The globe keeps the speed it was given, less so the longer the hand had been
   * resting (`rested`, in seconds); `Infinity` leaves it where it is.
   */
  release(rested = 0) {
    this.grabbed = false
    const push = clamp((REST.to - rested) / (REST.to - REST.from), 0, 1)
    if (push === 0 || this.instant) {
      this.stop()
      this.rest = PAUSE_SECONDS
      return
    }
    this.velocity.lng *= push
    this.velocity.lat *= push
    const { speed, ago } = this.caught
    if (ago < CARRY_SECONDS && speed * this.velocity.lng > 0) this.velocity.lng += speed * CARRY
    this.velocity.lng = clamp(this.velocity.lng, -MAX_SPEED.lng, MAX_SPEED.lng)
    this.direction = Math.sign(this.velocity.lng) || this.direction
    this.rest = 0
  }

  /** Turns the globe under the pointer; degrees, over `seconds`. */
  drag(lng: number, lat: number, seconds: number) {
    this.flight = null
    this.parked = false
    this.lng += lng
    const tilted = this.lat + lat
    this.lat = clamp(tilted, -MAX_TILT, MAX_TILT)
    const time = Math.max(seconds, 0.004)
    const mix = 1 - Math.exp(-time / HAND_SECONDS)
    const [turning, tilting] = [lng / time, lat / time]
    this.velocity.lng += (clamp(turning, -MAX_SPEED.lng, MAX_SPEED.lng) - this.velocity.lng) * mix
    this.velocity.lat += (clamp(tilting, -MAX_SPEED.lat, MAX_SPEED.lat) - this.velocity.lat) * mix
    // Pushed against the stand: nothing to keep.
    if (tilted !== this.lat) this.velocity.lat = 0
  }

  stop() {
    this.velocity = { lat: 0, lng: 0 }
  }

  /** Ends every movement: spin, flight and zoom. Only the extra height of a long flight eases back. */
  halt() {
    this.stop()
    this.flight = null
    this.zoomTarget = clamp(this.distance, DISTANCE.min, DISTANCE.max)
  }

  /** False at the end of the range. */
  canZoom(factor: number) {
    return Math.abs(this.zoomed(factor) - this.zoomTarget) > 0.001
  }

  /** Factor above 1 moves away. A flight goes on and ends at the new distance. */
  zoom(factor: number) {
    this.zoomTarget = this.zoomed(factor)
    if (this.instant) this.distance = this.zoomTarget
  }

  private zoomed(factor: number) {
    // Zooming works on the height above the ground, so every step feels the same.
    return clamp(1 + (this.zoomTarget - 1) * factor, DISTANCE.min, DISTANCE.max)
  }

  flyTo(target: LatLng, distance: number) {
    const { lng: speed } = this.velocity
    this.stop()
    this.parked = true
    this.zoomTarget = clamp(distance, DISTANCE.min, DISTANCE.max)
    let turn = shortestTurn(this.lng, target.lng)
    const tilt = clamp(target.lat, -MAX_TILT, MAX_TILT) - this.lat
    if (this.instant) {
      this.lng += turn
      this.lat += tilt
      this.distance = this.zoomTarget
      return
    }
    if (Math.abs(speed) > KEEP_TURNING && speed * turn < 0) turn += 360 * Math.sign(speed)
    const push = clamp(speed, -360, 360)
    const from = { lat: this.lat, lng: this.lng, distance: this.distance }
    const climb = Math.min(0.6, Math.hypot(turn, tilt) / 90)
    this.flight = { from, turn, tilt, to: this.zoomTarget, climb, push, time: 0 }
  }

  /** Advances by `dt` seconds; true while there is more movement to come. */
  step(dt: number) {
    if (this.flight) return this.fly(this.flight, dt)
    this.caught.ago += dt
    // Stays awake until the caught speed is forgotten, or a late flick would bring it back.
    const holding = this.grabbed && this.caught.speed !== 0 && this.caught.ago < CARRY_SECONDS
    const turning = !this.instant && !this.grabbed && this.turn(dt)
    const gap = this.zoomTarget - this.distance
    const zooming = Math.abs(gap) > 0.001
    this.distance = zooming
      ? this.distance + gap * (1 - Math.exp(-ZOOM_EASE * dt))
      : this.zoomTarget
    return holding || turning || zooming
  }

  /** The spin itself; false once the globe stands still for good. */
  private turn(dt: number) {
    this.rest = Math.max(0, this.rest - dt)
    const free = this.drifting && !this.parked
    const drifts = free && !this.held && this.rest === 0
    // Closer to the ground the same turn looks faster, so drift and friction shrink with the height.
    const height = (this.distance - 1) / (DISTANCE.max - 1)
    const drift = drifts ? this.direction * DRIFT * height : 0
    const upright = drifts ? (clamp(this.lat, -DRIFT_TILT, DRIFT_TILT) - this.lat) * 0.4 : 0
    this.velocity.lng = settle(this.velocity.lng, drift, BEARING * height, dt)
    this.velocity.lat = settle(this.velocity.lat, upright, BEARING * height, dt * TILT_FRICTION)
    this.lng += this.velocity.lng * dt
    const lat = this.lat + this.velocity.lat * dt
    this.lat = clamp(lat, -MAX_TILT, MAX_TILT)
    // The stand stops the globe at the poles; it knocks back a little.
    if (lat !== this.lat) this.velocity.lat *= -0.35
    return free || this.speed > 0
  }

  private fly(flight: Flight, dt: number) {
    flight.time = Math.min(1, flight.time + dt / FLIGHT_SECONDS)
    flight.to += (this.zoomTarget - flight.to) * (1 - Math.exp(-ZOOM_EASE * dt))
    const { time, from } = flight
    const t = ease(time)
    const runOn = flight.push * FLIGHT_SECONDS * time * (1 - time) ** 3
    this.lng = from.lng + flight.turn * t + runOn
    this.lat = from.lat + flight.tilt * t
    this.distance =
      from.distance + (flight.to - from.distance) * t + flight.climb * Math.sin(Math.PI * t)
    if (time === 1) this.flight = null
    return true
  }
}
