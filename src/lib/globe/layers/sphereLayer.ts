import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from 'three'
import { COUNTRY_GLSL, REVEAL_GLSL, type GlobeUniforms } from './uniforms'

const vertexShader = /* glsl */ `
  varying vec3 vPosition;
  void main() {
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const glassShader = /* glsl */ `
  ${COUNTRY_GLSL}
  ${REVEAL_GLSL}
  uniform highp sampler2D uIds;
  uniform vec3 uCore, uRim, uLand, uLine, uHome;
  uniform float uLineAlpha, uSheen;
  varying vec3 vPosition;
  const float DEG = 57.29577951;

  // Tint of the country under a point: the four nearest cells mixed, so borders stay smooth.
  void surface(vec2 lngLat, out vec4 tint, out float land, out float hover) {
    ivec2 size = textureSize(uIds, 0);
    vec2 cell = (lngLat + vec2(180.0, 90.0)) / vec2(360.0, 180.0) * vec2(size) - 0.5;
    vec2 f = fract(cell);
    ivec2 base = ivec2(floor(cell));
    tint = vec4(0.0); land = 0.0; hover = 0.0;
    for (int i = 0; i < 4; i++) {
      ivec2 corner = ivec2(i & 1, i >> 1);
      ivec2 at = base + corner;
      at.x = (at.x + size.x) % size.x;
      at.y = clamp(at.y, 0, size.y - 1);
      float id = floor(texelFetch(uIds, at, 0).r * 255.0 + 0.5);
      vec2 w = mix(1.0 - f, f, vec2(corner));
      vec4 look = countryTint(id);
      tint += vec4(look.rgb * look.a, look.a) * w.x * w.y;
      hover += countryLift(id).y * w.x * w.y;
      land += min(id, 1.0) * w.x * w.y;
    }
  }

  float grid(float degrees, float every) {
    float v = degrees / every;
    return 1.0 - min(abs(fract(v - 0.5) - 0.5) / fwidth(v), 1.0);
  }

  void main() {
    vec3 n = normalize(vPosition);
    vec3 toEye = normalize(cameraPosition - n);
    float rim = pow(1.0 - max(dot(n, toEye), 0.0), 2.6);
    vec2 lngLat = vec2(atan(n.x, n.z), asin(clamp(n.y, -1.0, 1.0))) * DEG;

    vec4 tint; float land, hover;
    surface(lngLat, tint, land, hover);
    float shown = revealed(n.y);

    vec3 color = mix(uCore, uRim, rim * 0.9);
    float meridians = grid(lngLat.x, 15.0) * (1.0 - smoothstep(72.0, 82.0, abs(lngLat.y)));
    color = mix(color, uLine, max(meridians, grid(lngLat.y, 15.0)) * uLineAlpha);
    color = mix(color, uLand, land * shown * (0.07 + 0.16 * hover));
    if (tint.a > 0.001) {
      color = mix(color, tint.rgb / tint.a, tint.a * shown * (0.26 + 0.16 * hover));
    }

    // Light on the glass, fixed to the viewer: it does not turn with the globe.
    vec3 seen = normalize((viewMatrix * vec4(n, 0.0)).xyz);
    float light = max(dot(seen, normalize(vec3(-0.5, 0.62, 0.6))), 0.0);
    color += uSheen * (0.35 * pow(light, 3.0) + 0.65 * pow(light, 40.0));

    color = mix(color, uHome, scanGlow(n.y) * 0.55);
    gl_FragColor = vec4(color, 0.95);
  }
`

const atmosphereShader = /* glsl */ `
  uniform vec3 uAtmosphere;
  uniform float uAtmosphereAlpha;
  varying vec3 vPosition;
  void main() {
    // How far the line of sight passes from the centre: 1 touches the globe.
    vec3 ray = normalize(vPosition - cameraPosition);
    float miss = length(cross(cameraPosition, ray));
    float glow = exp(-max(miss - 1.0, 0.0) * 15.0) * (1.0 - smoothstep(1.02, 1.17, miss));
    gl_FragColor = vec4(uAtmosphere, glow * uAtmosphereAlpha);
  }
`

/** The glass ball with graticule and country tint, and the soft light around it. */
export function createSphereLayer(uniforms: GlobeUniforms) {
  const glass = new Mesh(
    new SphereGeometry(1, 96, 64),
    new ShaderMaterial({ uniforms, vertexShader, fragmentShader: glassShader, transparent: true }),
  )
  const atmosphere = new Mesh(
    new SphereGeometry(1.2, 64, 48),
    new ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader: atmosphereShader,
      transparent: true,
      depthWrite: false,
      side: BackSide,
    }),
  )
  atmosphere.renderOrder = 1
  return [glass, atmosphere]
}
