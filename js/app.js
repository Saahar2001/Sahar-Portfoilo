import { TEXT, CERTS } from './content.js?v=13';
import * as M from './motion.js?v=13';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement;
let lang = 'en';

/* Language */
function setLang(next) {
  const y = scrollY / Math.max(1, root.scrollHeight - innerHeight); lang = next; const T = TEXT[lang];
  root.lang = lang; root.dir = lang === 'ar' ? 'rtl' : 'ltr'; document.title = T.title;
  $$('[data-t]').forEach(e => { e.textContent = T[e.dataset.t]; }); $$('[data-ph]').forEach(e => { e.placeholder = T[e.dataset.ph]; }); $$('[data-alt]').forEach(e => { e.alt = T[e.dataset.alt]; });
  $('#lang').lang = lang === 'ar' ? 'en' : 'ar'; $('#close').ariaLabel = T.close;
  $$('a[href^="data-odoo/"]').forEach(a => { a.href = 'data-odoo/?lang=' + lang; });
  $('#topCerts').innerHTML = CERTS[lang].top.map(([who, n, by]) => `<li><b>${who}</b><p>${n}</p><span>${by}</span></li>`).join('');
  $('#certs').innerHTML = CERTS[lang].more.map(([g, list]) => `<div><h3>${g}</h3><ul>${list.map(([n, by, year]) => `<li>${n}<span>${by}, ${year}</span></li>`).join('')}</ul></div>`).join('');
  if (y > .01) scrollTo({ top: y * (root.scrollHeight - innerHeight), behavior: 'instant' });
  try { localStorage.setItem('lang', lang); } catch {}
}
$('#lang').addEventListener('click', e => M.swap(e.currentTarget, () => setLang(lang === 'en' ? 'ar' : 'en')));

/* The top bar turns solid once the page leaves the opening. The motion itself lives in motion.js. */
function update() { root.classList.toggle('lit', scrollY > 30); }
let asked = false; addEventListener('scroll', () => { if (!asked) { asked = true; requestAnimationFrame(() => { asked = false; update(); }); } }, { passive: true });

/* Menu */
const menu = $('#menu'), openMenu = on => { root.classList.toggle('menu', on); menu.setAttribute('aria-expanded', on); if (on) M.menuIn($('#nav')); };
menu.addEventListener('click', () => openMenu(!root.classList.contains('menu')));
addEventListener('keydown', e => { if (e.key === 'Escape') openMenu(false); });
$('#nav').addEventListener('click', e => { if (e.target.closest('a')) openMenu(false); });

/* A full picture, with its caption. It grows out of the picture that was pressed and goes back to it. */
const view = $('#view'), body = $('#body'); let from = null;
document.addEventListener('click', e => {
  const shot = e.target.closest('button.shot'); if (!shot) return;
  const i = shot.querySelector('img'), n = new Image(), p = document.createElement('p'); n.src = i.src; n.alt = i.alt; p.textContent = i.alt; body.replaceChildren(n, p); view.showModal(); from = i; M.viewIn(i, n, p);
});
const shut = () => M.viewOut(view, from, () => view.close());
$('#close').onclick = shut; view.addEventListener('click', e => { if (e.target === view || e.target === body) shut(); });
view.addEventListener('cancel', e => { e.preventDefault(); shut(); });

$('#form').addEventListener('submit', e => {
  e.preventDefault(); const v = id => $(id).value.trim();
  location.href = `mailto:saharismail2001@gmail.com?subject=${encodeURIComponent(v('#fSubject'))}&body=${encodeURIComponent(`${v('#fMessage')}\n\n${v('#fName')}\n${v('#fEmail')}`)}`;
});

let saved = null; try { saved = localStorage.getItem('lang'); } catch {}
const wanted = new URLSearchParams(location.search).get('lang');
setLang(TEXT[wanted] ? wanted : TEXT[saved] ? saved : 'en'); update(); M.init();
