/* Pieces that several drawing programs share. */
export const HEAD = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform vec2 res;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * .5 + noise(p * 2.1 + 7.) * .27 + noise(p * 4.3 + 3.) * .15 + noise(p * 8.7) * .08; }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float grey(vec3 c) { return dot(c, vec3(.299, .587, .114)); }
/* a six sided window; flat sides above and below, or left and right */
float hexFlat(vec2 p) { p = abs(p); return max(p.y, p.y * .5 + p.x * .8660254); }
float hexSide(vec2 p) { p = abs(p); return max(p.x, p.x * .5 + p.y * .8660254); }
`;

/* the flake that lies in the hand: the light it gives, and how much of the place it covers */
export const ICE = `
uniform sampler2D flake, crystal;
uniform vec2 C, lamp, fall, tilt;
uniform float s, roll, flip, spin, near;
vec2 lay(vec2 q) {
  /* the thin plate turned in space, seen with perspective */
  float cy = cos(tilt.x), sy = sin(tilt.x), cx = cos(tilt.y), sx = sin(tilt.y);
  vec3 X = vec3(cy, sx * sy, -cx * sy), Y = vec3(0., cx, sx);
  vec2 n = q / 380.; float k = .24;
  mat2 M = mat2(X.x - n.x * X.z * k, X.y - n.y * X.z * k, Y.x - n.x * Y.z * k, Y.y - n.y * Y.z * k);
  return rot(-spin) * (inverse(M) * q);
}
vec4 flakeAt(vec2 q) {
  if (max(abs(q.x), abs(q.y)) >= 384.) return vec4(0.);
  vec2 u = q / 768. + .5, uc = q * 2.5 / 2048. + .5;
  vec4 f = texture(flake, u);
  vec3 big = near > 0. ? texture(crystal, uc).rgb : vec3(0.);
  vec3 L = mix(f.rgb, big * 1.05, near);
  /* light has a side: edges that look at the lamp burn, the others stay blue */
  vec2 e = vec2(2.2, 0.) / 768.;
  vec3 k3 = vec3(.299, .587, .114);
  float gx = dot(textureLod(flake, u + e.xy, 1.2).rgb - textureLod(flake, u - e.xy, 1.2).rgb, k3);
  float gy = dot(textureLod(flake, u + e.yx, 1.2).rgb - textureLod(flake, u - e.yx, 1.2).rgb, k3);
  vec2 g = vec2(gx, gy);
  if (near > 0.) {
    vec2 ec = vec2(3., 0.) / 2048.;
    float bx = dot(textureLod(crystal, uc + ec.xy, 1.).rgb - textureLod(crystal, uc - ec.xy, 1.).rgb, k3);
    float by = dot(textureLod(crystal, uc + ec.yx, 1.).rgb - textureLod(crystal, uc - ec.yx, 1.).rgb, k3);
    g = mix(g, vec2(bx, by), near);
  }
  float side = dot(rot(spin) * g, lamp) * 2.9;
  float lum = grey(L);
  L *= clamp(1.02 + side, .45, 2.1);
  L += vec3(.62, .8, 1.) * lum * max(0., side) * .55;
  return vec4(L, mix(f.a, smoothstep(.02, .25, lum), near));
}
`;
