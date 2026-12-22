// Writes index.html from js/content.js. Run: node src/build.mjs
import { writeFileSync } from 'node:fs';
import { TEXT } from '../js/content.js';
const V = 11, T = TEXT.en;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const t = (tag, k, c = '') => `<${tag}${c ? ` class="${c}"` : ''} data-t="${k}">${esc(T[k])}</${tag}>`;
const img = (f, k, w, h, c = '') => `<img src="assets/${f}" data-alt="${k}" alt="${esc(T[k])}" width="${w}" height="${h}" loading="lazy" decoding="async"${c ? ` class="${c}"` : ''}>`;
const out = (href, k) => `<a class="btn ghost" href="${href}" target="_blank" rel="noopener" data-t="${k}">${T[k]}</a>`;
const nums = list => `<dl class="nums">${list.map(([k, v]) => `<div><dd>${v}</dd>${t('dt', k)}</div>`).join('')}</dl>`;
const tags = list => `<ul class="tags">${list.map(k => t('li', k)).join('')}</ul>`;
// A picture that opens large when pressed. Pictures keep their own shape and are never cropped.
const shot = (f, k, w, h, c = '') => `<button type="button" class="shot${c ? ' ' + c : ''}" style="--r:${(w / h).toFixed(4)}">${img(f, k, w, h)}</button>`;
const fig = (f, k, w, h, cap) => `<figure style="--r:${(w / h).toFixed(4)}">${shot(f, k, w, h)}<figcaption>${cap}</figcaption></figure>`;

const SPK = 'M0-10C1.1-3.2 3.2-1.1 10 0 3.2 1.1 1.1 3.2 0 10-1.1 3.2-3.2 1.1-10 0-3.2-1.1-1.1-3.2 0-10Z';
const spark = (c = 'spk') => `<svg class="${c}" viewBox="-10 -10 20 20" aria-hidden="true"><path d="${SPK}"/></svg>`;
// Her mark: the letter S in a ring, as in her profile picture.
const mark = `<span class="mark" aria-hidden="true">S</span>`;
const body = 'M0-132C24-100 30-52 30 4L30 56L-30 56L-30 4C-30-52-24-100 0-132Z';
const rocket = `<svg class="rocket" viewBox="-70 -140 140 360" aria-hidden="true"><defs>
<linearGradient id="rk-tr" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="rk-bd" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#cfe2f5"/></linearGradient>
<linearGradient id="rk-dk" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#143b76"/><stop offset="1" stop-color="#3273bd"/></linearGradient>
<linearGradient id="rk-wn" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#b9daf5"/><stop offset="1" stop-color="#5f9fdc"/></linearGradient>
<clipPath id="rk-bc"><path d="${body}"/></clipPath></defs>
<path class="trail" d="M-11 64L11 64L30 218L-30 218Z" fill="url(#rk-tr)"/>
<path d="M-30 2C-54 20-62 56-58 92L-30 58Z" fill="url(#rk-dk)"/><path d="M30 2C54 20 62 56 58 92L30 58Z" fill="url(#rk-dk)"/>
<path d="M-18 56L18 56L13 70L-13 70Z" fill="#143b76"/>
<path d="${body}" fill="url(#rk-bd)" stroke="#1d4f93" stroke-opacity=".5" stroke-width="1.4"/>
<rect x="-40" y="-134" width="80" height="58" fill="url(#rk-dk)" clip-path="url(#rk-bc)"/><rect x="-40" y="-70" width="80" height="6" fill="#6ea8e0" clip-path="url(#rk-bc)"/>
<circle cy="-30" r="14.5" fill="#143b76"/><circle cy="-30" r="9.8" fill="url(#rk-wn)"/>
<path d="M0 12C5.5 30 5.5 64 0 88C-5.5 64-5.5 30 0 12Z" fill="url(#rk-dk)"/></svg>`;

// Awards: two rows of whole pictures. file, alt key, width, height, title key, by key
const awards = [
  [['sgie-gold-medal.webp', 'aw1T', 1400, 2003, 'aw1T', 'aw1B'], ['raqeeb-award.webp', 'aw2T', 1291, 1600, 'aw2T', 'aw2B'], ['zemam-award.webp', 'aw3T', 1600, 1200, 'aw3T', 'aw3B'], ['tibyan-award.webp', 'aw4T', 1200, 1600, 'aw4T', 'aw4B']],
  [['first-class-honors.webp', 'aw5T', 1800, 1280, 'aw5T', 'aw5B'], ['takaful-award.webp', 'aw6T', 720, 1280, 'aw6T', 'aw6B'], ['amanah-certificate.webp', 'aw7T', 1600, 1095, 'aw7T', 'aw7B'], ['hash-leadership.png', 'aw8T', 1521, 1076, 'aw8T', 'aw8B']],
];
// Selected projects: id, name, claim, label, description, main picture (file, alt, w, h, frame), more pictures, numbers, tags, link
const feat = [
  ['raqeeb', 'raqT', 'raqS', 'raqLabel', 'raqDesc', ['raqeeb-screens.webp', 'altRaqAll', 2000, 1500, 'plain'], [['raqeeb-makeen-booth.webp', 'm3', 1260, 1008], ['raqeeb-award.webp', 'aw2T', 1291, 1600]], [['raqR1', '88%'], ['raqR2', '89%'], ['raqR3', '89%']], ['tAI', 'tIoT', 'tEEG', 'tMobile'], out('https://youtu.be/xKBw1Zz2XBA', 'watchDemo')],
  ['mirage', 'mirT', 'mirS', 'mirLabel', 'mirDesc', ['mirage-slide.webp', 'altMirage', 828, 464, 'lap'], [], [['mirR1', '1,536'], ['mirR2', '10,752'], ['mirR3', '7']], ['tResearch', 'tAgents', 'tBench'], ''],
  ['wafd', 'wafdT', 'wafdS', 'wafdLabel', 'wafdDesc', ['wafd.webp', 'altWafd', 1672, 941, 'lap'], [], [], ['tAgents', 'tSim'], ''],
  ['tibyan', 'tibT', 'tibS', 'tibLabel', 'tibDesc', ['tibyan-cover.webp', 'altTib', 1075, 530, 'lap'], [['tibyan-award.webp', 'aw4B', 1200, 1600], ['tibyan.webp', 'altTibFlow', 1024, 1536]], [], ['tAssist', 'tAr'], ''],
  ['zemam', 'zemT', 'zemS', 'zemLabel', 'zemam', ['zemam-ui.webp', 'altZem', 1920, 1200, 'lap'], [['zemam-award.webp', 'aw3B', 1600, 1200]], [], ['tGPS', 'tPhoto', 'tDash'], ''],
];
const bars = `<div class="bars" dir="ltr">${[['Macro F1', '95.26%'], ['Critical drift recall', '96.95%'], ['Coverage', '98.53%']].map(([n, v]) => `<div><span>${n}</span><b>${v}</b><i style="--v:${v}"></i></div>`).join('')}${t('p', 'amaTest')}</div>`;
const more = [
  ['showT', 'showroom', 'showLabel', ['showroom-dashboard.webp', 'altShow', 1920, 1200], out('https://saahar2001.github.io/showroom-sales-analytics/', 'openDash') + out('https://github.com/Saahar2001/showroom-sales-analytics', 'viewCode'), 'big'],
  ['odooT', 'odooMod', 'odooLabel', ['odoo-showroom-crm.webp', 'altOdoo', 1920, 1200], out('https://github.com/Saahar2001/odoo-showroom-crm', 'viewCode') + `<a class="btn ghost" href="data-odoo/" data-t="dataPage">${T.dataPage}</a>`, 'big'],
  ['amaT', 'amanah', 'amaLabel', null, out('https://github.com/Saahar2001/Amanah-', 'viewCode'), ''],
  ['tourT', 'tour', 'tourLabel', ['tourism-planner.webp', 'altTour', 1920, 1200], out('https://github.com/Saahar2001/Adaptive-AI-Tourism-Planner', 'viewCode'), ''],
  ['merT', 'mersal', 'merLabel', ['mersal-ui.webp', 'altMer', 1190, 744], '', ''],
  ['salT', 'sales', 'salesLabel', ['sales-dashboard.webp', 'altSal', 1680, 956], '', ''],
  ['coopT', 'coop', 'coopLabel', ['coop-directory.webp', 'altCoop', 1920, 1200], out('https://saahar2001.github.io/', 'openSite'), ''],
];
// Experience: key, then a picture when there is one
const jobs = [['factory'], ['ibtikar'], ['novay'], ['nasa', 'nasa-sign.webp', 'm12', 900, 1600], ['takaful', 'takaful-session.webp', 'm13', 900, 1600], ['scratch', 'scratch-kids.webp', 'm11', 1600, 900], ['basiratk'], ['fellow', 'mirage-slide.webp', 'altMirage', 828, 464], ['trainer', 'ai-training.jpeg', 'm6', 921, 1152], ['think', 'thinksync-gift.webp', 'm15', 960, 948], ['hash', 'hash-leadership.png', 'm7', 1521, 1076], ['haraka']];
const wall = [
  [['nasa-space-apps-2026.webp', 'm9', 1200, 1600], ['nasa-sign.webp', 'm12', 900, 1600], ['raqeeb-makeen-booth.webp', 'm3', 1260, 1008], ['scratch-kids.webp', 'm11', 1600, 900]],
  [['scratch-room.webp', 'm14', 900, 1600], ['takaful-session.webp', 'm13', 900, 1600], ['wesal.webp', 'm16', 720, 1280], ['thinksync-gift.webp', 'm15', 960, 948], ['red-crescent-volunteer.webp', 'm8', 1159, 1228], ['ai-training.jpeg', 'm6', 921, 1152]],
];
const social = [['https://www.linkedin.com/in/sahar-sultan-/', 'LinkedIn'], ['https://github.com/Saahar2001', 'GitHub'], ['https://wa.me/966557915079', 'WhatsApp'], ['https://x.com/saharitshk', 'X']];
const field = (id, k, ph, type, ac) => `<label>${t('span', k)}<input type="${type}" id="${id}" required autocomplete="${ac}" data-ph="${ph}" placeholder="${T[ph]}"></label>`;
const frame = ([f, k, w, h, kind]) => kind === 'lap' ? `<div class="lap">${shot(f, k, w, h)}</div>` : shot(f, k, w, h, 'soft');

writeFileSync(new URL('../index.html', import.meta.url), `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${T.title}</title>
<meta name="description" content="Portfolio of Sahar Sultan, Digital Transformation Specialist in Madinah. Projects in ERP, data, AI, software and IoT.">
<meta name="theme-color" content="#6a9fd8">
<meta property="og:type" content="website">
<meta property="og:title" content="${T.title}">
<meta property="og:description" content="Projects in ERP, data, AI, software and IoT.">
<meta property="og:url" content="https://saahar2001.github.io/Sahar-Portfoilo/">
<meta property="og:image" content="https://saahar2001.github.io/Sahar-Portfoilo/assets/cover.jpg">
<link rel="icon" href="assets/icon.svg?v=${V}" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Jost:wght@300..600&family=Markazi+Text:wght@400..700&family=Noto+Sans+Arabic:wght@400;500;600&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display&text=S&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
<link rel="preload" as="image" href="assets/scene/day.webp" fetchpriority="high">
<link rel="stylesheet" href="css/site.css?v=${V}">
</head>
<body>
<a class="skip" href="#projects" data-t="skip">${T.skip}</a>
<header class="top"><a class="me" href="#home">${mark}${t('span', 'name')}</a>
<nav id="nav"><a href="#awards" data-t="navAwards">${T.navAwards}</a><a href="#projects" data-t="navWork">${T.navWork}</a><a href="#experience" data-t="navExp">${T.navExp}</a><a href="#certificates" data-t="navCerts">${T.navCerts}</a><a href="Sahar_Sultan_CV.pdf" download data-t="navCv">${T.navCv}</a><a class="cta" href="#contact" data-t="navContact">${T.navContact}</a></nav>
<div class="tools"><button type="button" id="lang" lang="ar" data-t="langName">${T.langName}</button><button type="button" id="menu" aria-expanded="false" aria-controls="nav" data-t="menu">${T.menu}</button></div></header>
<main>
<section class="hero" id="home">
<div class="scene" aria-hidden="true"><img class="land" src="assets/scene/day.webp" alt="" width="2560" height="1333" fetchpriority="high"><img class="planet" src="assets/scene/planet.webp" alt="" width="900" height="539">${rocket}</div>
<div class="wrap"><div class="intro">${t('p', 'role', 'role')}<h1 data-t="name">${T.name}</h1><div class="rule"><i></i>${spark()}<i></i></div>${t('p', 'heroA', 'say')}${t('p', 'heroB', 'sub')}
<div class="acts"><a class="btn" href="#projects" data-t="selT">${T.selT}</a><a class="btn ghost" href="Sahar_Sultan_CV.pdf" download data-t="downloadCv">${T.downloadCv}</a></div></div></div>
</section>
<section class="wrap awards" id="awards"><div class="head">${t('h2', 'awT')}${t('p', 'awLead', 'lead')}</div>
${awards.map(row => `<div class="jrow">${row.map(([f, k, w, h, a, b]) => fig(f, k, w, h, t('b', a) + t('span', b))).join('')}</div>`).join('\n')}</section>
<section class="feat" id="projects"><div class="wrap"><div class="head">${t('h2', 'selT')}</div>
${feat.map(([id, name, claim, label, desc, main, extra, n, tg, link], i) => `<article class="pj" id="${id}"><div class="words"><span class="no" aria-hidden="true">0${i + 1}</span><p class="credit">${spark()}<span data-t="${label}">${esc(T[label])}</span></p>${t('h3', name, id === 'mirage' ? 'latin' : '')}${t('p', claim, 'claim')}${t('p', desc)}${n.length ? nums(n) : ''}${tags(tg)}${link ? `<div class="pacts">${link}</div>` : ''}</div>
<div class="vis">${frame(main)}${extra.length ? `<div class="thumbs">${extra.map(a => shot(...a)).join('')}</div>` : ''}</div></article>`).join('\n')}
</div></section>
<section class="wrap" id="more"><div class="head">${t('h2', 'workT')}</div><div class="grid">${more.map(([name, desc, label, pic, link, c]) => `<article class="work${c ? ' ' + c : ''}"><div class="win"><i></i>${pic ? shot(...pic) : bars}</div><div class="txt">${t('p', label, 'credit')}<h3 data-t="${name}">${T[name]}</h3>${t('p', desc)}${link ? `<div class="pacts">${link}</div>` : ''}</div></article>`).join('\n')}</div></section>
<section class="band" id="about"><div class="wrap about"><div>${t('p', 'aboutLabel', 'credit')}${t('h2', 'aboutT')}${t('p', 'aboutBody', 'lead')}</div>
<dl class="facts"><div><dd>4.82<small>/5</small></dd>${t('dt', 'gpaL')}</div><div><dd>4</dd>${t('dt', 'awardsL')}</div><div><dd>38</dd>${t('dt', 'studentsL')}</div></dl></div></section>
<section class="wrap" id="experience"><div class="head">${t('h2', 'expT')}</div><ol class="jobs">${jobs.map(([j, f, k, w, h]) => `<li${f ? ' class="pic"' : ''}>${t('span', j + 'W', 'when')}<div class="job">${t('b', j + 'R')}${t('span', j + 'O')}${t('p', j + 'D')}</div>${f ? shot(f, k, w, h) : ''}</li>`).join('\n')}</ol></section>
<section class="wrap wall" id="moments"><div class="head">${t('h2', 'momT2')}</div>
${wall.map(row => `<div class="jrow">${row.map(([f, k, w, h]) => fig(f, k, w, h, t('span', k))).join('')}</div>`).join('\n')}</section>
<section class="wrap" id="skills"><div class="head">${t('h2', 'skillT')}</div><dl class="skills">${[['sk1', 'sk1b'], ['sk2', 'sk2b'], ['sk3', 'sk3b'], ['sk4', 'sk4b'], ['langsV', 'langsL']].map(([a, b]) => `<div>${t('dt', a)}${t('dd', b)}</div>`).join('')}</dl></section>
<section class="wrap" id="certificates"><div class="head">${t('h2', 'certT')}${t('p', 'certBody', 'lead')}</div><ul class="top-certs" id="topCerts"></ul><details class="all"><summary data-t="allCerts">${T.allCerts}</summary><div id="certs"></div></details></section>
</main>
<section class="end" id="contact"><img class="land" src="assets/scene/night.webp" alt="" width="2560" height="1156" loading="lazy" aria-hidden="true"><img class="planet" src="assets/scene/planet.webp" alt="" width="900" height="539" loading="lazy" aria-hidden="true">
<div class="wrap">${t('h2', 'conT')}${t('p', 'contactBody', 'lead')}
<div class="card"><div class="end-grid"><div><a class="mail" href="mailto:saharismail2001@gmail.com" dir="ltr">saharismail2001<wbr>@gmail.com</a><ul class="social">${social.map(([h, n]) => `<li><a href="${h}" target="_blank" rel="noopener">${n}</a></li>`).join('')}<li><a href="Sahar_Sultan_CV.pdf" download data-t="downloadCv">${T.downloadCv}</a></li></ul></div>
<form id="form"><div class="two">${field('fName', 'formName', 'formNamePh', 'text', 'name')}${field('fEmail', 'formEmail', 'formEmailPh', 'email', 'email')}</div>${field('fSubject', 'formSubject', 'formSubjectPh', 'text', 'off')}<label>${t('span', 'formMessage')}<textarea id="fMessage" rows="4" required data-ph="formMessagePh" placeholder="${T.formMessagePh}"></textarea></label><button class="btn" type="submit" data-t="sendEmail">${T.sendEmail}</button></form></div></div></div>
<footer><div class="wrap">${mark}${t('span', 'name')}${t('span', 'role')}<span>© 2026</span></div></footer></section>
<dialog id="view"><button type="button" id="close">×</button><div id="body"></div></dialog>
<script type="module" src="js/app.js?v=${V}"></script>
</body></html>
`);
writeFileSync(new URL('../assets/icon.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a9fd8"/><stop offset="1" stop-color="#dcecf9"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#a)"/><circle cx="32" cy="32" r="23" fill="#fff"/><text x="32" y="46" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-size="40" fill="#143b76">S</text></svg>\n`);
console.log('index.html written');
