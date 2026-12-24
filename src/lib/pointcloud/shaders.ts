/** Shapes the shaders have room for. */
export const MAX_SHAPES = 4

/** Fades drawing behind the text (an ellipse) and above the caption at the bottom. */
const FADE = `
uniform vec4 uQuiet; // center and half size, in device pixels from the bottom left
uniform vec2 uFloor; // where the drawing starts and is fully there, in device pixels
float fade() {
  float away = length((gl_FragCoord.xy - uQuiet.xy) / uQuiet.zw);
  return mix(0.07, 1.0, smoothstep(0.8, 1.35, away)) * smoothstep(uFloor.x, uFloor.y, gl_FragCoord.y);
}`

export const POINT_VERTEX = `
precision highp float;
attribute vec3 aPosition;
attribute float aAngle;
attribute float aLabel;
uniform mat4 uMatrix;
uniform vec3 uSensor;
uniform float uDistance;
uniform float uSize;
uniform float uArrive;
uniform float uSweep;
uniform float uPulse;
uniform vec3 uRamp[5];
uniform vec3 uIdle;
uniform vec3 uAccent;
uniform vec3 uShape[${MAX_SHAPES + 1}];
uniform float uLock[${MAX_SHAPES + 1}];
uniform vec4 uGuess;
uniform float uGuessKind; // 0 none, 1 plane, 2 sphere
uniform float uThreshold;
varying vec4 vColor;

vec3 hash(vec3 p) {
  p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
  return fract(sin(p) * 43758.5453) - 0.5;
}

float glow(float since) { return since < 0.0 ? 0.0 : exp(-since * 34.0); }

void main() {
  vec3 noise = hash(aPosition);
  float left = 1.0 - uArrive;
  gl_Position = uMatrix * vec4(aPosition + noise * left * vec3(3.0, 2.2, 3.0), 1.0);

  // Depth ramp by true distance to the sensor, from the moment the sweep reaches the point.
  float depth = clamp((distance(aPosition, uSensor) - 1.4) / 5.6, 0.0, 0.999) * 4.0;
  int slot = int(depth);
  vec3 color = mix(uRamp[slot], uRamp[slot + 1], fract(depth));
  float seen = step(aAngle, uSweep);
  float flash = uSweep < 1.0 ? glow(uSweep - aAngle) : 0.0;
  flash = max(flash, uPulse < 0.0 ? 0.0 : 0.6 * glow(uPulse - aAngle));
  color = mix(uIdle, color, seen);
  float alpha = mix(0.35, 0.85, seen);

  // The same inlier test RANSAC runs, for the guess on screen.
  float lock = uLock[int(aLabel)];
  float gap = 1.0;
  if (uGuessKind > 1.5) gap = abs(distance(aPosition, uGuess.xyz) - uGuess.w);
  else if (uGuessKind > 0.5) gap = abs(dot(aPosition, uGuess.xyz) + uGuess.w);
  float agrees = step(gap, uThreshold) * step(lock, 0.5);
  color = mix(color, uAccent, agrees * 0.85);

  color = mix(color, uShape[int(aLabel)], lock * 0.86);
  alpha = mix(alpha, aLabel < 0.5 ? 0.4 : 0.9, lock);
  color = mix(color, uAccent, flash * 0.45);
  float size = uSize * sqrt(uDistance / max(gl_Position.w, 0.5));
  // A shape swells for a moment while it locks on.
  gl_PointSize = size * (1.0 + 0.5 * flash + 0.45 * agrees + 1.6 * lock * (1.0 - lock));
  vColor = vec4(color, alpha * (0.15 + 0.85 * uArrive) + 0.15 * flash);
}`

export const POINT_FRAGMENT = `
precision highp float;
varying vec4 vColor;
${FADE}
void main() {
  float edge = 1.0 - smoothstep(0.32, 0.5, length(gl_PointCoord - 0.5));
  float alpha = min(1.0, vColor.a) * edge * fade();
  gl_FragColor = vec4(vColor.rgb * alpha, alpha);
}`

export const LINE_VERTEX = `
precision highp float;
attribute vec4 aLine;
uniform mat4 uMatrix;
varying float vAt;
void main() {
  gl_Position = uMatrix * vec4(aLine.xyz, 1.0);
  vAt = aLine.w;
}`

export const LINE_FRAGMENT = `
precision highp float;
varying float vAt;
uniform vec4 uColor;
uniform float uReveal;
uniform float uTail; // 1: brighter towards the end of the line (laser beams)
${FADE}
void main() {
  if (vAt > uReveal) discard;
  float alpha = uColor.a * mix(1.0, vAt * vAt, uTail) * fade();
  gl_FragColor = vec4(uColor.rgb * alpha, alpha);
}`
