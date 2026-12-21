import { TEXT, CERTS, RIDGES } from './content.js?v=5';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);
let lang = 'en';

/* The print: eight ridges around one light. At first it is a fingerprint; scrolling turns the ridges into lines you can read. */
const print = $('#print'), ctx = print.getContext('2d'), hero = $('.hero'), intro = $('.intro'), WIDE = 24, STEP = 4;
const NIGHT = '#17204a', PINK = '#eda0b1', MIST = '#eceef6';
// Where each ridge is broken, as parts of its length. Real prints are never perfectly even.
const BREAKS = [[.2, .63], [.41], [.13, .78], [.56], [.3, .86], [.69], [.24], []];
const ridges = BREAKS.map((cuts, i) => {
  const r = 300 - i * 36, foot = 60 + 400 * Math.sqrt(1 - (r / 318) ** 2), left = i % 2 ? foot : foot * .82, right = i % 2 ? foot * .78 : foot;
  const d = `M${-r} ${left}V0A${r} ${r * 1.12} 0 0 1 ${r} 0V${right}`, p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d);
  // The bend is walked in small steps; the two legs are straight, so each is one long step.
  const len = p.getTotalLength(), bend = len - left - right, n = Math.ceil(bend / STEP), parts = [{ at: 0, w: left, x: -r, y: left, a: -Math.PI / 2 }];
  for (let k = 0; k < n; k++) {
    const at = left + k * bend / n, w = bend / n, a = p.getPointAtLength(at), b = p.getPointAtLength(at + w);
    parts.push({ at, w, x: a.x, y: a.y, a: Math.atan2(b.y - a.y, b.x - a.x) });
  }
  parts.push({ at: len - right, w: right, x: r, y: 0, a: Math.PI / 2 });
  return { r, i, cuts, len, parts, path: new Path2D(d), loop: 0, strip: null, wide: WIDE };
});
const light = new Path2D('M0 8V118');

let shown = -1, W = 0, H = 0, dpr = 1, at = null, near = null, born = calm ? -1e9 : 0;
const arches = $$('.arch'), insides = $$('.arch .inside');
// A project steps back while the next arch rises over it, so only its name stays on the rim.
function cover() {
  arches.forEach((a, i) => {
    const n = arches[i + 1]; if (!n) return;
    const left = (n.getBoundingClientRect().top - a.getBoundingClientRect().top) / a.offsetHeight, o = clamp((left - .2) / .4);
    insides[i].style.opacity = o; insides[i].style.visibility = o ? '' : 'hidden';
  });
}
const zoom = () => clamp(W / 760, 1.2, 2.5);
function draw(force) {
  const p = calm ? 0 : clamp(scrollY / (H * 1.7)); if (p === shown && !force) return; shown = p;
  const e = ease(clamp((p - .04) / .56)), slim = W < 760, side = lang === 'ar' ? -1 : 1, s2 = zoom();
  const s1 = slim ? Math.min(H * .43 / 800, W * .8 / 624) : Math.min(H * .8 / 800, W * .4 / 624);
  const x1 = slim ? W / 2 : W / 2 + side * W * .245, y1 = slim ? 78 + 336 * s1 : H * .54 - 40 * s1, y2 = 96 + 336 * s2;
  const s = mix(s1, s2, e) * dpr, turn = mix(9 * side, 0, e) * Math.PI / 180, x = mix(x1, W / 2, e) * dpr, y = mix(y1, y2, e) * dpr;
  const c = Math.cos(turn) * s, n = Math.sin(turn) * s;
  at = { x: x / dpr, y: y / dpr, s: s / dpr, turn };
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, print.width, print.height); ctx.lineCap = 'round';
  const read = clamp((p - .3) / .25), age = born ? performance.now() - born : 0, gap = (WIDE + 13) * (1 - clamp(p / .34));
  for (const q of ridges) {
    const k = clamp((age - (7 - q.i) * 70) / 750), grow = .86 + .14 * (1 - (1 - k) ** 3); if (!k) continue;
    ctx.setTransform(c * grow, n * grow, -n * grow, c * grow, x, y); ctx.globalAlpha = k; ctx.strokeStyle = NIGHT; ctx.lineWidth = q.wide;
    const dash = [];
    if (gap > .5 && q.cuts.length) {
      let from = 0;
      for (const m of q.cuts) { dash.push(Math.max(0, m * q.len - from - gap / 2), gap); from = m * q.len + gap / 2; }
      dash.push(q.len, 0);
    }
    ctx.setLineDash(dash); ctx.stroke(q.path);
    if (read && q.strip) lay(q, c, n, x, y, read, p);
  }
  ctx.setTransform(c, n, -n, c, x, y); ctx.globalAlpha = clamp(age / 500); ctx.setLineDash([]); ctx.strokeStyle = PINK; ctx.lineWidth = WIDE; ctx.stroke(light);
  const fade = 1 - clamp((p - .02) / .2); intro.style.opacity = fade; intro.style.visibility = fade ? '' : 'hidden';
}
// Lay one ridge's flat strip of words along its path.
function lay(q, c, n, x, y, read, p) {
  const go = p * 520 + q.i * 90, shift = ((q.i % 2 ? go : -go) % q.loop + q.loop) % q.loop, res = q.strip.width / q.loop;
  ctx.globalAlpha = read;
  for (const m of q.parts) {
    const cs = Math.cos(m.a), sn = Math.sin(m.a), ox = x + c * m.x - n * m.y, oy = y + n * m.x + c * m.y;
    if (m.w <= STEP && (ox < -90 || ox > print.width + 90 || oy > print.height + 90)) continue;
    ctx.setTransform(c * cs - n * sn, n * cs + c * sn, -c * sn - n * cs, -n * sn + c * cs, ox, oy);
    let done = 0, src = (m.at + shift) % q.loop;
    while (done < m.w - .01) {
      const w = Math.min(m.w - done, q.loop - src), more = Math.min(.5, q.loop - src - w);
      ctx.drawImage(q.strip, src * res, 0, Math.max(.5, (w + more) * res), q.strip.height, done, -12, w + more, 24);
      done += w; src = 0;
    }
  }
}
// Each ridge's words are drawn once on a flat strip.
function words() {
  const res = zoom() * dpr, gap = 30, font = '600 14.5px Alexandria, system-ui, sans-serif';
  for (const q of ridges) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = font;
    const list = RIDGES[lang][q.i], wide = list.map(t => ctx.measureText(t).width + gap), strip = document.createElement('canvas');
    q.loop = wide.reduce((a, b) => a + b, 0); strip.width = Math.ceil(q.loop * res); strip.height = Math.ceil(24 * res);
    const g = strip.getContext('2d'); g.setTransform(strip.width / q.loop, 0, 0, strip.height / 24, 0, 0); g.font = font; g.fillStyle = MIST; g.textAlign = 'left';
    let x = gap / 2; list.forEach((t, i) => { g.fillText(t, x, 17.2); x += wide[i]; }); q.strip = strip;
  }
}
function size() {
  const w = root.clientWidth, d = Math.min(2, devicePixelRatio || 1), again = w !== W || d !== dpr;
  W = w; H = hero.offsetHeight; dpr = d;
  const pw = Math.round(W * dpr), ph = Math.round(H * dpr);
  if (print.width !== pw || print.height !== ph) { print.width = pw; print.height = ph; }
  if (again) words(); draw(true); cover();
}
let asked = false;
addEventListener('scroll', () => { if (!asked) { asked = true; requestAnimationFrame(() => { asked = false; draw(); cover(); }); } }, { passive: true });
addEventListener('resize', size);

// The ridge under the pointer swells a little, as skin does when it is pressed.
if (!calm && matchMedia('(hover:hover) and (pointer:fine)').matches) {
  let busy = false;
  const settle = () => {
    busy = false;
    for (const q of ridges) {
      const want = WIDE + (near === null ? 0 : 7 * Math.max(0, 1 - Math.abs(near - q.r) / 60));
      q.wide += (want - q.wide) * .2; if (Math.abs(want - q.wide) > .05) busy = true;
    }
    draw(true); if (busy) requestAnimationFrame(settle);
  };
  const wake = () => { if (!busy) { busy = true; requestAnimationFrame(settle); } };
  hero.addEventListener('pointermove', e => {
    if (!at) return;
    const b = hero.getBoundingClientRect(), dx = e.clientX - b.left - at.x, dy = e.clientY - b.top - at.y, cs = Math.cos(at.turn), sn = Math.sin(at.turn);
    const x = (dx * cs + dy * sn) / at.s, y = (dy * cs - dx * sn) / at.s;
    near = y < 0 ? Math.hypot(x, y / 1.12) : y < 470 ? Math.abs(x) : null; wake();
  });
  hero.addEventListener('pointerleave', () => { near = null; wake(); });
}

/* Language */
function setLang(next) {
  const y = scrollY / Math.max(1, root.scrollHeight - innerHeight); lang = next; const T = TEXT[lang];
  root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr'; document.title = T.title;
  $$('[data-t]').forEach(e => { e.textContent = T[e.dataset.t]; }); $$('[data-ph]').forEach(e => { e.placeholder = T[e.dataset.ph]; }); $$('[data-alt]').forEach(e => { e.alt = T[e.dataset.alt]; });
  $('#lang').lang = lang === 'ar' ? 'en' : 'ar'; $('#prev').ariaLabel = T.prev; $('#next').ariaLabel = T.next; $('#close').ariaLabel = T.close;
  $('#topCerts').innerHTML = CERTS[lang].top.map(([who, n, by]) => `<li><b>${who}</b><p>${n}</p><span>${by}</span></li>`).join('');
  $('#certs').innerHTML = CERTS[lang].more.map(([g, list]) => `<div><h3>${g}</h3><ul>${list.map(([n, by, year]) => `<li>${n}<span>${by}, ${year}</span></li>`).join('')}</ul></div>`).join('');
  words(); size(); if (y > .01) scrollTo({ top: y * (root.scrollHeight - innerHeight), behavior: 'instant' });
  try { localStorage.setItem('lang', lang); } catch {}
}
$('#lang').addEventListener('click', () => setLang(lang === 'en' ? 'ar' : 'en'));

/* Menu on small screens, and links to a project inside the stack */
const menu = $('#menu'), openMenu = on => { root.classList.toggle('menu', on); menu.setAttribute('aria-expanded', on); };
menu.addEventListener('click', () => openMenu(!root.classList.contains('menu')));
document.addEventListener('click', e => { if (e.target.closest('#nav a')) openMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') openMenu(false); });

/* Photos */
const strip = $('#strip'), move = d => strip.scrollBy({ left: d * (lang === 'ar' ? -1 : 1) * Math.min(innerWidth * .8, 620), behavior: calm ? 'auto' : 'smooth' });
$('#prev').onclick = () => move(-1); $('#next').onclick = () => move(1);

/* One window for project details and for full pictures */
const view = $('#view'), body = $('#body'), ring = $('.ring');
function show(cls, fill) { view.className = cls; body.replaceChildren(); fill(); view.append(ring); view.showModal(); body.scrollTop = 0; }
document.addEventListener('click', e => {
  const open = e.target.closest('[data-open]'), shot = e.target.closest('button.shot');
  if (open) show('story', () => {
    const c = $(`#${open.dataset.open} template`).content.cloneNode(true); c.querySelectorAll('[data-k]').forEach(n => { n.textContent = TEXT[lang][n.dataset.k]; });
    c.querySelectorAll('img').forEach(i => { i.alt = TEXT[lang][i.dataset.alt]; i.loading = 'eager'; }); body.append(c);
  });
  else if (shot) show('photo', () => { const i = shot.querySelector('img'), n = new Image(); n.src = i.src; n.alt = i.alt; const p = document.createElement('p'); p.textContent = i.alt; body.append(n, p); });
});
$('#close').onclick = () => view.close(); view.addEventListener('click', e => { if (e.target === view) view.close(); });
view.addEventListener('close', () => document.body.append(ring));

/* Pointer: one ring that follows the mouse and grows over things you can press */
if (!calm && matchMedia('(hover:hover) and (pointer:fine)').matches) {
  let x = 0, y = 0, rx = 0, ry = 0, going = false, last = 0;
  const follow = now => { const k = 1 - Math.exp(-Math.min(50, now - last) / 60); last = now; rx += (x - rx) * k; ry += (y - ry) * k; ring.style.transform = `translate(${rx}px,${ry}px)`; going = Math.abs(x - rx) + Math.abs(y - ry) > .1; if (going) requestAnimationFrame(follow); };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; if (!root.classList.contains('seen')) { rx = x; ry = y; root.classList.add('seen'); }
    root.classList.toggle('on-link', !!e.target.closest?.('a,button,summary')); if (!going) { going = true; last = performance.now(); requestAnimationFrame(follow); }
  }, { passive: true });
  root.addEventListener('pointerleave', () => root.classList.remove('seen'));
}

$('#form').addEventListener('submit', e => {
  e.preventDefault(); const v = id => $(id).value.trim();
  location.href = `mailto:saharismail2001@gmail.com?subject=${encodeURIComponent(v('#fSubject'))}&body=${encodeURIComponent(`${v('#fMessage')}\n\n${v('#fName')}\n${v('#fEmail')}`)}`;
});

let saved = null; try { saved = localStorage.getItem('lang'); } catch {}
const wanted = new URLSearchParams(location.search).get('lang');
setLang(TEXT[wanted] ? wanted : TEXT[saved] ? saved : 'en'); 
// The ridges appear from the middle outwards, once.
document.fonts.load('600 14.5px Alexandria', 'Aس').catch(() => {}).then(() => {
  words(); if (born) { draw(true); return; }
  born = performance.now(); const open = () => { draw(true); if (performance.now() - born < 1400) requestAnimationFrame(open); }; open();
});
