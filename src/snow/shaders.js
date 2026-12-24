/* All drawing. Every pass works in screen pixels, with the origin at the top left. */

const HEAD = `#version 300 es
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

/* -------- the hand: air behind, wool and ice in front -------- */
export const HAND = HEAD + `
uniform sampler2D air, wool, flake, crystal;
uniform vec2 C, lamp, fall, tilt;
uniform float s, sb, roll, flip, spin, near, open, alpha, dusk, dawn, ice, woolShow, grain;
uniform vec4 shade;

vec2 lay(vec2 q) {
  /* the thin plate turned in space, seen with perspective */
  float cy = cos(tilt.x), sy = sin(tilt.x), cx = cos(tilt.y), sx = sin(tilt.y);
  vec3 X = vec3(cy, sx * sy, -cx * sy), Y = vec3(0., cx, sx);
  vec2 n = q / 380.; float k = .24;
  mat2 M = mat2(X.x - n.x * X.z * k, X.y - n.y * X.z * k, Y.x - n.x * Y.z * k, Y.y - n.y * Y.z * k);
  return rot(-spin) * (inverse(M) * q);
}
void main() {
  vec2 p = v * res, d = rot(-roll) * (p - C); d.x *= flip;
  vec2 pic = vec2(735., 620.) + d / s, far = vec2(735., 620.) + d / sb;
  vec3 col = texture(air, far / vec2(2720., 1536.)).rgb;
  vec2 w = (pic - vec2(0., 740.)) / vec2(1640., 796.);
  if (woolShow > 0. && w.x < 1. && w.y > 0.) {
    vec2 wc = vec2(abs(w.x), min(w.y, 2. - w.y));
    vec4 k = texture(wool, clamp(wc, .001, .999));
    col = mix(col, k.rgb, k.a * woolShow * smoothstep(1., .97, w.x));
  }
  vec2 q = lay(d / s - fall);
  float hex = hexSide(q);
  vec2 u = q / 768. + .5, uc = q * 2.5 / 2048. + .5;
  if (ice > 0. && max(abs(q.x), abs(q.y)) < 384.) {
    vec4 f = texture(flake, u);
    vec3 big = texture(crystal, uc).rgb;
    vec3 L = mix(f.rgb, big * 1.05, near);
    /* light has a side: edges that look at the lamp burn, the others stay blue */
    vec2 e = vec2(2.2, 0.) / 768.;
    vec3 k3 = vec3(.299, .587, .114);
    float gx = dot(textureLod(flake, u + e.xy, 1.2).rgb - textureLod(flake, u - e.xy, 1.2).rgb, k3);
    float gy = dot(textureLod(flake, u + e.yx, 1.2).rgb - textureLod(flake, u - e.yx, 1.2).rgb, k3);
    vec2 ec = vec2(3., 0.) / 2048.;
    float bx = dot(textureLod(crystal, uc + ec.xy, 1.).rgb - textureLod(crystal, uc - ec.xy, 1.).rgb, k3);
    float by = dot(textureLod(crystal, uc + ec.yx, 1.).rgb - textureLod(crystal, uc - ec.yx, 1.).rgb, k3);
    vec2 g = rot(spin) * mix(vec2(gx, gy), vec2(bx, by), near);
    float side = dot(g, lamp) * 2.9;
    float lum = grey(L);
    L *= clamp(1.02 + side, .45, 2.1);
    L += vec3(.62, .8, 1.) * lum * max(0., side) * .55;
    float body = mix(f.a, smoothstep(.02, .25, lum), near);
    col = col * (1. - .17 * body * ice) + L * ice;
  }
  /* the hour of the day */
  vec3 warm = col * vec3(1.12, .99, .94) + vec3(.44, .20, .08) * pow(smoothstep(1.05, .0, distance(v * vec2(1., .8), vec2(flip > 0. ? .44 : .56, .74))), 1.35) + vec3(.10, .045, .03);
  col = mix(col, warm, dawn);
  col = mix(col, col * vec3(.56, .66, .86), dusk);
  /* a quiet place for the words */
  vec2 z = (p - shade.xy) / shade.zw;
  col = mix(col, mix(vec3(.030, .095, .250), vec3(.050, .105, .240), dawn), .66 * smoothstep(1.35, .15, length(z)));
  col += (hash(p + 3.1) - .5) * grain;
  float hole = smoothstep(61.5, 58.5, hex) * open;
  float a = alpha * (1. - hole);
  o = vec4(clamp(col, 0., 1.) * a, a);
}`;

/* -------- the film: ice corridor, or the way down from the sky -------- */
export const FILM = HEAD + `
uniform sampler2D a, b;
uniform vec2 C, F0, size;
uniform float mixv, s, flip, blur, alpha, sharp, lift, cold;
uniform vec2 za;
uniform vec3 hole;
uniform vec4 mist, mistc;
uniform float mistSoft, tone;

vec3 cubic(sampler2D t, vec2 x) {
  /* smooth and crisp enlargement: nine taps folded into five */
  vec2 p = x * size, c = floor(p - .5) + .5, f = p - c;
  vec2 w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f);
  vec2 w12 = w1 + w2, o12 = w2 / w12, t0 = (c - 1.) / size, t3 = (c + 2.) / size, t12 = (c + o12) / size;
  vec4 r = vec4(textureLod(t, vec2(t12.x, t0.y), 0.).rgb, 1.) * (w12.x * w0.y) + vec4(textureLod(t, vec2(t0.x, t12.y), 0.).rgb, 1.) * (w0.x * w12.y)
    + vec4(textureLod(t, t12, 0.).rgb, 1.) * (w12.x * w12.y) + vec4(textureLod(t, vec2(t3.x, t12.y), 0.).rgb, 1.) * (w3.x * w12.y) + vec4(textureLod(t, vec2(t12.x, t3.y), 0.).rgb, 1.) * (w12.x * w3.y);
  return max(r.rgb / r.a, 0.);
}
void main() {
  vec2 p = v * res, d = (p - C) / s; d.x *= flip;
  /* the two neighbouring pictures are stretched towards each other, so nothing shows double */
  vec2 e = d / size / za.x, e2 = d / size / za.y;
  vec3 col = vec3(0.);
  if (blur > .004) {
    float j = hash(p) - .5;
    for (int i = 0; i < 9; i++) {
      float k = 1. + blur * ((float(i) + .5 + j) / 9. - .5);
      col += mix(texture(a, F0 + e * k).rgb, texture(b, F0 + e2 * k).rgb, mixv);
    }
    col /= 9.;
  } else {
    vec2 x = F0 + e, y = F0 + e2;
    vec3 ca = cubic(a, x);
    col = mixv > .002 ? mix(ca, cubic(b, y), mixv) : ca;
    vec2 px = 1.35 / size;
    vec3 soft = (texture(a, x + vec2(px.x, 0.)).rgb + texture(a, x - vec2(px.x, 0.)).rgb + texture(a, x + vec2(0., px.y)).rgb + texture(a, x - vec2(0., px.y)).rgb) * .25;
    if (mixv > .002) soft = mix(soft, (texture(b, y + vec2(px.x, 0.)).rgb + texture(b, y - vec2(px.x, 0.)).rgb + texture(b, y + vec2(0., px.y)).rgb + texture(b, y - vec2(0., px.y)).rgb) * .25, mixv);
    col += clamp((col - soft) * sharp, -.09, .09);
  }
  /* grade: colder, a little more light and depth */
  float g = grey(col);
  col = mix(col, vec3(g) * vec3(.93, 1., 1.09), .30 * cold);
  col = mix(col, col * vec3(.94, .985, 1.075), cold);
  col = mix(col, 1. - (1. - col) * (1. - col * .55), lift);
  /* night: the same clouds and mountains by starlight */
  if (tone > 0.) {
    /* the blue line of the horizon keeps its own light */
    float l = grey(col), top = max(col.r, max(col.g, col.b)), sat = (top - min(col.r, min(col.g, col.b))) / max(top, .001);
    vec3 nightc = mix(col, vec3(l), .35) * mix(vec3(.12, .20, .42), vec3(.34, .48, .80), l);
    col = mix(col, nightc, tone * (1. - .78 * smoothstep(.38, .72, sat)));
  }
  if (mistc.a > 0.) {
    vec2 z = abs(p - mist.xy) - mist.zw;
    float dd = length(max(z, 0.)) / mistSoft + min(max(z.x, z.y), 0.) / mistSoft;
    if (dd < 1.3) {
      float n = dd > -.6 ? fbm(p / mistSoft * 2.2) - .5 : 0.;
      float m = smoothstep(1., -.25, dd + n * .55) * mistc.a;
      col = mix(col, mistc.rgb, m);
    }
  }
  float al = alpha;
  if (hole.z > 0.) al *= mix(1., smoothstep(hole.x - hole.y, hole.x + hole.y, hexFlat(p - C)), hole.z);
  o = vec4(clamp(col, 0., 1.) * al, al);
}`;

/* -------- a picture frozen in a sheet of ice -------- */
export const SHEET = HEAD + `
uniform sampler2D pic, a;
uniform vec2 at, half_, tilt, C, F0, size, src, lamp;
uniform vec4 part;
uniform float s, flip, rim, round_, alpha, soft, gloss, shadow, kind, frost, wave, time, dim;

float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
/* corners are cut the way ice cuts them */
float cut(vec2 p, vec2 b, float c) { p = abs(p); vec2 q = p - b; float d = max(q.x, q.y); return max(d, dot(p - b, vec2(.8660254, .5)) + c * .5); }
void main() {
  vec2 p = v * res, q = p - at;
  vec2 big = half_ + rim;
  if (abs(q.x) > big.x * 1.35 + 60. || abs(q.y) > big.y * 1.35 + 90.) discard;
  float cy = cos(tilt.x), sy = sin(tilt.x), cx = cos(tilt.y), sx = sin(tilt.y);
  vec3 X = vec3(cy, sx * sy, -cx * sy), Y = vec3(0., cx, sx);
  vec2 n = q / max(big.x, big.y); float k = .28;
  mat2 M = mat2(X.x - n.x * X.z * k, X.y - n.y * X.z * k, Y.x - n.x * Y.z * k, Y.y - n.y * Y.z * k);
  vec2 f = inverse(M) * q;
  float aa = max(1., soft * 2.);
  float outer = kind > .5 ? box(f, big, round_ + rim) : cut(f, big, rim * 1.6);
  float inner = kind > .5 ? box(f, half_, round_) : box(f, half_, round_);
  /* shadow on what lies behind */
  float sh = shadow * exp(-pow(max(0., outer + 4.) / (26. + rim * 2.2), 2.) * 1.2) * smoothstep(-big.y * 1.2, big.y, f.y + 30.);
  vec4 res_ = vec4(vec3(.02, .07, .19) * sh * .55, sh * .55);
  float body = smoothstep(aa, -aa, outer);
  if (body > 0.) {
    /* the ice around the picture bends the film behind it */
    float depth = clamp(-outer / max(rim, 1.), 0., 1.);
    vec2 e = vec2(1.5, 0.);
    float ox = (kind > .5 ? box(f + e.xy, big, round_ + rim) : cut(f + e.xy, big, rim * 1.6)) - outer, oy = (kind > .5 ? box(f + e.yx, big, round_ + rim) : cut(f + e.yx, big, rim * 1.6)) - outer;
    vec2 nn = normalize(vec2(ox, oy) + 1e-5);
    float bevel = 1. - smoothstep(0., .42, depth), bevelIn = smoothstep(.62, 1., depth);
    vec2 bend = nn * (bevel * 46. - bevelIn * 18.) + (fbm(f * .045) - .5) * 22.;
    vec2 d = (p + bend - C) / s; d.x *= flip;
    vec3 ice = textureLod(a, F0 + d / size, 1.6).rgb;
    float lit = dot(nn, -lamp);
    ice = ice * (.93 + .10 * lit) + vec3(.10, .13, .17);
    ice += vec3(1.) * bevel * (.10 + .62 * pow(max(0., lit), 2.)) + vec3(.7, .86, 1.) * bevel * .22 * max(0., -lit);
    ice += vec3(1.) * smoothstep(.80, .97, depth) * (.18 + .30 * max(0., -lit));
    float fr = fbm(f * .11) * .62 + fbm(f * .37 + 9.) * .38;
    ice = mix(ice, vec3(.93, .965, 1.), frost * smoothstep(.50, .78, fr + .16 * bevelIn));
    if (kind > .5) ice = mix(vec3(.055, .075, .115), vec3(.32, .40, .52), .55 * bevel + .3 * max(0., lit) * bevel);
    /* the picture itself: whole, straight, clear */
    vec2 t = f / half_ * .5 + .5;
    t = part.xy + t * part.zw;
    vec2 w = vec2(0.);
    if (wave > 0.) { float y = t.y; w = vec2(sin(y * 46. + time * 2.1) * .5 + sin(y * 91. - time * 3.3) * .3, sin(t.x * 9. + y * 30. + time * 1.7) * .35) * wave * .013 * (1. + 1.5 * smoothstep(.2, 1., y)); }
    float lod = soft > .8 ? log2(soft) + .4 : -.55;
    vec3 c;
    if (soft > .8) c = textureLod(pic, t + w, max(0., lod + log2(max(1., src.x * part.z / (half_.x * 2.))))).rgb;
    else c = texture(pic, t + w, lod).rgb;
    if (wave > 0.) c = mix(c, vec3(.88, .94, 1.), wave * .34 * smoothstep(.25, .9, fbm(vec2(t.x * 3., t.y * 7. - time * .35))));
    float sweep = smoothstep(.16, 0., abs(dot(f / big, vec2(.55, .32)) - gloss));
    c += vec3(.9, .96, 1.) * sweep * .34 * step(-1.4, gloss) * step(gloss, 1.4);
    c = mix(c, vec3(.045, .11, .26), dim);
    float inside = smoothstep(aa * .5, -aa * .5, inner);
    vec3 col = mix(ice, c, inside);
    /* a hair of shade where the picture meets the ice */
    col *= 1. - .22 * smoothstep(3.5, 0., abs(inner)) * (1. - inside * .5);
    res_ = mix(res_, vec4(col, 1.), body);
  }
  o = res_ * alpha;
}`;

/* -------- the evening room -------- */
export const ROOM = HEAD + `
uniform sampler2D pic, maps;
uniform vec2 C, pivot, shift;
uniform float s, flip, alpha, white, time, ping, snow, dark;
uniform vec4 shade;
void main() {
  vec2 p = v * res, d = (p - C) / s; d.x *= flip;
  vec2 u = pivot + d / vec2(2200., 1242.);
  vec3 m = textureLod(maps, clamp(u, .001, .999), 0.).rgb;
  /* near things move more than far things */
  vec2 w = u + shift * (m.r - .45);
  m = textureLod(maps, clamp(w, .001, .999), 0.).rgb;
  w = u + shift * (m.r - .45);
  vec3 c = texture(pic, w).rgb;
  m = textureLod(maps, clamp(w, .001, .999), 0.).rgb;
  if (snow > 0. && m.g > .02) {
    float f = 0.;
    for (int i = 0; i < 3; i++) {
      float fi = float(i), z = 26. + fi * 17.; vec2 g = vec2(w.x * 1.77, w.y) * z; g.y -= time * (1.5 + fi * .55); g.x += sin(time * .5 + g.y * .25 + fi) * .5;
      vec2 id = floor(g), q = fract(g) - .5; float h = hash(id + fi * 31.);
      q -= (vec2(hash(id + 5.), hash(id + 9.)) - .5) * .6;
      f += smoothstep(.16, .02, length(q)) * step(.80, h) * (.85 - fi * .2);
    }
    c += vec3(.78, .87, 1.) * f * m.g * snow * .8;
  }
  /* the small sensor on the wall wakes up */
  vec2 sen = vec2(.5325, .0735); float r = length((w - sen) * vec2(1.771, 1.));
  if (ping > 0.) {
    float t = fract(time * .55), ring = smoothstep(.010, 0., abs(r - t * .20)) * (1. - t);
    c += vec3(.45, .78, 1.) * (ring * .85 + smoothstep(.05, 0., r) * .55 + smoothstep(.012, 0., r) * .9) * ping;
  }
  vec2 z = (p - shade.xy) / shade.zw;
  c = mix(c, vec3(.035, .085, .205), .80 * dark * smoothstep(1.3, .2, length(z)));
  c = mix(c, vec3(.88, .94, 1.), white);
  c += (hash(p) - .5) * .012;
  o = vec4(clamp(c, 0., 1.) * alpha, alpha);
}`;

/* -------- the crystal at night, close: six arms, six fields -------- */
export const NIGHT = HEAD + `
uniform sampler2D crystal, grow;
uniform vec2 H, lamp;
uniform float s, turn, alpha, arm, sweep, frozen, quiet, dim, stars, glow, big;
void main() {
  vec2 p = v * res, d = p - H;
  float r = length(d) / (s * 1024.);
  vec3 col = mix(vec3(.030, .095, .245), vec3(.006, .022, .072), smoothstep(0., 1.7, r / glow));
  vec2 c = floor(p / 3.), h2 = vec2(hash(c), hash(c + 7.));
  col += vec3(.75, .86, 1.) * step(.9968, h2.x) * h2.y * .8 * stars * smoothstep(.2, .9, r);
  vec2 q = rot(-turn) * d / s, u = q / 2048. + .5;
  if (max(abs(q.x), abs(q.y)) < 1022.) {
    vec3 L = texture(crystal, u, -.4).rgb;
    vec2 e = vec2(2.5, 0.) / 2048.; vec3 k3 = vec3(.299, .587, .114);
    float gx = dot(textureLod(crystal, u + e.xy, .8).rgb - textureLod(crystal, u - e.xy, .8).rgb, k3), gy = dot(textureLod(crystal, u + e.yx, .8).rgb - textureLod(crystal, u - e.yx, .8).rgb, k3);
    vec2 g = rot(turn) * vec2(gx, gy);
    float side = dot(g, lamp) * 2.6, lum = grey(L), R = length(q) / 894.;
    L *= clamp(1.05 + side, .5, 2.2);
    L += vec3(.75, .88, 1.) * lum * max(0., side) * .7;
    /* only the arm we talk about is fully awake */
    float ang = atan(q.y, q.x) - arm; ang = abs(mod(ang + 3.14159265, 6.2831853) - 3.14159265);
    float on = smoothstep(.60, .44, ang), heart = smoothstep(.235, .20, R);
    float lit = mix(dim, 1., max(on, heart));
    /* a light runs from the heart to the end of the arm */
    float run = smoothstep(.13, 0., abs(R - sweep)) * on;
    L *= lit * (1. + run * 1.9);
    L += vec3(.30, .55, 1.) * run * lum * .9;
    /* freezing: ice appears from the heart outwards */
    float t = texture(grow, u).r, ice = smoothstep(frozen + .012, frozen - .012, t), edge = smoothstep(.09, 0., frozen - t) * ice * step(frozen, 1.02);
    L = L * ice + vec3(.55, .82, 1.) * edge * texture(grow, u).g * .55 * (1. - smoothstep(.98, 1.05, frozen));
    float in_ = smoothstep(154., 140., hexSide(q));
    L *= 1. - in_ * quiet;
    col += L * big;
    col = mix(col, vec3(.020, .070, .195), in_ * quiet * .55);
  }
  o = vec4(clamp(col, 0., 1.) * alpha, alpha);
}`;

/* -------- a rush of snow, for the long jumps -------- */
export const FOG = HEAD + `
uniform vec2 C;
uniform float m, time;
void main() {
  vec2 p = v * res, d = p - C; float r = length(d) / length(res) * 2.; vec2 w = d / max(length(d), 1.);
  float n = fbm(w * 3.4 + vec2(r * 1.7 - time * 5., 3.)) * .62 + fbm(w * 11. + vec2(r * 2.6 - time * 9., 9.)) * .38;
  float k = smoothstep(1.55 - m * 2.1, 2.05 - m * 2.1, r + n * .75);
  o = vec4(mix(vec3(.80, .89, .98), vec3(.95, .98, 1.), n) * k, k);
}`;

/* -------- the shade behind the menu: night blue, or light ice by day -------- */
export const VEIL = HEAD + `
uniform float high, day;
void main() {
  float k = clamp(1. - v.y * res.y / high, 0., 1.), a = .70 * k * k * (3. - 2. * k), b = .94 * smoothstep(0., .72, k);
  o = mix(vec4(vec3(.024, .086, .220) * a, a), vec4(vec3(.886, .945, .992) * b, b), day);
}`;

/* -------- the small flake on its way down -------- */
export const FALL = HEAD + `
uniform sampler2D flake, grow;
uniform vec2 at, lamp, tilt;
uniform float s, spin, frozen, alpha, halo, flash;
void main() {
  vec2 p = v * res, q = (p - at) / s;
  if (max(abs(q.x), abs(q.y)) > 640.) discard;
  float cy = cos(tilt.x), sy = sin(tilt.x), cx = cos(tilt.y), sx = sin(tilt.y);
  vec3 X = vec3(cy, sx * sy, -cx * sy), Y = vec3(0., cx, sx);
  vec2 n = q / 380.; float k = .24;
  mat2 M = mat2(X.x - n.x * X.z * k, X.y - n.y * X.z * k, Y.x - n.x * Y.z * k, Y.y - n.y * Y.z * k);
  vec2 f = rot(-spin) * (inverse(M) * q), u = f / 768. + .5;
  vec3 add = vec3(.55, .74, 1.) * exp(-dot(q, q) / (70000. * (.25 + frozen))) * halo;
  float cover = 0.;
  if (max(abs(f.x), abs(f.y)) < 384.) {
    vec4 t = texture(flake, u); vec3 L = t.rgb; vec3 k3 = vec3(.299, .587, .114);
    vec2 e = vec2(2.2, 0.) / 768.;
    float gx = dot(textureLod(flake, u + e.xy, 1.2).rgb - textureLod(flake, u - e.xy, 1.2).rgb, k3), gy = dot(textureLod(flake, u + e.yx, 1.2).rgb - textureLod(flake, u - e.yx, 1.2).rgb, k3);
    float side = dot(rot(spin) * vec2(gx, gy), lamp) * 3.4;
    L *= clamp(1.08 + side, .5, 2.2);
    float g = texture(grow, u).r, ice = smoothstep(frozen + .02, frozen - .02, g), edge = smoothstep(.13, 0., frozen - g) * ice;
    add += (L * (1. + flash * .8) + vec3(.6, .85, 1.) * edge * flash * grey(L) * 2.2) * ice;
    cover = t.a * ice * .17;
  }
  o = vec4(add, cover) * alpha;
}`;
