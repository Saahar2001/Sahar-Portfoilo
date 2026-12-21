// Writes index.html from js/content.js. Run: node src/build.mjs
import { writeFileSync } from 'node:fs';
import { TEXT } from '../js/content.js';
const V = 10, T = TEXT.en;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const t = (tag, k, c = '') => `<${tag}${c ? ` class="${c}"` : ''} data-t="${k}">${esc(T[k])}</${tag}>`;
const img = (f, k, w, h, c = '') => `<img src="assets/${f}" data-alt="${k}" alt="${esc(T[k])}" width="${w}" height="${h}" loading="lazy" decoding="async"${c ? ` class="${c}"` : ''}>`;
const now = h => h.replace(/ loading="lazy"/g, '');
const out = (href, k) => `<a class="btn ghost" href="${href}" target="_blank" rel="noopener" data-t="${k}">${T[k]}</a>`;
const nums = (list, c = 'nums') => `<dl class="${c}">${list.map(([k, v]) => `<div>${t('dt', k)}<dd>${v}</dd></div>`).join('')}</dl>`;

// The mark: a snow crystal drawn like a constellation, with one small moon in orbit.
const at = (r, a) => [r * Math.cos(a * Math.PI / 180), r * Math.sin(a * Math.PI / 180)], xy = p => p.map(v => +v.toFixed(1)).join(' ');
function crystal() {
  let arms = '', hex = '', nodes = ''; const dot = (p, r, c = '') => { nodes += `<circle cx="${+p[0].toFixed(1)}" cy="${+p[1].toFixed(1)}" r="${r}"${c ? ` class="${c}"` : ''} style="--d:${(nodes.length % 7) * .6}s"/>`; };
  for (let i = 0; i < 6; i++) {
    const a = -90 + i * 60; arms += `M${xy(at(26, a))}L${xy(at(176, a))}`; hex += `${i ? 'L' : 'M'}${xy(at(78, a))}`; dot(at(176, a), 5, 'tip'); dot(at(78, a), 2.8);
    for (const [r, len] of [[78, 54], [124, 36], [154, 18]]) for (const s of [-60, 60]) { const [x, y] = at(r, a), [dx, dy] = at(len, a + s); arms += `M${xy([x, y])}L${xy([x + dx, y + dy])}`; if (len > 20) dot([x + dx, y + dy], len > 40 ? 3.4 : 2.6); }
  }
  return `<svg class="crystal" viewBox="-200 -200 400 400" aria-hidden="true"><circle class="orbit" r="191"/><path class="hex" d="${hex}Z"/><path class="arms" pathLength="1" d="${arms}"/>${nodes}<path class="core" d="M0-17Q2.6-2.6 17 0 2.6 2.6 0 17-2.6 2.6-17 0-2.6-2.6 0-17Z"/><g class="sat"><circle cx="191" r="6"/></g></svg>`;
}
const mark = `<svg class="mark" viewBox="-32 -32 64 64" aria-hidden="true"><path d="M0-25V25M-21.7-12.5 21.7 12.5M-21.7 12.5 21.7-12.5M-7-18 0-12 7-18M-7 18 0 12 7 18M-19.1-2.9-10.4-6 -12.1-15.1M19.1 2.9 10.4 6 12.1 15.1M-12.1 15.1-10.4 6-19.1 2.9M12.1-15.1 10.4-6 19.1-2.9"/><circle class="sun" r="3.6"/></svg>`;

// The wheel: a star chart dial. It carries her six fields first, then the project numbers.
const dial = (() => {
  let ticks = '', rays = '';
  for (let i = 0; i < 120; i++) ticks += `M${xy(at(i % 5 ? 457 : 445, i * 3))}L${xy(at(470, i * 3))}`;
  for (let i = 0; i < 12; i++) rays += `M${xy(at(222, i * 30 + 15))}L${xy(at(390, i * 30 + 15))}`;
  return `<svg class="dial" viewBox="-500 -500 1000 1000" aria-hidden="true"><g class="turn"><circle class="draw" pathLength="1" r="470"/><path class="ticks" d="${ticks}"/><circle class="draw" pathLength="1" r="396"/><circle class="dash" r="300"/><path class="rays" d="${rays}"/><circle class="draw" pathLength="1" r="214"/></g></svg>`;
})();

const raqeebPhones = [['raqeeb-falls.webp', 'altFalls', 460, 1020], ['raqeeb-home.webp', 'altHome', 716, 1600], ['raqeeb-sos.webp', 'altSos', 716, 1600]].map(a => img(...a)).join('');
const mirage = [['mirR1', '1,536'], ['mirR2', '10,752'], ['mirR3', '7']];
const shot = (f, k, w, h) => [`<div class="fit">${img(f, k, w, h)}</div>`, `<div class="screen">${img(f, k, w, h)}</div>`];
// id, name, claim, label, look, picture on the card, description, numbers and picture in the details window, extra link
const cards = [
  ['raqeeb', 'raqT', 'raqS', 'raqLabel', '', `<div class="fit phones">${raqeebPhones}</div>`, 'raqDesc', nums([['raqR1', '88%'], ['raqR2', '89%'], ['raqR3', '89%']]) + `<div class="phones">${raqeebPhones}</div>`, out('https://youtu.be/xKBw1Zz2XBA', 'watchDemo')],
  ['mirage', 'mirT', 'mirS', 'mirLabel', '', `<div class="fit">${nums(mirage, 'big3')}</div>`, 'mirDesc', nums(mirage), ''],
  ['wafd', 'wafdT', 'wafdS', 'wafdLabel', '', ...(([a, b]) => [a, 'wafdDesc', b])(shot('wafd.webp', 'altWafd', 1672, 941)), ''],
  ['tibyan', 'tibT', 'tibS', 'tibLabel', 'lt', ...(([a, b]) => [a, 'tibDesc', b])(shot('tibyan-cover.webp', 'altTib', 1075, 530)), ''],
  ['zemam', 'zemT', 'zemS', 'zemLabel', 'lt', ...(([a, b]) => [a, 'zemam', b])(shot('zemam-ui.webp', 'altZem', 1920, 1200)), ''],
];
const bars = `<div class="bars" dir="ltr">${[['Macro F1', '95.26%'], ['Critical drift recall', '96.95%'], ['Coverage', '98.53%']].map(([n, v]) => `<div><span>${n}</span><b>${v}</b><i style="--v:${v}"></i></div>`).join('')}${t('p', 'amaTest')}</div>`;
const more = [
  ['showroom', 'showT', 'showroom', 'showLabel', img('showroom-dashboard.webp', 'altShow', 1920, 1200), out('https://saahar2001.github.io/showroom-sales-analytics/', 'openDash') + out('https://github.com/Saahar2001/showroom-sales-analytics', 'viewCode')],
  ['odoo', 'odooT', 'odooMod', 'odooLabel', img('odoo-showroom-crm.webp', 'altOdoo', 1920, 1200), out('https://github.com/Saahar2001/odoo-showroom-crm', 'viewCode')],
  ['amanah', 'amaT', 'amanah', 'amaLabel', bars, out('https://github.com/Saahar2001/Amanah-', 'viewCode')],
  ['tourism', 'tourT', 'tour', 'tourLabel', img('tourism-planner.webp', 'altTour', 1920, 1200), out('https://github.com/Saahar2001/Adaptive-AI-Tourism-Planner', 'viewCode')],
  ['mersal', 'merT', 'mersal', 'merLabel', img('mersal-ui.webp', 'altMer', 1190, 744), ''],
  ['sales', 'salT', 'sales', 'salesLabel', img('sales-dashboard.webp', 'altSal', 1680, 956), ''],
  ['coop', 'coopT', 'coop', 'coopLabel', img('coop-directory.webp', 'altCoop', 1920, 1200), out('https://saahar2001.github.io/', 'openSite')],
];
const jobs = ['factory', 'ibtikar', 'novay', 'nasa', 'takaful', 'scratch', 'basiratk', 'fellow', 'trainer', 'think', 'hash', 'haraka'];
const photos = [['nasa-space-apps-2026.webp', 'm9', 1200, 1600], ['raqeeb-best-project-award.webp', 'm1', 1239, 1152], ['barmajan-second-place.webp', 'm2', 1224, 918], ['raqeeb-makeen-booth.webp', 'm3', 1260, 1008], ['award-second-place.jpeg', 'm4', 900, 1600], ['takaful-award.webp', 'm10', 720, 1280], ['scratch-kids.webp', 'm11', 1600, 900], ['ai-training.jpeg', 'm6', 921, 1152], ['first-class-honors.webp', 'm5', 1800, 1280], ['red-crescent-volunteer.webp', 'm8', 1159, 1228], ['hash-leadership.png', 'm7', 1521, 1076]];
const social = [['https://www.linkedin.com/in/sahar-sultan-/', 'LinkedIn'], ['https://github.com/Saahar2001', 'GitHub'], ['https://wa.me/966557915079', 'WhatsApp'], ['https://x.com/saharitshk', 'X']];
const field = (id, k, ph, type, ac) => `<label>${t('span', k)}<input type="${type}" id="${id}" required autocomplete="${ac}" data-ph="${ph}" placeholder="${T[ph]}"></label>`;

writeFileSync(new URL('../index.html', import.meta.url), `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${T.title}</title>
<meta name="description" content="Portfolio of Sahar Sultan, Digital Transformation Specialist in Madinah. Projects in ERP, data, AI, software and IoT.">
<meta name="theme-color" content="#060d1f">
<meta property="og:type" content="website">
<meta property="og:title" content="${T.title}">
<meta property="og:description" content="Projects in ERP, data, AI, software and IoT.">
<meta property="og:url" content="https://saahar2001.github.io/Sahar-Portfoilo/">
<meta property="og:image" content="https://saahar2001.github.io/Sahar-Portfoilo/assets/cover.jpg">
<link rel="icon" href="assets/icon.svg?v=${V}" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..500&family=Instrument+Sans:wght@400;500;600&family=Markazi+Text:wght@400..700&family=Noto+Sans+Arabic:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/site.css?v=${V}">
</head>
<body>
<a class="skip" href="#projects" data-t="skip">${T.skip}</a>
<div class="sky" aria-hidden="true"><canvas id="sky"></canvas></div>
<header class="top"><a class="me" href="#home">${mark}${t('span', 'name')}</a>
<nav id="nav"><a href="#projects" data-t="navWork">${T.navWork}</a><a href="#experience" data-t="navExp">${T.navExp}</a><a href="#certificates" data-t="navCerts">${T.navCerts}</a><a href="Sahar_Sultan_CV.pdf" download data-t="navCv">${T.navCv}</a><a class="cta" href="#contact" data-t="navContact">${T.navContact}</a></nav>
<div class="tools"><button type="button" id="lang" lang="ar" data-t="langName">${T.langName}</button><button type="button" id="menu" aria-expanded="false" aria-controls="nav" data-t="menu">${T.menu}</button></div></header>
<main>
<section class="stage" id="home"><div class="pin">
<div class="wheel" id="wheel">${dial}${crystal()}<ul class="fields" aria-hidden="true">${[1, 2, 3, 4, 5, 6].map(i => `<li style="--i:${i - 1}" data-t="f${i}">${T['f' + i]}</li>`).join('')}</ul><i class="needle" aria-hidden="true"></i>
<nav class="marks" data-al="selT" aria-label="${T.selT}">${cards.map(([id, name], n) => `<a href="#${id}" style="--i:${n}" data-al="${name}" aria-label="${T[name]}"><b>0${n + 1}</b></a>`).join('')}</nav></div>
<div class="intro">${t('p', 'role', 'role')}<h1><span class="ln"><span data-t="first">${T.first}</span></span> <span class="ln"><span data-t="last">${T.last}</span></span></h1>${t('p', 'heroA', 'say')}${t('p', 'heroB', 'sub')}
<div class="acts"><a class="btn" href="#projects" data-t="selT">${T.selT}</a><a class="btn ghost" href="Sahar_Sultan_CV.pdf" download data-t="downloadCv">${T.downloadCv}</a></div></div>
<div class="works" id="projects">${t('h2', 'selT', 'label')}
${cards.map(([id, name, claim, label, look, vis, desc, extra, link], n) => `<article class="pj ${id}" id="${id}" data-p="${id}" style="--i:${n}"><div class="words">${t('p', label, 'credit')}${t('h3', name)}${t('p', claim, 'claim')}<div class="pacts"><button type="button" class="btn" data-open="${id}" data-t="readMore">${T.readMore}</button>${link}</div></div>
<div class="plate" data-open="${id}">${now(vis)}</div>
<template><h2 data-k="${name}"></h2><p class="credit" data-k="${label}"></p><p data-k="${desc}"></p>${extra.replace(/data-t=/g, 'data-k=')}</template></article>`).join('\n')}
</div>
<a class="cue" href="#projects" data-t="scroll">${T.scroll}</a></div></section>
<section class="sahar"><div class="hold"><p class="verse" data-t="heroName" data-split>${T.heroName}</p></div></section>
<div class="day">
<section class="wrap" id="more">${t('h2', 'workT')}<div class="works-more">${more.map(([id, name, desc, label, pic, link]) => `<article class="work">${pic.startsWith('<img') ? `<button type="button" class="shot">${pic}</button>` : `<div class="shot">${pic}</div>`}<h3 data-t="${name}">${T[name]}</h3>${t('p', label, 'credit')}${t('p', desc)}${link.replace('btn quiet', 'link')}</article>`).join('\n')}</div></section>
<section class="wrap about" id="about"><div>${t('h2', 'aboutT')}${t('p', 'aboutBody', 'lead')}
<dl class="facts"><div>${t('dt', 'gpaL')}<dd>4.82<small>/5</small></dd></div><div>${t('dt', 'awardsL')}<dd>4</dd></div><div>${t('dt', 'studentsL')}<dd>38</dd></div></dl></div>
<figure><button type="button" class="shot">${img('sgie-gold-medal.webp', 'prizeT', 1400, 2003)}</button><figcaption>${t('b', 'prizeT')}${t('span', 'prizeB')}${t('span', 'prizeL', 'credit')}</figcaption></figure></section>
<section class="wrap" id="experience">${t('h2', 'expT')}<div class="jobs">${jobs.map((j, i) => `<details name="job"${i ? '' : ' open'}><summary>${t('span', j + 'W', 'when')}<span class="role">${t('b', j + 'R')}${t('span', j + 'O')}</span></summary>${t('p', j + 'D')}</details>`).join('\n')}</div></section>
<section class="wrap" id="skills">${t('h2', 'skillT')}<dl class="skills">${[['sk1', 'sk1b'], ['sk2', 'sk2b'], ['sk3', 'sk3b'], ['sk4', 'sk4b'], ['langsV', 'langsL']].map(([a, b]) => `<div>${t('dt', a)}${t('dd', b)}</div>`).join('')}</dl></section>
<section id="moments"><div class="wrap strip-head">${t('h2', 'momT')}<div><button type="button" id="prev">‹</button><button type="button" id="next">›</button></div></div>
<div class="strip" id="strip" tabindex="0">${photos.map(([f, k, w, h]) => `<figure style="--r:${(w / h).toFixed(4)}"><button type="button" class="shot">${img(f, k, w, h)}</button>${t('figcaption', k)}</figure>`).join('')}</div></section>
<section class="wrap" id="certificates">${t('h2', 'certT')}${t('p', 'certBody', 'note')}<ul class="top-certs" id="topCerts"></ul><details class="all"><summary data-t="allCerts">${T.allCerts}</summary><div id="certs"></div></details></section>
</div>
</main>
<section class="end" id="contact"><div class="sun" aria-hidden="true"></div>${crystal()}<div class="wrap">${t('h2', 'conT')}${t('p', 'contactBody', 'lead')}
<div class="card"><div class="end-grid"><div><a class="mail" href="mailto:saharismail2001@gmail.com" dir="ltr">saharismail2001<wbr>@gmail.com</a><ul class="social">${social.map(([h, n]) => `<li><a href="${h}" target="_blank" rel="noopener">${n}</a></li>`).join('')}<li><a href="Sahar_Sultan_CV.pdf" download data-t="downloadCv">${T.downloadCv}</a></li></ul></div>
<form id="form"><div class="two">${field('fName', 'formName', 'formNamePh', 'text', 'name')}${field('fEmail', 'formEmail', 'formEmailPh', 'email', 'email')}</div>${field('fSubject', 'formSubject', 'formSubjectPh', 'text', 'off')}<label>${t('span', 'formMessage')}<textarea id="fMessage" rows="4" required data-ph="formMessagePh" placeholder="${T.formMessagePh}"></textarea></label><button class="btn" type="submit" data-t="sendEmail">${T.sendEmail}</button></form></div></div></div>
<footer><div class="wrap">${mark}${t('span', 'name')}${t('span', 'role')}<span>© 2026</span></div></footer></section>
<dialog id="view"><button type="button" id="close">×</button><div id="body"></div></dialog>
<script type="module" src="js/app.js?v=${V}"></script>
</body></html>
`);
writeFileSync(new URL('../assets/icon.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-32 -32 64 64"><rect x="-32" y="-32" width="64" height="64" rx="14" fill="#060d1f"/><g fill="none" stroke="#e6f1fa" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${mark.match(/<path[^>]+>/)[0]}</g><circle r="4" fill="#f2d8a2"/></svg>\n`);
console.log('index.html written');
