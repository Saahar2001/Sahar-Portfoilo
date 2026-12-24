// Motion for both pages. It is built on GSAP (with ScrollTrigger and SplitText) and Lenis, which the page reads
// as plain scripts before this module. If they are missing, or the visitor asked for less motion, every function
// here does nothing and the page stays whole and still.
//
// The rules it keeps: nothing moves by itself, things answer the scroll or a press; pictures end whole and in
// place; text is never split by letter in Arabic; and every hidden start is put back if anything goes wrong.
const root = document.documentElement, $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const g = window.gsap, ST = window.ScrollTrigger, SP = window.SplitText;
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches || !g || !ST;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const veil = $('.veil');
const finals = new Map(); // numbers that count up: the text node, and the text it must end with
const live = new Set();   // lines of text that are split right now, each with the way to put it back whole
let lenis = null, ctx = null, heroTl = null, busy = false;
const rtl = () => root.dir === 'rtl';
const far = () => Math.hypot(innerWidth, innerHeight) + 4;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const hide = (...e) => g.set(e.flat().filter(Boolean), { opacity: 0 });
// The words a visitor reads now: on the projects page both languages sit in the element and one is hidden.
const shown = el => el.querySelector(':scope > .' + root.lang) || el;

/* Lines of text rise from behind their own edge. Latin names may rise letter by letter; Arabic never is split by letter. */
function lines(el, o = {}) {
  const t = shown(el); g.set(el, { opacity: 1 });
  if (!SP) return g.from(t, { y: 26, opacity: 0, duration: .9, ease: 'power3.out', delay: o.delay || 0 });
  g.set(t, { display: 'flow-root' }); // keeps the room given to Arabic marks inside, so nothing below shifts
  const s = SP.create(t, { type: o.chars ? 'lines,chars' : 'lines', mask: 'lines', linesClass: 'ln', aria: 'none' });
  const whole = () => { if (!live.delete(whole)) return; s.revert(); g.set(t, { clearProps: 'display' }); };
  live.add(whole);
  return g.from(o.chars ? s.chars : s.lines, {
    yPercent: 118, duration: o.d || 1.05, ease: 'expo.out', stagger: o.s ?? (o.chars ? .035 : .09), delay: o.delay || 0,
    onComplete: whole,
  });
}

/* A number counts up to the value written in the page, and always ends on exactly that text. */
function count(el, o = {}) {
  if (!el) return;
  const n = [...el.childNodes].find(x => x.nodeType === 3 && /\d/.test(x.nodeValue)); if (!n) return;
  const full = finals.get(n) || n.nodeValue, m = full.match(/^(\D*)([\d,]+(?:\.\d+)?)([\s\S]*)$/); if (!m) return;
  const dec = (m[2].split('.')[1] || '').length, comma = m[2].includes(','), to = parseFloat(m[2].replace(/,/g, '')), v = { n: 0 };
  finals.set(n, full); g.set(el, { minWidth: el.offsetWidth });
  const put = () => { n.nodeValue = m[1] + (comma ? Math.round(v.n).toLocaleString('en-US') : v.n.toFixed(dec)) + m[3]; };
  put();
  g.to(v, { n: to, duration: o.d || 1.5, ease: 'power2.out', delay: o.delay || 0, onUpdate: put, onComplete: () => { n.nodeValue = full; finals.delete(n); g.set(el, { clearProps: 'minWidth' }); } });
}
const settle = () => { finals.forEach((text, node) => { node.nodeValue = text; }); finals.clear(); };

/* What appears as the page is scrolled. Everything made here lives in one context, so it can all be put back at once
   (before the language changes, before printing, or if something fails). */
const HID = 'inset(118% -8% -18% -8%)', SHOW = 'inset(-8% -8% -18% -8%)';
function arm() {
  ctx = g.context(() => {}); ctx.add(() => {
    const d = rtl() ? -1 : 1, origin = rtl() ? '100% 50%' : '0% 50%';
    const side = rtl() ? 'inset(-10% -14% -30% 114%)' : 'inset(-10% 114% -30% -14%)', open = 'inset(-10% -14% -30% -14%)';
    const when = (trigger, fn, start = 'top 85%') => ST.create({ trigger, start, once: true, onEnter: () => ctx.add(fn) });
    const batch = (els, fn, start = 'top 89%') => els.length && ST.batch(els, { start, once: true, onEnter: b => ctx.add(() => fn(b)) });

    // Section headings
    $$('.head').forEach(h => {
      const a = $('h2', h), b = $('.lead', h); hide(a, b);
      when(h, () => { a && lines(a); b && lines(b, { delay: .14, d: .9, s: .06 }); });
    });

    // Rows of whole pictures: each one is uncovered from below while it settles into its frame
    const figs = $$('.jrow figure, .gal figure');
    figs.forEach(f => { g.set($('.shot', f), { clipPath: HID }); g.set($('figcaption', f), { opacity: 0, y: 16 }); });
    batch(figs, b => {
      g.to(b.map(f => $('.shot', f)), { clipPath: SHOW, duration: 1.2, ease: 'expo.out', stagger: .1, clearProps: 'clipPath' });
      g.from(b.map(f => $('img', f)), { scale: 1.22, duration: 1.6, ease: 'power3.out', stagger: .1, clearProps: 'transform' });
      g.to(b.map(f => $('figcaption', f)), { opacity: 1, y: 0, duration: .8, ease: 'power3.out', stagger: .1, delay: .35 });
    });

    // A project: its picture is drawn across from the reading side, its words follow in order
    $$('.pj').forEach(p => {
      const w = $('.words', p), v = $('.vis', p), fr = $('.lap, .frame, .vis > .shot', p), h = $('h3, h2', w), no = $('.no', w);
      const nums = $$('.nums > div', w), th = $$('.thumbs .shot', p), cap = $('figcaption', v);
      const rest = [...w.children].filter(e => e !== h && e !== no && !e.matches('.nums'));
      hide(h, cap); g.set(rest, { opacity: 0, y: 22 }); g.set(nums, { opacity: 0, y: 18 });
      no && g.set(no, { opacity: 0, x: -44 * d }); fr && g.set(fr, { clipPath: side }); th.length && g.set(th, { opacity: 0, scale: .86 });
      when(p, () => {
        fr && g.to(fr, { clipPath: open, duration: 1.15, ease: 'power3.inOut', clearProps: 'clipPath' });
        fr && g.from($('img', fr), { scale: 1.14, duration: 1.7, ease: 'power3.out', clearProps: 'transform' });
        no && g.to(no, { opacity: 1, x: 0, duration: 1.1, ease: 'power3.out' });
        h && lines(h, { delay: .2 });
        g.to(rest, { opacity: 1, y: 0, duration: .85, ease: 'power3.out', stagger: .07, delay: .3 });
        g.to(nums, { opacity: 1, y: 0, duration: .8, ease: 'power3.out', stagger: .1, delay: .55 });
        nums.forEach((n, i) => count($('dd', n), { delay: .55 + i * .1 }));
        th.length && g.to(th, { opacity: 1, scale: 1, duration: .7, ease: 'back.out(1.6)', stagger: .08, delay: .8, clearProps: 'transform' });
        cap && g.to(cap, { opacity: 1, duration: .8, delay: .8 });
      }, 'top 78%');
    });

    // Cards and list items arrive a row at a time. Bars are drawn and their numbers count.
    const works = $$('.work'); g.set(works, { opacity: 0, y: 46 });
    batch(works, b => {
      g.to(b, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: .12, clearProps: 'transform' });
      g.from(b.map(w => $('.shot img', w)).filter(Boolean), { scale: 1.16, duration: 1.7, ease: 'power3.out', stagger: .12, clearProps: 'transform' });
      b.forEach(w => $$('.bars i', w).forEach((i, k) => g.from(i, { '--v': '0%', duration: 1.4, ease: 'power3.out', delay: .35 + k * .12 })));
    });
    const cards = $$('.skills > div, .top-certs > li, .finds > li, .steps > li, .adds > li, .kit, .all'); g.set(cards, { opacity: 0, y: 34 });
    batch(cards, b => {
      g.to(b, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .07, clearProps: 'transform' });
      b.forEach(c => {
        $$('.rates i', c).forEach((i, k) => g.from(i, { scaleX: 0, transformOrigin: origin, duration: 1.2, ease: 'power3.out', delay: .35 + k * .07, clearProps: 'transform' }));
        $$('.rates b, .cmp td', c).forEach((n, k) => count(n, { delay: .35 + k * .07, d: 1.2 }));
      });
    });
    const jobs = $$('.jobs li'); g.set(jobs, { opacity: 0, x: -34 * d });
    batch(jobs, b => g.to(b, { opacity: 1, x: 0, duration: .9, ease: 'power3.out', stagger: .08, clearProps: 'transform' }));

    // Small headings inside the projects page: the spark turns in, the words rise
    $$('.part').forEach(p => {
      const s = $('.spk', p); hide(p);
      when(p, () => { lines(p); s && g.from(s, { scale: 0, rotation: -200, duration: 1, ease: 'back.out(1.8)', clearProps: 'transform' }); }, 'top 88%');
    });

    // The band of night sky, and the closing scene
    $$('.band').forEach(b => {
      const c = $('.credit', b), a = $('h2', b), l = $('.lead', b), f = $$('.facts > div', b);
      hide(c, a, l); g.set(f, { opacity: 0, y: 30 });
      when(b, () => {
        c && g.to(c, { opacity: 1, duration: .7 }); a && lines(a, { delay: .05 }); l && lines(l, { delay: .2, d: .9, s: .05 });
        g.to(f, { opacity: 1, y: 0, duration: .9, ease: 'power3.out', stagger: .14, delay: .3 });
        f.forEach((x, i) => count($('dd', x), { delay: .3 + i * .14 }));
      }, 'top 72%');
    });
    const end = $('.end');
    if (end) {
      const a = $('.wrap > h2', end), l = $('.wrap > .lead', end), card = $('.card', end);
      hide(a, l); card && g.set(card, { opacity: 0, y: 60 });
      when(end, () => { a && lines(a); l && lines(l, { delay: .15, d: .9, s: .05 }); card && g.to(card, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', delay: .3, clearProps: 'transform' }); }, 'top 70%');
    }
  });
}
function disarm() { if (heroTl) { heroTl.progress(1); heroTl = null; } [...live].forEach(f => f()); settle(); if (ctx) { ctx.revert(); ctx = null; } }

/* What follows the scroll for the whole visit: the rocket leaving, the snow ridge, the horizons and the line at the top. */
function scene() {
  const hero = $('.hero'), sheet = $('.sheet'), bar = $('.prog'), soft = fine ? .6 : true;
  if (hero && sheet) {
    const stick = () => hero.style.setProperty('--stick', Math.min(0, innerHeight - hero.offsetHeight) + 'px');
    stick(); ST.addEventListener('refreshInit', stick);
    const rk = $('.rocket', hero), cover = { trigger: sheet, start: 'top bottom', end: 'top top', scrub: soft, invalidateOnRefresh: true };
    const tl = g.timeline({ scrollTrigger: cover });
    rk && tl.to(rk, { y: () => -(innerHeight * 1.2 + 900), ease: 'power1.in', duration: 1 }, 0).to($('.trail', rk), { scaleY: 2.6, transformOrigin: '50% 0%', ease: 'power1.out', duration: .5 }, 0);
    tl.to($('.intro', hero), { yPercent: -16, opacity: 0, ease: 'power1.in', duration: .62 }, 0);
    const grow = (v, end, ease) => g.fromTo('.ridge', { [v]: 0 }, { [v]: 1, ease, scrollTrigger: { trigger: sheet, start: 'top bottom', end, scrub: true } });
    grow('--r1', 'top 25%', 'power1.out'); grow('--r2', 'top 45%', 'power2.out');
  }
  const arc = () => Math.round(Math.min(110, innerWidth * .08)) + 'px';
  const rise = (el, v, start, end) => g.fromTo(el, { [v]: arc }, { [v]: '0px', ease: 'none', scrollTrigger: { trigger: el, start, end, scrub: true, invalidateOnRefresh: true } });
  $$('.band').forEach(b => { rise(b, '--a1', 'top bottom', 'top 30%'); rise(b, '--a2', 'bottom bottom', 'bottom 35%'); });
  const end = $('.end');
  if (end) {
    rise(end, '--a1', 'top bottom', 'top 30%');
    const pl = $('.planet', end), r2 = $('.rocket2', end);
    pl && g.from(pl, { y: 90, scale: .9, ease: 'none', scrollTrigger: { trigger: end, start: 'top bottom', end: 'top 20%', scrub: soft } });
    r2 && g.from(r2, { y: 440, ease: 'power2.out', scrollTrigger: { trigger: end, start: 'top 92%', end: 'top 12%', scrub: soft } });
  }
  bar && ST.create({ start: 0, end: 'max', onUpdate: s => bar.style.setProperty('--p', s.progress.toFixed(4)) });
}

/* Smooth wheel scrolling on computers. Phones keep their own scrolling. */
function smooth() {
  if (!window.Lenis || !fine) return;
  lenis = new window.Lenis({ lerp: .115, anchors: true, autoRaf: false });
  lenis.on('scroll', ST.update); g.ticker.add(t => lenis.raf(t * 1000)); g.ticker.lagSmoothing(0);
}

/* A word beside the snowflake pointer when it is over a picture that opens. */
function pointer() {
  if (!fine) return;
  const tip = document.createElement('div'); tip.className = 'tip'; tip.setAttribute('aria-hidden', 'true'); document.body.append(tip);
  const x = g.quickTo(tip, 'x', { duration: .4, ease: 'power3.out' }), y = g.quickTo(tip, 'y', { duration: .4, ease: 'power3.out' });
  let on = false;
  const show = t => {
    if (!!t === on) return; on = !!t;
    if (t) { const ar = root.lang === 'ar'; tip.textContent = t.matches('a') ? (ar ? 'فتح اللوحة' : 'Open') : (ar ? 'تكبير' : 'View'); }
    g.to(tip, { opacity: on ? 1 : 0, scale: on ? 1 : .8, duration: .25, overwrite: 'auto' });
  };
  addEventListener('pointermove', e => {
    x(Math.min(e.clientX + 16, innerWidth - tip.offsetWidth - 10)); y(e.clientY + 20);
    show(e.target.closest ? e.target.closest('button.shot, a.frame') : null);
  }, { passive: true });
  addEventListener('scroll', () => show(null), { passive: true });
  document.addEventListener('pointerdown', () => show(null));
}

/* The veil: a ring that closes to a point and opens from one. */
const at = { x: 0, y: 0 };
const put = r => {
  const w = innerWidth + 2, h = innerHeight + 200; veil.dataset.o = Math.round(r);
  veil.style.clipPath = r < .5 ? 'none' : `path(evenodd,"M-1 -1H${w}V${h}H-1ZM${at.x - r} ${at.y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z")`;
};
const center = () => { at.x = veil.clientWidth / 2; at.y = veil.clientHeight / 2; };
function cover(x, y, d = .55) {
  at.x = x; at.y = y;
  const o = { r: far() }; put(o.r); veil.classList.add('on');
  return g.to(o, { r: 0, duration: d, ease: 'power3.inOut', onUpdate: () => put(o.r) }).then();
}
function uncover(d = .8) {
  const o = { r: 0 };
  return g.to(o, { r: far(), duration: d, ease: 'power3.inOut', onUpdate: () => put(o.r) }).then(() => { veil.classList.remove('on', 'sig'); veil.style.clipPath = ''; });
}

/* The opening. In full: her S appears, a ring is drawn around it, the ring becomes a window and opens onto the scene.
   Short (arriving from the other page): the window opens at once. */
function heroIn() {
  const h = $('.hero'), tl = g.timeline({ paused: true }); if (!h) return tl;
  const role = $('.role', h), h1 = $('h1', h), say = $('.say', h), sub = $('.sub', h), acts = $$('.acts > *', h), rule = $('.rule', h), pl = $('.planet', h), rk = $('.rocket .rk', h);
  tl.from('.top', { yPercent: -130, duration: 1, ease: 'power3.out', clearProps: 'transform' }, .1);
  role && tl.add(lines(role, { d: .9 }), 0);
  h1 && tl.add(lines(h1, { chars: root.lang === 'en' && h1.matches('[data-t=name]'), d: 1.2 }), .08);
  if (rule) tl.from($$('i', rule), { scaleX: 0, duration: 1.1, ease: 'power3.inOut', clearProps: 'transform' }, .3).from($('.spk', rule), { scale: 0, rotation: -200, duration: 1.1, ease: 'back.out(1.8)', clearProps: 'transform' }, .35);
  say && tl.add(lines(say, { d: 1 }), .38); sub && tl.add(lines(sub, { d: 1, s: .07 }), .48);
  acts.length && tl.from(acts, { y: 26, opacity: 0, duration: .9, ease: 'power3.out', stagger: .09, clearProps: 'transform,opacity' }, .62);
  pl && tl.from(pl, { scale: .82, y: 60, opacity: 0, duration: 1.9, ease: 'power3.out', clearProps: 'transform,opacity' }, 0);
  rk && tl.from(rk, { y: 620, duration: 1.8, ease: 'expo.out', clearProps: 'transform' }, .22);
  return tl;
}
const frames = async n => { while (n--) await new Promise(r => requestAnimationFrame(r)); };
const fonts = ms => Promise.race([document.fonts ? document.fonts.ready : 0, sleep(ms)]);
async function opening(quick, build) {
  root.classList.add('go'); lenis && lenis.stop(); g.ticker.lagSmoothing(400, 25);
  const ringSvg = $('.veil-ring'), ring = $('circle', ringSvg), mk = $('.veil .mark'), top = scrollY < 40, land = $('.hero .land');
  // Her S comes first. The page is prepared behind it, and only then does anything move, so the motion never waits for loading.
  await fonts(quick ? 500 : 900); veil.classList.add('in'); await frames(2);
  await Promise.race([land && land.decode ? land.decode().catch(() => {}) : 0, sleep(quick ? 300 : 700)]);
  build(); const hero = heroTl = top ? heroIn() : null; await frames(2);
  if (quick || !top || performance.now() > 2600) g.set(ring, { strokeDashoffset: 0 }); // a slow visit opens at once
  else await g.fromTo(ring, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .8, ease: 'power2.inOut' }).then();
  center(); const o = { r: 0 }, R = far() / 2 + 8, r0 = 62;
  const move = () => { const k = Math.max(1, (o.r + 4) / r0); put(o.r); g.set(ring, { strokeWidth: 1.6 / k }); g.set(ringSvg, { scale: k, opacity: 1 - Math.min(1, Math.max(0, (o.r - r0) / (R * .55))) }); };
  const tl = g.timeline({ onComplete: () => { root.classList.remove('pre', 'quick'); veil.classList.remove('in'); g.set([ringSvg, ring, mk], { clearProps: 'all' }); veil.style.clipPath = ''; if (lenis) { g.ticker.lagSmoothing(0); lenis.start(); } } });
  tl.to(mk, { scale: .8, opacity: 0, duration: .3, ease: 'power2.in' })
    .to(o, { r: r0 - 4, duration: .3, ease: 'power2.in', onUpdate: move }, '<')
    .to(o, { r: R, duration: quick ? .95 : 1.25, ease: 'expo.inOut', onUpdate: move });
  hero && tl.call(() => hero.play(), null, quick ? .35 : .5);
  veil.addEventListener('pointerdown', () => { tl.timeScale(4); hero && hero.timeScale(2); }, { once: true });
}

/* Moving between the two pages: the ring closes on the link that was pressed, and the next page opens from her S. */
function links() {
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[data-home], a[href^="data-odoo/"]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank' || busy) return;
    e.preventDefault(); busy = true; try { sessionStorage.setItem('nav', '1'); } catch {}
    cover(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2, .6).then(() => {
      veil.classList.add('sig'); g.set('.veil-ring circle', { strokeDashoffset: 0 });
      g.fromTo('.veil .mark', { opacity: 0, scale: .7 }, { opacity: 1, scale: 1, duration: .22, onComplete: () => { location.href = a.href; } });
    });
  });
  addEventListener('pageshow', e => { if (!e.persisted) return; busy = false; root.classList.remove('pre', 'quick'); veil.classList.remove('on', 'sig'); veil.style.clipPath = ''; g.set('.veil .mark, .veil-ring, .veil-ring circle', { clearProps: 'all' }); });
}

/* Changing the language: the ring closes on the button, the words change behind it, and it opens again. */
export async function swap(from, change) {
  if (busy) return; if (still) return change();
  busy = true;
  try {
    const r = from.getBoundingClientRect();
    await cover(r.left + r.width / 2, r.top + r.height / 2, .5);
    disarm(); change(); arm(); ST.refresh(); await sleep(70);
    await uncover(.75);
  } finally { busy = false; }
}

/* The picture window: the picture grows out of the one that was pressed, and goes back to it. */
export function viewIn(thumb, big, cap) {
  lenis && lenis.stop(); if (still) return;
  big.width = thumb.naturalWidth || thumb.width; big.height = thumb.naturalHeight || thumb.height;
  const a = thumb.getBoundingClientRect(), b = big.getBoundingClientRect(); if (!b.width || !a.width) return;
  g.fromTo(big, { x: a.left - b.left, y: a.top - b.top, scaleX: a.width / b.width, scaleY: a.height / b.height, transformOrigin: '0 0' }, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: .7, ease: 'expo.out', clearProps: 'transform,transformOrigin' });
  g.from(cap, { opacity: 0, y: 14, duration: .5, delay: .3, clearProps: 'all' }); g.from('#close', { scale: 0, duration: .45, ease: 'back.out(2)', delay: .25, clearProps: 'all' });
}
export function viewOut(view, thumb, done) {
  const big = $('img', view), fin = () => { g.set([big, '#body p', '#close'].filter(Boolean), { clearProps: 'all' }); view.classList.remove('out'); done(); };
  if (still || !big || !thumb || !thumb.isConnected || view.classList.contains('out')) return view.classList.contains('out') ? 0 : fin();
  const a = thumb.getBoundingClientRect(), b = big.getBoundingClientRect(); if (!a.width || !b.width) return fin();
  view.classList.add('out'); g.killTweensOf([big, '#body p', '#close']);
  g.to('#body p, #close', { opacity: 0, duration: .2 });
  g.to(big, { x: a.left - b.left, y: a.top - b.top, scaleX: a.width / b.width, scaleY: a.height / b.height, transformOrigin: '0 0', duration: .42, ease: 'power3.inOut', onComplete: fin });
}

/* The phone menu unfolds from the top. */
export function menuIn(nav) {
  if (still || !matchMedia('(max-width:900px)').matches) return;
  g.fromTo(nav, { clipPath: 'inset(0% 0% 100% 0% round 18px)' }, { clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: .55, ease: 'expo.out', clearProps: 'clipPath' });
  g.from($$('a', nav), { opacity: 0, y: -12, duration: .45, ease: 'power3.out', stagger: .045, delay: .06, clearProps: 'all' });
}

// If anything goes wrong the page is shown whole and still.
function fail(err) { console.error(err); try { disarm(); } catch {} lenis && lenis.start(); root.classList.remove('pre', 'quick', 'mo'); }

export function init() {
  if (still) { root.classList.remove('pre', 'quick'); return; }
  try {
    g.registerPlugin(...[ST, SP].filter(Boolean)); g.config({ nullTargetWarn: false }); ST.config({ ignoreMobileResize: true, autoRefreshEvents: 'visibilitychange,resize' });
    root.classList.add('mo');
    smooth(); pointer(); links();
    const build = () => { scene(); arm(); ST.refresh(); }, again = () => { if (!root.classList.contains('pre')) ST.refresh(); };
    if (root.classList.contains('pre')) opening(root.classList.contains('quick'), build).catch(fail).then(again); else build();
    try { sessionStorage.setItem('seen', '1'); } catch {}
    addEventListener('load', again); document.fonts && document.fonts.ready.then(again);
    $$('details').forEach(x => x.addEventListener('toggle', () => ST.refresh()));
    const view = $('#view'); view && view.addEventListener('close', () => { lenis && lenis.start(); view.classList.remove('out'); });
    addEventListener('beforeprint', disarm);
  } catch (err) { fail(err); }
}
