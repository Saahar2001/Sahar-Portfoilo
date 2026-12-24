/* The winter night of the beginning: stars, mountains of snow, falling snow, and her name, written with snow crystals. */
import { program, pass, still, get } from './gl.js';
import { HEAD } from './head.js';

/* ---- the stars and the milky way, painted once into a picture as large as the screen ---- */
const STARS = HEAD + `
uniform float q, high;
void main() {
  vec2 p = v * res / q; float y = p.y / high, wide = res.x / q;
  vec2 w = rot(.60) * (p - vec2(wide * .60, high * .22)) / high;
  float n = fbm(w * vec2(1.7, 3.2) + 4.), m = fbm(w * vec2(4.2, 8.) + 11.), band = exp(-pow((w.y + (n - .5) * .20) / .19, 2.));
  float dust = smoothstep(.40, .70, m) * exp(-pow((w.y + (n - .5) * .16) / .085, 2.));
  vec3 col = band * (.045 + .80 * n * n * n) * vec3(.40, .60, .95) * (1. - .75 * dust);
  for (int i = 0; i < 4; i++) {
    float j = float(i), c = i == 0 ? 5. : i == 1 ? 9. : i == 2 ? 21. : 64., s = i == 0 ? .42 : i == 1 ? .55 : i == 2 ? .78 : 1.15, much = i == 0 ? .05 + .34 * band : i == 1 ? .07 + .20 * band : i == 2 ? .17 : .26;
    vec2 g = p / c + j * 17.31, id = floor(g), o_ = (vec2(hash(id + 3.7), hash(id + 9.1)) - .5) * .8, d = (fract(g) - .5 - o_) * c; float h = hash(id + 21.3), b = hash(id + 5.5);
    s = max(s, .62 / q); col += step(1. - much, h) * (i == 0 ? .30 * b : i == 1 ? .22 + .55 * b * b : i == 2 ? .36 + .80 * b * b : .65 + .80 * b) * exp(-dot(d, d) / (s * s)) * mix(vec3(.72, .85, 1.), vec3(1.), b);
    if (i == 3) col += step(1. - much, h) * .10 * b * exp(-length(d) / 3.2) * vec3(.55, .75, 1.);
  }
  o = vec4(col, 1.);
}`;

/* ---- the sky with its mountains. It hangs in front of the first scene and moves up when we go down ---- */
const SKY = HEAD + `
uniform sampler2D stars, ridge;
uniform float q, high, down, horizon, wideR, midR, rise, land;
void main() {
  vec2 p = v * res / q; float Y = p.y + down, y = Y / horizon;
  vec3 col = mix(vec3(.012, .034, .105), vec3(.027, .088, .230), smoothstep(0., .70, y));
  col = mix(col, vec3(.110, .262, .520), pow(smoothstep(.34, 1.02, y), 1.8));
  col += texture(stars, vec2(v.x, 1. - clamp((p.y + down * .40) / high, .001, .999))).rgb * (1. - smoothstep(.70, 1.02, y));
  float t = (Y - horizon) / (wideR * rise), a = 1.;
  if (t > -.02) {
    vec4 m = texture(ridge, vec2((p.x - midR) / wideR + .5, clamp(t, .004, .995)));
    col = mix(col, m.rgb, m.a * smoothstep(-.02, .0, t) * land);
    /* the foot of the mountains stands in mist. Under it the first scene begins */
    float n = fbm(vec2(p.x / high * 2.2, Y / high * 3.6)) - .5;
    col = mix(col, vec3(.40, .57, .83), smoothstep(.34, .74, t + n * .42) * .94);
    a = 1. - smoothstep(.60, .95, t + n * .30);
  }
  col += (hash(p + 3.1) - .5) * .012;
  o = vec4(col * a, a);
}`;

/* ---- one crystal from the sheet: its light, and how much of the place it covers ---- */
const BIT = `#version 300 es
precision highp float;
uniform sampler2D bits;
out vec4 o;
vec2 bit(float kind, float turn, float lod) {
  float c = cos(turn), s = sin(turn); vec2 d = mat2(c, s, -s, c) * (gl_PointCoord - .5); if (max(abs(d.x), abs(d.y)) > .497) return vec2(0.);
  return textureLod(bits, (vec2(mod(kind, 4.), floor(kind / 4.)) + .5 + d) / vec2(4., 2.), lod).ra;
}
`;
const CHANCE = `
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec4 four(float n) { return vec4(hash(vec2(n * .731, .53)), hash(vec2(n * .417, 1.71)), hash(vec2(n * .913, 2.37)), hash(vec2(n * .271, 3.91))); }
`;

/* ---- the name. a: place, b: radius, shape, turn, light, d: where on the big flake this crystal ends ---- */
const NAME_V = `#version 300 es
precision highp float;
in vec2 a; in vec4 b; in vec3 d;
uniform vec2 res, sign;
uniform vec3 at, finger;
uniform vec4 nest;
uniform float q, wide, high, tall, form, gone, flow, dir, flip, sweep, cell;
flat out vec4 k; flat out vec2 s;
${CHANCE}
void main() {
  float n = float(gl_VertexID), R = b.x / 255. * .04 * at.z; vec4 h = four(n); vec2 u = a * 1.2 - .1, E = at.xy + (u - vec2(.5, tall * .5)) * at.z, P = E;
  float read = clamp(dir > 0. ? 1. - u.x : u.x, 0., 1.), show = 1., big = 1., spin = 0., flash = 0.;
  /* out of the sign, along the sky, and like falling snow down into its letter. The first letter is written first */
  float wait = read * .56 + h.x * .30, T = .62 + .24 * h.y, t = clamp((form - wait) / T, 0., 1.);
  if (t < 1.) {
    float e = 1. - pow(1. - t, 2.2), f = 1. - e; vec2 S = sign + (h.xy - .5) * 18., M = vec2(mix(sign.x, E.x, .74) + (h.z - .5) * .34 * wide, mix(sign.y, E.y, .10) + (h.w - .46) * .66 * high);
    P = f * f * S + 2. * f * e * M + e * e * E + vec2(sin(t * 7. + h.w * 6.28), cos(t * 6. + h.z * 6.28)) * 44. * f * e;
    big = mix(.22, 1., smoothstep(0., .34, t)) * (1. + sin(3.14159 * e) * (.35 + 1.25 * h.w)); spin = f * (h.y > .5 ? 5.5 : -5.5); show = smoothstep(0., .07, t); flash = .30 * f;
  } else flash = exp(-(form - wait - T) * 5.5) * .70;
  flash += exp(-pow((read + u.y * .10 - sweep) / .055, 2.)) * .55;
  /* near the pointer they step aside and turn */
  vec2 z = E - finger.xy; float l = length(z), near = finger.z * exp(-l * l / (at.z * at.z * .0042)); P += z / max(l, 1.) * near * R * 1.5; spin += near * (h.x > .5 ? 1.1 : -1.1); flash += near * .25;
  /* the way into the big flake: with the scroll, or as the snow that leaves the name in the beginning */
  float w = 0.;
  if (flow >= 0.) { w = clamp((flow - d.z / 21504. * .36 - h.x * .16) / (.60 + .20 * h.y), 0., 1.); show *= step(.0001, w) * smoothstep(0., .10, w); }
  else if (gone > 0.) { float order = clamp(abs(E.x - nest.x) / (abs(at.x - nest.x) + at.z * .5), 0., 1.); w = clamp(gone * 1.62 - (order * .42 + h.x * .20), 0., 1.); }
  if (w > 0.) {
    float g = w * w * (3. - 2. * w), cr = cos(nest.w), sr = sin(nest.w), up = sin(3.14159 * g); vec2 y = vec2(d.x * flip, d.y) / 64. * nest.z, G = nest.xy + vec2(cr * y.x - sr * y.y, sr * y.x + cr * y.y), way = G - E;
    P = mix(P, G, g) + vec2(-way.y, way.x) * up * (h.z - .42) * .42 + vec2(0., -up * 40. * h.w); spin += g * (h.y > .5 ? 5. : -5.); big *= mix(1., clamp(15. * nest.z / max(R, .1), .5, 2.2), g) * (1. + up * .45); show *= 1. - smoothstep(.88, 1., w); flash += smoothstep(.72, .95, w) * .7;
  }
  float size = max(R * 2.12 * big * q, 1.6);
  k = vec4(b.y, b.z / 255. * 1.0472 + spin, clamp(log2(cell / size) - .30, 0., 5.), .75 + b.w / 255. * .40); s = vec2(show, flash);
  if (show <= 0.) { gl_Position = vec4(3.); gl_PointSize = 1.; return; }
  gl_PointSize = size; vec2 x = P * q / res * 2. - 1.; gl_Position = vec4(x.x, -x.y, 0., 1.);
}`;
const NAME_F = BIT + `
flat in vec4 k; flat in vec2 s;
void main() {
  vec2 f = bit(k.x, k.y, k.z), r = gl_PointCoord - .5; float a = f.y * s.x, l = clamp((f.x - .45) / .5, 0., 1.) * k.w;
  o = vec4(min(mix(vec3(.471, .698, .933), vec3(.965, .984, 1.), l) + s.y * vec3(.34, .22, .10), 1.) * a, a);
  o.rgb += s.y * s.x * .34 * exp(-dot(r, r) * 26.) * vec3(.50, .76, 1.);
}`;

/* ---- the falling snow, from far and small to near and soft ---- */
const SNOW_V = `#version 300 es
precision highp float;
uniform vec2 res; uniform float q, wide, high, down, time, show, many;
flat out vec4 k; flat out vec2 s;
${CHANCE}
void main() {
  float n = float(gl_VertexID); vec4 h = four(n + 7.), g = four(n * 1.7 + 311.); float z = pow(n / many, 2.2), size = mix(2.6, 9., pow(n / many, .8)) * (.75 + .5 * h.w); if (n > many - 6.) size = mix(18., 34., h.w);
  float fall = mix(24., 105., z) * (.8 + .4 * h.z), hi = high + 120.;
  vec2 P = vec2(mod(h.x * (wide + 120.) + sin(time * (.35 + .4 * h.w) + h.y * 6.28) * mix(9., 34., z) + time * mix(3., 12., z), wide + 120.) - 60., mod(h.y * hi + time * fall - down * mix(.50, 1.35, z), hi) - 60.);
  k = vec4(floor(g.x * 5.99), g.y * 6.28 + time * (g.z - .5) * 1.4, 0., 0.); if (k.x > 2.5) k.x = k.x > 4.5 ? 7. : 4.; bool near = n > many - 6.;
  size *= q; k.z = clamp(log2(192. / size), 0., 5.) + (near ? 3.2 : 0.); s = vec2((near ? .15 : mix(.35, .95, .4 * z + .6 * g.w)) * show, near ? 1. : 0.);
  gl_PointSize = max(size, 1.6); vec2 x = P * q / res * 2. - 1.; gl_Position = vec4(x.x, -x.y, 0., 1.);
}`;
const SNOW_F = BIT + `
flat in vec4 k; flat in vec2 s;
void main() { vec2 f = bit(k.x, k.y, min(k.z, 5.)); float a = f.y * s.x; if (s.y > .5) { float r = length(gl_PointCoord - .5) * 2.; a = smoothstep(1., .1, r) * s.x * (.7 + .6 * f.y); } o = vec4(mix(vec3(.72, .86, 1.), vec3(1.), f.x) * a, a * .9); }`;

export function winter(gl, base, wake) {
  const P = { stars: program(gl, STARS), sky: program(gl, SKY), name: program(gl, NAME_F, NAME_V, ['a', 'b', 'd']), snow: program(gl, SNOW_F, SNOW_V) }, none = gl.createVertexArray(), names = {}; let night = null, baked = '', goals = null;
  const buffer = data => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); };
  const me = {
    P, bits: still(gl, base + 'a/bits.webp', { onload: wake }), ridge: still(gl, base + 'a/ridge.webp', { onload: wake, mips: false }),
    /* the places on the big flake where the crystals land */
    goal: get(base + 'a/goal.bin').then(b => b.arrayBuffer()).then(b => { goals = new Int16Array(b); for (const l in names) names[l].join?.(); wake(); }).catch(e => console.warn(e.message)),
    /* her name in one language: the crystals, the large ones first */
    name(lang) {
      const n = names[lang] || (names[lang] = { ready: false }); if (n.done) return n;
      n.done = get(base + 'a/name-' + lang + '.bin').then(b => b.arrayBuffer()).then(b => {
        if (gl.isContextLost()) return n; [n.n, n.tall] = new Float32Array(b, 0, 4); n.vao = gl.createVertexArray(); gl.bindVertexArray(n.vao); buffer(new Uint8Array(b, 16));
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.UNSIGNED_SHORT, true, 8, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, false, 8, 4); gl.bindVertexArray(null);
        n.join = () => { if (!goals || n.whole) return; const m = goals.length / 3, l = new Int16Array(n.n * 4); for (let i = 0, j = 0; i < n.n; i++) { j = (j + 389) % m; l.set(goals.subarray(j * 3, j * 3 + 3), i * 4); } gl.bindVertexArray(n.vao); buffer(l); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.SHORT, false, 8, 0); gl.bindVertexArray(null); n.whole = true; };
        n.join(); n.ready = true; wake(); return n;
      }).catch(e => { n.failed = true; console.warn(e.message); return n; });
      return n;
    },
    /* the picture of the stars is painted again only when the window has another size */
    bake(o) {
      const key = [...o.res, o.q].join(); if (baked === key) return true; if (!P.stars.ready()) { gl.late = true; return false; }
      if (night) gl.deleteTexture(night); night = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, night); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, ...o.res);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, night, 0);
      pass(gl, P.stars, { res: o.res, q: o.q, high: o.high }); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); baked = key; return true;
    },
    sky(o) { if (!P.sky.ready() || !me.bake(o)) { gl.late = true; return false; } pass(gl, P.sky, { ...o, stars: night, ridge: me.ridge.tex, rise: RISE }); return true; },
    snow(o) { if (!me.bits.ready) return; gl.bindVertexArray(none); pass(gl, P.snow, { ...o, bits: me.bits.tex }, () => gl.drawArrays(gl.POINTS, 0, o.many)); gl.bindVertexArray(null); },
    letters(o) {
      const n = names[o.lang]; if (!n || !n.ready || !me.bits.ready) { if (!n || !n.failed) gl.late = true; return; }
      gl.bindVertexArray(n.vao); if (!n.whole) gl.vertexAttrib3f(2, 0, 0, 0); pass(gl, P.name, { form: 9, gone: 0, flow: -1, sweep: -1, finger: [0, 0, 0], ...o, tall: n.tall, bits: me.bits.tex, cell: me.bits.w / 4 }, () => gl.drawArrays(gl.POINTS, 0, n.n)); gl.bindVertexArray(null);
    },
    /* after the beginning the sky is not needed any more */
    drop() { if (night) gl.deleteTexture(night); night = null; baked = ''; me.ridge.drop?.(); },
  };
  return me;
}
/* the picture of the mountains: height for every part of its width */
export const RISE = .3886;
