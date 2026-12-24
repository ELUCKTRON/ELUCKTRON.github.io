export interface CountryLook {
  color: readonly [number, number, number]
  /** Raised height above the ball, in globe radii. */
  altitude: number
}

/** Texture size: one column per raster id. */
export const STATE_WIDTH = 256
const STATE_ROWS = 2
const SPEED = 5
const STAGGER = 0.07

/**
 * Look of every country as numbers a shader can read, easing towards its target so mode switches
 * morph. Per id: row 0 = red, green, blue, strength; row 1 = altitude, hover.
 */
export class CountryStates {
  readonly data = new Float32Array(STATE_WIDTH * STATE_ROWS * 4)
  private readonly target = new Float32Array(this.data.length)
  private readonly delay = new Float32Array(STATE_WIDTH)
  private hovered = 0

  /** Countries missing from `looks` sink back to plain land, keeping their colour while they fade. */
  show(looks: ReadonlyMap<number, CountryLook>) {
    let order = 0
    for (let id = 1; id < STATE_WIDTH; id++) {
      const [color, lift] = [id * 4, (STATE_WIDTH + id) * 4]
      const look = looks.get(id)
      const strength = look ? 1 : 0
      const changes = this.target[color + 3] !== strength
      this.target[color + 3] = strength
      this.target[lift] = look?.altitude ?? 0
      this.delay[id] = changes ? order++ * STAGGER : 0
      if (!look) continue
      this.target.set(look.color, color)
      if (this.data[color + 3] < 0.01) this.data.set(look.color, color)
    }
  }

  hover(id: number) {
    this.target[(STATE_WIDTH + this.hovered) * 4 + 1] = 0
    if (id > 0) this.target[(STATE_WIDTH + id) * 4 + 1] = 1
    this.hovered = id
  }

  altitude(id: number) {
    return this.data[(STATE_WIDTH + id) * 4]
  }

  /** Moves towards the targets; true while something still changes. */
  step(dt: number) {
    const mix = 1 - Math.exp(-SPEED * dt)
    let moving = false
    for (let id = 1; id < STATE_WIDTH; id++) {
      if (this.delay[id] > 0) {
        this.delay[id] -= dt
        moving = true
        continue
      }
      for (const start of [id * 4, (STATE_WIDTH + id) * 4]) {
        for (let i = start; i < start + 4; i++) {
          const gap = this.target[i] - this.data[i]
          if (gap === 0) continue
          this.data[i] = Math.abs(gap) < 0.0005 ? this.target[i] : this.data[i] + gap * mix
          moving = true
        }
      }
    }
    return moving
  }

  /** Jumps to the targets: first frame and reduced motion. */
  settle() {
    this.delay.fill(0)
    this.data.set(this.target)
  }
}
