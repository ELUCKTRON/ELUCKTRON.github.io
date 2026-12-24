import type { CameraLens } from '../camera.ts'
import { createProgram, releaseContext, type Program } from '../gl.ts'
import type { Rgb } from '../palette.ts'
import type { Cloud } from './format.ts'
import { CLOUD_FRAGMENT, CLOUD_VERTEX } from './shaders.ts'

export interface CloudFrame {
  matrix: Float32Array
  lens: CameraLens
  distance: number
  /** Points drawn, from the first one in the file. */
  count: number
  /** 0 depth colours, 1 the colours of the photo. */
  photo: number
}

/** Draws one coloured cloud with raw WebGL. */
export class CloudRenderer {
  private readonly canvas: HTMLCanvasElement
  private readonly gl: WebGLRenderingContext
  private readonly points: Program
  private readonly positions: WebGLBuffer | null
  private readonly colors: WebGLBuffer | null
  private readonly ramp: Float32Array
  private cloud: Cloud | null = null
  private ratio = 1

  /** Throws when the browser has no WebGL. */
  constructor(canvas: HTMLCanvasElement, ramp: Rgb[]) {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false })
    if (!gl) throw new Error('WebGL is not available')
    this.canvas = canvas
    this.gl = gl
    this.ramp = new Float32Array(ramp.flat())
    this.points = createProgram(gl, CLOUD_VERTEX, CLOUD_FRAGMENT)
    this.positions = gl.createBuffer()
    this.colors = gl.createBuffer()
    gl.enable(gl.DEPTH_TEST)
  }

  setCloud(cloud: Cloud) {
    const { gl } = this
    this.cloud = cloud
    gl.bindBuffer(gl.ARRAY_BUFFER, this.positions)
    gl.bufferData(gl.ARRAY_BUFFER, cloud.positions, gl.STATIC_DRAW)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.colors)
    gl.bufferData(gl.ARRAY_BUFFER, cloud.colors, gl.STATIC_DRAW)
  }

  resize(width: number, height: number) {
    this.ratio = Math.min(window.devicePixelRatio || 1, 2)
    this.canvas.width = Math.round(width * this.ratio)
    this.canvas.height = Math.round(height * this.ratio)
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height)
  }

  draw({ matrix, lens, distance, count, photo }: CloudFrame) {
    const { gl, cloud, points } = this
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    if (!cloud) return
    const { uniform } = points
    gl.useProgram(points.program)
    gl.uniformMatrix4fv(uniform('uMatrix'), false, matrix)
    gl.uniform1f(uniform('uStep'), cloud.step)
    // Dots grow with the canvas, so the wall reads as a surface at every size.
    gl.uniform1f(uniform('uSize'), Math.max(1.7, lens.width / 240) * this.ratio)
    gl.uniform1f(uniform('uDistance'), distance)
    gl.uniform3f(uniform('uDepth'), cloud.camera[2], cloud.near, cloud.far)
    gl.uniform3fv(uniform('uRamp'), this.ramp)
    gl.uniform1f(uniform('uPhoto'), photo)
    this.bind('aPosition', this.positions, gl.SHORT, false)
    this.bind('aColor', this.colors, gl.UNSIGNED_BYTE, true)
    gl.drawArrays(gl.POINTS, 0, Math.min(count, cloud.count))
  }

  dispose() {
    const { gl } = this
    gl.deleteBuffer(this.positions)
    gl.deleteBuffer(this.colors)
    gl.deleteProgram(this.points.program)
    releaseContext(gl)
  }

  private bind(name: string, buffer: WebGLBuffer | null, type: number, normalized: boolean) {
    const { gl } = this
    const at = this.points.attribute(name)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, 3, type, normalized, 0, 0)
  }
}
