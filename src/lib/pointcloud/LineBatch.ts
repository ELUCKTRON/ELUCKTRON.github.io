import type { Program } from './gl.ts'
import type { Rgb } from './palette.ts'
import type { LineData } from './wireframe.ts'

export interface LineStyle {
  color: Rgb
  alpha: number
  reveal?: number
  tail?: boolean
}

/** Line segments in one GPU buffer. */
export class LineBatch {
  private readonly gl: WebGLRenderingContext
  private readonly buffer: WebGLBuffer | null
  private vertices = 0

  constructor(gl: WebGLRenderingContext, data?: LineData) {
    this.gl = gl
    this.buffer = gl.createBuffer()
    if (data) this.update(data)
  }

  update(data: LineData) {
    const { gl } = this
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer)
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW)
    this.vertices = data.length / 4
  }

  /** The line program must be in use, with its matrix and fade already set. */
  draw(program: Program, { color, alpha, reveal = 1, tail = false }: LineStyle) {
    const { gl } = this
    if (!this.vertices || alpha <= 0) return
    const at = program.attribute('aLine')
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer)
    gl.enableVertexAttribArray(at)
    gl.vertexAttribPointer(at, 4, gl.FLOAT, false, 0, 0)
    gl.uniform4f(program.uniform('uColor'), color[0], color[1], color[2], alpha)
    gl.uniform1f(program.uniform('uReveal'), reveal)
    gl.uniform1f(program.uniform('uTail'), tail ? 1 : 0)
    gl.drawArrays(gl.LINES, 0, this.vertices)
  }

  dispose() {
    this.gl.deleteBuffer(this.buffer)
  }
}
