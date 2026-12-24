/** Thin helpers over raw WebGL: compile once, look every uniform up by name. */
export interface Program {
  program: WebGLProgram
  attribute: (name: string) => number
  uniform: (name: string) => WebGLUniformLocation | null
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) throw new Error('WebGL: no shader')
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(`WebGL: ${gl.getShaderInfoLog(shader)}`)
  }
  return shader
}

export function createProgram(
  gl: WebGLRenderingContext,
  vertex: string,
  fragment: string,
): Program {
  const program = gl.createProgram()
  const shaders = [compile(gl, gl.VERTEX_SHADER, vertex), compile(gl, gl.FRAGMENT_SHADER, fragment)]
  for (const shader of shaders) gl.attachShader(program, shader)
  gl.linkProgram(program)
  // Flagged for deletion now; they go away together with the program.
  for (const shader of shaders) gl.deleteShader(shader)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(`WebGL: ${gl.getProgramInfoLog(program)}`)
  }
  const uniforms = new Map<string, WebGLUniformLocation | null>()
  return {
    program,
    attribute: (name) => gl.getAttribLocation(program, name),
    uniform: (name) => {
      if (!uniforms.has(name)) uniforms.set(name, gl.getUniformLocation(program, name))
      return uniforms.get(name) ?? null
    },
  }
}

/**
 * Hands the graphics context back at once. Browsers allow about 16 and then switch off the oldest,
 * which would break a visible scene after many visits. A canvas still on the page keeps its
 * context: React's strict mode starts the same canvas twice.
 */
export function releaseContext(gl: WebGLRenderingContext) {
  setTimeout(() => {
    const canvas = gl.canvas as HTMLCanvasElement
    if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext()
  })
}
