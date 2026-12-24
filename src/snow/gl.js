/* Small helpers around WebGL2: programs, pictures, and film rolls that follow the scroll. */

const VS = `#version 300 es
in vec2 a; out vec2 v;
void main() { v = a * .5 + .5; v.y = 1. - v.y; gl_Position = vec4(a, 0., 1.); }`;

export function start(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!gl) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  gl.par = gl.getExtension('KHR_parallel_shader_compile');
  return gl;
}

/* The graphics driver compiles in the background; a pass is simply left out until its program is ready. */
export function program(gl, fs, vs = VS, names = ['a', 'b', 'c']) {
  const p = gl.createProgram(), made = [];
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const o = gl.createShader(t);
    gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); made.push(o);
  }
  names.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p);
  const q = { p, at: null };
  q.ready = () => {
    if (q.at) return true;
    if (gl.isContextLost() || (gl.par && !gl.getProgramParameter(p, gl.par.COMPLETION_STATUS_KHR))) return false;
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(made.map(o => gl.getShaderInfoLog(o)).join(' ') + gl.getProgramInfoLog(p));
    q.at = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const u = gl.getActiveUniform(p, i); q.at[u.name] = [gl.getUniformLocation(p, u.name), u.type]; }
    return true;
  };
  return q;
}

/* set every value of a pass by name; textures take the next free slot */
export function pass(gl, prog, values, draw) {
  if (!prog.ready()) { gl.late = true; return; }
  gl.useProgram(prog.p);
  let slot = 0;
  for (const k in values) {
    const u = prog.at[k]; if (!u) continue;
    const [l, t] = u, x = values[k];
    if (t === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(l, slot++); }
    else if (t === gl.FLOAT) gl.uniform1f(l, x);
    else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, x);
    else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, x);
    else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, x);
    else if (t === gl.INT || t === gl.BOOL) gl.uniform1i(l, x);
  }
  if (draw) draw(); else gl.drawArrays(gl.TRIANGLES, 0, 3);
}

export function blank(gl, rgba = [0, 0, 0, 0]) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(rgba));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  return t;
}

/* a picture that gets lost on the way is asked for again, twice */
export const get = async (url, left = 2) => {
  try { const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); return await r.blob(); }
  catch (e) { if (!left) throw e; await new Promise(r => setTimeout(r, left > 1 ? 500 : 2000)); return get(url, left - 1); }
};
/* A reel is one file (see pack.mjs). Its pictures are handed on one by one while the file is still arriving.
   If the line breaks, it goes on from where it stopped, twice. */
async function reel(url, each, alive) {
  let got = 0, held = 0, head = null, i = 0, tries = 0; const parts = [];
  const take = n => {
    const out = new Uint8Array(n); let o = 0; held -= n;
    while (o < n) { const p = parts[0], m = Math.min(p.length, n - o); out.set(p.subarray(0, m), o); o += m; if (m === p.length) parts.shift(); else parts[0] = p.subarray(m); }
    return out;
  };
  const eat = () => {
    if (!head) { if (held < 4) return; const c = take(4), n = new DataView(c.buffer).getUint32(0, true); head = { n, need: 8 * n }; }
    if (!head.list) { if (held < head.need) return; const v = new DataView(take(head.need).buffer); head.list = Array.from({ length: head.n }, (_, k) => [v.getUint32(8 * k, true), v.getUint32(8 * k + 4, true)]); }
    while (i < head.n && held >= head.list[i][1]) { const [k, l] = head.list[i++]; each(k, new Blob([take(l)], { type: 'image/webp' })); }
  };
  for (;;) {
    try {
      const r = await fetch(url, { priority: 'low', ...(got ? { headers: { Range: `bytes=${got}-` } } : {}) }); if (!r.ok) throw new Error(url + ' ' + r.status);
      let skip = got && r.status !== 206 ? got : 0;
      const add = v => { if (skip) { const m = Math.min(skip, v.length); skip -= m; v = v.subarray(m); } if (v.length) { got += v.length; held += v.length; parts.push(v); eat(); } };
      if (!r.body) add(new Uint8Array(await r.arrayBuffer()));
      else for (const from = r.body.getReader(); ;) { const { done, value } = await from.read(); if (done) break; if (!alive()) { from.cancel(); return; } add(value); }
      if (!head || i < head.n) throw new Error(url + ' was cut short'); return;
    } catch (e) { if (!alive()) return; if (++tries > 2) throw e; await new Promise(ok => setTimeout(ok, tries > 1 ? 2000 : 500)); }
  }
}
const bitmap = async url => createImageBitmap(await get(url), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });

/* pictures wait here until a quiet moment: one of them goes to the graphics card per frame */
const later = [];
export const unload = gl => { const f = later.shift(); if (f) f(); return later.length; };
export const waiting = () => later.length;

/* one still picture as a texture */
export function still(gl, url, { wrap = gl.CLAMP_TO_EDGE, mips = true, onload } = {}) {
  const s = { tex: blank(gl), w: 1, h: 1, ready: false };
  s.done = bitmap(url).then(b => new Promise(ok => { later.push(() => ok(b)); gl.wake?.(); })).then(b => {
    if (gl.isContextLost()) return s;
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    if (mips && gl.aniso) gl.texParameterf(gl.TEXTURE_2D, gl.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    gl.deleteTexture(s.tex); s.tex = t; s.w = b.width; s.h = b.height; s.ready = true; b.close();
    onload && onload(s); return s;
  }).catch(e => { s.failed = true; console.warn(e.message); return s; });
  s.drop = () => { gl.deleteTexture(s.tex); s.tex = blank(gl); s.ready = false; };
  return s;
}

/* A film cut into pictures. The compressed files stay in memory, only the ones around the present
   moment are unpacked and kept on the graphics card. */
export class Roll {
  /* twin: a second roll that reads the same files, but stands at another moment */
  constructor(gl, url, count, { keep = 20, onframe, twin, size, prog } = {}) {
    Object.assign(this, { gl, url, count, keep, onframe, size, prog });
    this.files = twin ? twin.files : new Array(count).fill(null); this.sheet = twin ? twin.sheet : { pic: null }; this.soft = new Set();
    this.cards = new Map(); this.busy = new Set(); this.out = new Map(); this.at = 0; this.way = 1;
  }
  load() {
    if (this.asked) return this.asked;
    return this.asked = reel(this.url, (k, b) => { this.files[k] = b; this.want(); if (Math.abs(k - this.at) < 6 && this.onframe) this.onframe(); }, () => !this.gone).then(() => { if (this.sheet.pic) { this.sheet.pic.drop(); this.sheet.over = true; } }).catch(e => console.warn(e.message));
  }
  /* the small sheet with all pictures of the reel, 14 in a row. As long as a picture is on its way, the graphics card paints it from there: soft, but the right moment */
  rough() { if (!this.sheet.pic) this.sheet.pic = still(this.gl, this.url.replace('.bin', 's.webp'), { mips: false, onload: s => { if (this.gone || this.sheet.over) s.drop(); else this.onframe?.(); } }); return this.sheet.pic.done; }
  sketch(k) {
    const s = this.sheet.pic, gl = this.gl; if (this.cards.has(k)) return true; if (!s || !s.ready || !this.prog.ready()) return false;
    const [w, h] = this.size, t = this.slot(k), x = s.w / 14, y = x * h / w; if (!t) return false;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sheet.fb || (this.sheet.fb = gl.createFramebuffer())); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, w, h);
    pass(gl, this.prog, { sheet: s.tex, cell: [(k % 14) * x, Math.floor(k / 14) * y, x, y], size: [s.w, s.h] });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D);
    this.cards.set(k, t); this.soft.add(k); return true;
  }
  get share() { let n = 0; for (const f of this.files) if (f) n++; return n / this.count; }
  see(f) {
    if (Math.abs(f - this.at) > .01) this.way = f > this.at ? 1 : -1;
    this.at = f; this.want();
  }
  want() {
    if (this.gone) return; const near = [], a = Math.floor(this.at), reach = Math.floor(this.keep * .62);
    for (let d = 0; d <= reach; d++) { near.push(a + this.way * d + (this.way > 0 ? 0 : 1)); if (d < this.keep - reach - 1) near.push(a - this.way * d - (this.way > 0 ? 1 : 0) + (this.way > 0 ? 0 : 1)); }
    for (const k of near) {
      if (this.busy.size >= 4) break;
      if (k < 0 || k >= this.count || (this.cards.has(k) && !this.soft.has(k)) || this.busy.has(k) || !this.files[k]) continue;
      this.busy.add(k);
      createImageBitmap(this.files[k], { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then(b => { if (this.gone) { b.close(); return; } this.out.set(k, b); this.gl.wake?.(); }).catch(() => { this.busy.delete(k); });
    }
  }
  drop() { if (this.sheet.pic && this.asked) this.sheet.pic.drop(); for (const t of this.cards.values()) this.gl.deleteTexture(t); for (const b of this.out.values()) b.close(); this.cards.clear(); this.out.clear(); this.gone = true; }
  /* hand at most n unpacked pictures to the graphics card, the nearest first */
  unload(n) {
    let d = 0; while (d < n && this.out.size) {
      let k = -1, near = 1e9; for (const i of this.out.keys()) { const x = Math.abs(i - this.at); if (x < near) { near = x; k = i; } }
      const b = this.out.get(k); this.out.delete(k); this.busy.delete(k); this.put(k, b); d++;
    }
    if (d) this.want(); return d;
  }
  put(k, b) {
    const gl = this.gl; if (gl.isContextLost()) return;
    const t = this.soft.delete(k) ? this.cards.get(k) : this.slot(k); if (!t) { b.close(); return; }
    gl.bindTexture(gl.TEXTURE_2D, t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.generateMipmap(gl.TEXTURE_2D); b.close();
    this.cards.set(k, t);
    if (Math.abs(k - this.at) < 3 && this.onframe) this.onframe();
  }
  /* a place on the graphics card for picture k: a new one, or the one that is farthest from the present moment */
  slot(k) {
    const gl = this.gl; let t;
    if (this.cards.size >= this.keep) {
      let far = -1, fd = -1;
      for (const i of this.cards.keys()) { const d = Math.abs(i - this.at) + ((i - this.at) * this.way < 0 ? 5 : 0); if (d > fd) { fd = d; far = i; } }
      if (Math.abs(k - this.at) > fd) return null;
      t = this.cards.get(far); this.cards.delete(far); this.soft.delete(far);
    }
    if (!t) {
      t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texStorage2D(gl.TEXTURE_2D, 5, gl.RGBA8, ...this.size);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    }
    return t;
  }
  /* the two pictures around a moment, and how far between them we are */
  pair(f) {
    this.see(f);
    let lo = -1, hi = 1e9;
    for (const k of this.cards.keys()) { if (this.soft.has(k)) continue; if (k <= f && k > lo) lo = k; if (k >= f && k < hi) hi = k; }
    /* the sharp ones are too far apart: the soft ones know the moment exactly */
    if ((lo < 0 || hi > 1e8 || hi - lo > 2) && this.sketch(Math.floor(f)) && this.sketch(Math.ceil(f))) { lo = Math.floor(f); hi = Math.ceil(f); }
    if (lo < 0 && hi > 1e8) return null;
    if (lo < 0) lo = hi; if (hi > 1e8) hi = lo;
    const m = hi === lo ? 0 : (f - lo) / (hi - lo);
    return { a: this.cards.get(lo), b: this.cards.get(hi), ia: lo, ib: hi, m };
  }
}
