import { TEXT, CERTS } from './content.js?v=10';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
let lang = 'en';
if (calm) root.classList.add('calm', 'in');

const stage = $('.stage'), pin = $('.pin'), wheel = $('#wheel'), pjs = $$('.pj'), marks = $$('.marks a'), verse = $('.sahar'), day = $('.day'), end = $('.end');
// The pinned screen, in screens of scrolling: the opening, then one stop for each project.
const N = pjs.length, A = .85, S = .8, TAIL = .45;
stage.style.setProperty('--len', (1 + A + (N - 1) * S + TAIL).toFixed(2));

/* Language */
function setLang(next) {
  const y = scrollY / Math.max(1, root.scrollHeight - innerHeight); lang = next; const T = TEXT[lang];
  root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr'; document.title = T.title;
  $$('[data-t]').forEach(e => { e.textContent = T[e.dataset.t]; }); $$('[data-ph]').forEach(e => { e.placeholder = T[e.dataset.ph]; }); $$('[data-alt]').forEach(e => { e.alt = T[e.dataset.alt]; }); $$('[data-al]').forEach(e => { e.ariaLabel = T[e.dataset.al]; });
  $$('[data-split]').forEach(e => { const words = e.textContent.trim().split(/\s+/); verse.style.setProperty('--n', words.length); e.replaceChildren(...words.flatMap((w, j) => { const s = document.createElement('span'); s.textContent = w; s.style.setProperty('--j', j); return j ? [' ', s] : [s]; })); });
  $('#lang').lang = lang === 'ar' ? 'en' : 'ar'; $('#prev').ariaLabel = T.prev; $('#next').ariaLabel = T.next; $('#close').ariaLabel = T.close;
  $('#topCerts').innerHTML = CERTS[lang].top.map(([who, n, by]) => `<li><b>${who}</b><p>${n}</p><span>${by}</span></li>`).join('');
  $('#certs').innerHTML = CERTS[lang].more.map(([g, list]) => `<div><h3>${g}</h3><ul>${list.map(([n, by, year]) => `<li>${n}<span>${by}, ${year}</span></li>`).join('')}</ul></div>`).join('');
  measure(); if (y > .01) scrollTo({ top: y * (root.scrollHeight - innerHeight), behavior: 'instant' }); update();
  try { localStorage.setItem('lang', lang); } catch {}
}
$('#lang').addEventListener('click', () => setLang(lang === 'en' ? 'ar' : 'en'));

/* The wheel: where it sits in the opening (g0) and beside the projects (g1) */
let W = 0, H = 0, base = 1, g0 = { d: 1, x: 0, y: 0 }, g1 = g0, pole = [0, 0], active = -2, fade = 1;
function measure() {
  W = root.clientWidth; H = pin.clientHeight || innerHeight; if (calm) return; const rtl = root.dir === 'rtl';
  if (W < 760) { const d = Math.max(W * 1.5, 560), d0 = Math.min(W * .72, H * .34); g1 = { d, x: W / 2, y: 112 - d * .424 }; g0 = { d: d0, x: W / 2, y: 84 + d0 / 2 }; }
  else { const d = Math.min(H * .78, W * .46), d0 = Math.min(H * .84, W * .5); g1 = { d, x: rtl ? W : 0, y: H / 2 + 20 }; g0 = { d: d0, x: rtl ? W * .27 : W * .73, y: H * .53 }; }
  base = Math.max(g0.d, g1.d); wheel.style.setProperty('--d', base.toFixed(1) + 'px'); wheel.style.setProperty('--s0', (g0.d / base).toFixed(4));
}
function update() {
  const y = scrollY; root.classList.toggle('lit', y > day.offsetTop - 40);
  if (!calm) {
    const u = clamp(y - stage.offsetTop, 0, stage.offsetHeight - H) / H, h = clamp(u / A), f = clamp((u - A) / S, 0, N - 1), i = Math.floor(f);
    const r = Math.min(N - 1, i + ease(clamp((f - i - .2) / .6))), t = ease(clamp((h - .1) / .9)), go = h > .74, a = go ? Math.round(f) : -1;
    const d = g0.d + (g1.d - g0.d) * t, x = g0.x + (g1.x - g0.x) * t, yy = g0.y + (g1.y - g0.y) * t; pole = [x, yy + pin.getBoundingClientRect().top];
    wheel.style.transform = `translate(${(x - base / 2).toFixed(1)}px,${(yy - base / 2).toFixed(1)}px) scale(${(d / base).toFixed(4)})`;
    stage.style.setProperty('--h', h.toFixed(4)); stage.style.setProperty('--r', r.toFixed(4));
    if (a !== active) { active = a; stage.classList.toggle('go', go); pjs.forEach((p, k) => { p.classList.toggle('on', k === a); p.classList.toggle('was', a >= 0 && k < a); }); marks.forEach((m, k) => { m.classList.toggle('on', k === a); if (k === a) m.setAttribute('aria-current', 'true'); else m.removeAttribute('aria-current'); }); }
    const q = clamp((y - verse.offsetTop) / Math.max(1, verse.offsetHeight - H)); verse.style.setProperty('--q', q.toFixed(4)); fade = 1 - clamp((q - .45) / .4);
    run(y < day.offsetTop);
  }
  const eb = end.getBoundingClientRect(); end.style.setProperty('--e', clamp(1 - (eb.bottom - innerHeight) / Math.max(1, eb.height * .6)).toFixed(3));
}
let asked = false; addEventListener('scroll', () => { if (!asked) { asked = true; requestAnimationFrame(() => { asked = false; update(); }); } }, { passive: true });

/* A quiet sky: the stars turn very slightly around the wheel as you scroll, and a little snow falls slowly. */
const sky = $('#sky'), g = sky.getContext('2d'); let SW = 0, SH = 0, stars = [], flakes = [], running = false, last = 0, theta = 0, lastY = scrollY;
const rnd = (() => { let s = 2026; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();
function size() {
  const r = Math.min(devicePixelRatio || 1, 1.5), w = sky.clientWidth, h = sky.clientHeight; if (!w || (w === SW && Math.abs(h - SH) < 90)) return; SW = w; SH = h; sky.width = w * r; sky.height = h * r; g.setTransform(r, 0, 0, r, 0, 0);
  const R = Math.hypot(w, h) * 1.25;
  stars = Array.from({ length: Math.round(Math.PI * R * R / 5600) }, () => ({ d: Math.sqrt(rnd()) * R, a: rnd() * 6.2832, r: .5 + rnd() ** 3 * 1.7, o: .25 + rnd() * .7, s: .3 + rnd() * 1.2, p: rnd() * 6.3 }));
  flakes = calm ? [] : Array.from({ length: Math.round(Math.max(8, w / 110)) }, () => ({ x: rnd() * w, y: rnd() * h, r: .8 + rnd() * 1.4, v: 5 + rnd() * 9, s: .3 + rnd() * .8, p: rnd() * 6.3 }));
  if (calm) { pole = [w * .7, h * .4]; paint(0, 0); }
}
function paint(t, dt) {
  g.clearRect(0, 0, SW, SH); if (fade <= 0) return; const [px, py] = pole;
  g.fillStyle = '#eaf3ff';
  for (const s of stars) {
    const a = s.a + theta, x = px + Math.cos(a) * s.d, y = py + Math.sin(a) * s.d; if (x < -30 || x > SW + 30 || y < -30 || y > SH + 30) continue;
    g.globalAlpha = fade * s.o * (calm ? 1 : .88 + .12 * Math.sin(t * s.s * .5 + s.p));
    g.fillRect(x - s.r / 2, y - s.r / 2, s.r, s.r);
  }
  g.fillStyle = '#fff';
  for (const f of flakes) { f.y += f.v * dt; f.x += Math.sin(t * f.s + f.p) * 4 * dt; if (f.y > SH + 4) { f.y = -4; f.x = rnd() * SW; } g.globalAlpha = fade * (.25 + f.r * .18); g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.3); g.fill(); }
  g.globalAlpha = 1;
}
function frame(ms) {
  if (!running) return; requestAnimationFrame(frame); const t = ms / 1000, dt = Math.min(.05, t - last || 0); last = t;
  theta += (scrollY - lastY) * .00009 + dt * .002; lastY = scrollY;
  paint(t, dt);
}
function run(on) { on = on && !document.hidden && !calm; if (on === running) return; running = on; if (on) { last = 0; lastY = scrollY; requestAnimationFrame(frame); } }
size(); new ResizeObserver(size).observe(sky);
document.addEventListener('visibilitychange', () => run(scrollY < day.offsetTop));

/* Menu and links */
const menu = $('#menu'), openMenu = on => { root.classList.toggle('menu', on); menu.setAttribute('aria-expanded', on); };
const place = to => {
  if (to.id === 'home') return 0; const k = pjs.indexOf(to);
  if (to.id === 'projects' || k >= 0) return calm ? to.getBoundingClientRect().top + scrollY - 90 : stage.offsetTop + (A + Math.max(0, k) * S) * H + 2;
  return to.getBoundingClientRect().top + scrollY + parseFloat(getComputedStyle(to).paddingTop) - 116;
};
const go = to => { scrollTo({ top: place(to), behavior: 'instant' }); update(); };
menu.addEventListener('click', () => openMenu(!root.classList.contains('menu')));
addEventListener('keydown', e => { if (e.key === 'Escape') openMenu(false); });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'), to = a && $(a.getAttribute('href')); if (!to) return; e.preventDefault(); openMenu(false);
  const near = !calm && pjs.includes(to) && stage.classList.contains('go'), land = () => {
    go(to); history.replaceState(null, '', a.getAttribute('href')); const f = to.id === 'projects' ? pjs[0].querySelector('button') : pjs.includes(to) ? to.querySelector('button') : to;
    if (!f.matches('a,button')) f.tabIndex = -1; f.focus({ preventScroll: true });
  };
  if (near || calm) return land(); root.classList.add('leap'); setTimeout(() => { land(); setTimeout(() => root.classList.remove('leap'), 60); }, 220);
});

/* Headings and pictures in the light part appear once, as they come into view */
if (!calm) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' }); $$('.day h2,.end h2,.work .shot,.about .shot').forEach(e => { e.classList.add('rv'); io.observe(e); }); }

/* Photos */
const strip = $('#strip'), slide = d => strip.scrollBy({ left: d * (lang === 'ar' ? -1 : 1) * Math.min(innerWidth * .8, 620), behavior: calm ? 'auto' : 'smooth' });
$('#prev').onclick = () => slide(-1); $('#next').onclick = () => slide(1);

/* One window for project details and for full pictures */
const view = $('#view'), body = $('#body');
function show(cls, fill) { view.className = cls; body.replaceChildren(); fill(); view.showModal(); body.scrollTop = 0; }
document.addEventListener('click', e => {
  const open = e.target.closest('[data-open]'), shot = e.target.closest('button.shot');
  if (open) show('story', () => {
    const c = $(`[data-p="${open.dataset.open}"] template`).content.cloneNode(true); c.querySelectorAll('[data-k]').forEach(n => { n.textContent = TEXT[lang][n.dataset.k]; });
    c.querySelectorAll('img').forEach(i => { i.alt = TEXT[lang][i.dataset.alt]; i.loading = 'eager'; }); body.append(c);
  });
  else if (shot) show('photo', () => { const i = shot.querySelector('img'), n = new Image(); n.src = i.src; n.alt = i.alt; const p = document.createElement('p'); p.textContent = i.alt; body.append(n, p); });
});
$('#close').onclick = () => view.close(); view.addEventListener('click', e => { if (e.target === view) view.close(); });

$('#form').addEventListener('submit', e => {
  e.preventDefault(); const v = id => $(id).value.trim();
  location.href = `mailto:saharismail2001@gmail.com?subject=${encodeURIComponent(v('#fSubject'))}&body=${encodeURIComponent(`${v('#fMessage')}\n\n${v('#fName')}\n${v('#fEmail')}`)}`;
});

let saved = null; try { saved = localStorage.getItem('lang'); } catch {}
const wanted = new URLSearchParams(location.search).get('lang');
setLang(TEXT[wanted] ? wanted : TEXT[saved] ? saved : 'en');
addEventListener('resize', () => { measure(); update(); });
// The opening draws itself once the fonts are in, or after a short wait.
const begin = () => root.classList.add('in'); Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]).then(() => requestAnimationFrame(() => requestAnimationFrame(begin)));
