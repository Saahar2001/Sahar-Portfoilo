/* The beginning. A winter night, stars over mountains of snow. Snow crystals pour out of her sign and write her name in the sky.
   Then we go down to the hand: the name comes with us, and the snow that leaves it builds the big flake. On the scroll the name itself flies into the flake. */
import { winter, RISE } from './winter.js';

const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, ramp = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/* seconds: writing the name (and how fast), looking at it, going down, and until the last snow has fallen */
const WRITE = 1.74, PEN = 1.1, LOOK = .40, SINK = 1.2, END = 2.1;

export function opening(gl, base, wake, pour) {
  const w = winter(gl, base, wake); let g = null;
  const me = {
    w, time: 0, land: 0, snow: 0, warm: 0, form: 0, look: 0, go: 0, rate: 1, spent: 0, seen: false, done: false, hold: false,
    /* where everything stands: called after every change of size or language */
    place(o) {
      g = o; const ar = o.lang === 'ar', { W, H, tall } = o;
      g.air = [W / 2, H * (tall ? .40 : .405), ar ? Math.min(W * (tall ? .90 : .76), H * 1.62) : Math.min(W * (tall ? .84 : .60), H * 1.08)]; g.high = H * (tall ? .72 : .70); g.wide = Math.max(W * 1.02, o.CH * (tall ? 1.5 : 1.15)); g.deep = g.high + 1.10 * RISE * g.wide;
    },
    name: l => w.name(l),
    get lost() { return !!(w.bits.failed || w.name(g.lang).failed); },
    get ready() { return me.lost || w.bits.ready && w.name(g.lang).ready && w.P.name.ready(); },
    /* seconds pass. free: the page behind is dressed, ok: the pictures of the hand are here */
    step(dt, free, ok, real) {
      if (me.done || me.hold) return; const s = Math.min(dt, 50) / 1000, v = s * me.rate; me.time += s; if (w.ridge.ready) me.land = Math.min(1, me.land + v / .5); if (!free) return;
      /* the first times everything is painted into one point: then the graphics card knows it */
      me.snow = Math.min(1, me.snow + v / .6); if (me.ready && (me.lost || me.warm > 2)) { if (!me.form && !me.lost) pour(); me.form = me.lost ? WRITE : me.form + v * PEN; }
      if (me.form >= WRITE && ok) me.look += v; if (me.look > LOOK) me.go += v;
      /* a computer that cannot keep up gets to the hand anyway */
      if (me.go > END || ok && me.ready && (me.spent += Math.min(real, 400)) > 7500) me.end();
    },
    /* while the snow flies, nothing else is given to the graphics card */
    get busy() { return !me.done && me.form > 0 && me.go < 1.45; },
    end() { if (me.done) return; me.done = me.seen = true; w.drop(); },
    /* 0 up in the sky, 1 at the hand */
    get way() { const t = me.done ? 1 : clamp(me.go / SINK); return t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2; },
    /* how far below its place the first scene still is, how much of the flake is built, and how far the words may come out */
    get under() { return (1 - me.way) * (g.deep - .34 * RISE * g.wide); }, get flow() { return clamp((me.go - .30) / 1.02) * 1.36; }, get grown() { return me.done ? 1 : clamp((me.flow - .56) / .74); }, get shown() { return me.done ? 1 : ramp(.84, 1.28, me.go); },
    sky(o) {
      const { res, q } = o, down = me.way * g.deep; if (me.way >= 1) return; gl.enable(gl.SCISSOR_TEST); const h = Math.min(res[1], Math.ceil((g.deep - down) * q)); gl.scissor(0, res[1] - h, res[0], h);
      if (w.sky({ res, q, high: g.CH, down, horizon: g.high, wideR: g.wide, midR: g.W / 2, land: me.land })) me.seen = true; gl.disable(gl.SCISSOR_TEST);
    },
    letters(o) {
      if (!g.box || o.gone >= 1 || me.lost) return; const dry = !me.done && !me.form; if (dry) { if (!me.ready || me.warm > 3) return; me.warm++; gl.enable(gl.SCISSOR_TEST); gl.scissor(o.res[0] >> 1, o.res[1] >> 1, 1, 1); } const B = [g.box.x, g.box.y, g.box.w * 2], e = me.way, at = me.done ? B : B.map((b, i) => mix(g.air[i], b, e)), all = { ...o, lang: g.lang, wide: g.W, high: g.CH, dir: g.dir, flip: g.dir, sign: g.sign, at };
      w.letters({ ...all, form: me.done || dry ? 9 : me.form, sweep: me.done ? -1 : mix(-.15, 1.2, clamp((me.form - WRITE + .12) / .62)) }); if (!me.done && me.flow > 0 && me.flow < 1.36) w.letters({ ...all, form: 9, flow: me.flow, gone: 0 });
      if (dry) { w.snow({ res: o.res, q: o.q, wide: g.W, high: g.CH, down: 0, time: 40, show: 1, many: 170 }); gl.disable(gl.SCISSOR_TEST); }
    },
    fall(o) { const show = me.snow * (1 - ramp(1.25, END, me.go)); if (show > 0) w.snow({ res: o.res, q: o.q, wide: g.W, high: g.CH, down: me.way * g.deep, time: me.time + 40, show, many: g.tall ? 130 : 170 }); },
  };
  return me;
}
