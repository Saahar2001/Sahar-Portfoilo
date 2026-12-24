// Writes the page. node build.mjs <portfolio folder> <output folder> [folder for its files]
// With the third word it writes the real site: files in that folder, English in the plain text, preview tags in the head.
import { writeFileSync, mkdirSync, copyFileSync, readFileSync, existsSync, statSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { NEW, ARMS } from './words.mjs';
import { LOGOS } from './logos.mjs';
import { sign, ribbon, BOX, NIGHT, DAY } from './mark.js';
const [, , FROM, OUT, DIR = ''] = process.argv, B = DIR ? DIR + '/' : '', L0 = DIR ? 'en' : 'ar', HOME = 'https://saahar2001.github.io/Sahar-Portfoilo/', { TEXT, CERTS } = await import(pathToFileURL(FROM + '/js/content.js'));
const W = { ar: { ...TEXT.ar, ...NEW.ar }, en: { ...TEXT.en, ...NEW.en } }, used = new Set(), T = W[L0];
/* the name of the benchmark never breaks in two lines */
for (const l of [W.ar, W.en]) for (const k in l) if (typeof l[k] === 'string' && l[k] !== 'MIRAGE-MEM') l[k] = l[k].replaceAll('MIRAGE-MEM', 'MIRAGE-\u2060MEM');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const say = k => { if (!(k in W.ar) || !(k in W.en)) throw Error('no words for ' + k); used.add(k); return esc(T[k]); };
const t = (tag, k, c = '', more = '') => `<${tag}${c ? ` class="${c}"` : ''}${more} data-t="${k}">${say(k)}</${tag}>`;
const pics = new Map();
/* a whole picture. In the film it is drawn inside a sheet of ice, and this button lies exactly on it */
const pic = (f, k, w, h, c = '') => { pics.set(f, 1); say(k); return `<button type="button" class="pic${c ? ' ' + c : ''}" data-f="${f}" data-w="${w}" data-h="${h}" style="--r:${(w / h).toFixed(4)}"><img src="${B}a/${f}" data-alt="${k}" alt="${esc(T[k])}" width="${w}" height="${h}" loading="lazy" decoding="async" draggable="false"></button>`; };
const link = (href, k, c = '') => `<a class="btn${c ? ' ' + c : ''}" href="${href}" target="_blank" rel="noopener" data-t="${k}">${say(k)}</a>`;
const nums = l => `<dl class="nums">${l.map(([k, v]) => `<div><dd dir="ltr">${v}</dd>${t('dt', k)}</div>`).join('')}</dl>`;
const steps = l => `<ol class="steps">${l.map((k, i) => `<li><button type="button" data-go="${i + 1}" data-t="${k}">${say(k)}</button></li>`).join('')}</ol>`;
const acts = s => `<div class="acts">${s}</div>`;
const scene = (id, type, n, inner, c = '') => `<section id="${id}" class="s s-${type}${c ? ' ' + c : ''}" data-s="${type}" data-n="${n}"><div class="stage">${inner}</div></section>`;
const words = (name, s, c = '') => `<div class="words${c ? ' ' + c : ''}">${t('h2', name, /^[A-Z]/.test(W.ar[name]) ? 'latin' : '', ' tabindex="-1"')}${s}</div>`;

const projects = [
  scene('raqeeb', 'room', 2, `<div class="vis">${pic('raqeeb-screens.webp', 'altRaqAll', 2000, 1500)}</div>${words('raqT', t('p', 'raqS', 'claim') + t('p', 'raqDesc') + nums([['raqR1', '88%'], ['raqR2', '89%'], ['raqR3', '89%']]) + acts(link('https://youtu.be/xKBw1Zz2XBA', 'watchDemo')) + t('p', 'raqLabel', 'credit'))}<ol class="caps">${['rq1', 'rq2', 'rq3'].map(k => t('li', k)).join('')}</ol>`),
  scene('showroom', 'proj', 5, `<div class="vis">${pic('showroom-dashboard.webp', 'altShow', 1920, 1200)}</div>${words('showT', t('p', 'shAsk', 'claim') + steps(['sh1', 'sh2', 'sh3', 'sh4', 'sh5']) + t('p', 'shMade') + acts(link('https://saahar2001.github.io/showroom-sales-analytics/', 'openDash') + link('https://github.com/Saahar2001/showroom-sales-analytics', 'viewCode', 'line')) + t('p', 'showLabel', 'credit'))}`, 'day'),
  scene('odoo', 'proj', 4, `<div class="vis">${pic('odoo-showroom-crm.webp', 'altOdoo', 1920, 1200)}</div>${words('odooT', t('p', 'odMade') + steps(['od1', 'od2', 'od3', 'od4']) + acts(link('https://github.com/Saahar2001/odoo-showroom-crm', 'viewCode') + link((DIR ? '' : HOME) + 'data-odoo/', 'dataPage', 'line')) + t('p', 'odooLabel', 'credit'))}`, 'day alt'),
  scene('wafd', 'proj', 5, `<div class="vis">${pic('wafd.webp', 'altWafd', 1672, 941)}</div>${words('wafdT', t('p', 'wafdS', 'claim') + t('p', 'wafdDesc') + steps(['wf1', 'wf2', 'wf3', 'wf4', 'wf5']) + t('p', 'wafdLabel', 'credit'))}`, 'day'),
  scene('mirage', 'proj', 0, `<div class="vis">${pic('mirage-slide.webp', 'altMirage', 828, 464)}</div>${words('mirT', t('p', 'mirS', 'claim') + t('p', 'mirDesc') + nums([['mirR1', '1,536'], ['mirR2', '10,752'], ['mirR3', '7']]) + t('p', 'mirLabel', 'credit'))}`, 'day alt'),
  scene('tibyan', 'proj', 4, `<div class="vis">${pic('tibyan-cover.webp', 'altTib', 1075, 530)}</div>${words('tibT', t('p', 'tibS', 'claim') + t('p', 'tibDesc') + steps(['tb1', 'tb2', 'tb3', 'tb4']) + t('p', 'tibLabel', 'credit'))}`, 'day'),
];
const half = (id, name, p, line, label, a = '') => `<article class="half" id="${id}"><div class="vis">${pic(...p)}</div>${words(name, t('p', line) + (a ? acts(a) : '') + t('p', label, 'credit'))}</article>`;
const pairs = [
  [half('zemam', 'zemT', ['zemam-ui.webp', 'altZem', 1920, 1200], 'zemam', 'zemLabel'), half('tourism', 'tourT', ['tourism-planner.webp', 'altTour', 1920, 1200], 'tour', 'tourLabel', link('https://github.com/Saahar2001/Adaptive-AI-Tourism-Planner', 'viewCode'))],
  [half('amanah', 'amaT', ['amanah-certificate.webp', 'aw7B', 1600, 1095], 'amanah', 'amaLabel', link('https://github.com/Saahar2001/Amanah-', 'viewCode')), half('mersal', 'merT', ['mersal-ui.webp', 'altMer', 1190, 744], 'mersal', 'merLabel')],
  [half('sales', 'salT', ['sales-dashboard.webp', 'altSal', 1680, 956], 'sales', 'salesLabel'), half('coop', 'coopT', ['coop-directory.webp', 'altCoop', 1920, 1200], 'coop', 'coopLabel', link('https://saahar2001.github.io/', 'openSite'))],
].map((p, i) => scene('more' + (i + 1), 'pair', 0, p.join(''), 'day'));

/* a mark on a small plate of ice */
const mark = k => { if (!LOGOS[k]) throw Error('no mark ' + k); return `<i class="tool" aria-hidden="true"><svg viewBox="${LOGOS[k][0]}">${LOGOS[k][1]}</svg></i>`; };
const arms = scene('skills', 'night', 5, `<div class="arms">${t('h2', 'armsT', '', ' tabindex="-1"')}${ARMS.map(([f, l], i) => `<div class="arm" data-i="${i}">${t('h3', f)}<ul>${l.map(([n, m]) => `<li>${mark(m)}${n[0] === '@' ? t('b', n.slice(1)) : `<b dir="ltr">${n}</b>`}</li>`).join('')}</ul></div>`).join('')}<div class="six" role="group">${ARMS.map(([f], i) => `<button type="button" data-go="${i}" data-label="${f}" aria-label="${say(f)}"><i class="ic" aria-hidden="true"></i></button>`).join('')}</div></div>`);

const shot = (f, k, w, h) => `<figure style="--r:${(w / h).toFixed(4)}">${pic(f, k, w, h)}${t('figcaption', k)}</figure>`;
const job = (j, photos = '') => `<article class="job" data-job="${j}"><div class="txt plate tip">${t('p', j + 'W', 'when')}${t('h4', j + 'R')}${t('p', j + 'O', 'org')}${t('p', j + 'D')}</div>${photos ? `<div class="shots">${photos}</div>` : ''}</article>`;
const chapter = (k, l) => `<div class="chapter">${t('h3', k)}${l.join('\n')}</div>`;
const road = [
  chapter('ch1', [job('haraka')]),
  chapter('ch2', [job('think', shot('thinksync-gift.webp', 'm15', 960, 948)), job('hash', shot('hash-leadership.webp', 'm7', 1521, 1076)), job('fellow', shot('mirage-slide.webp', 'altMirage', 828, 464)), job('basiratk'), job('trainer', shot('ai-training.webp', 'm6', 921, 1152))]),
  chapter('ch3', [job('scratch', shot('scratch-kids.webp', 'm11', 1600, 900)), job('takaful', shot('takaful-session.webp', 'm13', 900, 1600) + shot('wesal.webp', 'm16', 720, 1280)), job('nasa', shot('nasa-space-apps-2026.webp', 'm9', 1200, 1600)), job('ibtikar'), job('novay'), job('factory')]),
].join('\n');
const awards = [['sgie-gold-medal.webp', 1400, 2003], ['raqeeb-award.webp', 1291, 1600], ['zemam-award.webp', 1600, 1200], ['tibyan-award.webp', 1200, 1600], ['first-class-honors.webp', 1800, 1280], ['takaful-award.webp', 720, 1280], ['raqeeb-makeen-booth.webp', 1260, 1008, 'm3'], ['red-crescent-volunteer.webp', 1159, 1228, 'm8']];
const award = ([f, w, h, k], i) => `<figure style="--r:${(w / h).toFixed(4)}">${pic(f, k || `aw${i + 1}B`, w, h)}<figcaption>${k ? t('span', k) : t('b', `aw${i + 1}T`) + t('span', `aw${i + 1}B`)}</figcaption></figure>`;
/* every course on its own plate */
const SIGN = ['ml', 'city', 'rocket', 'shield', 'forward', 'badge', 'satellite', 'cart'];
const certs = lang => `<ul class="certs">${CERTS[lang].top.map(([who, n, by], i) => `<li class="plate">${mark(SIGN[i])}<div><b>${esc(who)}</b><p>${esc(n)}</p><span>${esc(by)}</span></div></li>`).join('')}</ul>`;
const every = lang => [[W[lang].topCerts, CERTS[lang].top.map(([who, n, by]) => [n, who, by])], ...CERTS[lang].more].map(([g, l]) => `<section><h3>${esc(g)}</h3><ul>${l.map(([n, by, y]) => `<li><b>${esc(n)}</b><span>${esc(by)}${lang === 'ar' ? '،' : ','} ${esc(y)}</span></li>`).join('')}</ul></section>`).join('');
/* six ways to reach her, one on each arm */
const ways = [['mailto:saharismail2001@gmail.com', 'mail', 'byEmail'], ['https://www.linkedin.com/in/sahar-sultan-/', 'linkedin', 'LinkedIn'], ['https://wa.me/966557915079', 'whatsapp', 'byWa'], ['https://github.com/Saahar2001', 'github', 'GitHub'], ['https://x.com/saharitshk', 'x', 'X'], ['Sahar_Sultan_CV.pdf', 'cv', 'byCv']];
const way = ([h, m, n]) => `<li><a href="${h}"${/^http/.test(h) ? ' target="_blank" rel="noopener"' : h.endsWith('.pdf') ? ' download' : ''}>${mark(m)}${n in W.ar ? t('span', n) : `<span dir="ltr">${n}</span>`}</a></li>`;
const field = (tag, k, more) => `<${tag} name="${k}" data-ph="${{ name: 'formNamePh', email: 'formEmailPh', message: 'formMessagePh' }[k]}" data-say="${{ name: 'formName', email: 'formEmail', message: 'formMessage' }[k]}" placeholder="${say({ name: 'formNamePh', email: 'formEmailPh', message: 'formMessagePh' }[k])}" aria-label="${say({ name: 'formName', email: 'formEmail', message: 'formMessage' }[k])}" required ${more}${tag === 'textarea' ? '></textarea>' : '>'}`;
['send', 'sending', 'needName', 'needEmail', 'needMsg', 'mailSubject'].forEach(say);
const letter = `<div class="heart" data-state="write"><form id="write" novalidate><p class="say" id="say" role="alert"></p>${field('input', 'name', 'autocomplete="name" maxlength="80"')}${field('input', 'email', 'type="email" inputmode="email" autocomplete="email" maxlength="120" dir="auto"')}${field('textarea', 'message', 'rows="2" maxlength="3000"')}<input name="website" class="trap" tabindex="-1" autocomplete="off" aria-hidden="true"><button type="submit" class="send">${t('span', 'send')}</button></form><div class="sent" role="status">${t('b', 'sentT')}${t('p', 'sentP')}<button type="button" class="again-letter" data-t="more">${say('more')}</button></div><div class="fail" role="alert">${t('b', 'failT')}${t('p', 'failP')}<a class="send" data-t="openMail" href="mailto:saharismail2001@gmail.com">${say('openMail')}</a><button type="button" class="again-letter" data-t="back">${say('back')}</button></div></div>`;
const index = [['raqeeb', 'raqT', 'raqLabel', 'raqeeb-screens.webp', 2000, 1500], ['showroom', 'showT', 'showLabel', 'showroom-dashboard.webp', 1920, 1200], ['odoo', 'odooT', 'odooLabel', 'odoo-showroom-crm.webp', 1920, 1200], ['wafd', 'wafdT', 'wafdLabel', 'wafd.webp', 1672, 941], ['mirage', 'mirT', 'mirLabel', 'mirage-slide.webp', 828, 464], ['tibyan', 'tibT', 'tibLabel', 'tibyan-cover.webp', 1075, 530], ['more1', 'zemT', 'zemLabel', 'zemam-ui.webp', 1920, 1200], ['more1', 'tourT', 'tourLabel', 'tourism-planner.webp', 1920, 1200], ['more2', 'amaT', 'amaLabel', 'amanah-certificate.webp', 1600, 1095], ['more2', 'merT', 'merLabel', 'mersal-ui.webp', 1190, 744], ['more3', 'salT', 'salesLabel', 'sales-dashboard.webp', 1680, 956], ['more3', 'coopT', 'coopLabel', 'coop-directory.webp', 1920, 1200]];
['title', 'langName', 'bigger'].forEach(say);

/* the way back out of every window */
const shut = `<button type="button" class="shut">${t('span', 'back')}<i aria-hidden="true">×</i></button>`;
const body = `
<a class="skip" href="#raqeeb" data-t="skip">${say('skip')}</a>
<i class="probe" aria-hidden="true"></i>
<canvas id="film" aria-hidden="true"></canvas>
<header id="bar"><a class="me" href="#top"><span class="mark" aria-hidden="true">${sign()}</span>${t('span', 'name')}</a>
<button type="button" id="all" aria-haspopup="dialog" data-label="allT" aria-label="${say('allT')}"><i class="ic three" aria-hidden="true"></i>${t('span', 'allT')}</button>
<nav data-label="menu" aria-label="${say('menu')}"><div class="rail">${[['#top', 'navStart'], ['#raqeeb', 'navWork'], ['#skills', 'navTools'], ['#experience', 'navExp'], ['#about', 'navAbout'], ['#awards', 'navAwards'], ['#certificates', 'navCourses'], ['#contact', 'navContact']].map(([h, k]) => `<a href="${h}" data-t="${k}">${say(k)}</a>`).join('')}<i class="line" aria-hidden="true"></i><i id="gone" aria-hidden="true"></i><i id="here" aria-hidden="true"><svg viewBox="-13 -13 26 26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M0-11V11M-9.5-5.5 9.5 5.5M-9.5 5.5 9.5-5.5M-3.2-9 0-6 3.2-9M-3.200 9 0 6 3.200 9M-9.400-1.700-5.200-3-6.200-7.300M9.400 1.700 5.200 3 6.200 7.300M-9.400 1.700-5.200 3-6.200 7.300M9.400-1.700 5.200-3 6.200-7.300"/></svg></i></div></nav>
<button type="button" id="lang" data-t="langName">${say('langName')}</button></header>
<main>
<section id="top" class="s s-top" data-s="top" data-n="1"><div class="stage"><div class="hero">${t('h1', 'name')}${t('p', 'role', 'role')}${t('p', 'heroA', 'say')}<div class="acts"><a class="btn" href="#raqeeb" data-t="navWork">${say('navWork')}</a><a class="btn line" href="Sahar_Sultan_CV.pdf" download data-t="downloadCv">${say('downloadCv')}</a></div></div><button type="button" class="ask" data-next>${t('b', 'q')}<span><i data-t="goIn">${say('goIn')}</i><i class="ic down" aria-hidden="true"></i></span></button><p class="tell">${t('span', 'q', 'again')}${t('b', 'a1')}${t('span', 'a2')}</p></div></section>
${projects.join('\n')}
${pairs.join('\n')}
${arms}
${scene('experience', 'path', 0, words('pathQ', t('p', 'pathA')))}
<section id="road" class="s s-flow" data-s="flow"><div class="road">
${road}
</div>
<p id="year" aria-hidden="true"></p>
<div class="pane" id="about"><div class="wrap"><div class="plate tip">${t('h2', 'aboutT', '', ' tabindex="-1"')}${t('p', 'aboutBody', 'lead')}<dl class="facts"><div><dd dir="ltr">4.82<small>/5</small></dd>${t('dt', 'gpaL')}</div><div><dd>4</dd>${t('dt', 'awardsL')}</div><div><dd>38</dd>${t('dt', 'studentsL')}</div></dl></div></div></div>
<div class="pane" id="awards"><div class="hall"><div class="wrap"><div class="head">${t('h2', 'awT', '', ' tabindex="-1"')}${t('p', 'awLead', 'lead')}</div><div class="row">${awards.slice(0, 4).map(award).join('')}</div></div></div><div class="hall"><div class="wrap"><div class="row">${awards.slice(4).map((a, i) => award(a, i + 4)).join('')}</div></div></div></div>
<div class="pane" id="certificates"><div class="wrap"><div class="head">${t('h2', 'certT', '', ' tabindex="-1"')}${t('p', 'certBody', 'lead')}<button type="button" class="btn line" id="allc" aria-haspopup="dialog" data-t="allCerts">${say('allCerts')}</button></div><div class="ar">${certs('ar')}</div><div class="en">${certs('en')}</div></div></div>
</section>
<section id="contact" class="s s-land" data-s="land" data-n="0"><div class="stage"><div class="end">${t('h2', 'conT', '', ' tabindex="-1"')}${t('p', 'land', 'claim')}${t('p', 'contactBody', 'lead')}<p class="mail"><a href="mailto:saharismail2001@gmail.com" dir="ltr">saharismail2001<wbr>@gmail.com</a></p><p class="round"><a href="#top" data-t="again">${say('again')}</a></p></div><div class="reach">${letter}<ul class="ways">${ways.map(way).join('')}</ul></div></div></section>
</main>
<dialog id="list"><div class="sheet"><div class="cap">${t('h2', 'allT')}${shut}</div><ul>${index.map(([id, n, l, f, w, h]) => `<li><a href="#${id}"><img src="${B}a/${f}" alt="" width="${w}" height="${h}" loading="lazy" decoding="async">${t('b', n)}${t('span', l)}</a></li>`).join('')}</ul></div></dialog>
<dialog id="courses"><div class="sheet"><div class="cap">${t('h2', 'allCerts')}${shut}</div><div class="every ar">${every('ar')}</div><div class="every en">${every('en')}</div></div></dialog>
<dialog id="view">${shut}<img alt=""></dialog>`;

const said = Object.fromEntries(['ar', 'en'].map(l => [l, Object.fromEntries([...used].map(k => [k, W[l][k]]))]));
const early = `window.B=${JSON.stringify(B)};window.W=${JSON.stringify(said).replace(/</g, '\\u003c')};
(function(){var h=document.documentElement,q=new URLSearchParams(location.search).get('lang'),s;try{s=localStorage.getItem('pageLang')}catch(e){}var l=q||s||((navigator.language||'').slice(0,2)==='ar'?'ar':'en');window.setLang=function(l){h.lang=l=l==='en'?'en':'ar';h.dir=l==='ar'?'rtl':'ltr';document.title=W[l].title};setLang(l);
window.tell=function(){var w=W[h.lang];document.querySelectorAll('[data-t]').forEach(function(e){var k=e.getAttribute('data-t');if(e.textContent!==w[k])e.textContent=w[k]});document.querySelectorAll('[data-alt]').forEach(function(e){e.alt=w[e.getAttribute('data-alt')]});document.querySelectorAll('[data-label]').forEach(function(e){e.setAttribute('aria-label',w[e.getAttribute('data-label')]);e.title=w[e.getAttribute('data-label')]});document.querySelectorAll('[data-ph]').forEach(function(e){e.placeholder=w[e.getAttribute('data-ph')];e.setAttribute('aria-label',w[e.getAttribute('data-say')])});document.querySelectorAll('a[data-t=dataPage]').forEach(function(e){e.search='lang='+h.lang});var b=document.getElementById('lang');if(b)b.lang=h.lang==='ar'?'en':'ar'};
if(window.WebGL2RenderingContext&&!matchMedia('(prefers-reduced-motion: reduce)').matches){h.classList.add('film');if(!location.hash){var p=document.createElement('link');p.rel='preload';p.setAttribute('as','fetch');p.crossOrigin='anonymous';p.href=B+'a/name-'+h.lang+'.bin';setTimeout(function(){document.head.appendChild(p)});h.classList.add('iced','intro');window.hush=function(e){if(h.classList.contains('intro'))e.preventDefault()};addEventListener('wheel',hush,{passive:false});setTimeout(function(){if(!window.show)h.classList.remove('film','iced','intro')},12000)}}
h.classList.add('wait');var n=0,go=function(){h.classList.remove('wait')};setTimeout(go,900);window.typed=function(){if(++n>1){document.fonts.ready.then(go,go)}}})()`;
const LETTERS = 'https://fonts.googleapis.com/css2?family=Jost:wght@300..600&family=El+Messiri:wght@400..700&family=Noto+Sans+Arabic:wght@400;500;600&display=swap';
const v = Date.now().toString(36);
mkdirSync(OUT + '/' + B + 'a', { recursive: true });
const about = DIR ? `<meta name="description" content="Portfolio of Sahar Sultan, Digital Transformation Specialist in Madinah. Projects in ERP, data, AI, software and IoT."><meta name="theme-color" content="#0a1f47">
<link rel="canonical" href="${HOME}"><meta property="og:type" content="website"><meta property="og:title" content="${say('title')}"><meta property="og:description" content="Projects in ERP, data, AI, software and IoT."><meta property="og:url" content="${HOME}"><meta property="og:image" content="${HOME}assets/cover-snowflake.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">`
  : '<meta name="description" content="Portfolio of Sahar Sultan, Digital Transformation Specialist in Madinah."><meta name="theme-color" content="#0a1f47"><meta name="robots" content="noindex">';
writeFileSync(OUT + '/index.html', `<!DOCTYPE html>
<html lang="${L0}" dir="${L0 === 'ar' ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${say('title')}</title>${about}
<script>${early}</script>
<link rel="icon" href="${B}a/icon.svg" type="image/svg+xml">
<link rel="modulepreload" href="${B}js/main.js?${v}">${['bits', 'ridge', 'flake', 'wool'].map(f => `<link rel="preload" as="fetch" href="${B}a/${f}.webp" crossorigin>`).join('')}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${LETTERS}" media="print" onload="this.onload=null;this.media='all';typed()"><noscript><link rel="stylesheet" href="${LETTERS}"></noscript>
<link rel="stylesheet" href="${B}site.css?${v}"></head>
<body>${body}
<script>tell();typed()</script><script type="module" src="${B}js/main.js?${v}"></script></body></html>
`);
/* most pictures come from the site's own folder; the few that were saved again for this page are already in its own */
for (const f of pics.keys()) { const from = FROM + '/assets/' + f, to = OUT + '/' + B + 'a/' + f; if (!existsSync(from)) { if (!existsSync(to)) throw Error('no picture ' + f); } else if (!existsSync(to) || statSync(to).size !== statSync(from).size) copyFileSync(from, to); }
/* her sign in the tab: dark on a light tab, light on a dark one */
writeFileSync(OUT + '/' + B + 'a/icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${BOX}"><style>${DAY.map((c, i) => `polygon:nth-of-type(${i + 1}){fill:${c};stroke:${c}}`).join('')}@media (prefers-color-scheme:dark){${NIGHT.map((c, i) => `polygon:nth-of-type(${i + 1}){fill:${c};stroke:${c}}`).join('')}}</style><g stroke-width=".3">${ribbon()}</g></svg>`);
if (!DIR) copyFileSync(FROM + '/Sahar_Sultan_CV.pdf', OUT + '/Sahar_Sultan_CV.pdf');
writeFileSync(OUT + '/' + B + 'site.css', readFileSync(new URL('./icons.css', import.meta.url), 'utf8') + readFileSync(new URL('./site.css', import.meta.url), 'utf8'));
console.log('page written,', pics.size, 'pictures,', used.size, 'texts');
