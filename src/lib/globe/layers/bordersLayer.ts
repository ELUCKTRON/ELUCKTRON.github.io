import {
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  LineSegments,
  Mesh,
  ShaderMaterial,
} from 'three'
import type { CountryIndex } from '../countryIndex'
import { densify, isMapCut, toVector, type Position } from '../geo'
import { COUNTRY_GLSL, REVEAL_GLSL, type GlobeUniforms } from './uniforms'

const vertexShader = /* glsl */ `
  ${COUNTRY_GLSL}
  ${REVEAL_GLSL}
  attribute vec2 aIdTop;
  varying vec4 vTint;
  varying float vTop, vShown;
  void main() {
    vTint = countryTint(aIdTop.x);
    vec2 lift = countryLift(aIdTop.x);
    vTop = aIdTop.y;
    vec3 at = position * (1.003 + lift.x * vTop);
    float facing = dot(position, normalize(cameraPosition - at));
    vShown = smoothstep(-0.05, 0.35, facing) * revealed(position.y);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(at, 1.0);
  }
`

const quietShader = /* glsl */ `
  uniform vec3 uLand;
  varying vec4 vTint;
  varying float vTop, vShown;
  void main() { gl_FragColor = vec4(uLand, 0.3 * vShown); }
`

const outlineShader = /* glsl */ `
  varying vec4 vTint;
  varying float vTop, vShown;
  void main() { gl_FragColor = vec4(vTint.rgb, vTint.a * vShown); }
`

const wallShader = /* glsl */ `
  varying vec4 vTint;
  varying float vTop, vShown;
  void main() { gl_FragColor = vec4(vTint.rgb, vTint.a * vShown * mix(0.5, 0.08, vTop)); }
`

type Edge = [a: Position, b: Position, id: number]

function edgesOf(lines: Position[][], id: number): Edge[] {
  return lines.flatMap((line) => {
    const points = densify(line)
    return points
      .slice(1)
      .map((point, i): Edge => [points[i], point, id])
      .filter(([a, b]) => !isMapCut(a, b))
  })
}

/** `corners` lists the vertices per edge: which end, and whether it is the raised copy. */
function edgeGeometry(edges: Edge[], corners: [end: 0 | 1, top: 0 | 1][]) {
  const positions: number[] = []
  const idTop: number[] = []
  for (const edge of edges) {
    for (const [end, top] of corners) {
      const [lng, lat] = edge[end]
      positions.push(...toVector({ lat, lng }))
      idTop.push(edge[2], top)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('aIdTop', new Float32BufferAttribute(idTop, 2))
  return geometry
}

/** Faint borders everywhere; tracked countries also get a raised outline standing on light walls. */
export function createBordersLayer(
  uniforms: GlobeUniforms,
  index: CountryIndex,
  tracked: ReadonlySet<number>,
) {
  const material = (fragmentShader: string) =>
    new ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
    })
  const active = [...tracked].flatMap((id) => edgesOf(index.byId(id)?.polygons.flat() ?? [], id))

  const line: [0 | 1, 0 | 1][] = [
    [0, 0],
    [1, 0],
  ]
  const raised: [0 | 1, 0 | 1][] = [
    [0, 1],
    [1, 1],
  ]
  const wall: [0 | 1, 0 | 1][] = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 0],
    [1, 1],
    [0, 1],
  ]

  const quiet = new LineSegments(
    edgeGeometry(edgesOf(index.borders, 0), line),
    material(quietShader),
  )
  const walls = new Mesh(edgeGeometry(active, wall), material(wallShader))
  const outline = new LineSegments(edgeGeometry(active, raised), material(outlineShader))
  quiet.renderOrder = 2
  walls.renderOrder = 3
  outline.renderOrder = 5
  return [quiet, walls, outline]
}
