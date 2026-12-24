/* Under the snow. The road ends on a field of snow; below it lies clear ice (awards), below a long crack the deep blue ice (courses), and the cave opens to the dawn (contact).
   Every border between two sections is one of these edges, and it travels with the page. */
import { HEAD } from './head.js';

export const UNDER = HEAD + `
uniform sampler2D wall;
uniform vec3 edge;
uniform vec2 lamp;
uniform vec2 seat;
uniform float q, drift, dawn;
float n1(float t, float k) { return noise(vec2(t, k)); }
float saw(float t, float k) { float i = floor(t), f = t - i; return mix(hash(vec2(i, k)), hash(vec2(i + 1., k)), f); }
/* the surface of the snow. It is level where the flake has landed */
float top(float x) {
  float quiet = smoothstep(20., 330., abs(x - seat.x));
  return edge.x + ((n1(x * .0040, 3.) - .5) * 54. + (n1(x * .0165, 9.) - .5) * 13.) * quiet + (n1(x * .075, 5.) - .5) * 2.6;
}
/* one row of icicles: y below the ceiling, the light on its side, and how thick it is there */
vec3 cones(float x, float w, float k, float big) {
  vec3 best = vec3(-1e3, 0., 0.); float t = x / w, i0 = floor(t);
  for (float d = -1.; d <= 1.; d++) {
    float i = i0 + d, h = hash(vec2(i, k)), c = (i + .5 + (hash(vec2(i, k + 3.)) - .5) * .6) * w, hw = w * (.20 + .26 * hash(vec2(i, k + 5.))), e = (x - c) / hw;
    if (abs(e) >= 1.) continue;
    float l = mix(.10, 1., h * h * h) * big * pow(1. - abs(e), 1.55);
    if (l > best.x) best = vec3(l, e, hw);
  }
  return best;
}
void main() {
  vec2 p = v * res / q;
  float x = p.x, s0 = top(x), d = p.y - s0;
  /* fine snow blows over the surface */
  float mist = exp(min(d, 0.) / 34.) * (.34 + .30 * n1(x * .011, 14.)) * smoothstep(-150., -10., d);
  if (d < -150.) discard;
  float s1 = edge.y + (saw(x * .0058, 7.) - .5) * 74. + (saw(x * .019, 8.) - .5) * 24. + (saw(x * .083, 9.) - .5) * 5.;
  float c = p.y - s1, room = edge.z + (n1(x * .0052, 21.) - .5) * 46., m = room - p.y;
  vec3 ic = vec3(-1e3, 0., 0.);
  if (m < 4.) { ic = cones(x, 34., 31., 78.); vec3 b = cones(x + 11., 71., 41., 168.); if (b.x > ic.x) ic = b; }
  float hang = m + max(ic.x, 0.);
  float a = smoothstep(-.8 / q, .8 / q, d) * smoothstep(-.8 / q, .8 / q, hang);
  vec3 col = vec3(1.);
  if (a > 0.) {
    vec2 u = vec2(x, p.y + drift);
    vec3 w = texture(wall, u / 1000.).rgb, far = texture(wall, vec2(x * .8 + 370., p.y * .8 + drift * .72) / 760., 1.2).rgb;
    float day = 1. - smoothstep(-1. / q, 1. / q, c);
    if (day > 0.) {
      /* snow, packed snow, clear ice */
      float slope = top(x + 5.) - top(x - 5.), deep = max(d, 0.);
      vec3 snow = mix(vec3(1.), vec3(.80, .885, .975), smoothstep(0., 74., deep)) - vec3(.075, .048, .016) * clamp(slope * .5, -1., 1.) * exp(-deep / 15.);
      snow += (noise(p * 1.7) - .5) * .035;
      float g = hash(floor(p * .8)); snow += step(.9975, g) * max(0., sin(g * 9e4 + lamp.x * 3. + lamp.y * 2.)) * .5;
      vec3 ice = mix(vec3(.885, .945, .995), vec3(.655, .805, .955), smoothstep(40., 1150., deep));
      ice *= 1. + (w.r - .5) * .13; ice += w.g * .15 + far.g * .05 - w.b * vec3(.05, .03, .0) + far.b * .04;
      float f = smoothstep(52., 128., deep + (noise(p * .032) - .5) * 46. + (noise(p * .11) - .5) * 14.);
      col = mix(snow, ice, f);
      /* the light grows weak towards the crack */
      col = mix(col, vec3(.36, .60, .88), smoothstep(-170., 0., c) * .42);
    }
    if (day < 1.) {
      float k = max(c, 0.);
      vec3 ice = mix(vec3(.085, .235, .50), vec3(.030, .108, .275), smoothstep(0., 520., k));
      ice *= 1. + (w.r - .5) * .34; ice += vec3(.42, .68, 1.) * (w.g * .26 + far.g * .10 + w.b * .20 + far.b * .09);
      ice += vec3(.40, .68, 1.) * (exp(-k / 13.) * .44 + exp(-k / 120.) * .17);
      /* the broken face just under the crack: flat glassy planes */
      float th = 9. + saw(x * .041, 17.) * 26., plane = hash(vec2(floor(x * .041), 18.));
      float face = 1. - smoothstep(th - 1. / q, th + 1. / q, k); vec3 glass = mix(vec3(.50, .74, .97), vec3(.94, .975, 1.), plane * .75 + .25 * smoothstep(th, 0., k));
      ice = mix(ice, glass, face * .92);
      ice += vec3(.8, .92, 1.) * exp(-abs(k - th) * 1.1) * .35;
      col = mix(ice, col, day);
    }
    /* the mouth of the cave: the dawn shines into the ice */
    float near = max(m, 0.);
    col = mix(col, vec3(.99, .80, .79), (exp(-near / 46.) * .62 + exp(-near / 190.) * .24) * dawn);
    if (m < 0.) {
      float e = ic.y, body = clamp(-m / max(ic.x, 1.), 0., 1.);
      vec3 cone = mix(vec3(.60, .76, .95), vec3(1., .90, .885), smoothstep(-.9, .75, e + body * .35));
      cone += vec3(.45) * exp(-pow((e + .34) / .13, 2.)) + vec3(.30, .20, .18) * exp(-pow((e - .55) / .16, 2.));
      cone *= .90 + .10 * noise(vec2(x * .4, p.y * .06));
      col = mix(col, cone, smoothstep(0., 26., -m));
    }
    col += vec3(.55, .5, .5) * exp(-max(hang, 0.) * .55) * dawn;
  }
  o = vec4(col * a + vec3(.86, .93, 1.) * mist * (1. - a) * step(d, 0.), max(a, mist * .82 * step(d, 0.)));
}`;
