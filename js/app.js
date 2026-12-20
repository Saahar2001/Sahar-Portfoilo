import { TEXT, CERTS } from './content.js?v=3';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lang = 'en', world = null;

$$('.say').forEach(s => [...s.children].forEach((e, i) => e.style.setProperty('--i', i)));

function setLang(next) {
  lang = next; const T = TEXT[lang], html = document.documentElement;
  const y = scrollY / Math.max(1, html.scrollHeight - innerHeight);
  html.lang = lang; html.dir = lang === 'ar' ? 'rtl' : 'ltr'; document.title = T.title;
  $$('[data-t]').forEach(e => { e.textContent = T[e.dataset.t]; });
  $$('[data-ph]').forEach(e => { e.placeholder = T[e.dataset.ph]; });
  $('#lang').lang = lang === 'ar' ? 'en' : 'ar'; $('#prev').ariaLabel = T.prev; $('#next').ariaLabel = T.next;
  $('#topCerts').innerHTML = CERTS[lang].top.map(([who, n, by]) => `<li><b>${who}</b><p>${n}</p><span>${by}</span></li>`).join('');
  $('#certs').innerHTML = CERTS[lang].more.map(([g, list]) => `<div><h3>${g}</h3><ul>${list.map(([n, by, year]) => `<li>${n}<span>${by}</span><i>${year}</i></li>`).join('')}</ul></div>`).join('');
  $('#close').ariaLabel = T.close;
  world?.setLang(lang); measure(); if (y > .01) scrollTo({ top: y * (html.scrollHeight - innerHeight), behavior: 'instant' });
  try { localStorage.setItem('lang', lang); } catch {}
}

// Tell the 3D world where each stop starts and ends on the page.
function measure() {
  if (!world) return; const vh = innerHeight, top = e => e.getBoundingClientRect().top + scrollY;
  world.setMarks($$('[data-stop]').map(e => { const a = top(e), b = a + e.offsetHeight, k = e.dataset.stop;
    return k === 'hero' ? { key: k, in: 0, out: vh * .06 } : k === 'sky' ? { key: k, in: a - vh * .35, out: Math.max(a, b - vh) } : k === 'end' ? { key: k, in: a, out: b } : { key: k, in: a, out: a + vh * .5 }; }));
}

// Each project's text stays in one place: it shows while its scene is in front, then gives way to the next.
const foot = $('.hero-foot'), stops = $$('.stop'), day = $('.day');
function showText() {
  if (document.body.classList.contains('flat')) return;
  const vh = innerHeight; document.body.classList.toggle('bar', day.getBoundingClientRect().top < vh * .1); foot.style.opacity = Math.max(0, 1 - scrollY / (vh * .4));
  for (const s of stops) { const t = s.getBoundingClientRect().top; s.classList.toggle('in', t < vh * .36 && t > -vh * .62); s.classList.toggle('past', t <= -vh * .62); }
}
addEventListener('scroll', showText, { passive: true }); addEventListener('resize', showText); showText();
stops.forEach(s => s.addEventListener('focusin', () => { if (!s.classList.contains('in')) s.scrollIntoView({ behavior: 'instant' }); }));

// Menu links fade to the section instead of racing past everything between.
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'), to = a && $(a.getAttribute('href')); if (!to || calm) return;
  e.preventDefault(); document.body.classList.add('leap');
  setTimeout(() => { to.scrollIntoView({ behavior: 'instant' }); history.replaceState(null, '', a.getAttribute('href')); world?.jump(); to.tabIndex = -1; to.focus({ preventScroll: true }); requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove('leap'))); }, 260);
});

$('#lang').addEventListener('click', () => setLang(lang === 'en' ? 'ar' : 'en'));
const strip = $('#strip'), move = d => strip.scrollBy({ left: d * (lang === 'ar' ? -1 : 1) * Math.min(innerWidth * .8, 560), behavior: calm ? 'auto' : 'smooth' });
$('#prev').onclick = () => move(-1); $('#next').onclick = () => move(1);

// Press any picture to see it full size.
const view = $('#view'), full = $('#view img');
document.addEventListener('click', e => {
  const b = e.target.closest('button.shot'); if (!b) return; const i = b.querySelector('img');
  full.src = i.src; full.alt = i.alt; $('#view p').textContent = b.parentElement.querySelector('figcaption,h3,h2').textContent; view.append(...$$('.dot,.ring')); view.showModal();
});
view.addEventListener('click', e => { if (e.target.tagName !== 'P') view.close(); });
view.addEventListener('close', () => document.body.append(...$$('.dot,.ring')));

// Pointer: a dot and a following ring, only with a real mouse.
if (!calm && matchMedia('(hover:hover) and (pointer:fine)').matches) {
  const root = document.documentElement, dot = $('.dot'), ring = $('.ring'); let x = 0, y = 0, rx = 0, ry = 0, going = false, last = 0;
  const follow = now => {
    const k = 1 - Math.exp(-Math.min(50, now - last) / 55); last = now; rx += (x - rx) * k; ry += (y - ry) * k; going = Math.abs(x - rx) + Math.abs(y - ry) > .1;
    ring.style.transform = `translate(${rx}px,${ry}px)`; if (going) requestAnimationFrame(follow);
  };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px,${y}px)`;
    if (!root.classList.contains('seen')) { rx = x; ry = y; root.classList.add('seen', 'mouse'); }
    const on = e.target.closest?.('a,button,input,textarea,#view img'), text = !!on?.matches('input,textarea'); root.classList.toggle('on-text', text); root.classList.toggle('on-link', !!on && !text);
    if (!going) { going = true; last = performance.now(); requestAnimationFrame(follow); }
  }, { passive: true });
  addEventListener('pointerdown', () => root.classList.add('press')); addEventListener('pointerup', () => root.classList.remove('press'));
  root.addEventListener('pointerleave', () => root.classList.remove('seen')); addEventListener('blur', () => root.classList.remove('seen'));
}

$('#form').addEventListener('submit', e => {
  e.preventDefault(); const v = id => $(id).value.trim();
  location.href = `mailto:saharismail2001@gmail.com?subject=${encodeURIComponent(v('#fSubject'))}&body=${encodeURIComponent(`${v('#fMessage')}\n\n${v('#fName')}\n${v('#fEmail')}`)}`;
});

let saved = null; try { saved = localStorage.getItem('lang'); } catch {}
const asked = new URLSearchParams(location.search).get('lang');
setLang(TEXT[asked] ? asked : TEXT[saved] ? saved : 'en');

try {
  const { createScene } = await import('./scene.js?v=2');
  world = createScene($('#world'), { calm });
  world.setLang(lang); measure();
  new ResizeObserver(measure).observe(document.body); addEventListener('load', measure);
  window.world = world;
} catch (err) {
  console.warn('3D view is not available, showing the plain page.', err); document.body.classList.add('flat'); foot.style.opacity = '';
}
