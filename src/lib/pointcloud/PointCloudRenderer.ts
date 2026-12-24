import { beamLines } from './beams.ts'
import type { CameraLens } from './camera.ts'
import { createProgram, releaseContext, type Program } from './gl.ts'
import { LineBatch } from './LineBatch.ts'
import type { Palette } from './palette.ts'
import { INLIER_THRESHOLD, type Segmentation } from './segment.ts'
import { LINE_FRAGMENT, LINE_VERTEX, MAX_SHAPES, POINT_FRAGMENT, POINT_VERTEX } from './shaders.ts'
import type { Moment } from './timeline.ts'
import type { Candidate, Scan } from './types.ts'
import {
  candidateLines,
  planeLines,
  planePatch,
  sphereLines,
  type PlanePatch,
} from './wireframe.ts'

export interface Frame {
  matrix: Float32Array
  lens: CameraLens
  /** Camera distance to its target; points at that distance have their normal size. */
  distance: number
  /** Dot size in CSS pixels. */
  dot: number
  /** Area behind the text: center and half size, in CSS pixels from the top left. */
  quiet: { x: number; y: number; halfWidth: number; halfHeight: number }
  /** Height of the caption at the bottom, which stays free of points. */
  floor: number
  moment: Moment
  guess: Candidate | null
}

const POINT_ATTRIBUTES = [
  ['aPosition', 3],
  ['aAngle', 1],
  ['aLabel', 1],
] as const

/** Draws a scan, the running RANSAC search and the shapes it found. Raw WebGL, no library. */
export class PointCloudRenderer {
  private readonly canvas: HTMLCanvasElement
  private readonly gl: WebGLRenderingContext
  private readonly points: Program
  private readonly lines: Program
  private readonly pointBuffers: (WebGLBuffer | null)[]
  private readonly beams: LineBatch
  private readonly guessLines: LineBatch
  private shapeLines: LineBatch[] = []
  private palette: Palette
  private scan: Scan | null = null
  private shownGuess: Candidate | null = null
  private ratio = 1

  /** Throws when the browser has no WebGL. */
  constructor(canvas: HTMLCanvasElement, palette: Palette) {
    const gl = canvas.getContext('webgl', {
      alpha: true,
      depth: false,
      // Dots are smooth already; only thin lines on ordinary screens need the extra samples.
      antialias: window.devicePixelRatio < 2,
    })
    if (!gl) throw new Error('WebGL is not available')
    this.canvas = canvas
    this.gl = gl
    this.palette = palette
    this.points = createProgram(gl, POINT_VERTEX, POINT_FRAGMENT)
    this.lines = createProgram(gl, LINE_VERTEX, LINE_FRAGMENT)
    this.pointBuffers = POINT_ATTRIBUTES.map(() => gl.createBuffer())
    this.beams = new LineBatch(gl)
    this.guessLines = new LineBatch(gl)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  }

  setPalette(palette: Palette) {
    this.palette = palette
  }

  /** `patches`: the area each plane covers, when it has been worked out already. */
  setScan(scan: Scan, { shapes, labels }: Segmentation, patches?: (PlanePatch | null)[]) {
    const { gl } = this
    this.scan = scan
    this.shownGuess = null
    ;[scan.positions, scan.angles, labels].forEach((data, i) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.pointBuffers[i])
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    })
    for (const batch of this.shapeLines) batch.dispose()
    this.shapeLines = shapes.map(({ model, inliers }, i) => {
      const data =
        model.kind === 'sphere'
          ? sphereLines(model.params)
          : planeLines(patches?.[i] ?? planePatch(model, scan.positions, inliers))
      return new LineBatch(gl, data)
    })
  }

  resize(width: number, height: number) {
    // Two device pixels per CSS pixel are plenty for dots.
    this.ratio = Math.min(window.devicePixelRatio || 1, 2)
    const [w, h] = [Math.round(width * this.ratio), Math.round(height * this.ratio)]
    if (this.canvas.width !== w) this.canvas.width = w
    if (this.canvas.height !== h) this.canvas.height = h
    this.gl.viewport(0, 0, w, h)
  }

  draw(frame: Frame) {
    const { gl } = this
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    if (!this.scan) return
    this.drawPoints(this.scan, frame)
    this.drawLines(this.scan, frame)
  }

  dispose() {
    const { gl } = this
    for (const batch of [...this.shapeLines, this.beams, this.guessLines]) batch.dispose()
    for (const buffer of this.pointBuffers) gl.deleteBuffer(buffer)
    gl.deleteProgram(this.points.program)
    gl.deleteProgram(this.lines.program)
    releaseContext(gl)
  }

  /** Switches program and sets what both of them share. */
  private use({ program, uniform }: Program, { matrix, lens, quiet, floor }: Frame) {
    const { gl, ratio } = this
    gl.useProgram(program)
    gl.uniformMatrix4fv(uniform('uMatrix'), false, matrix)
    gl.uniform4f(
      uniform('uQuiet'),
      quiet.x * ratio,
      (lens.height - quiet.y) * ratio,
      quiet.halfWidth * ratio,
      quiet.halfHeight * ratio,
    )
    gl.uniform2f(uniform('uFloor'), floor * ratio, (floor + 64) * ratio)
  }

  private drawPoints(scan: Scan, frame: Frame) {
    const { gl, points, palette, ratio } = this
    const { moment, guess } = frame
    this.use(points, frame)
    const { uniform } = points
    gl.uniform3f(uniform('uSensor'), ...scan.sensor)
    gl.uniform1f(uniform('uDistance'), frame.distance)
    gl.uniform1f(uniform('uSize'), frame.dot * ratio)
    gl.uniform1f(uniform('uArrive'), moment.arrive)
    gl.uniform1f(uniform('uSweep'), moment.sweep)
    gl.uniform1f(uniform('uPulse'), moment.pulse ?? -1)
    gl.uniform1f(uniform('uThreshold'), INLIER_THRESHOLD)
    gl.uniform3fv(uniform('uRamp'), palette.ramp.flat())
    gl.uniform3f(uniform('uIdle'), ...palette.idle)
    gl.uniform3f(uniform('uAccent'), ...palette.accent)
    // Label 0 is "belongs to nothing": those points turn grey once the last shape has locked.
    gl.uniform3fv(uniform('uShape'), [palette.idle, ...palette.shapes].flat())
    const locks = [moment.locks.at(-1) ?? 0, ...moment.locks]
    gl.uniform1fv(
      uniform('uLock'),
      Array.from({ length: MAX_SHAPES + 1 }, (_, i) => locks[i] ?? 0),
    )
    const kind = guess ? (guess.model.kind === 'plane' ? 1 : 2) : 0
    gl.uniform1f(uniform('uGuessKind'), kind)
    gl.uniform4f(uniform('uGuess'), ...(guess?.model.params ?? ([0, 0, 0, 0] as const)))

    POINT_ATTRIBUTES.forEach(([name, size], i) => {
      const at = points.attribute(name)
      gl.bindBuffer(gl.ARRAY_BUFFER, this.pointBuffers[i])
      gl.enableVertexAttribArray(at)
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0)
    })
    gl.drawArrays(gl.POINTS, 0, scan.count)
    // Slots 1 and 2 are unused by the line program; leave nothing enabled behind.
    for (const [name] of POINT_ATTRIBUTES) gl.disableVertexAttribArray(points.attribute(name))
  }

  private drawLines(scan: Scan, frame: Frame) {
    const { lines, palette } = this
    const { moment, guess } = frame
    this.use(lines, frame)

    this.shapeLines.forEach((batch, i) => {
      const lock = moment.locks[i] ?? 0
      // Floor and wall are large, so their grid stays faint.
      const alpha = i < 2 ? 0.13 : 0.6
      batch.draw(lines, { color: palette.shapes[i], alpha: alpha * lock, reveal: lock })
    })

    if (guess) {
      if (guess !== this.shownGuess) this.guessLines.update(candidateLines(guess))
      this.guessLines.draw(lines, { color: palette.accent, alpha: 0.5 })
    }
    this.shownGuess = guess

    const sweeping = moment.sweep > 0 && moment.sweep < 1
    const angle = sweeping ? moment.sweep : moment.pulse
    if (angle !== null) {
      this.beams.update(beamLines(scan, angle))
      this.beams.draw(lines, { color: palette.accent, alpha: sweeping ? 0.34 : 0.12, tail: true })
    }
  }
}
