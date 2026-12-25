/* The director: which picture stands where at every point of the scroll. */
import { start, program, pass, still, blank, unload, waiting, Roll } from './gl.js';
import * as G from './shaders.js';
import { opening } from './opening.js';
import { UNDER } from './under.js';

const R = document.documentElement;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t;
const ramp = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const easy = t => mix(t, t * t * (3 - 2 * t), .8);

/* the ice corridor: a frame that stands at film moment z has the radius GROW / (z - F) */
const GROW = 29500, LAST = 292, NEAR = 34;
const LEG = {
  showroom: { a: 96, b: 188, roll: 0, way: 1 }, odoo: { a: 188, b: 292, roll: 0, way: 1 }, wafd: { a: 188, b: 292, roll: 1, way: -1 }, mirage: { a: 72, b: 188, roll: 0, way: 1 }, tibyan: { a: 188, b: 292, roll: 0, way: 1 },
  more1: { a: 72, b: 188, roll: 1, way: -1 }, more2: { a: 188, b: 292, roll: 1, way: -1 }, more3: { a: 72, b: 188, roll: 0, way: 1 }, skills: { a: 188, b: 307, roll: 0, way: 1 },
};
/* parts of her screens that come forward: file, size, and the place in the main picture they rise from */
const PARTS = {
  showroom: [['show-1.webp', 1320, 389, [.0547, .388, .945, .806]], ['show-2.webp', 960, 562, [.0547, .823, .495, 1.24]], ['show-3.webp', 960, 562, [.505, .823, .945, 1.24]], ['show-4.webp', 860, 589, [.25, 1.02, .75, 1.5]], ['show-5.webp', 640, 409, [.777, .228, .945, .371]]],
  odoo: [[null, 930, 240, [.0156, .575, .5, .775]], ['odoo-2.webp', 1320, 788, [.2, .95, .8, 1.4]], ['odoo-3.webp', 1200, 638, [.2, .95, .8, 1.4]], ['odoo-4.webp', 1320, 788, [.2, .95, .8, 1.4]]],
  wafd: [[54, 326], [381, 652], [706, 984], [1040, 1306], [1360, 1632]].map(([a, b]) => [null, b - a, 423, [a / 1672, 352 / 941, b / 1672, 775 / 941]]),
  tibyan: [1, 2, 3, 4].map(i => [`tib-${i}.webp`, 460, 612, [.36, 1.02, .64, 1.5]]),
};
const PHONES = [[58, 598], [700, 596], [1344, 598]].map(([x, w]) => [x / 2000, 83 / 1500, w / 2000, 1334 / 1500]);

export function film({ $, $$, plain, rail }) {
  const cv = $('#film'), gl = start(cv); if (!gl) throw new Error('no WebGL2');
  const NIGHT = [.012, .034, .105]; gl.clearColor(...NIGHT, 1); gl.clear(gl.COLOR_BUFFER_BIT); const op = opening(gl, window.B, () => wake(), () => rail.glint(true)), P = {}; for (const k in G) P[k] = program(gl, G[k]); P.UNDER = program(gl, UNDER);
  let left = false; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (left) return; show.end(); plain(); });

  /* ---------- the scenes, read from the page ---------- */
  const S = $$('.s').map((el, i) => ({ el, i, id: el.id, type: el.dataset.s, n: +el.dataset.n || 0, stage: $('.stage', el), words: $('.words', el), steps: $$('.steps li', el), pics: $$('.vis .pic', el), stops: [] }));
  const at = Object.fromEntries(S.map(s => [s.id, s])), hero = $('.hero'), h1 = $('h1'), ask = $('.ask'), tellBox = $('.tell'), arms = $$('.arm'), six = $('.six'), sixB = $$('.six button'), caps = $$('.caps li'), end = $('.end'), reach = $('.reach'), heart = $('.heart'), ways = $$('.ways li'), jobs = $$('.job'), about = $('#about'), plate = $('#about .plate'), prizes = $$('.hall').map(h => $$('figure', h)), tiles = $$('.certs').map(l => $$('li', l)), year = $('#year');
  let W = 0, H = 0, CH = 0, q = 1, res = [1, 1], tall = false, dir = 1, cs = 1, ds = 1, V = [0, 0], stops = [], zones = [], knots = [], bottom = 0;

  /* ---------- pictures ---------- */
  const T = {}, tex = (f, o) => T[f] || (T[f] = still(gl, window.B + 'a/' + f, { onload: () => wake(), ...o }));
  const always = ['air.webp', 'wool.webp', 'flake.webp', 'grow.webp', 'crystal.webp', 'crystal-grow.webp', 'room.webp', 'room-maps.webp', 'wall.webp'];
  const files = s => s ? [...s.pics.map(b => b.dataset.f), ...(PARTS[s.id] || []).map(p => p[0]).filter(Boolean)] : [];
  /* the opening's own pictures come first, unless the visitor is already on the way */
  let first = false;
  function stock(i) {
    if (!first && i === 0) return;
    const want = new Set(always); for (const k of [i, i + 1, i - 1, i + 2]) if (S[k] && S[k].stage) for (const f of files(S[k])) { want.add(f); }
    for (const f of want) if (!always.includes(f)) tex(f);
    for (const f in T) if (!want.has(f) && T[f].ready) { T[f].drop(); delete T[f]; }
  }
  let rolls = [], down = null, set = '';
  function reels() {
    const k = tall ? 'm' : '', turned = !!set; if (set === 'x' + k) return; set = 'x' + k; for (const r of [...rolls, down]) r && r.drop();
    const onframe = () => wake(), all = { onframe, size: tall ? [512, 768] : [1344, 768], prog: P.SKETCH }, a = new Roll(gl, window.B + 'film/g' + k + '.bin', 147, { keep: 18, ...all }); rolls = [a, new Roll(gl, window.B + 'film/g' + k + '.bin', 147, { keep: 10, ...all, twin: a })]; down = new Roll(gl, window.B + 'film/d' + k + '.bin', 147, { keep: 14, ...all }); if (turned) film_(); }
  /* what comes first over the line: the small sheets, then the reel of the first scenes, then the one of the road */
  function film_() { const [a] = rolls, d = down; a.rough().then(() => d.rough()); return a.load().then(() => d.load());
  }

  /* ---------- measures ---------- */
  const box = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width / 2, h: r.height / 2 }; };
  let qMax = 1, qNow = 1;
  /* how finely the picture is drawn. This changes nothing on the page itself */
  function detail() { q = qMax * qNow; const w = Math.round(W * q), h = Math.round(CH * q); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } res = [w, h]; gl.viewport(0, 0, w, h); }
  function layout() {
    W = R.clientWidth; H = $('.probe').offsetHeight || innerHeight; CH = cv.clientHeight || H; tall = W / H < .9; dir = R.dir === 'rtl' ? 1 : -1;
    qMax = Math.min(devicePixelRatio || 1, W < 820 ? 2 : 1.5); reels(); detail();
    const fw = tall ? 512 : 1344; cs = Math.max(W / fw, CH / 768) * 1.002; ds = cs; V = [W / 2, H / 2];
    for (const s of S) {
      const t = s.type, n = s.n; let len = 0; s.arr = 0; s.gap = 1;
      if (t === 'top') { s.tell = 300; len = 880; s.stops = [0, s.tell]; }
      if (t === 'room') { s.arr = 430; s.gap = 125; len = s.arr + n * s.gap + 80; }
      if (t === 'proj') { s.arr = 370; s.gap = 118; len = s.arr + n * s.gap + 80; }
      if (t === 'pair') { s.arr = 360; len = s.arr + 110; }
      if (t === 'night') { s.arr = 420; s.gap = 200; len = s.arr + n * s.gap + 90; }
      if (t === 'path') { s.arr = 440; len = s.arr + (tall ? 230 : 130); }
      if (t === 'land') len = H + 340;
      if (s.arr) s.stops = Array.from({ length: n + 1 }, (_, j) => s.arr + j * s.gap);
      if (t !== 'flow') s.el.style.height = len + 'px'; s.len = len;
    }
    for (const e of [hero, ask, tellBox, end, heart, ...ways, ...S.map(s => s.words)]) if (e) { e.style.transform = ''; e._k = ''; }
    const y0 = scrollY; for (const s of S) s.top = s.el.getBoundingClientRect().top + y0;
    bottom = R.scrollHeight - H; at.road.len = at.contact.top - at.road.top;
    stops = []; for (const s of S) for (const u of s.stops) stops.push(Math.round(s.top + u));
    for (const e of [plate, ...prizes.flat(), ...tiles.flat(), ...jobs.map(j => $('.txt', j)), ...jobs.map(j => $('.shots', j))]) if (e) { e.style.transform = e.style.opacity = e.style.visibility = ''; e._k = ''; }
    for (const s of S) { s.rest = s.pics.map(box); s.wb = s.words && box(s.words); s.sw = s.wb && !tall ? Math.sign(s.wb.x - W / 2) || dir : dir; s.hb = $$('.half .words', s.el).map(box); if (s.stage) s.vis = $('.vis', s.el) && box($('.vis', s.el)); }
    hero.box = box(hero); const ab = box(ask), t0 = hero.box.y - hero.box.h, b0 = ab.y + ab.h; hero.both = { ...hero.box, y: (t0 + b0) / 2, h: (b0 - t0) / 2 }; tellBox.box = box(tellBox); end.box = box(end);
    settleFlake();
    { const b = box($('.me .mark')); op.place({ W, H, CH, tall, dir, lang: R.lang, box: box(h1), sign: [b.x, b.y] }); }
    /* names on the arms of the crystal */
    night.fit();
    /* the road: where every job stands, and the free column for the falling flake */
    const road = at.road, up = e => Math.round(e.getBoundingClientRect().top + y0); road.marks = jobs.map(j => { const r = j.getBoundingClientRect(); return r.top + y0 + r.height / 2; }); road.about = up(about); road.marks.push(road.about + H * .53);
    /* the places after the road, and the edges between them */
    road.panes = $$('.pane').flatMap(e => { const l = $$('.hall', e).filter(x => x.offsetHeight); return l.length ? l : [e]; }).map(e => ({ top: up(e), h: e.offsetHeight }));
    const peek = clamp((H - 470) * .4, 28, 64); road.awards = up($('#awards')); road.courses = up($('#certificates')); road.edges = [road.awards - peek, road.courses - peek * .55, at.contact.top + 60];
    const pad = parseFloat(getComputedStyle($('.chapter')).paddingInlineEnd) || 40, across = k => dir > 0 ? W - pad - (W - 2 * pad) * k : pad + (W - 2 * pad) * k;
    road.poses = jobs.map(j => { if (tall) return { x: dir > 0 ? W - 50 : 50, s: 82 / 744 }; const p = $('.shots', j); if (!p) return { x: across(.74), s: Math.min(H * .66, W * .32) / 744 }; const a = $('.txt', j).getBoundingClientRect(), b = p.getBoundingClientRect(), l = Math.min(a.right, b.right), r = Math.max(a.left, b.left); return { x: (l + r) / 2, s: Math.min(H * .46, (r - l) * .9) / 744 }; });
    road.poses.unshift(tall ? { ...road.poses[0] } : { x: across(.62), s: Math.min(H * .5, W * .2) / 744 }); for (const o of road.poses) o.y = H * (tall ? .5 : .53);
    { const b = plate.getBoundingClientRect(), low = b.bottom + y0 - road.about, free = H - peek - low - 12; road.poses.push(tall ? { x: W / 2, s: clamp(free / 690, .10, .42), y: H - peek - clamp(free / 690, .10, .42) * 316 } : { x: across((b.width / (W - 2 * pad) + 1) / 2 + .012), s: Math.min(H * .60, W * .29) / 744, y: H * .46 }); }
    /* where the page rests. What is taller than the screen is a zone that scrolls freely between its two ends */
    zones = []; if (tall) { const a = Math.round(road.top + H * .42); stops.push(a); zones.push([a, road.panes[0].top]); } else for (const m of road.marks.slice(0, -1)) stops.push(Math.round(m - H * .53));
    for (const p of road.panes) { stops.push(p.top); if (p.h > H + 6) { zones.push([p.top, p.top + p.h - H]); stops.push(p.top + p.h - H); } } stops.push(Math.round(bottom));
    /* at which place of the page the flake in the menu stands exactly under each name */
    rail.measure(); knots = [0, at.raqeeb.top + at.raqeeb.stops[0], at.skills.top + at.skills.stops[0], at.experience.top + at.experience.stops[0], road.about, road.awards, road.courses, bottom];
  }

  /* ---------- drawing helpers. All numbers are page pixels, the graphics card gets screen pixels ---------- */
  const px = l => l.map(v => v * q);
  let last = null, lamp = [-.55, -.75], lampTo = [-.55, -.75], lean = [0, 0], leanTo = [0, 0], near_ = 0, nearTo = 0;
  const NONE = [0, 0, 0, 0]; let pale = null;
  function corridor(leg, F, o = {}) {
    const roll = rolls[leg.roll], p = roll.pair(clamp(F, 0, LAST) / 2), k = F < 0 ? 122 / (122 - F) : F > LAST ? (346 - LAST) / (346 - F) : 1;
    /* nothing to show yet, not even the soft picture: pale ice stands behind the words and the pictures until it is there */
    if (!p) { gl.late = true; if (!o.hole && o.alpha !== 0) { pass(gl, P.FOG, { res, C: px(V), m: o.alpha ?? 1, time: 0 }); last = { a: pale || (pale = blank(gl, [206, 226, 246, 255])), C: px(V), F0: [.5, .507], size: tall ? [512, 768] : [1344, 768], s: cs * k * q, flip: 1 }; } return false; }
    const n = Math.min(40, (p.ib - p.ia) * 2), g = n ? 80 / (80 - n) : 1;
    last = { a: p.a, C: px(V), F0: [.5, .507], size: tall ? [512, 768] : [1344, 768], s: cs * k * q, flip: leg.way * dir };
    if (o.alpha === 0) return true;
    pass(gl, P.FILM, { res, ...last, b: p.b, mixv: p.m, za: [g ** p.m, g ** (p.m - 1)], blur: o.blur || 0, alpha: o.alpha ?? 1, sharp: 1.15, lift: .40, cold: .38, hole: o.hole || [0, 0, 0], mist: o.mist || NONE, mistc: o.mistc || NONE, mistSoft: (o.soft || 90) * q, tone: 0 });
    return true;
  }
  function sky(F, o = {}) {
    down.load(); const p = down.pair(clamp(F, 0, LAST) / 2); if (!p) { gl.late = true; return; }
    last = { a: p.a, C: px([W / 2, CH / 2]), F0: [.5, .5], size: tall ? [512, 768] : [1344, 768], s: ds * q * (o.zoom || 1), flip: dir };
    pass(gl, P.FILM, { res, ...last, b: p.b, mixv: p.m, za: [1, 1], blur: o.blur || 0, alpha: o.alpha ?? 1, sharp: 1, lift: 0, cold: .3, hole: [0, 0, 0], mist: o.mist || NONE, mistc: o.mistc || NONE, mistSoft: (o.soft || 120) * q, tone: o.tone || 0 });
  }
  function sheet(t, r, o = {}) {
    if (!t.ready && !t.failed) gl.late = true; if (!t.ready || !last || r.w < 6) return;
    const rim = (o.rim ?? 11) * (o.k || 1), m = rim + 130, x0 = r.x - r.w * 1.3 - m, y0 = r.y - r.h * 1.3 - m, x1 = r.x + r.w * 1.3 + m, y1 = r.y + r.h * 1.3 + m;
    if (x1 < 0 || y1 < 0 || x0 > W || y0 > CH) return;
    gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.floor(clamp(x0, 0, W) * q), Math.floor(res[1] - clamp(y1, 0, CH) * q), Math.ceil((clamp(x1, 0, W) - clamp(x0, 0, W)) * q), Math.ceil((clamp(y1, 0, CH) - clamp(y0, 0, CH)) * q) + 1);
    pass(gl, P.SHEET, { res, ...last, pic: t.tex, at: px([r.x, r.y]), half_: px([r.w, r.h]), tilt: o.tilt || [0, 0], src: [t.w, t.h], lamp, part: o.part || [0, 0, 1, 1], rim: rim * q, round_: (o.round ?? 4) * q, alpha: o.alpha ?? 1, soft: (o.soft || 0) * q, gloss: o.gloss ?? 9, shadow: (o.shadow ?? .9) * (tall ? .42 : 1), kind: o.kind || 0, frost: o.frost ?? .75, wave: o.wave || 0, time: o.time || 0, dim: o.dim || 0 });
    gl.disable(gl.SCISSOR_TEST);
  }
  const put = (e, o, x = 0, y = 0) => { o = o < .005 ? 0 : o > .995 ? 1 : +o.toFixed(3); x = o ? Math.round(x * 2) / 2 : 0; y = o ? Math.round(y * 2) / 2 : 0; const k = o + '|' + x + '|' + y; if (e._k === k) return; e._k = k; e.style.opacity = o; e.style.transform = x || y ? `translate(${x}px,${y}px)` : 'none'; e.style.visibility = o ? '' : 'hidden'; };
  let seen = new Set();
  const stage = (s, o) => { if (o < .01) return; seen.add(s); s.stage.classList.add('on'); s.stage.classList.toggle('live', o > .55); };
  const mark = (l, k) => l.forEach((e, i) => e.classList.toggle('on', i === k));

  /* ---------- the hand and its flake ---------- */
  function handPlace() {
    if (tall) { const s = clamp(Math.min(W * .86, hero.box ? hero.box.y - hero.box.h - 62 + (dir > 0 ? 26 : -2) : 1e4) / 744, .24, .62), C = [W * .5, Math.min(H * .30, 62 + s * 372)]; return { C, s, sb: Math.max(C[0] / 735, (W - C[0]) / 1985, C[1] / 620, (CH - C[1]) / 916) }; }
    const C = [dir > 0 ? W * .27 : W * .73, H * .45], x = dir > 0 ? C[0] : W - C[0], s = Math.max(x / 735, (W - x) / 1985, C[1] / 620, (CH - C[1]) / 916); return { C, s, sb: s };
  }
  function hand(h, o = {}) {
    const f = o.fall ?? 1, b = 1 - f, wb = o.words;
    const v = { res, flake: tex('flake.webp').tex, C: px(h.C), lamp,
      fall: [Math.sin(f * 8.5) * b * 170, -760 * b ** 1.25], tilt: [Math.sin(f * 10.5) * b * 1.25 + lean[0] * .10, Math.cos(f * 7.5) * b * 1.05 - lean[1] * .08],
      s: h.s * q, roll: o.roll || 0, flip: dir, spin: -b * 2.6, near: o.near || 0, dusk: o.dusk ?? .16, shade: wb ? px([wb.x, wb.y, (wb.w * 1.12 + 60) * (o.wide || 1), (wb.h * 1.05 + 90) * (o.wide || 1)]) : [0, 0, 1, 1] };
    pass(gl, P.HAND, { ...v, air: tex('air.webp').tex, wool: tex('wool.webp').tex, sb: h.sb * q, lit: o.lit || 0, open: o.open || 0, alpha: o.alpha ?? 1, dawn: o.dawn || 0, grown: o.grown ?? 1, woolShow: o.wool ?? 1, deep: o.deep || 0, grain: .014 });
  }

  /* ---------- the last flake: a letter in its heart, and a way to her on each arm ---------- */
  let bed = { x: 0, y: 0, R: 1, r: 1 };
  function settleFlake() {
    const bar = $('#bar').offsetHeight, stack = tall || W < 820; R.classList.toggle('stack', stack); R.classList.toggle('up', tall);
    const pad = parseFloat(getComputedStyle(end).insetInlineStart) || 24, tw = clamp(Math.min(W, H) * (tall ? .122 : .105), 36, 68), head = stack ? end.offsetHeight + 4 : 0, free = H - bar - head - 10; let Rr, r;
    if (tall) { Rr = Math.min((W / 2 - 8 - tw / 2) / .866, free / 2 - tw * .433 - 11, 330); r = Rr - (tw / 2 + 10) / .866; }
    else { Rr = Math.min((free / 2 - tw * .433 - 3) / .866, stack ? W / 2 - 14 - tw / 2 : W * .212, 340); r = Rr - tw * .5 - Math.max(13, Rr * .125); }
    const x = stack ? W / 2 : dir > 0 ? Math.max(W * .275, pad + Rr + tw / 2) : Math.min(W * .725, W - pad - Rr - tw / 2), y = bar + head + free / 2 + (tall ? -6 : 1);
    bed = { x, y, R: Rr, r, tw }; for (const [k, v] of [['--cx', x], ['--cy', y], ['--r', r], ['--tw', tw]]) reach.style.setProperty(k, v.toFixed(1) + 'px');
    ways.forEach((e, i) => { const a = (tall ? -90 : -120) + i * 60, c = Math.cos(a * Math.PI / 180), n = Math.sin(a * Math.PI / 180); e._c = [c * Rr, n * Rr]; e.style.left = x + c * Rr + 'px'; e.style.top = y + n * Rr + 'px'; e.className = (e.classList.contains('lit') ? 'lit ' : '') + (Math.abs(n) > .8 && (!tall || n < 0) ? (tall ? 'to-' + (dir > 0 ? 'l' : 'r') : c < 0 ? 'to-l' : 'to-r') : ''); });
  }
  const mail = { lit: 0, to: 0, t: -1 };

  /* ---------- the crystal at night ---------- */
  /* the plates at the ends of the branches carry the marks of the tools: aside, along the arm, name above, below or behind the tip */
  const SLOTS = [[-187, 482, 0], [187, 482, 1], [-168, 661, 0], [168, 661, 1], [0, 816, 2], [-76, 327, 0], [76, 327, 1]];
  const ORDER = { 4: [5, 1, 2, 4], 5: [5, 2, 3, 6, 4], 6: [5, 6, 0, 1, 3, 4], 7: [5, 6, 0, 1, 2, 3, 4] };
  const night = {
    fit() {
      const heart = 154;
      const low = !tall && H < 470; this.list = tall || low; R.classList.toggle('list', this.list); R.style.setProperty('--gap', '999px');
      if (this.list) {
        /* a phone shows the whole crystal, and the names in a list where the bright arm points */
        for (const a of arms) for (const e of [a, $('h3', a), ...$$('li', a)]) { e.style.left = e.style.top = e.style.transform = ''; a._d = ''; }
        for (const a of arms) for (const e of $$('li', a)) e.className = '';
        if (low) { const r = Math.min((H - 64) / 2, W * .21); this.s = r / 930; this.H = [dir > 0 ? W - r - 26 : r + 26, 50 + (H - 50) / 2]; this.base = dir > 0 ? Math.PI : 0; R.style.setProperty('--hw', heart * this.s + 'px'); R.style.setProperty('--side', 2 * r + 60 + 'px'); six.style.left = (dir > 0 ? W - 2 * r - 60 : W + 2 * r + 60) / 2 + 'px'; six.style.top = H - 38 + 'px'; return; }
        const bar = 56, list = Math.max(...arms.map(a => a.offsetHeight)), r = Math.max(60, Math.min(W * .48, (H - bar - list - 64) / 2)), y = bar + 2 + r + Math.max(0, H - bar - list - 64 - 2 * r) * .4;
        this.s = r / 930; this.H = [W / 2, y]; this.base = Math.PI / 2; R.style.setProperty('--hw', heart * this.s + 'px'); six.style.left = W / 2 + 'px'; six.style.top = H - 44 + 'px'; for (const a of arms) a.style.top = y + r + 12 + 'px'; return;
      }
      else { const tip = Math.max(...arms.flatMap(a => $$('li', a)).map(e => { e.className = 'tip'; return $('b', e).offsetWidth; })) + 16; this.s = Math.min((W * .95 - tip) / (heart * 1.15 + 905), (H - 172) / 456); const edge = W * .035 + heart * 1.15 * this.s + Math.max(0, W * .95 - (heart * 1.15 + 905) * this.s - tip) * .45; this.H = [dir > 0 ? W - edge : edge, H * .5 + 30]; this.base = dir > 0 ? Math.PI : 0; }
      const s = this.s, c = Math.cos(this.base), n = Math.sin(this.base), hw = heart * s;
      R.style.setProperty('--hw', hw + 'px'); R.style.setProperty('--gap', 179 * s + 'px'); R.style.setProperty('--ts', 84 * s + 'px'); six.style.left = this.H[0] + 'px'; six.style.top = this.H[1] + hw * (tall ? .50 : .50) + 'px';
      arms.forEach(a => {
        const h = $('h3', a), li = $$('li', a), order = this.seat(li, ORDER[li.length] || ORDER[7]); h.style.left = this.H[0] + 'px'; h.style.top = this.H[1] - hw * .06 + 'px';
        a._d = ''; li.forEach((e, i) => { const [b, r, k] = SLOTS[order[i]], up = b * (c < 0 ? 1 : c > 0 ? 1 : 1); let x = this.H[0] + c * r * s - n * up * s, y = this.H[1] + n * r * s + c * up * s * (c ? Math.sign(c) : 1);
          e.className = ['above', 'below', 'tip'][k] + (order[i] > 4 ? ' near' : '');
          e._p = [x - this.H[0], y - this.H[1]]; e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.setProperty('--in', (.05 + r / 2600).toFixed(2) + 's'); });
      });
    },
    arm: -1, sweep: 2,
    /* the shortest names sit beside the ring, the longest at the tip where the sky is empty */
    seat(li, slots) {
      for (const e of li) e.className = 'tip'; const wide = li.map(e => $('b', e).offsetWidth), rank = li.map((e, i) => i).sort((a, b) => wide[a] - wide[b] || a - b), to = [], rest = slots.filter(k => k < 4);
      slots.filter(k => k > 4).forEach((k, i) => { to[rank[i]] = k; }); to[rank[rank.length - 1]] = 4; return li.map((e, i) => to[i] === undefined ? rest.shift() : to[i]);
    },
    /* the names travel with their arm while the crystal turns */
    carry(j, d) {
      const a = arms[j], k = d.toFixed(3); if (a._d === k) return; a._d = k; const z = -d * Math.PI / 3, c = Math.cos(z) - 1, n = Math.sin(z); a.style.opacity = (1 - ramp(.05, .24, Math.abs(d))).toFixed(3);
      if (!this.list) for (const e of a._l || (a._l = $$('li', a))) e.style.transform = +k ? `translate(${(e._p[0] * c - e._p[1] * n).toFixed(1)}px,${(e._p[0] * n + e._p[1] * c).toFixed(1)}px)` : 'none';
    },
    draw(o) {
      const a = o.act;
      if (!tex('crystal.webp').ready && !T['crystal.webp'].failed) gl.late = true;
      pass(gl, P.NIGHT, { res, crystal: tex('crystal.webp').tex, grow: tex('crystal-grow.webp').tex, H: px(o.H || this.H), lamp, s: (o.s || this.s) * q, turn: this.base + Math.PI / 2 - a * Math.PI / 3 + (o.turn || 0), alpha: o.alpha ?? 1, arm: -Math.PI / 2 + Math.round(clamp(a, 0, 5)) * Math.PI / 3, sweep: o.sweep ?? this.sweep, frozen: o.frozen ?? 1.1, quiet: o.quiet ?? 1, dim: Math.max(o.dim ?? .30, this.list ? .5 : 0), stars: 1, glow: 1.15, big: o.big ?? .86 });
    },
  };

  /* ---------- parts that come forward ---------- */
  const inside = (r, f) => ({ x: r.x - r.w + (f[0] + f[2]) * r.w, y: r.y - r.h + (f[1] + f[3]) * r.h, w: (f[2] - f[0]) * r.w, h: (f[3] - f[1]) * r.h });
  const blend = (a, b, t) => ({ x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), w: mix(a.w, b.w, t), h: mix(a.h, b.h, t) });
  const far = (r, k) => ({ x: V[0] + (r.x - V[0]) * k, y: V[1] + (r.y - V[1]) * k, w: r.w * k, h: r.h * k });
  function front(s, j) {
    const [, w, h, f] = PARTS[s.id][j], v = s.vis, r = s.rest[0], k = Math.min(v.w * 1.94 / w, v.h * 1.90 / h, (PARTS[s.id][j][0] ? 1.35 : 1.75) / Math.min(q, 1.5), !tall && h > w ? v.w * 1.24 / w : 1e3);
    const o = { x: r.x, y: r.y, w: w * k / 2, h: h * k / 2 }; if (s.id === 'wafd') o.x = clamp(clamp(inside(r, f).x, r.x - r.w * .72, r.x + r.w * .72), (!tall && s.sw < 0 ? v.x - v.w : 20) + o.w, (!tall && s.sw > 0 ? v.x + v.w : W - 20) - o.w); return o;
  }
  const act = (s, u) => { const h = clamp((u - s.arr) / s.gap, 0, s.n), i = Math.floor(h); return i + ramp(.16, .86, h - i); };
  /* one project: its picture, and the parts in front of it. k is the distance: 1 at rest, small far away, large when it passes the camera */
  function project(s, k, a, o = {}) {
    const main = tex(s.pics[0].dataset.f), r = s.rest[0], list = PARTS[s.id] || [], out = clamp((k - 1) / 1.1), side = Math.sign(r.x - W / 2) || 1;
    const swing = { x: side * out * out * W * .16 }, tilt = [side * (.55 * (1 - ramp(.35, 1, k)) - out * .95), 0], alpha = (o.alpha ?? 1) * ramp(.235, .34, k) * (1 - ramp(.55, 1, out));
    const move = b => { const n = far(b, k); n.x += swing.x; return n; };
    const active = clamp(a, 0, 1) * (a > 0 ? 1 : 0);
    sheet(main, move(r), { ...o, k: Math.min(1.6, k), tilt, alpha, dim: Math.min(1, active) * .46, soft: (o.soft || 0) + 5 * (1 - ramp(.26, .62, k)), gloss: o.gloss });
    for (let j = 0; j < list.length; j++) {
      const w = a - j; if (w <= .01 || w >= 1.99) continue;
      const inn = clamp(w), gone = clamp(w - 1), p = list[j], f = front(s, j), e = 1 - (1 - inn) ** 2.2;
      let b = blend(inside(r, p[3]), f, e); if (gone) { const g = 1 + gone * .42; b = { x: V[0] + (b.x - V[0]) * g + side * gone * 40, y: V[1] + (b.y - V[1]) * g, w: b.w * g, h: b.h * g }; }
      const c = p[3]; sheet(p[0] ? tex(p[0]) : main, move(b), { k: Math.min(1.6, k), rim: 8, frost: .5, tilt: [tilt[0] + side * ((1 - e) * .5 - gone * .5), (1 - e) * -.35], alpha: alpha * ramp(0, .22, inn) * (1 - ramp(.08, .62, gone)), part: p[0] ? undefined : [c[0], c[1], c[2] - c[0], c[3] - c[1]], gloss: mix(-1.3, 1.5, e) });
    }
  }
  function phones(s, a, rise, leave) {
    const v = s.vis, h = tall ? v.h * .885 : Math.min(v.h * .885, v.w * 1.75), w = h * .4483, t = tex(s.pics[0].dataset.f), gap = tall ? W * .27 : v.w * .52, vx = tall ? v.x : v.x - dir * Math.max(0, gap * .74 + w - v.w);
    const list = [0, 1, 2].sort((x, y) => Math.abs(y - a) - Math.abs(x - a));
    for (const j of list) {
      const d = j - a, m = Math.min(1, Math.abs(d)), up = ramp(j * .10, .72 + j * .14, rise), k = (1 - .20 * m) * mix(.72, 1, up) * (1 + leave * .5);
      const r = { x: vx - dir * (j - 1) * gap * (.74 + .26 * m) + dir * leave * W * .12, y: v.y - v.h * .075 + (1 - up) * H * .62 + leave * leave * H * .9, w: w * k, h: h * k };
      sheet(t, r, { kind: 1, rim: 4.5 * k, round: 15 * k, part: PHONES[j], tilt: [clamp(-dir * d, -1, 1) * -.52, (1 - up) * -.5], dim: .50 * m, alpha: ramp(0, .2, up), shadow: 1, gloss: m < .02 ? 9 : mix(1.4, -1.4, m) });
      if (caps[j]) { const o = (1 - ramp(.12, .45, Math.abs(d))) * ramp(.8, 1, up) * (1 - ramp(0, .2, leave)); caps[j].style.left = (tall ? clamp(r.x - 165, 8, W - 338) : r.x - 165) + 'px'; caps[j].style.top = v.y - v.h * .06 + h + 'px'; put(caps[j], o); }
    }
  }

  /* ---------- what stands behind the project while we travel to it ---------- */
  const mistOf = (s, o) => ({ mist: px([s.wb.x, s.wb.y, s.wb.w * .86, s.wb.h * .92]), mistc: [.925, .963, 1, .93 * o], soft: tall ? 60 : 105 });
  let speed = 0;
  function travel(s, t, o = {}) {
    const g = LEG[s.id], F = mix(g.a, g.b, t), before = LEG[S[s.i - 1].id], blur = clamp((speed - 1.6) * .013, 0, .11);
    if (before && (before.roll !== g.roll || before.b !== g.a) && t < .2) corridor(before, before.b + (F - g.a), { blur });
    corridor(g, F, { blur, ...o, alpha: before && (before.roll !== g.roll || before.b !== g.a) ? ramp(.02, .2, t) : 1 });
    const next = S[s.i + 1] && LEG[S[s.i + 1].id]; if (next && next.roll !== g.roll && t > .6) rolls[next.roll].see(next.a / 2);
    return F;
  }
  /* the scene before this one passes the camera */
  function pass_by(p, frames) {
    const k = NEAR / (NEAR - Math.min(frames, NEAR * .72)); if (k > 2.6) return; const o = 1 - ramp(0, 9, frames);
    if (p.type === 'proj') project(p, k, p.n); if (p.type === 'pair') pair(p, k);
    if (p.words) put(p.words, o, p.sw * ramp(0, 12, frames) * 90); for (const w of p.halfW || (p.halfW = $$('.half .words', p.el))) put(w, o); stage(p, o);
  }
  function pair(s, k, gloss) {
    s.pics.forEach((b, i) => { const out = clamp((k - 1) / 1.1), side = Math.sign(s.rest[i].x - W / 2) || (i ? -dir : dir), n = far(s.rest[i], k); n.x += side * out * out * W * .1;
      sheet(tex(b.dataset.f), n, { rim: 9, k: Math.min(1.6, k), tilt: [side * (.62 * (1 - ramp(.35, 1, k)) - out * .8), 0], alpha: ramp(.235, .34, k) * (1 - ramp(.5, 1, out)), soft: 5 * (1 - ramp(.26, .62, k)), gloss }); });
  }

  /* ---------- the scenes ---------- */
  const DRAW = {
    top(s, u) {
      const h = handPlace(), room = at.raqeeb, T = s.tell, R1 = Math.max(CH / 2, CH / 4 + W * .433) * 1.05, S1 = R1 / 60;
      const near = tall ? clamp((tellBox.box.y - tellBox.box.h - H * .34 - 8) / 372, h.s * 1.2, .9) : Math.max(h.s * 1.9, .9), a = ramp(0, T, u), z = clamp((u - T - 10) / (s.len - T - 10)), b = mix(z, z * z * (3 - 2 * z), .45);
      const k = h.s * Math.exp(Math.log(near / h.s) * a + Math.log(S1 / near) * b), Rh = 60 * k, m = ramp(0, .75, z);
      const C = [mix(mix(h.C[0], tall ? W * .5 : h.C[0] + dir * W * .015, a), V[0], m), mix(mix(h.C[1], tall ? H * .34 : H * .5, a), V[1], m)], F = 122 - cs * GROW / Rh;
      if (Rh > 58) {
        const g = { roll: 0, way: 1 }, o = ramp(20, 66, F); if (o > 0) roomView(0, 0); corridor(g, F, { hole: [cs * GROW / (238 - F) * .985, 7 * q, o].map((v, i) => i ? v : v * q), blur: clamp((speed - 2.4) * .008, 0, .07) });
      }
      if (z < 1) {
        /* in the beginning the hand is still deep below the sky */
        const off = op.done ? 0 : op.under, roll = dir * -ramp(.1, .85, z) * Math.PI / 6, w = u < 170 ? hero.both : tellBox.box, d = { res, q, nest: [C[0], C[1] + off, k, roll], gone: ramp(14, 175, u), finger: [(lean[0] + 1) * W / 2, (lean[1] + 1) * H / 2, near_] };
        const here = T['wool.webp']?.ready && T['flake.webp'].ready, once = off >= CH && here && !oiled; if (once) { oiled = true; gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 1, 1); }
        if (off < CH || once) hand({ C: [C[0], C[1] + off], s: k, sb: h.sb * (k / h.s) ** .8 }, { grown: op.grown, roll, near: ramp(1.5, 3.4, k), open: ramp(62, 150, Rh), words: { ...w, y: w.y + off }, wide: u < 170 ? 1.25 : 1.1, dusk: .16 + .1 * a, deep: 1 - ramp(20, 210, u), wool: 1 - ramp(4, 7, k) }); if (once) gl.disable(gl.SCISSOR_TEST);
        if (!op.done) op.sky(d); op.letters(d); if (!op.done) op.fall(d);
      }
      const o = 1 - ramp(16, 120, u), tl = ramp(150, 270, u) * (1 - ramp(T + 50, T + 200, u));
      const w0 = dress > 0 ? .011 : op.shown; put(hero, o * w0, dir * (1 - o) * 60); put(ask, o * w0, 0, (1 - o) * -30); put(tellBox, tl, dir * (u < T ? (1 - tl) * 70 : 0), 0);
      stage(s, Math.max(o, tl, .02)); s.stage.classList.toggle('live', u < 90); room && u > T && rolls[0].see(clamp(F, 0, 200) / 2);
    },
    room(s, u) {
      const t = clamp(u / s.arr), F = mix(81, 206, easy(t)), a = act(s, u), open = cs * GROW / Math.max(4, 238 - F) * .985;
      roomView(t, 0); if (t < 1) corridor({ roll: 0, way: 1 }, F, { hole: [open * q, 7 * q, 1], blur: clamp((speed - 1.6) * .012, 0, .1) }); else { rolls[0].see(LEG.showroom.a / 2); if (!last) corridor({ roll: 0, way: 1 }, F, { alpha: 0 }); }
      phones(s, a, ramp(.52, 1, t), 0); put(s.words, ramp(.60, .95, t), dir * (1 - ramp(.60, .95, t)) * 70); stage(s, ramp(.5, .9, t)); if (t >= 1) alive = true;
    },
    proj(s, u) {
      const p = S[s.i - 1], t = clamp(u / s.arr), g = LEG[s.id], e = easy(t), L = g.b - g.a, F = mix(g.a, g.b, e), k = NEAR / (NEAR + L * (1 - e)), w = ramp(.62, .97, t), a = act(s, u);
      if (p.type === 'room') {
        /* out through the window, into the snow */
        const out = clamp(t / .5); if (t < .5) { roomView(1, out); corridor({ roll: 0, way: 1 }, 206, { alpha: 0 }); phones(p, p.n, 1, ramp(0, .8, out)); put(p.words, 1 - ramp(0, .35, out), dir * out * 90); stage(p, 1 - ramp(0, .5, out)); }
        if (t >= .42) { const clear = ramp(.46, .82, t); corridor(g, F, { alpha: ramp(.42, .5, t), blur: clamp((speed - 1.6) * .012, 0, .1), mist: clear < 1 ? px([W / 2, H / 2, W, H]) : mistOf(s, 1).mist, mistc: clear < 1 ? [.925, .963, 1, 1 - clear] : mistOf(s, w).mistc, soft: 105 }); if (clear > 0) project(s, k, a, { gloss: mix(-1.4, 1.5, ramp(.6, 1, t)), alpha: clear }); }
      } else {
        travel(s, e, w ? mistOf(s, w) : {});
        const extra = { gloss: mix(-1.4, 1.5, ramp(.6, 1, t)) }; if (s.id === 'mirage') { extra.wave = 1 - ramp(.66, 1, t); extra.time = u * .02; } if (s.id === 'tibyan') extra.soft = 16 * (1 - ramp(.62, 1, t)) * ramp(.3, .5, t);
        project(s, k, a, extra); if (t < .5) pass_by(p, F - g.a);
      }
      put(s.words, w, s.sw * (1 - w) * 80); stage(s, w); mark(s.steps, Math.round(a) - 1);
    },
    pair(s, u) {
      const p = S[s.i - 1], t = clamp(u / s.arr), g = LEG[s.id], e = easy(t), F = mix(g.a, g.b, e), k = NEAR / (NEAR + (g.b - g.a) * (1 - e)), w = ramp(.62, .97, t), y0 = Math.min(...s.hb.map(b => b.y - b.h)), y1 = Math.max(...s.hb.map(b => b.y + b.h));
      travel(s, e, w ? { mist: tall ? px([W / 2, H * .55, W * .5, H * .5]) : px([W / 2, (y0 + y1) / 2, W * .47, (y1 - y0) / 2 * .8]), mistc: [.925, .963, 1, (tall ? .8 : .92) * w], soft: tall ? 50 : 80 } : {});
      pair(s, k, mix(-1.4, 1.5, ramp(.6, 1, t))); if (t < .5) pass_by(p, F - g.a);
      for (const x of s.halfW || (s.halfW = $$('.half .words', s.el))) put(x, w, 0, (1 - w) * 40); stage(s, w);
    },
    night(s, u) {
      const p = S[s.i - 1], t = clamp(u / s.arr), g = LEG[s.id], e = easy(t), F = mix(g.a, g.b, e), a = act(s, u), i = Math.round(a), near = ramp(.35, 1, t);
      night.draw({ act: a, s: night.s * mix(.16, 1, near ** 1.6), H: [mix(V[0], night.H[0], near), mix(V[1], night.H[1], near)], turn: (1 - near) * -dir * 1.4, quiet: near, dim: mix(.8, .30, near) });
      if (t < 1) { const r = cs * GROW / Math.max(4, 346 - F) * .985; corridor(g, F, { hole: [r * q, 7 * q, ramp(.0, .22, t)], blur: clamp((speed - 1.6) * .013, 0, .11) }); if (t < .5) pass_by(p, F - g.a); }
      const on = t > .93 && Math.abs(a - i) < .24 ? i : -1; arms.forEach((x, j) => x.classList.toggle('on', j === on)); if (on >= 0) night.carry(on, a - on); sixB.forEach((b, j) => j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
      if (on >= 0 && on !== night.arm) night.sweep = .1; if (on >= 0) night.arm = on; else if (t < .5) night.arm = -1;
      stage(s, ramp(.85, 1, t)); put($('.arms h2'), ramp(.9, 1, t)); put(six, ramp(.9, 1, t));
    },
    path(s, u) {
      const p = S[s.i - 1], t = clamp(u / s.arr), k = easy(t), first = pose(-1), x = first.x, w = ramp(.5, .9, t), end = ramp(.55, .95, t), sm = first.s;
      sky(0, skyLook(0)); if (end < 1) night.draw({ act: 5, H: [mix(night.H[0], x, ramp(0, .9, t)), mix(night.H[1], H * .53, ramp(0, .9, t))], s: mix(night.s, sm * .42, k), turn: k * dir * 1.7, quiet: 1 - ramp(0, .2, t), dim: mix(.30, 1, ramp(0, .25, t)), frozen: mix(1.04, .09, ramp(.05, .92, t)), alpha: 1 - end, sweep: 2 });
      flake(x, H * .53, sm, first.f, end, 0); const o = 1 - ramp(0, .16, t); if (o) { arms.forEach((e, j) => e.classList.toggle('on', j === 5)); night.carry(5, -k * dir * 1.7 * 3 / Math.PI); stage(p, o); } else arms.forEach(e => e.classList.remove('on')); put(six, o); put($('.arms h2'), o); night.arm = -1;
      /* on a phone the first year rises exactly where the words stand, so they leave before it comes */ const off = tall ? ramp(s.arr + 112, s.arr + 222, u) : 0; put(s.words, w * (1 - off), s.sw * (1 - w) * 80, off * -46); stage(s, w * (1 - off)); down.see(0);
    },
    flow(s, u) {
      const y = u + s.top, p = S[s.i - 1], mid = y + H * .53, m = s.marks, n = m.length, nj = n - 1; let i = 0; while (i < nj && mid > m[i + 1]) i++;
      const start_ = s.top + H * .20, f = mid < m[0] ? clamp((y - start_) / (m[0] - H * .53 - start_)) - 1 : i < nj ? i + (mid - m[i]) / (m[i + 1] - m[i]) : nj;
      const e = s.edges.map(k => k - y), g = pose(f), fr = f - Math.floor(f);
      if (e[0] > -90) {
        /* eleven steps through the sky, then down to the snow */
        const F = f < nj - 1 ? (f + 1) / nj * 226 : mix(226, LAST, clamp(f - nj + 1) * .55 + clamp((y - s.about) / H) * .45);
        sky(F, skyLook(F)); const wo = tall ? 0 : 1 - ramp(0, H * .34, u); if (p.words && wo) { put(p.words, wo, 0, -u * .9); stage(p, wo); }
        flake(g.x, Math.min(g.y + ramp(0, 90, y - s.about) * 50, e[0] - g.s * 316), g.s, g.f, 1, f < nj ? Math.sin(Math.PI * clamp((fr - .12) / .76)) * .5 : 0, f * .55);
      } else last = null;
      if (!tall) {
        /* the year stands under the flake and changes with it; each job says its own dates, so the label stops at the year */
        const o = (1 - ramp(nj - .85, nj - .55, f)) * ramp(-.75, -.30, f), here = clamp(Math.round(f), 0, nj - 1), ch = jobs[here].parentNode, nx = jobs[clamp(here + (fr < .5 ? 1 : -1), 0, nj - 1)].parentNode, turn = nx !== ch && f > 0 && f < nj - 1 ? ramp(.02, .22, Math.abs(fr - .5)) : 1, w = $('h3', ch).textContent.replace(/(\d{4}).+/, '$1');
        if (year.textContent !== w) year.textContent = w; put(year, o * turn, 0, 0); year.style.left = g.x + 'px'; year.style.top = Math.min(H - 48, H * .53 + g.s * 372 * Math.min(1, g.f) + 16) + 'px';
        jobs.forEach((j, k) => { const d = k - f, far = Math.abs(d); if (far > 1.7) return; put($('.txt', j), 1 - ramp(.30, .85, far) * .92, 0, d * 40); const e = $('.shots', j); if (e) tip(e, d, 1 - ramp(.45, 1, far) * .75); });
        if (f > nj - 1.7) put(plate, 1 - ramp(.30, .85, nj - f) * .92, 0, (nj - f) * 40);
        /* what lies in the ice comes up and turns to us, one after the other */
        s.panes.forEach((q, k) => { const l = k === 1 || k === 2 ? prizes[k - 1] : k === 3 ? tiles[dir > 0 ? 0 : 1] : null, d = (y - q.top) / H; if (l && d > -1.2 && d < .5) l.forEach((x, j) => rise(x, 1 - ramp(-.80 + j * .045, -.22 + j * .026, d))); });
      }
      if (e[2] < H + 190) landing(y); if (e[0] < CH + 60) under(e, y, g.x);
    },
    land(s, u) { const y = u + s.top, e = at.road.edges.map(k => k - y); landing(y); if (e[2] > -210) under(e, y, 0); },
  };
  /* where the small flake is, how large, and how much of it has grown, after f jobs */
  function pose(f) {
    const l = at.road.poses, n = l.length - 1, v = clamp(f + 1, 0, n), i = Math.min(n - 1, Math.floor(v)), t = ramp(.10, .90, v - i), a = l[i], b = l[i + 1], near = tall ? 1 : mix(1.55, 1, clamp(v / n) ** .8);
    return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), s: mix(a.s, b.s, t) * near, f: mix(.085, 1.1, clamp((i + t) / n)) };
  }
  const tip = (e, d, o) => { const k = Math.abs(d) < .004 ? 'none' : `perspective(1000px) translateY(${(d * 70).toFixed(1)}px) rotateX(${(d * -30).toFixed(2)}deg)`; if (e._k !== k + o) { e._k = k + o; e.style.transform = k; e.style.opacity = o; } };
  const rise = (e, k) => { k = k < .003 ? 0 : +k.toFixed(3); if (e._k === k) return; e._k = k; e.style.transform = k ? `perspective(1100px) translateY(${(k * 120).toFixed(1)}px) rotateX(${(k * -34).toFixed(2)}deg) scale(${(1 - k * .10).toFixed(4)})` : 'none'; e.style.opacity = 1 - k * .9; };
  const under = (e, y, x) => { const w = tex('wall.webp', { wrap: gl.REPEAT }); if (!w.ready && !w.failed) gl.late = true; pass(gl, P.UNDER, { res, wall: w.tex, edge: e, lamp, seat: [x, 0], q, drift: y, dawn: 1 }); };
  const skyLook = F => { const night_ = 1 - ramp(150, 292, F) * .30; return { tone: .92 * night_, mist: NONE, mistc: NONE }; };
  function flake(x, y, s, frozen, alpha, flash, spin = 0) { pass(gl, P.FALL, { res, flake: tex('flake.webp').tex, grow: tex('grow.webp').tex, at: px([x, y]), lamp, tilt: [Math.sin(spin * 3.1) * .42 + lean[0] * .2, Math.cos(spin * 2.3) * .30 - lean[1] * .2], s: s * q, spin: spin * 1.4, frozen, alpha, halo: .34, flash }); }
  function landing(y) {
    const s = at.contact, h = handPlace(), u = y - s.top, f = clamp((u + H * .45) / (H * .45 + 110)), w = ramp(-H * .02, 120, u), z = ramp(70, 300, u), go_ = Math.log((bed.R + 6) / 372 / h.s), k = h.s * Math.exp(go_ * z);
    /* the camera comes closer to the hand until the flake is large enough to write in */
    const C = [mix(h.C[0], bed.x, z), mix(h.C[1], bed.y, z)], sb = Math.max(h.sb * (k / h.s) ** .8, C[0] / 735, (W - C[0]) / 1985, C[1] / 620, (CH - C[1]) / 916), m = mail.t, fly = m < 0 ? 1 : m < .8 ? 1 - (m / .8) ** 2.2 : clamp((m - .85) / .85);
    hand({ C, s: k, sb }, { dawn: 1, dusk: 0, fall: f * fly, words: end.box, wide: 1.4, roll: tall ? 0 : Math.PI / 6 * z, lit: mail.lit });
    put(end, w, tall || W < 820 ? 0 : dir * (1 - w) * 70); stage(s, w);
    const o = ramp(.62, .98, z); if (heart._z !== o) { heart._z = o; heart.style.opacity = o === 1 ? '' : o; heart.style.scale = o === 1 ? '' : .55 + .45 * o; heart.style.visibility = o ? '' : 'hidden'; }
    ways.forEach((e, i) => { const v = ramp(.55 + i * .035, .80 + i * .036, z); if (e._z === v) return; e._z = v; e.style.opacity = v; e.style.visibility = v ? '' : 'hidden'; e.style.transform = v === 1 ? 'none' : `translate(${(e._c[0] * (v - 1) * .5).toFixed(1)}px,${(e._c[1] * (v - 1) * .5).toFixed(1)}px) scale(${(.4 + .6 * v).toFixed(3)})`; });
  }
  function roomView(t, out) {
    const c = Math.max(W / 2200, CH / 1242) * 1.004, room = tex('room.webp'), k = mix(.70, 1, ramp(0, 1, t)) * Math.exp(ramp(0, 1, out) * 1.75), wide = 2200 * c, high = 1242 * c;
    /* on a phone the man and his window stay in the picture */
    const u0 = tall ? clamp(.30, W / 2 / wide, 1 - W / 2 / wide) : .5, v0 = tall ? .5 : (H * .5 + 2) / high, g = ramp(0, .9, out), pivot = [mix(u0, .355, g), mix(v0, .24, g)];
    if (!room.ready) return; const wb = at.raqeeb.wb;
    pass(gl, P.ROOM, { res, pic: room.tex, maps: tex('room-maps.webp').tex, C: px(V), pivot, shift: [lean[0] * -.010 * dir + (1 - t) * .02, lean[1] * -.008], s: c * k * q, flip: dir, alpha: 1, dark: ramp(.58, .92, t) * (1 - ramp(0, .5, out)), white: ramp(.35, .95, out), time: clock, ping: 1 - ramp(0, .3, out), snow: 1, shade: px([wb.x, wb.y, wb.w * 1.25 + 40, wb.h * 1.2 + 70]) });
  }

  /* ---------- one picture ---------- */
  let pos = 0, clock = 0, alive = false, now = -1, lastF = 0, dayNow = 1, dayTo = 1;
  function draw() {
    let i = 0; for (const s of S) if (s.top <= pos + .5) i = s.i; const s = S[i]; if (i !== now) { now = i; stock(i); theme(i); }
    alive = false; gl.late = false; last = null; seen = new Set(); gl.clearColor(...(op.done ? [.04, .12, .28] : NIGHT), 1); gl.clear(gl.COLOR_BUFFER_BIT);
    if (s.type !== 'flow') put(year, 0); DRAW[s.type](s, pos - s.top); if (fog > 0) pass(gl, P.FOG, { res, C: px(V), m: fog, time: clock });
    for (const x of S) if (x.stage && !seen.has(x)) x.stage.classList.remove('on', 'live');
    const day = s.type === 'proj' ? pos - s.top > s.arr * (S[i - 1].type === 'room' ? .42 : 0) : s.type === 'pair' || (s.type === 'night' && pos - s.top < s.arr * .55) || (s.type === 'top' && pos > s.len * .82) || (s.type === 'room' && pos - s.top < s.arr * .45);
    dayTo = day ? 1 : 0; if (s.type !== 'flow' || pos - s.top < H * .4) { gl.enable(gl.SCISSOR_TEST); const high = mix(s.type === 'top' ? 76 : 156, 96, dayNow) * q; gl.scissor(0, res[1] - Math.ceil(high), res[0], Math.ceil(high)); pass(gl, P.VEIL, { res, high, day: dayNow }); gl.disable(gl.SCISSOR_TEST); }
    if (op.seen) R.classList.remove('iced'); if (!op.done && op.shown === 0 && pos > 40) op.end(); if (op.shown > 0 && window.hush) { removeEventListener('wheel', window.hush); window.hush = null; } R.classList.toggle('intro', op.shown === 0); walk(pos); R.classList.toggle('is-day', !!day); R.classList.toggle('at-top', pos < 90); R.classList.toggle('in-road', s.type === 'flow' && pos - s.top > H * .3); if (s.type === 'flow') { const m = pos + H * .5; light(m > at.contact.top ? 'contact' : m > s.courses ? 'certificates' : m > s.awards ? 'awards' : m > s.about ? 'about' : 'experience'); } R.classList.toggle('in-work', (s.type === 'room' && pos - s.top > s.arr * .8) || s.type === 'proj' || s.type === 'pair');
  }
  const light = k => rail.light(rail.ids.indexOf(k)), walk = y => { let i = 0; while (i < knots.length - 2 && y > knots[i + 1]) i++; rail.at(i + clamp((y - knots[i]) / Math.max(1, knots[i + 1] - knots[i]))); };
  const theme = i => { const id = S[i].id; if (id !== 'road') light(i >= at.raqeeb.i && i <= at.more3.i ? 'raqeeb' : id === 'skills' ? 'skills' : id === 'experience' ? 'experience' : id === 'contact' ? 'contact' : 'top'); };

  /* ---------- the clock ---------- */
  /* before the first crystal flies, every kind of scene is painted once behind the picture: the browser gets its brushes ready now, not in the middle of a move. It happens while the night sky stands still */
  let dress = 0, coat = null, born = 0; const cast = ['raqeeb', 'showroom', 'odoo', 'mirage', 'more1', 'skills', 'experience', 'contact'].map(k => at[k]);
  function rehearse() {
    dress++; for (const k in P) if (!P[k].warm && P[k].ready()) { P[k].warm = true; gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 1, 1); pass(gl, P[k], { res, s: 1, alpha: 0 }); gl.disable(gl.SCISSOR_TEST); break; }
    if (dress === 3) { coat = document.createElement('div'); coat.className = 'film is-day in-work coat bare'; coat.inert = true; coat.setAttribute('aria-hidden', 'true'); coat.append($('#bar').cloneNode(true)); document.body.append(coat); }
    const end = dress > 9 || pos > 5; if (dress > 2 && !end) for (const s of cast) { s.el.classList.add('under'); s.stage.classList.add('on', 'coat'); }
    if (end) { coat?.remove(); for (const s of cast) { s.el.classList.remove('under'); s.stage.classList.remove('coat'); if (!seen.has(s)) s.stage.classList.remove('on', 'live'); } dress = -1; }
  }
  let skip = 0, oiled = false; const handy = () => T['flake.webp'].ready && T['wool.webp'].ready && T['air.webp'].ready;
  function deliver() { if (op.busy && handy()) return waiting(); let n = 2; for (const r of [...rolls, down]) if (r && n > 0) n -= r.unload(n); let more = 0; if (n > 0 || ++skip > 3) { skip = 0; more = unload(gl); } return more || waiting() || [...rolls, down].some(r => r && r.out.size); }
  let raf = 0, t0 = 0, glide = null, fog = 0, idle = 0, touching = false, dragging = false, way = 1, from = 0, over = false, slow = [], tried = 0, calm = 0, asleep = true;
  const wake = () => { if (!raf && !over) { raf = requestAnimationFrame(tick); } };
  function tick(n) {
    raf = 0; if (over) return; const gap = n - t0, fresh = asleep || gap > 400, dt = fresh ? 16 : Math.min(gap, 100); t0 = n; asleep = false; clock += dt / 1000;
    if (glide) { const t = clamp((n - glide.t) / glide.T), e = glide.soft ? t * t * (3 - 2 * t) : 1 - (1 - t) ** 2.6; const y = mix(glide.a, glide.b, e); scrollTo({ top: y, behavior: 'instant' }); if (t >= 1) glide = null; pos += (y - pos) * (1 - Math.exp(-dt / 28)); if (!glide) pos = scrollY; }
    else { const y = scrollY; pos += (y - pos) * (1 - Math.exp(-dt / 70)); if (Math.abs(y - pos) < .4) pos = y; }
    speed = mix(speed, Math.abs(pos - lastF) * .29 * (16.7 / dt), .5); lastF = pos;
    for (const i of [0, 1]) { lamp[i] += (lampTo[i] - lamp[i]) * (1 - Math.exp(-dt / 110)); lean[i] += (leanTo[i] - lean[i]) * (1 - Math.exp(-dt / 130)); } near_ += (nearTo - near_) * (1 - Math.exp(-dt / 160)); if (Math.abs(nearTo - near_) < .004) near_ = nearTo;
    const more = deliver();
    born = born || n; const act = dress > 0 || op.seen || n - born > 3000;
    if (!op.done) { op.step(dt, dress < 0, handy(), gap); if (pos > 640) op.end(); }
    if (night.sweep < 1.3) night.sweep += dt / 620;
    mail.lit += (mail.to - mail.lit) * (1 - Math.exp(-dt / 150)); if (Math.abs(mail.to - mail.lit) < .01) mail.lit = mail.to; if (mail.t >= 0) { mail.t += dt / 1000; if (mail.t > 1.75) mail.t = -1; }
    if (jumping) jumping(n);
    draw(); if (dress < 0) judge(dt, fresh, more); else if (act) rehearse();
    if (dayNow !== dayTo) { dayNow += Math.sign(dayTo - dayNow) * Math.min(Math.abs(dayTo - dayNow), dt / 170); wake(); }
    if (more || dress >= 0 || gl.late || alive || glide || jumping || pos !== scrollY || !op.done || night.sweep < 1.3 || mail.t >= 0 || mail.lit !== mail.to || speed > .02 || near_ !== nearTo || Math.abs(lampTo[0] - lamp[0]) + Math.abs(lampTo[1] - lamp[1]) > .004 || Math.abs(leanTo[0] - lean[0]) + Math.abs(leanTo[1] - lean[1]) > .004) wake(); else asleep = !raf;
  }
  /* if this computer cannot keep up, draw a little coarser. If that did not help, the screen itself is slow: full detail again */
  function judge(dt, fresh, busy) {
    if (fresh || tried > 3) { slow.length = 0; return; } if (busy) return; slow.push(dt); if (slow.length < 40 && slow.reduce((a, b) => a + b) < 1600) return; const ms = slow.sort((a, b) => a - b)[Math.floor(slow.length * .6)]; slow = [];
    /* five calm rounds after a slow start: full detail gets one more chance */
    if (qNow < 1 && calm >= 0 && ms < 18) { if (++calm > 4) { calm = -1; qNow = 1; tried = 0; detail(); } return; }
    if (tried && tried.ms && ms > tried.ms * .9) { qNow = 1; tried = 9; detail(); return; }
    if (ms > 23) { const k = (tried.n || 0) + 1; qNow = Math.max(.6, 1 - .2 * k); tried = k > 2 ? 9 : { n: k, ms }; detail(); }
  }

  /* ---------- scroll: after a short rest the camera finishes its way to the next stop ---------- */
  let arrived = null, hold = Infinity; /* the place the page was opened at, kept until the visitor moves; while the page is still loading the browser's own scroll to the name does not count */
  const go = (y, soft, T) => { if (!T && y > bottom - 5 && y - scrollY > H) T = 1150; arrived = null; y = clamp(y, 0, bottom); glide = { a: scrollY, b: y, t: performance.now(), T: T || clamp(190 + Math.abs(y - scrollY) * .82, 240, 900), soft }; wake(); };
  function settle() {
    idle = 0; if (glide || touching || dragging || jumping || over || held || show.debug.still) return; const y = scrollY; if (zones.some(z => y > z[0] + 1 && y < z[1] - 1)) return;
    let a = 0, b = stops.at(-1); for (const s of stops) { if (s <= y + 1) a = s; if (s >= y - 1) { b = s; break; } } if (Math.abs(y - a) < 1.5 || Math.abs(y - b) < 1.5) return;
    const need = Math.min(34, (b - a) * .2); go(way > 0 ? (y - a > need ? b : a) : (b - y > need ? a : b));
  }
  const rest = ms => { clearTimeout(idle); idle = setTimeout(settle, ms); };
  const onscroll = () => { const y = scrollY; if (arrived !== null && !glide && performance.now() < hold && Math.abs(y - from) > 1) { clearTimeout(idle); jump(arrived, false, true); return; } if (!glide && y !== from) { way = y > from ? 1 : -1; rest(130); } from = y; wake(); };
  let held = false; const free = k => { arrived = null; op.rate = 3.5; if (glide) { glide = null; from = scrollY; } dragging = false; held = k === true; };
  function step(d) {
    const y = glide ? glide.b : scrollY; if (zones.some(z => d > 0 ? y > z[0] - 3 && y < z[1] - 3 : y > z[0] + 3 && y < z[1] + 3)) return false;
    if (d > 0) { const n = stops.find(s => s > y + 3); if (n === undefined) return false; go(n, true); } else { const n = stops.findLast ? stops.findLast(s => s < y - 3) : [...stops].reverse().find(s => s < y - 3); if (n === undefined) return false; go(n, true); } return true;
  }
  function onkey(e) {
    arrived = null; if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    if (e.key === 'Tab') { tab(e); return; } if (e.target.closest?.('input,textarea,select,summary')) return;
    /* until the words have come out a key only makes the beginning faster: nobody misses the name */
    if (!op.done && op.shown === 0) { op.rate = 3.5; if (/^(Arrow|Page|End|Home| )/.test(e.key)) e.preventDefault(); return; }
    op.rate = 3.5; const d = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key];
    if (e.key === ' ' && e.target.closest?.('a,button')) return;
    if (d) { if (step(d)) e.preventDefault(); return; }
    free();
  }
  /* the keyboard walks through all scenes, also the ones that are not on the screen */
  const can = el => $$('a[href],button,input,textarea', el).filter(e => e.getClientRects().length && !e.disabled && e.tabIndex >= 0);
  const clear = () => { const a = document.activeElement; if (over || !held || !a?.closest?.('#road')) return; const r = a.getBoundingClientRect(), t = 84, d = r.top < t ? r.top - t : r.bottom > H - 14 ? Math.min(r.bottom - H + 14, r.top - t) : 0; if (Math.abs(d) > 4) go(scrollY + d, true); }, look = () => { setTimeout(clear, 110); setTimeout(clear, 520); };
  function tab(e) {
    if (jumping) { scrollTo({ top: jumping.y, behavior: 'instant' }); pos = lastF = from = scrollY; jumping = null; fog = 0; draw(); }
    const here = document.activeElement, d = e.shiftKey ? -1 : 1, root = x => x.stage || x.el, take = (el, stay) => { e.preventDefault(); el.focus({ preventScroll: stay }); };
    if (here.closest('#bar')) {
      if (d < 0 || here.id !== 'lang') return; const l = can(root(S[now])), m = S[now].stage ? l[0] : l.find(x => x.getBoundingClientRect().bottom > 90); if (m) { free(!S[now].stage); take(m, !!S[now].stage); look(); } return;
    }
    const s = S.find(x => x.el.contains(here)) || (here === document.body ? S[now] : null); if (!s) return;
    const l = can(root(s)), i = l.indexOf(here); if (d > 0 ? i < l.length - 1 : i > 0) { if (!s.stage) { free(true); look(); } return; }
    const n = S[s.i + d]; if (!n) return;
    if (!n.stage) { const m = can(n.el); free(true); take(d > 0 ? m[0] : m[m.length - 1], false); look(); return; }
    e.preventDefault(); jump(n.id, false); let tries = 0;
    const f = () => {
      const a = document.activeElement; if (a !== here && a !== document.body || ++tries > 60) return; if (!n.stage.classList.contains('live')) { setTimeout(f, 50); return; }
      const m = can(n.stage), h = $('h2', n.stage), to = m.length ? (d > 0 ? m[0] : m[m.length - 1]) : h; if (to === h) h.tabIndex = -1; to.focus({ preventScroll: true });
    }; setTimeout(f, 50);
  }

  /* ---------- long jumps go through a rush of snow ---------- */
  let jumping = null;
  function jump(id, focus, instant) {
    const free_ = typeof id === 'number', s = at[id], el = free_ ? document.body : document.getElementById(id); if (!el) return false; let y;
    if (free_) y = id; else if (s && s.type !== 'flow') y = s.type === 'land' ? bottom : s.top + (s.stops[0] || 0); else { const r = el.getBoundingClientRect(); y = r.top + scrollY - (id === 'road' ? -H * .42 : el.classList.contains('pane') ? 0 : 74); }
    y = Math.round(clamp(y, 0, bottom)); const done = () => { const h = !free_ && $('h1,h2', el); if (focus && h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };
    if (instant) { arrived = id; op.end(); scrollTo({ top: y, behavior: 'instant' }); pos = lastF = from = y; wake(); return true; }
    if (Math.abs(y - scrollY) < 760) { go(y, true); done(); return true; }
    arrived = glide = null; let phase = 0, t = 0;
    jumping = n => {
      t = t || n; if (phase === 0) { fog = clamp((n - t) / 230); if (fog >= 1) { phase = 1; t = n; op.end(); scrollTo({ top: y, behavior: 'instant' }); pos = lastF = from = scrollY; speed = 0; done(); } }
      else if (phase === 1) { fog = 1; const i = S.findLast ? S.findLast(x => x.top <= y + 1) : [...S].reverse().find(x => x.top <= y + 1), ok = !i.stage || files(i).every(f => T[f] && T[f].ready); if ((ok && !gl.late && n - t > 60) || n - t > 1500) { phase = 2; t = n; } }
      else { fog = 1 - clamp((n - t) / 330); if (fog <= 0) { fog = 0; jumping = null; } }
    }; jumping.y = y; wake(); return true;
  }

  /* ---------- hands ---------- */
  const onmove = e => { if (e.pointerType !== 'mouse') return; const x = e.clientX / W * 2 - 1, y = e.clientY / H * 2 - 1; lampTo = [clamp(x * .95, -.95, .95), clamp(y * .85 - .28, -.95, .8)]; leanTo = [x, y]; if (!nearTo) lean = [x, y]; nearTo = 1; wake(); }, onaway = () => { nearTo = 0; wake(); };
  const ondown = e => { free(); dragging = e.pointerType === 'mouse' && e.clientX >= R.clientWidth; }, onup = () => { dragging = false; };
  const touch = () => { touching = true; free(); }, lift = () => { touching = false; rest(170); };
  const onresize = () => { if (arrived !== null) { layout(); jump(arrived, false, true); return; } const s = S[Math.max(0, now)], k = s.len ? (scrollY - s.top) / s.len : 0, near = stops.indexOf(Math.round(scrollY)); layout(); if (near >= 0) scrollTo({ top: stops[near], behavior: 'instant' }); else if (s.type !== 'flow') scrollTo({ top: s.top + k * s.len, behavior: 'instant' }); pos = lastF = from = scrollY; wake(); };
  /* the keyboard of a phone makes the window lower: nothing moves while someone writes */
  const writing = () => R.clientWidth === wasW && heart.contains(document.activeElement) && document.activeElement.matches('input,textarea') && matchMedia('(pointer:coarse)').matches;
  heart.addEventListener('focusout', () => setTimeout(() => { if (!over && !writing() && Math.abs(($('.probe').offsetHeight || innerHeight) - H) > 1) onresize(); }, 350));
  let rz = 0, wasW = 0; const ro = new ResizeObserver(() => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { if (writing()) return; if (Math.abs(cv.clientHeight - CH) > 1 || R.clientWidth !== wasW || Math.abs(R.scrollHeight - H - bottom) > 2) { wasW = R.clientWidth; onresize(); } }); });
  const on = [[window, 'scroll', onscroll, { passive: true }], [window, 'wheel', free, { passive: true }], [window, 'touchstart', touch, { passive: true }], [window, 'touchend', lift, { passive: true }], [window, 'touchcancel', lift, { passive: true }], [window, 'pointermove', onmove, { passive: true }], [R, 'mouseleave', onaway], [window, 'pointerdown', ondown, { passive: true }], [window, 'pointerup', onup, { passive: true }], [window, 'keydown', onkey], [window, 'pageshow', () => wake()]];
  for (const [e, k, f, o] of on) e.addEventListener(k, f, o);
  $('.ask').addEventListener('click', () => step(1));
  for (const s of S) s.steps.forEach((l, i) => $('button', l).addEventListener('click', () => go(s.top + s.arr + (i + 1) * s.gap, true)));
  sixB.forEach((b, i) => b.addEventListener('click', () => go(at.skills.top + at.skills.arr + i * at.skills.gap, true)));

  /* ---------- begin ---------- */
  gl.wake = () => wake(); for (const f of ['flake.webp', 'wool.webp', 'air.webp']) tex(f);
  layout(); wasW = R.clientWidth; ro.observe(document.body); if (scrollY > 0 && scrollY <= 200 && R.classList.contains('intro')) scrollTo({ top: 0, behavior: 'instant' }); pos = lastF = from = scrollY; if (pos > 200) op.end(); const named = l => Promise.all([op.name(l).done, op.w.bits.done]).then(a => { if (a.some(x => x.failed) && !over) { R.classList.add('plainname'); onresize(); } }); named(R.lang);
  Promise.race([Promise.all([op.name(R.lang).done, op.w.bits.done, op.w.ridge.done, ...['flake.webp', 'wool.webp', 'air.webp'].map(f => T[f].done)]), new Promise(r => setTimeout(r, 6000))]).then(() => { first = true; if (!over) stock(now); });
  Promise.all(['flake.webp', 'wool.webp', 'air.webp'].map(f => T[f].done)).then(l => { if (l.some(s => s.failed) && !over) { show.end(); plain(); throw new Error('the first pictures did not arrive'); } return Promise.all([tex('room.webp').done, tex('room-maps.webp').done, rolls[0].rough()]); }).then(() => tex('crystal.webp').done).then(() => { film_().then(() => named(dir > 0 ? 'en' : 'ar')); tex('grow.webp'); tex('crystal-grow.webp'); tex('wall.webp', { wrap: gl.REPEAT }); }).catch(e => console.warn(e.message));
  let ft = 0; const fresh_ = () => { clearTimeout(ft); ft = setTimeout(() => { if (!over && !writing()) onresize(); }, 30); }; document.fonts?.ready.then(fresh_); document.fonts?.addEventListener?.('loadingdone', fresh_);
  const loaded = () => { setTimeout(() => { if (arrived !== null && !over) jump(arrived, false, true); }, 80); hold = performance.now() + 900; }; if (document.readyState === 'complete') loaded(); else addEventListener('load', loaded, { once: true });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  draw(); wake();
  const show = {
    letter: { lit(n) { mail.to = n; ways.forEach((e, i) => e.classList.toggle('lit', i < n)); wake(); }, send() { mail.t = 0; mail.to = 0; ways.forEach(e => e.classList.remove('lit')); wake(); } },
    jump, mark: () => { const s = S[Math.max(0, now)]; return { s, u: s.type === 'flow' ? (scrollY - s.top) / s.len : scrollY - s.top }; },
    turn(k) { layout(); const s = k.s; scrollTo({ top: s.type === 'flow' ? s.top + k.u * s.len : s.top + k.u, behavior: 'instant' }); pos = lastF = from = scrollY; wake(); },
    /* the visitor leaves for good: the graphics card is free again at once, also for the same page after a reload */
    leave() { left = true; this.end(); for (const r of [...rolls, down]) r && r.drop(); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
    end() { over = true; ro.disconnect(); cancelAnimationFrame(raf); clearTimeout(idle); for (const [e, k, f, o] of on) e.removeEventListener(k, f, o); },
    debug: { S, rolls: () => [...rolls, down], still: false, stops: () => stops, zones: () => zones, state: () => ({ busy: !!(jumping || glide), dressing: dress >= 0, pos, now, q, qNow, late: gl.late, fallen: op.done ? 1 : Math.min(.99, op.go / 2.1), W, H, CH, cs }), T, op },
  };
  return show;
}
