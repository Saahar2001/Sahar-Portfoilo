import { TEXT, CERTS } from './content.js?v=11';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
let lang = 'en';

/* Language */
function setLang(next) {
  const y = scrollY / Math.max(1, root.scrollHeight - innerHeight); lang = next; const T = TEXT[lang];
  root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr'; document.title = T.title;
  $$('[data-t]').forEach(e => { e.textContent = T[e.dataset.t]; }); $$('[data-ph]').forEach(e => { e.placeholder = T[e.dataset.ph]; }); $$('[data-alt]').forEach(e => { e.alt = T[e.dataset.alt]; });
  $('#lang').lang = lang === 'ar' ? 'en' : 'ar'; $('#close').ariaLabel = T.close;
  $('#topCerts').innerHTML = CERTS[lang].top.map(([who, n, by]) => `<li><b>${who}</b><p>${n}</p><span>${by}</span></li>`).join('');
  $('#certs').innerHTML = CERTS[lang].more.map(([g, list]) => `<div><h3>${g}</h3><ul>${list.map(([n, by, year]) => `<li>${n}<span>${by}, ${year}</span></li>`).join('')}</ul></div>`).join('');
  if (y > .01) scrollTo({ top: y * (root.scrollHeight - innerHeight), behavior: 'instant' });
  try { localStorage.setItem('lang', lang); } catch {}
}
$('#lang').addEventListener('click', () => setLang(lang === 'en' ? 'ar' : 'en'));

/* The top bar turns solid after the opening, and the rocket climbs a little as the page starts to move */
const hero = $('.hero');
function update() { const y = scrollY; root.classList.toggle('lit', y > 30); if (!calm && y < hero.offsetHeight) hero.style.setProperty('--p', clamp(y / hero.offsetHeight).toFixed(4)); }
let asked = false; addEventListener('scroll', () => { if (!asked) { asked = true; requestAnimationFrame(() => { asked = false; update(); }); } }, { passive: true });

/* Menu */
const menu = $('#menu'), openMenu = on => { root.classList.toggle('menu', on); menu.setAttribute('aria-expanded', on); };
menu.addEventListener('click', () => openMenu(!root.classList.contains('menu')));
addEventListener('keydown', e => { if (e.key === 'Escape') openMenu(false); });
$('#nav').addEventListener('click', e => { if (e.target.closest('a')) openMenu(false); });

/* Each part arrives once, as it comes into view */
if (!calm) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.jrow,.thumbs,.grid,.skills').forEach(g => [...g.children].forEach((c, i) => c.style.setProperty('--i', i % 4)));
  $$('.head,.jrow figure,.pj .words,.pj .vis,.work,.about>*,.jobs li,.skills div,.card').forEach(e => { e.classList.add('rv'); io.observe(e); });
}

/* A full picture, with its caption */
const view = $('#view'), body = $('#body');
document.addEventListener('click', e => {
  const shot = e.target.closest('button.shot'); if (!shot) return;
  const i = shot.querySelector('img'), n = new Image(), p = document.createElement('p'); n.src = i.src; n.alt = i.alt; p.textContent = i.alt; body.replaceChildren(n, p); view.showModal();
});
$('#close').onclick = () => view.close(); view.addEventListener('click', e => { if (e.target === view || e.target === body) view.close(); });

$('#form').addEventListener('submit', e => {
  e.preventDefault(); const v = id => $(id).value.trim();
  location.href = `mailto:saharismail2001@gmail.com?subject=${encodeURIComponent(v('#fSubject'))}&body=${encodeURIComponent(`${v('#fMessage')}\n\n${v('#fName')}\n${v('#fEmail')}`)}`;
});

let saved = null; try { saved = localStorage.getItem('lang'); } catch {}
const wanted = new URLSearchParams(location.search).get('lang');
setLang(TEXT[wanted] ? wanted : TEXT[saved] ? saved : 'en'); update();
