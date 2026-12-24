/* Sahar Sultan: one journey through a snowflake. The scroll moves the camera, the words stay real text. */
import { film } from './film.js';

const D = document, R = D.documentElement, $ = (s, e = D) => e.querySelector(s), $$ = (s, e = D) => [...e.querySelectorAll(s)];
const words = () => window.W[R.lang];

/* ---------- every picture opens whole ---------- */
const view = $('#view'), big = $('img', view), list = $('#list');
const nameButtons = () => { for (const b of $$('.pic')) b.setAttribute('aria-label', words().bigger + words()[$('img', b).dataset.alt]); for (const b of $$('.shut')) b.setAttribute('aria-label', words().close); };
function open(b) {
  const i = $('img', b); big.removeAttribute('src'); big.width = b.dataset.w; big.height = b.dataset.h; big.alt = words()[i.dataset.alt]; big.src = window.B + 'a/' + b.dataset.f;
  view.showModal(); $('.shut', view).focus();
}
view.addEventListener('click', () => view.close());
list.addEventListener('click', e => { if (e.target === list || e.target.closest('.shut')) list.close(); });
$('#all').addEventListener('click', () => { list.showModal(); $('.shut', list).focus(); });
/* while a picture or the list is open, the page behind it stays where it is */
const fits = d => d === view || d.scrollHeight <= d.clientHeight + 1; let hand = false;
D.addEventListener('pointerdown', () => { hand = true; }, true);
D.addEventListener('keydown', e => { hand = false; const d = view.open ? view : list.open ? list : null; if (d && fits(d) && /^(Arrow|Page|Home|End)/.test(e.key)) e.preventDefault(); }, true);
for (const d of [view, list]) {
  d.addEventListener('wheel', e => { if (fits(d)) e.preventDefault(); }, { passive: false });
  /* after a click the space bar moves on, it does not open the same picture again */
  d.addEventListener('close', () => { if (hand) D.activeElement?.blur(); });
}

/* ---------- the film, or the plain page ---------- */
let show = null;
const plain = () => { R.classList.remove('film', 'is-day', 'in-work', 'at-top'); for (const e of $$('.s, .s *')) for (const k of ['height', 'transform', 'opacity', 'visibility', 'left', 'top']) e.style.removeProperty(k); show = null; };
if (R.classList.contains('film')) { try { show = film({ $, $$, plain }); } catch (e) { console.warn(e); plain(); } }
matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', e => { if (e.matches && show) { show.end(); plain(); } });

D.addEventListener('click', e => {
  const p = e.target.closest('.pic'); if (p) return open(p);
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  if (list.open) list.close();
  if (show && show.jump(a.getAttribute('href').slice(1), e.detail === 0)) { e.preventDefault(); history.replaceState(null, '', a.getAttribute('href')); }
});

/* ---------- language ---------- */
$('#lang').addEventListener('click', () => {
  const keep = show && show.mark(); window.setLang(R.lang === 'ar' ? 'en' : 'ar'); try { localStorage.setItem('pageLang', R.lang); } catch { /* private window */ }
  if (new URLSearchParams(location.search).has('lang')) history.replaceState(null, '', location.pathname + location.hash);
  window.tell(); nameButtons(); if (show) show.turn(keep);
});
nameButtons();
/* links to a place on the earlier site still arrive */
const OLD = { home: 'top', projects: 'raqeeb', more: 'more1', moments: 'experience' }, to = location.hash.slice(1), at = OLD[to] || to;
if (at) { if (show) show.jump(at, false, true); else if (at !== to) D.getElementById(at)?.scrollIntoView(); }
window.show = show;
