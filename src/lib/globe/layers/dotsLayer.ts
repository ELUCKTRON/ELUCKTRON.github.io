import { BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial } from 'three'
import type { CountryIndex } from '../countryIndex'
import { toVector } from '../geo'
import { scanDots, type MapDot } from '../raster'
import { COUNTRY_GLSL, REVEAL_GLSL, type GlobeUniforms } from './uniforms'

/** Degrees between dots: quiet land, and the closer look at a country that is switched on. */
const COARSE = 1.05
const FINE = 0.55
/** Small countries get a finer grid, so they are filled like big ones. The map has no more detail. */
const GRIDS = [FINE, 0.38, 0.27, 0.19]
const DOTS_ACROSS = 6

const vertexShader = /* glsl */ `
  ${COUNTRY_GLSL}
  ${REVEAL_GLSL}
  attribute float aId;
  /** 0 for a coarse dot, else the size of a fine one; 1 is normal. */
  attribute float aFine;
  uniform float uScale;
  uniform vec3 uLand, uHome;
  varying vec4 vColor;
  void main() {
    vec4 tint = countryTint(aId);
    vec2 lift = countryLift(aId);
    vec3 at = position * (1.004 + lift.x);
    vec4 view = modelViewMatrix * vec4(at, 1.0);
    // Active countries swap their coarse dots for fine ones: more samples where it matters.
    float fine = step(0.01, aFine);
    float grown = mix(1.0 - tint.a, tint.a, fine);
    float size = mix(0.0098, 0.0068 * aFine, fine) * grown * (1.0 + 0.3 * lift.y) * uScale / -view.z;
    float facing = dot(position, normalize(cameraPosition - at));
    float glow = scanGlow(position.y);
    vec3 color = mix(uLand, tint.rgb, tint.a);
    float alpha = mix(0.8, 1.0, max(tint.a, lift.y)) * smoothstep(0.0, 0.42, facing);
    vColor = vec4(mix(color, uHome, glow), alpha * revealed(position.y) * min(size / 1.6, 1.0));
    gl_PointSize = max(size * (1.0 + glow), 1.6);
    gl_Position = vColor.a < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * view;
  }
`

const fragmentShader = /* glsl */ `
  varying vec4 vColor;
  void main() {
    float edge = length(gl_PointCoord - 0.5);
    float soft = fwidth(edge);
    gl_FragColor = vec4(vColor.rgb, vColor.a * (1.0 - smoothstep(0.5 - soft * 1.5, 0.5, edge)));
  }
`

/** Countries that share a grid, so the map is walked once per grid. */
function bySpacing(index: CountryIndex, tracked: ReadonlySet<number>) {
  const groups = new Map<number, Set<number>>()
  for (const id of tracked) {
    const shape = index.byId(id)
    if (!shape) continue
    const wanted = (shape.radius * 2) / DOTS_ACROSS
    const spacing = GRIDS.find((grid) => grid <= wanted) ?? GRIDS[GRIDS.length - 1]
    groups.set(spacing, (groups.get(spacing) ?? new Set()).add(id))
  }
  return groups
}

/** Land as scan-line dots. `tracked` countries also get a finer set that appears when active. */
export function createDotsLayer(
  uniforms: GlobeUniforms,
  index: CountryIndex,
  tracked: ReadonlySet<number>,
) {
  const dots: MapDot[] = scanDots(index.raster, COARSE)
  const sizes = dots.map(() => 0)
  for (const [spacing, ids] of bySpacing(index, tracked)) {
    const fine = scanDots(index.raster, spacing, ids)
    // Countries smaller than the grid still get one dot.
    const covered = new Set(fine.map(({ id }) => id))
    for (const id of ids) if (!covered.has(id)) fine.push({ id, ...index.byId(id)!.centre })
    dots.push(...fine)
    sizes.push(...fine.map(() => spacing / FINE))
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute(
    'position',
    new Float32BufferAttribute(
      dots.flatMap((d) => toVector(d)),
      3,
    ),
  )
  geometry.setAttribute(
    'aId',
    new Float32BufferAttribute(
      dots.map((dot) => dot.id),
      1,
    ),
  )
  geometry.setAttribute('aFine', new Float32BufferAttribute(sizes, 1))

  const material = new ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
  })
  const points = new Points(geometry, material)
  points.renderOrder = 4
  return points
}
