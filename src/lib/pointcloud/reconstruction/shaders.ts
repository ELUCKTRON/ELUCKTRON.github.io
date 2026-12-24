export const CLOUD_VERTEX = `
precision highp float;
attribute vec3 aPosition;
attribute vec3 aColor;
uniform mat4 uMatrix;
uniform float uStep;
uniform float uSize;
uniform float uDistance;
uniform vec3 uDepth; // z of the first camera, nearest and farthest depth
uniform vec3 uRamp[5];
uniform float uPhoto; // 0 depth colours, 1 the colours of the photo
varying vec3 vColor;

void main() {
  vec3 position = aPosition * uStep;
  gl_Position = uMatrix * vec4(position, 1.0);
  gl_PointSize = uSize * min(1.7, uDistance / max(gl_Position.w, 0.5));

  float depth = clamp((uDepth.x - position.z - uDepth.y) / (uDepth.z - uDepth.y), 0.0, 0.999) * 4.0;
  int slot = int(depth);
  vec3 ramp = mix(uRamp[slot], uRamp[slot + 1], fract(depth));
  // Lifted a little: black plastic must stay visible on the dark ground.
  vec3 photo = 0.2 + 0.8 * pow(aColor, vec3(0.85));
  vColor = mix(ramp, photo, uPhoto);
}`

export const CLOUD_FRAGMENT = `
precision mediump float;
varying vec3 vColor;
void main() {
  if (length(gl_PointCoord - 0.5) > 0.5) discard;
  gl_FragColor = vec4(vColor, 1.0);
}`
