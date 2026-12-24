/* Sahar Sultan: one journey through a snowflake. The scroll moves the camera, the words stay real text. */
import { film } from './film.js';
import { rail } from './rail.js';
import { letter } from './letter.js';

const D = document, R = D.documentElement, $ = (s, e = D) => e.querySelector(s), $$ = (s, e = D) => [...e.querySelectorAll(s)];
const words = () => window.W[R.lang];
/* some frames forbid a page to write into the browser's history: then everything still works, only without the way back */
const swap = (s, t, u) => { try { history.replaceState(s, t, u); } catch { /* not allowed here */ } }, add = (s, t, u) => { try { history.pushState(s, t, u); } catch { /* not allowed here */ } };

/* ---------- every picture opens whole ---------- */
const view = $('#view'), big = $('img', view), list = $('#list'), courses = $('#courses');
const nameButtons = () => { for (const b of $$('.pic')) b.setAttribute('aria-label', words().bigger + words()[$('img', b).dataset.alt]); };
function open(b) {
  const i = $('img', b); big.removeAttribute('src'); big.width = b.dataset.w; big.height = b.dataset.h; big.alt = words()[i.dataset.alt]; big.src = window.B + 'a/' + b.dataset.f;
  enter(view);
}
view.addEventListener('click', () => view.close());
for (const d of [list, courses]) d.addEventListener('click', e => { if (e.target === d || e.target.closest('.shut')) d.close(); });
for (const [b, d] of [['#all', list], ['#allc', courses]]) $(b).addEventListener('click', () => enter(d));
/* a window is one step of the browser's own way back: Back, Esc and the button all lead to exactly the same place */
let quiet = false;
function enter(d) { swap({ ...history.state, y: Math.round(scrollY) }, ''); add({ sheet: d.id }, ''); d.showModal(); d.scrollTop = 0; $('.shut', d).focus({ preventScroll: true }); }
for (const d of [view, list, courses]) d.addEventListener('close', () => { if (history.state?.sheet === d.id) { quiet = true; history.back(); } });
addEventListener('popstate', e => {
  if (quiet) { quiet = false; return; } const d = [view, list, courses].find(x => x.open); if (d) { d.close(); return; }
  if (!show) return; const y = e.state?.y, id = location.hash.slice(1); show.jump(y !== undefined ? y : id || 'top', false);
});
/* while a picture or the list is open, the page behind it stays where it is */
const fits = d => d === view || d.scrollHeight <= d.clientHeight + 1; let hand = false;
D.addEventListener('pointerdown', () => { hand = true; }, true);
D.addEventListener('keydown', e => { hand = false; const d = [view, list, courses].find(x => x.open); if (d && fits(d) && /^(Arrow|Page|Home|End)/.test(e.key)) e.preventDefault(); }, true);
for (const d of [view, list, courses]) {
  d.addEventListener('wheel', e => { if (fits(d)) e.preventDefault(); }, { passive: false });
  /* after a click the space bar moves on, it does not open the same picture again */
  d.addEventListener('close', () => { if (hand) D.activeElement?.blur(); });
}

/* ---------- the film, or the plain page ---------- */
let show = null; const menu = rail($, $$);
/* without the film the name of snow is a picture. As long as it is not there, plain letters stand in its place */
const flat = () => { const i = new Image(), l = R.lang; i.onload = () => { if (R.lang === l && !show) R.classList.add('snowname'); }; i.src = window.B + 'a/snow-' + l + '.webp'; };
const plain = () => { R.classList.remove('film', 'iced', 'intro', 'is-day', 'in-work', 'at-top'); if (window.hush) { removeEventListener('wheel', window.hush); window.hush = null; } flat(); for (const e of $$('.s, .s *')) for (const k of ['height', 'transform', 'opacity', 'visibility', 'left', 'top']) e.style.removeProperty(k); show = null; };
if (R.classList.contains('film')) { try { show = film({ $, $$, plain, rail: menu }); } catch (e) { console.warn(e); plain(); } } else flat();
matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', e => { if (e.matches && show) { show.end(); plain(); } });

D.addEventListener('click', e => {
  const p = e.target.closest('.pic'); if (p) return open(p);
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const to = a.getAttribute('href'), y = Math.round(scrollY), from = history.state;
  if (show && show.jump(to.slice(1), e.detail === 0)) { e.preventDefault(); if (from?.sheet) swap({ id: to }, '', to); else { swap({ ...from, y }, ''); add({ id: to }, '', to); } }
  if (list.open) list.close();
});

/* ---------- language ---------- */
$('#lang').addEventListener('click', () => {
  const keep = show && show.mark(); window.setLang(R.lang === 'ar' ? 'en' : 'ar'); try { localStorage.setItem('pageLang', R.lang); } catch { /* private window */ }
  if (new URLSearchParams(location.search).has('lang')) swap(history.state, '', location.pathname + location.hash);
  window.tell(); nameButtons(); if (show) show.turn(keep); else { R.classList.remove('snowname'); flat(); menu.measure(); }
});
nameButtons(); letter({ $, $$, words, film: () => show });
/* whoever comes back from another page stands exactly where they left */
addEventListener('pagehide', e => { if (!show) return; swap({ ...history.state, y: Math.round(scrollY) }, ''); if (!e.persisted) { show.leave(); addEventListener('pageshow', () => location.reload(), { once: true }); } });
const left = performance.getEntriesByType?.('navigation')[0]?.type === 'back_forward' ? history.state?.y : undefined; if (history.state?.sheet) swap({ y: history.state.y }, '');
/* links to a place on the earlier site still arrive */
const OLD = { home: 'top', projects: 'raqeeb', more: 'more1', moments: 'experience' }, to = location.hash.slice(1), at = OLD[to] || to;
if (show && left > 0) show.jump(left, false, true); else if (at) { if (show) show.jump(at, false, true); else if (at !== to) D.getElementById(at)?.scrollIntoView(); }
/* the plain page has its menu too */
const look = () => { if (show) return; let k = 0; menu.ids.forEach((id, i) => { const e = D.getElementById(id); if (e && e.getBoundingClientRect().top < innerHeight * .4) k = i; }); if (scrollY + innerHeight > R.scrollHeight - 4) k = menu.ids.length - 1; menu.at(k); menu.light(k); };
if (!show) { addEventListener('scroll', look, { passive: true }); addEventListener('resize', () => { menu.measure(); look(); }); D.fonts?.ready.then(() => { menu.measure(); look(); }); look(); }
window.show = show;
