// Writes index.html from js/content.js. Run: node src/build.mjs
import { writeFileSync } from 'node:fs';
import { TEXT } from '../js/content.js';
const V = 5, T = TEXT.en;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const t = (tag, k, c = '') => `<${tag}${c ? ` class="${c}"` : ''} data-t="${k}">${esc(T[k])}</${tag}>`;
const img = (f, k, w, h, c = '') => `<img src="assets/${f}" data-alt="${k}" alt="${esc(T[k])}" width="${w}" height="${h}" loading="lazy" decoding="async"${c ? ` class="${c}"` : ''}>`;
const out = (href, k) => `<a class="btn quiet" href="${href}" target="_blank" rel="noopener" data-t="${k}">${T[k]}</a>`;
const nums = list => `<dl class="nums">${list.map(([k, v]) => `<div>${t('dt', k)}<dd>${v}</dd></div>`).join('')}</dl>`;

const raqeeb = `<div class="phones">${img('raqeeb-falls.webp', 'altFalls', 460, 1020)}${img('raqeeb-home.webp', 'altHome', 716, 1600)}${img('raqeeb-sos.webp', 'altSos', 716, 1600)}</div>`;
const arches = [
  ['raqeeb', 'raqT', 'raqS', 'raqLabel', raqeeb, 'raqDesc', nums([['raqR1', '88%'], ['raqR2', '89%'], ['raqR3', '89%']]), out('https://youtu.be/xKBw1Zz2XBA', 'watchDemo')],
  ['mirage', 'mirT', 'mirS', 'mirLabel', `<div class="figures">${[['mirR1', '1,536'], ['mirR2', '10,752'], ['mirR3', '7']].map(([k, v]) => `<p><b>${v}</b>${t('span', k)}</p>`).join('')}</div>`, 'mirDesc', '', ''],
  ['wafd', 'wafdT', 'wafdS', 'wafdLabel', `<div class="screen">${img('wafd.webp', 'altWafd', 1672, 941)}</div>`, 'wafdDesc', '', ''],
  ['tibyan', 'tibT', 'tibS', 'tibLabel', `<div class="screen">${img('tibyan-cover.webp', 'altTib', 1075, 530)}</div>`, 'tibDesc', '', ''],
  ['zemam', 'zemT', 'zemS', 'zemLabel', `<div class="screen">${img('zemam-ui.webp', 'altZem', 1920, 1200)}</div>`, 'zemam', '', ''],
];
const bars = `<div class="bars" dir="ltr">${[['Macro F1', '95.26%'], ['Critical drift recall', '96.95%'], ['Coverage', '98.53%']].map(([n, v]) => `<div><span>${n}</span><b>${v}</b><i style="--v:${v}"></i></div>`).join('')}${t('p', 'amaTest')}</div>`;
const more = [
  ['amanah', 'amaT', 'amanah', 'amaLabel', bars, out('https://github.com/Saahar2001/Amanah-', 'viewCode')],
  ['tourism', 'tourT', 'tour', 'tourLabel', img('tourism-planner.webp', 'altTour', 1920, 1200), out('https://github.com/Saahar2001/Adaptive-AI-Tourism-Planner', 'viewCode')],
  ['mersal', 'merT', 'mersal', 'merLabel', img('mersal-ui.webp', 'altMer', 1190, 744), ''],
  ['sales', 'salT', 'sales', 'salesLabel', img('sales-dashboard.webp', 'altSal', 1680, 956), ''],
  ['coop', 'coopT', 'coop', 'coopLabel', img('coop-directory.webp', 'altCoop', 1920, 1200), out('https://saahar2001.github.io/', 'openSite')],
];
const jobs = ['factory', 'ibtikar', 'novay', 'nasa', 'takaful', 'scratch', 'basiratk', 'fellow', 'trainer', 'think', 'hash', 'haraka'];
const photos = [['nasa-space-apps-2026.webp', 'm9', 1200, 1600], ['raqeeb-best-project-award.webp', 'm1', 1239, 1152], ['barmajan-second-place.webp', 'm2', 1224, 918], ['raqeeb-makeen-booth.webp', 'm3', 1260, 1008], ['award-second-place.jpeg', 'm4', 900, 1600], ['takaful-award.webp', 'm10', 720, 1280], ['scratch-kids.webp', 'm11', 1600, 900], ['ai-training.jpeg', 'm6', 921, 1152], ['first-class-honors.webp', 'm5', 1800, 1280], ['red-crescent-volunteer.webp', 'm8', 1159, 1228], ['hash-leadership.png', 'm7', 1521, 1076]];
const mark = `<svg class="mark" viewBox="0 0 64 64" aria-hidden="true"><path d="M8 50V31a24 24 0 0 1 48 0v13M17 57V31a15 15 0 0 1 30 0v26"/><path class="sun" d="M32 31v18"/></svg>`;
const social = [['https://www.linkedin.com/in/sahar-sultan-/', 'LinkedIn'], ['https://github.com/Saahar2001', 'GitHub'], ['https://wa.me/966557915079', 'WhatsApp'], ['https://x.com/saharitshk', 'X']];
const field = (id, k, ph, type, ac) => `<label>${t('span', k)}<input type="${type}" id="${id}" required autocomplete="${ac}" data-ph="${ph}" placeholder="${T[ph]}"></label>`;

writeFileSync(new URL('../index.html', import.meta.url), `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${T.title}</title>
<meta name="description" content="Portfolio of Sahar Sultan, Digital Transformation Specialist in Madinah. Projects in ERP, data, AI, software and IoT.">
<meta name="theme-color" content="#eceef6">
<meta property="og:type" content="website">
<meta property="og:title" content="${T.title}">
<meta property="og:description" content="Projects in ERP, data, AI, software and IoT.">
<meta property="og:url" content="https://saahar2001.github.io/Sahar-Portfoilo/">
<meta property="og:image" content="https://saahar2001.github.io/Sahar-Portfoilo/assets/cover.jpg">
<link rel="icon" href="assets/icon.svg?v=${V}" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@300..800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/site.css?v=${V}">
</head>
<body>
<a class="skip" href="#projects" data-t="skip">${T.skip}</a>
<header class="top"><a class="me" href="#home">${mark}${t('span', 'name')}</a>
<nav id="nav"><a href="#projects" data-t="navWork">${T.navWork}</a><a href="#experience" data-t="navExp">${T.navExp}</a><a href="#certificates" data-t="navCerts">${T.navCerts}</a><a href="#contact" data-t="navContact">${T.navContact}</a></nav>
<button type="button" id="lang" lang="ar" data-t="langName">${T.langName}</button>
<button type="button" id="menu" aria-expanded="false" aria-controls="nav" data-t="menu">${T.menu}</button></header>
<main>
<div class="sky" id="home">
<section class="hero"><canvas id="print" aria-hidden="true"></canvas>
<div class="intro">${t('h1', 'name')}${t('p', 'heroLead', 'lead')}<div class="acts"><a class="btn" href="#projects" data-t="seeWork">${T.seeWork}</a><a class="btn quiet" href="Sahar_Sultan_CV.pdf" download data-t="downloadCv">${T.downloadCv}</a></div>${t('p', 'heroName', 'meaning')}</div></section>
<div class="travel" aria-hidden="true"></div>
<div id="projects" class="anchor"></div>
${arches.map(([id, name, claim, label, pic, desc, extra, link], i) => `<article class="arch" id="${id}" style="--i:${i}"><h2 data-t="${name}">${T[name]}</h2><div class="inside"><div class="say">${t('p', claim, 'claim')}${t('p', label, 'credit')}<div class="acts"><button type="button" class="btn" data-open="${id}" data-t="readMore">${T.readMore}</button>${link}</div></div><div class="pic">${pic}</div></div>
<template><h2 data-k="${name}"></h2><p class="credit" data-k="${label}"></p><p data-k="${desc}"></p>${extra.replace(/data-t=/g, 'data-k=')}${pic.replace(/data-t=/g, 'data-k=')}</template></article>`).join('\n')}
</div>
<section class="wrap" id="more">${t('h2', 'workT')}<div class="works">${more.map(([id, name, desc, label, pic, link]) => `<article class="work">${pic.startsWith('<img') ? `<button type="button" class="shot">${pic}</button>` : `<div class="shot">${pic}</div>`}<h3 data-t="${name}">${T[name]}</h3>${t('p', label, 'credit')}${t('p', desc)}${link.replace('btn quiet', 'link')}</article>`).join('\n')}</div></section>
<section class="wrap about" id="about"><div>${t('h2', 'aboutT')}${t('p', 'aboutBody', 'lead')}
<dl class="facts"><div>${t('dt', 'gpaL')}<dd>4.82<small>/5</small></dd></div><div>${t('dt', 'awardsL')}<dd>4</dd></div><div>${t('dt', 'studentsL')}<dd>38</dd></div></dl></div>
<figure><button type="button" class="shot">${img('sgie-gold-medal.webp', 'prizeT', 1400, 2003)}</button><figcaption>${t('b', 'prizeT')}${t('span', 'prizeB')}${t('span', 'prizeL', 'credit')}</figcaption></figure></section>
<section class="wrap" id="experience">${t('h2', 'expT')}<div class="jobs">${jobs.map((j, i) => `<details name="job"${i ? '' : ' open'}><summary>${t('span', j + 'W', 'when')}<span class="role">${t('b', j + 'R')}${t('span', j + 'O')}</span></summary>${t('p', j + 'D')}</details>`).join('\n')}</div></section>
<section class="wrap" id="skills">${t('h2', 'skillT')}<dl class="skills">${[['sk1', 'sk1b'], ['sk2', 'sk2b'], ['sk3', 'sk3b'], ['sk4', 'sk4b'], ['langsV', 'langsL']].map(([a, b]) => `<div>${t('dt', a)}${t('dd', b)}</div>`).join('')}</dl></section>
<section id="moments"><div class="wrap strip-head">${t('h2', 'momT')}<div><button type="button" id="prev">‹</button><button type="button" id="next">›</button></div></div>
<div class="strip" id="strip" tabindex="0">${photos.map(([f, k, w, h]) => `<figure style="--r:${(w / h).toFixed(4)}"><button type="button" class="shot">${img(f, k, w, h)}</button>${t('figcaption', k)}</figure>`).join('')}</div></section>
<section class="wrap" id="certificates">${t('h2', 'certT')}${t('p', 'certBody', 'note')}<ul class="top-certs" id="topCerts"></ul><details class="all"><summary data-t="allCerts">${T.allCerts}</summary><div id="certs"></div></details></section>
</main>
<section class="end" id="contact"><div class="wrap">${t('h2', 'conT')}${t('p', 'contactBody', 'lead')}
<div class="end-grid"><div><a class="mail" href="mailto:saharismail2001@gmail.com" dir="ltr">saharismail2001<wbr>@gmail.com</a><ul class="social">${social.map(([h, n]) => `<li><a href="${h}" target="_blank" rel="noopener">${n}</a></li>`).join('')}<li><a href="Sahar_Sultan_CV.pdf" download data-t="downloadCv">${T.downloadCv}</a></li></ul></div>
<form id="form"><div class="two">${field('fName', 'formName', 'formNamePh', 'text', 'name')}${field('fEmail', 'formEmail', 'formEmailPh', 'email', 'email')}</div>${field('fSubject', 'formSubject', 'formSubjectPh', 'text', 'off')}<label>${t('span', 'formMessage')}<textarea id="fMessage" rows="4" required data-ph="formMessagePh" placeholder="${T.formMessagePh}"></textarea></label><button class="btn" type="submit" data-t="sendEmail">${T.sendEmail}</button></form></div>
<footer>${mark}<span>© 2026 Sahar Sultan</span></footer></div></section>
<dialog id="view"><button type="button" id="close">×</button><div id="body"></div></dialog>
<div class="ring" aria-hidden="true"></div>
<script type="module" src="js/app.js?v=${V}"></script>
</body></html>
`);
console.log('index.html written');
