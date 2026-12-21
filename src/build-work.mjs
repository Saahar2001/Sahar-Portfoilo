// node src/build-work.mjs  ->  data-odoo/index.html
// One page for the two personal projects: the showroom sales analysis and the Odoo module.
// Arabic comes first, English is on the button. The page stays still on purpose: no moving background.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const V = 1;
const page = 'https://saahar2001.github.io/Sahar-Portfoilo/data-odoo/';
const dash = 'https://saahar2001.github.io/showroom-sales-analytics/';
const repo1 = 'https://github.com/Saahar2001/showroom-sales-analytics';
const repo2 = 'https://github.com/Saahar2001/odoo-showroom-crm';
const excel = repo1 + '/raw/main/reports/Showroom_Management_Report.xlsx';

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const t = (ar, en) => `<span class="ar" lang="ar">${ar}</span><span class="en" lang="en">${en}</span>`;
const out = (href, ar, en, cls = 'btn') => `<a class="${cls}" href="${href}" target="_blank" rel="noopener">${t(ar, en)}</a>`;
const img = (file, w, h, ar, en, eager) => `<img src="../assets/work/${file}?v=${V}" width="${w}" height="${h}" alt="${esc(ar)}" data-ar="${esc(ar)}" data-en="${esc(en)}"${eager ? '' : ' loading="lazy"'} decoding="async">`;
const shot = (file, w, h, ar, en, capAr, capEn, href) => `<figure><a class="shot" href="${href || `../assets/work/${file}?v=${V}`}" target="_blank" rel="noopener">${img(file, w, h, ar, en)}</a><figcaption>${t(capAr, capEn)}</figcaption></figure>`;
const bars = (max, capAr, capEn, rows) => `<figure class="chart"><figcaption>${t(capAr, capEn)}</figcaption><ul class="bars">${rows.map(([ar, en, v]) => `<li>${t(ar, en)}<i style="--v:${(v / max * 100).toFixed(1)}"></i><b>${v.toFixed(1)}%</b></li>`).join('')}</ul></figure>`;
const items = list => list.map(([a, b, c, d]) => `<li><b>${t(a, b)}</b><p>${t(c, d)}</p></li>`).join('');

// Her snow crystal, taken from the portfolio page so both pages carry the same mark
const crystal = readFileSync(join(root, 'index.html'), 'utf8').match(/<svg class="crystal"[\s\S]*?<\/svg>/)?.[0];
if (!crystal) throw new Error('The crystal was not found in index.html');
const mark = '<svg class="mark" viewBox="-32 -32 64 64" aria-hidden="true"><path d="M0-25V25M-21.7-12.5 21.7 12.5M-21.7 12.5 21.7-12.5M-7-18 0-12 7-18M-7 18 0 12 7 18M-19.1-2.9-10.4-6 -12.1-15.1M19.1 2.9 10.4 6 12.1 15.1M-12.1 15.1-10.4 6-19.1 2.9M12.1-15.1 10.4-6 19.1-2.9"/><circle class="sun" r="3.6"/></svg>';

const meta = {
  ar: { title: 'سحر سلطان، أعمال تحليل البيانات و Odoo', desc: 'مشروعان شخصيان مترابطان: تحليل مبيعات معرض سيارات مع لوحة تفاعلية، وموديول CRM للمعارض على Odoo 17.' },
  en: { title: 'Sahar Sultan, data analysis and Odoo work', desc: 'Two personal projects that belong together: a car showroom sales analysis with a live dashboard, and a showroom CRM module for Odoo 17.' },
};

const css = `
:root{--night:#060d1f;--ink:#0c1d3c;--text:#2b3d5c;--soft:#51627e;--line:#d0dbe8;--paper:#f4f7fb;--gold:#f2d8a2;--amber:#8a5d10;--blue:#1c3b70;
--pad:clamp(20px,5vw,72px);--body:"Instrument Sans","Noto Sans Arabic",system-ui,sans-serif;--display:"Fraunces","Markazi Text",Georgia,serif}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;background:var(--night);scroll-behavior:smooth}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
body{margin:0;font:400 1rem/1.7 var(--body);color:var(--ink);background:var(--paper);overflow-x:clip}[dir=rtl] body{line-height:1.9}
html[lang=ar] .en,html[lang=en] .ar{display:none}
h1,h2,h3,h4,p,ul,ol,dl,dd,dt,figure{margin:0;padding:0}ul,ol{list-style:none}a{color:inherit}img{display:block;max-width:100%;height:auto}
:focus-visible{outline:3px solid #ffb347;outline-offset:3px;border-radius:6px}
h1,h2,h3,h4,.pair dd,.steps li::before{font-family:var(--display);font-weight:340;font-synthesis:none;font-variant-numeric:lining-nums;letter-spacing:-.018em}
h1,h2,h3,h4{text-wrap:balance}[dir=rtl] :is(h1,h2,h3,h4){font-weight:600;letter-spacing:0}[dir=rtl] :is(h3,h4){font-family:"Markazi Text","Fraunces",Georgia,serif}
.wrap{width:min(100%,1180px);margin-inline:auto;padding-inline:var(--pad)}
.skip{position:fixed;inset-inline-start:16px;top:-90px;z-index:20;background:#fff;color:var(--ink);padding:10px 18px;border-radius:10px}.skip:focus{top:12px}

/* Night: the top of the page and the passage between the two projects */
.night{position:relative;overflow:hidden;color:#fff;background:linear-gradient(#050b1b,#0a1936 62%,#12284f)}
.night::before{content:"";position:absolute;inset:-20%;pointer-events:none;background:radial-gradient(38% 30% at 22% 20%,rgba(104,214,196,.14),transparent 70%),radial-gradient(34% 28% at 78% 12%,rgba(128,110,255,.18),transparent 70%)}
.night>.wrap{position:relative}
.bar{display:flex;align-items:center;justify-content:space-between;gap:16px;height:72px}
.me{display:flex;align-items:center;gap:10px;text-decoration:none;font:400 1.22rem/1 var(--display);white-space:nowrap}[dir=rtl] .me{font-size:1.6rem;font-weight:600}
.mark{flex:none;width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.mark .sun{fill:var(--gold);stroke:none}
#lang{min-height:44px;padding:0 18px;border:1px solid rgba(255,255,255,.5);border-radius:99px;background:rgba(6,13,31,.6);color:inherit;font:500 .95rem/1 var(--body);cursor:pointer;transition:background .2s,color .2s}
#lang:hover{background:#fff;color:var(--ink)}
.hero .in{padding-block:clamp(24px,min(5vw,7vh),72px) clamp(52px,8vw,104px);max-width:44rem}
h1{font-size:clamp(2.5rem,min(6.4vw,11vh),4.8rem);line-height:1.05}[dir=rtl] h1{font-size:clamp(3rem,min(7.6vw,13vh),5.8rem);line-height:1.15}
.lead{margin-top:20px;font-size:clamp(1.05rem,1.3vw,1.22rem);color:#dbe6f3}
.jump{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px}
.jump a{display:inline-flex;align-items:center;min-height:48px;padding:0 22px;border:1px solid rgba(255,255,255,.55);border-radius:99px;text-decoration:none;font-weight:600;transition:background .2s,color .2s,border-color .2s}
.jump a:first-child{background:var(--gold);border-color:var(--gold);color:var(--ink)}.jump a:hover{background:#fff;border-color:#fff;color:var(--ink)}
.crystal{position:absolute;inset-inline-end:-150px;top:50%;width:560px;height:560px;margin-top:-280px;fill:none;overflow:visible;opacity:.5;pointer-events:none}
.crystal .arms{stroke:#dfeaf6;stroke-width:1.6;stroke-linecap:round}.crystal .hex,.crystal .orbit{stroke:rgba(223,234,246,.3);stroke-width:1.2}
.crystal circle:not(.orbit){fill:#fff}.crystal .core,.crystal .sat circle{fill:var(--gold)}
@media (max-width:899px){.crystal{inset-inline-end:-170px;top:auto;bottom:-190px;width:380px;height:380px;margin:0;opacity:.3}}

/* The two projects, on paper */
.proj{padding-block:clamp(56px,8vw,112px)}
.head{display:grid;gap:clamp(26px,4vw,56px);align-items:center}
@media (min-width:900px){.head{grid-template-columns:minmax(0,5fr) minmax(0,7fr)}}
h2{font-size:clamp(2rem,3.9vw,3.2rem);line-height:1.12}[dir=rtl] h2{font-size:clamp(2.5rem,4.8vw,4rem);line-height:1.2}
.credit{margin-top:8px;color:var(--soft)}
.say{margin-top:16px;color:var(--text)}
.acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:24px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 22px;border:1px solid var(--ink);border-radius:99px;background:var(--ink);color:#fff;font:600 1rem/1.2 var(--body);text-decoration:none;transition:background .2s,color .2s,border-color .2s}
.btn:hover{background:var(--blue);border-color:var(--blue)}
.btn.line{background:none;color:var(--ink)}.btn.line:hover{background:var(--ink);color:#fff}
.shot{display:block;overflow:hidden;border:1px solid var(--line);border-radius:12px;background:#fff}.shot img{width:100%}
figcaption{margin-top:10px;color:var(--soft);font-size:.92rem}
h3{margin-top:clamp(48px,7vw,84px);font-size:clamp(1.5rem,2.4vw,2rem);line-height:1.2}[dir=rtl] h3{font-size:clamp(1.9rem,3vw,2.6rem)}
.finds,.adds{display:grid;gap:0 clamp(28px,5vw,72px);margin-top:14px}
@media (min-width:900px){.finds{grid-template-columns:1fr 1fr}}
@media (min-width:700px){.adds{grid-template-columns:1fr 1fr}}@media (min-width:1080px){.adds{grid-template-columns:1fr 1fr 1fr}}
.finds>li,.adds>li{padding-block:24px;border-top:1px solid var(--line)}
h4{font-size:1.34rem;line-height:1.3}[dir=rtl] h4{font-size:1.7rem;line-height:1.35}
.finds p{margin-top:8px;color:var(--text)}.finds .aside{color:var(--soft);font-size:.92rem}
.adds b{display:block;font-weight:600}.adds p{margin-top:4px;color:var(--text)}

/* Bars: one colour, every value written beside its bar */
.chart{margin-top:18px}.chart figcaption{margin:0 0 10px;font-weight:600;color:var(--ink)}
.bars{display:grid;gap:9px}
.bars li{display:grid;grid-template-columns:minmax(0,8.6em) minmax(0,1fr) 3.3em;align-items:center;gap:10px;font-size:.95rem;line-height:1.35}
.bars i{display:block;height:14px;width:calc(var(--v)*1%);min-width:2px;border-radius:0 4px 4px 0;background:var(--blue)}[dir=rtl] .bars i{border-radius:4px 0 0 4px}
.bars b{font-weight:600;font-variant-numeric:tabular-nums;text-align:end}

/* A real sequence, so it is numbered */
.steps{display:grid;gap:26px clamp(20px,3vw,40px);margin-top:22px;counter-reset:s}
@media (min-width:640px){.steps{grid-template-columns:1fr 1fr}}@media (min-width:1000px){.steps{grid-template-columns:repeat(4,1fr)}}
.steps li{counter-increment:s;padding-top:14px;border-top:1px solid var(--ink)}
.steps li::before{content:counter(s);display:block;font-size:2rem;line-height:1;color:var(--amber)}
.steps b{display:block;margin-top:10px;font-weight:600}.steps p{margin-top:4px;color:var(--text)}
.tools{margin-top:28px;color:var(--soft)}

.bridge{padding-block:clamp(56px,8vw,104px)}
.bridge .wrap{display:grid;gap:clamp(28px,5vw,72px);align-items:center}
@media (min-width:900px){.bridge .wrap{grid-template-columns:minmax(0,7fr) minmax(0,5fr)}}
.bridge p{margin-top:16px;max-width:40rem;font-size:clamp(1.05rem,1.3vw,1.2rem);color:#dbe6f3}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:clamp(18px,3vw,36px)}
.pair div{padding-top:14px;border-top:1px solid rgba(255,255,255,.3)}
.pair dd{font-size:clamp(2.4rem,5vw,3.8rem);line-height:1;color:var(--gold)}.pair dt{margin-top:10px;color:#dbe6f3;font-size:.95rem;line-height:1.5}

.gal{display:grid;gap:clamp(24px,3vw,40px);margin-top:22px}@media (min-width:760px){.gal{grid-template-columns:1fr 1fr}}

/* Dawn: who I am and how to reach me */
.dawn{padding-top:clamp(56px,8vw,104px);background:linear-gradient(var(--paper),#f7efe9 30%,#fbe6d6 68%,#f9d2bb)}
.dawn .say{max-width:42rem;font-size:clamp(1.05rem,1.3vw,1.2rem)}
.note{margin-top:26px;max-width:42rem;color:#4a4f63;font-size:.92rem}
footer{display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;margin-top:clamp(44px,6vw,80px);padding-block:22px;border-top:1px solid rgba(12,29,60,.18);font-size:.92rem;color:#3a4a66}
footer .mark{width:22px;height:22px}footer .mark .sun{fill:#d9a441}footer span:last-child{margin-inline-start:auto}
@media print{.night{color:var(--ink);background:none}.night::before,.crystal,#lang,.jump{display:none}.lead,.bridge p,.pair dt{color:var(--text)}.pair dd{color:var(--ink)}}
`;

const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${meta.ar.title}</title>
<meta name="description" content="${meta.ar.desc}">
<meta name="theme-color" content="#060d1f">
<link rel="canonical" href="${page}">
<meta property="og:type" content="website">
<meta property="og:locale" content="ar_SA">
<meta property="og:title" content="${meta.ar.title}">
<meta property="og:description" content="${meta.ar.desc}">
<meta property="og:url" content="${page}">
<meta property="og:image" content="https://saahar2001.github.io/Sahar-Portfoilo/assets/work/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../assets/icon.svg?v=10" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..500&family=Instrument+Sans:wght@400;500;600&family=Markazi+Text:wght@400..700&family=Noto+Sans+Arabic:wght@400;500;600&display=swap" rel="stylesheet">
<style>${css}</style>
</head>
<body>
<a class="skip" href="#analysis">${t('انتقال إلى المشاريع', 'Skip to the projects')}</a>
<header class="night hero">
${crystal}
<div class="wrap">
<div class="bar"><a class="me" href="../">${mark}${t('سحر سلطان', 'Sahar Sultan')}</a><button type="button" id="lang" lang="en">English</button></div>
<div class="in">
<h1>${t('أعمالي في تحليل البيانات و Odoo', 'My work in data analysis and Odoo')}</h1>
<p class="lead">${t('مشروعان شخصيان مترابطان على بيانات تجريبية. الأول يحلل مبيعات معرض سيارات ويصل إلى نتيجة واضحة: العميل المحتمل الذي يُرد عليه بسرعة يشتري أكثر. والثاني يحوّل هذه النتيجة إلى موديول يعمل داخل Odoo ويقيسها كل يوم.', 'Two personal projects that belong together, on sample data. The first analyses the sales of a car showroom and reaches a clear finding: leads that get a fast answer buy more often. The second turns that finding into a module that runs inside Odoo and measures it every day.')}</p>
<nav class="jump"><a href="#analysis">${t('تحليل مبيعات المعرض', 'The sales analysis')}</a><a href="#odoo">${t('موديول Odoo', 'The Odoo module')}</a></nav>
</div>
</div>
</header>
<main>
<section class="proj wrap" id="analysis">
<div class="head">
<div>
<h2>${t('تحليل مبيعات معرض سيارات', 'Showroom sales analytics')}</h2>
<p class="credit">${t('مشروع شخصي في تحليل البيانات، على بيانات تجريبية أولّدها بسكربت', 'Personal project in data analysis, on sample data I generate with a script')}</p>
<p class="say">${t('تحليل كامل لمعرض سيارات بثلاثة فروع: من أين يأتي العملاء المحتملون، ما الذي يحوّل الاستفسار إلى بيع، وكم من المال ينتظر في المخزون القديم. البيانات على شكل جداول Odoo في CRM والمبيعات والمخزون، وجعلتها غير مرتبة عن قصد، كما يخرج أي تصدير من نظام حقيقي.', 'An end to end analysis of a car showroom with three branches: where its leads come from, what turns a lead into a sale, and how much money is waiting in old stock. The data is shaped like the Odoo tables behind CRM, Sales and Inventory, and it is untidy on purpose, the way an export from a live system is.')}</p>
<div class="acts">${out(dash, 'فتح اللوحة التفاعلية', 'Open the live dashboard')}${out(repo1, 'الكود على GitHub', 'Code on GitHub', 'btn line')}${out(excel, 'تحميل تقرير Excel', 'Download the Excel report', 'btn line')}</div>
</div>
<figure><a class="shot" href="${dash}" target="_blank" rel="noopener">${img('dashboard.webp', 1600, 1269, 'لوحة مبيعات المعرض: ستة مؤشرات، الإيراد الشهري، نسبة البيع حسب المصدر وحسب وقت أول تواصل', 'The showroom sales dashboard: six key figures, revenue by month, sale rate by lead source and by time to first contact', true)}</a><figcaption>${t('اللوحة تعمل على الجوال، وتفلتر بالفرع والفترة، وكل رسم فيها متاح كجدول. الضغط على الصورة يفتحها.', 'The dashboard works on a phone, filters by branch and period, and offers every chart as a table. Select the picture to open it.')}</figcaption></figure>
</div>

<h3>${t('ماذا تقول البيانات', 'What the data says')}</h3>
<ul class="finds">
<li><h4>${t('وسائل التواصل تجلب ثلث العملاء المحتملين وقليلاً من المبيعات', 'Social media brings a third of the leads and few of the sales')}</h4>
<p>${t('من يزور المعرض مباشرة أو يأتي بتوصية ينتهي بالشراء في 48.0% و43.7% من الحالات. إنستقرام وسناب شات يجلبان معاً 35% من الحالات المغلقة، ولا يشتري منها إلا 7.8% و6.2%.', 'Walk in and referral leads end in a sale 48.0% and 43.7% of the time. Instagram and Snapchat together bring 35% of all closed leads and convert at 7.8% and 6.2%.')}</p>
${bars(50, 'نسبة البيع حسب مصدر العميل المحتمل', 'Sale rate by lead source', [['زيارة المعرض', 'Walk in', 48.0], ['توصية', 'Referral', 43.7], ['اتصال هاتفي', 'Phone call', 21.8], ['الموقع الإلكتروني', 'Website', 13.7], ['المعارض', 'Exhibition', 9.4], ['إنستقرام', 'Instagram', 7.8], ['سناب شات', 'Snapchat', 6.2]])}</li>
<li><h4>${t('من يُرد عليه خلال ساعتين يشتري أكثر، وثلث العملاء فقط يُرد عليهم بهذه السرعة', 'Leads answered within two hours are won more often, and only a third are answered that fast')}</h4>
<p>${t('باستثناء زوار المعرض، 18.6% ممن رُد عليهم خلال ساعتين اشتروا، مقابل 8.2% ممن انتظروا أكثر من ثلاثة أيام. والفرق نفسه يظهر داخل كل مصدر على حدة، فاختلاف المصادر وحده لا يفسره.', 'Leaving walk ins out, 18.6% of leads answered within two hours became a sale, against 8.2% of those who waited more than three days. The same gap shows inside every source, so the sources alone do not explain it.')}</p>
${bars(20, 'نسبة البيع حسب وقت أول تواصل', 'Sale rate by time to first contact', [['خلال ساعتين', 'Within 2 hours', 18.6], ['من 2 إلى 24 ساعة', '2 to 24 hours', 16.0], ['من يوم إلى 3 أيام', '1 to 3 days', 11.8], ['أكثر من 3 أيام', 'Over 3 days', 8.2]])}
<p class="aside">${t('هذه علاقة بين رقمين وليست إثباتاً للسبب. على بيانات حقيقية أختبرها قبل بناء قرار عليها.', 'This is an association, not proof of cause. On real data I would test it before acting on it.')}</p></li>
<li><h4>${t('نصف قيمة المخزون أقدم من 90 يوماً', 'Half of the stock value is older than 90 days')}</h4>
<p>${t('34.4 مليون ريال من أصل 69.4 مليون واقفة منذ أكثر من 90 يوماً. وللانتظار ثمن: السيارة التي تباع في أول 30 يوماً متوسط خصمها 1.9% وهامش ربحها 9.4%، وبعد 90 يوماً يرتفع الخصم إلى 5.3% وينخفض الهامش إلى 6.8%.', 'SAR 34.4M of the SAR 69.4M in stock has stood for more than 90 days. Waiting has a price: cars sold in their first 30 days carry an average discount of 1.9% and a margin of 9.4%, cars sold after 90 days carry 5.3% and 6.8%.')}</p></li>
<li><h4>${t('المبيعات نمت 9.6% عن الأشهر نفسها من العام السابق', 'Sales grew 9.6% on the same months a year earlier')}</h4>
<p>${t('من يناير إلى نوفمبر 2026 بلغت المبيعات 161.4 مليون ريال، مقابل 147.3 مليون ريال في 2025. وأعلى شهرين في الفترة كلها وقعا في رمضان.', 'January to November 2026 closed at SAR 161.4M against SAR 147.3M in 2025. The two highest months of the period both fall in Ramadan.')}</p></li>
</ul>

<h3>${t('كيف بنيته', 'How it is built')}</h3>
<ol class="steps">${items([
  ['تصديرات خام غير مرتبة', 'Untidy raw exports', 'سكربت Python يكتب ملفات CSV فيها مشاكل حقيقية: صفوف مكررة، تواريخ بأكثر من صيغة، وأسماء مكتوبة بأكثر من طريقة.', 'A Python script writes CSV exports with real problems: duplicates, mixed date formats, names typed in several ways.'],
  ['التنظيف', 'Cleaning', '14 فحصاً وإصلاحاً، وكل إصلاح معدود في تقرير جودة البيانات. بعدها يطابق إجمالي كل طلب مجموع بنوده.', '14 checks and fixes, each one counted in a data quality report. Afterwards every order total matches the sum of its lines.'],
  ['الأسئلة بلغة SQL', 'Questions in SQL', '12 استعلاماً، كل استعلام يجيب عن سؤال إداري واحد، باستخدام JOIN و CTE و Window Functions.', '12 queries, one business question each, with joins, CTEs and window functions.'],
  ['النتائج', 'Results', 'لوحة تفاعلية، وتقرير Excel للإدارة من 13 ورقة برسوم أصلية، وتوصيات واضحة.', 'A live dashboard, an Excel report for management with 13 sheets and native charts, and clear recommendations.'],
])}</ol>
<p class="tools">${t('الأدوات: <bdi dir="ltr">Python, pandas, SQL (SQLite), matplotlib, Excel, JavaScript</bdi>', 'Tools: Python, pandas, SQL (SQLite), matplotlib, Excel, JavaScript')}</p>
</section>

<section class="night bridge">
<div class="wrap">
<div>
<h2>${t('من النتيجة إلى النظام', 'From the finding to the system')}</h2>
<p>${t('نظام Odoo القياسي لا يسجل متى حصل أول تواصل مع العميل المحتمل، ولا تجارب القيادة. لذلك بنيت موديولاً يسجلهما ويقيسهما، حتى تخرج الأرقام من النظام نفسه وليس من ملف جانبي.', 'Standard Odoo CRM records neither the first contact with a lead nor the test drives. So I built a module that records and measures both, so the numbers come from the system and not from a spreadsheet kept on the side.')}</p>
</div>
<dl class="pair">
<div><dd>18.6%</dd><dt>${t('نسبة البيع عند الرد خلال ساعتين', 'Sale rate when answered within two hours')}</dt></div>
<div><dd>8.2%</dd><dt>${t('نسبة البيع عند الرد بعد أكثر من ثلاثة أيام', 'Sale rate when answered after more than three days')}</dt></div>
</dl>
</div>
</section>

<section class="proj wrap" id="odoo">
<div class="head">
<div>
<h2>${t('موديول CRM للمعارض على Odoo 17', 'Showroom CRM for Odoo 17')}</h2>
<p class="credit">${t('مشروع شخصي في تطوير Odoo. الشاشات من قاعدة بيانات محلية للتجربة، بياناتها تجريبية', 'Personal project in Odoo development. The screens show a local test database filled with sample data')}</p>
<p class="say">${t('موديول يقيس كم ينتظر كل عميل محتمل حتى أول تواصل، وينبّه المستشار عند تجاوز الوقت المستهدف، ويحجز تجارب القيادة على العميل نفسه، ويعرض نسبة البيع حسب سرعة الرد.', 'An Odoo 17 module that measures how long every lead waits for a first contact, reminds the sales advisor when that wait passes a target, books test drives on the lead, and reports the sale rate by response time.')}</p>
<div class="acts">${out(repo2, 'الكود على GitHub', 'Code on GitHub')}</div>
</div>
${shot('lead-form.webp', 1440, 860, 'نموذج العميل المحتمل في Odoo وفيه تبويب وقت الرد وتجارب القيادة', 'The Odoo lead form with the Response and Test Drives tab', 'تبويب وقت الرد وتجارب القيادة داخل نموذج العميل المحتمل', 'The Response and Test Drives tab on the lead form')}
</div>

<h3>${t('ماذا يضيف', 'What it adds')}</h3>
<ul class="adds">${items([
  ['وقت الرد على كل عميل محتمل', 'Response time on every lead', 'تاريخ أول تواصل، ووقت الرد بالساعات، وفئة الرد. مع زر لتسجيل التواصل، ونقل العميل إلى مرحلة أخرى يُحسب تواصلاً أيضاً.', 'First contact date, response time in hours and a response band. A Mark as Contacted button, and moving the lead to another stage also counts as a first contact.'],
  ['تنبيه واحد لكل عميل', 'One alert per lead', 'إجراء مجدول يعمل كل 30 دقيقة. إذا تجاوز الانتظار الوقت المستهدف تصل المستشار مهمة واحدة دون تكرار. والوقت المستهدف يُضبط من الإعدادات، وافتراضياً ساعتان.', 'A scheduled action runs every 30 minutes. A lead that has waited longer than the target gets one To Do activity for its advisor, not a new one on every run. The target is a setting, two hours by default.'],
  ['تجارب القيادة', 'Test drives', 'موديل جديد بقائمته الخاصة: رقم مرجعي تلقائي، موديل السيارة، المستشار، الموعد، المدة، الحالة ورأي العميل. بعروض القائمة والنموذج والتقويم والتحليل.', 'A new model with its own menu: reference from a sequence, vehicle model, advisor, date, duration, status and customer feedback. List, form, calendar, pivot and graph views.'],
  ['تقرير نسبة البيع', 'Sale rate report', 'نسبة البيع ومتوسط وقت الرد للحالات المغلقة، حسب فئة الرد أو المصدر أو المستشار أو الفريق.', 'Sale rate and average response time of closed leads, by response band, source, advisor or team.'],
  ['الصلاحيات', 'Access rules', 'المستشار يرى تجارب القيادة الخاصة به، ومدير المبيعات يراها كلها، والسجلات تبقى داخل شركتها.', 'Advisors see their own test drives, sales managers see all of them, and records stay inside their company.'],
  ['اللغة العربية', 'Arabic', 'الواجهة بالإنجليزية ومعها ترجمة عربية.', 'English interface with an Arabic translation.'],
])}</ul>

<h3>${t('الشاشات', 'Screens')}</h3>
<div class="gal">
${shot('response-pivot.webp', 1440, 860, 'تقرير تحليل وقت الرد في Odoo', 'The response time analysis report in Odoo', 'نسبة البيع ومتوسط وقت الرد حسب فئة الرد', 'Sale rate and average response time by response band')}
${shot('test-drives-calendar.webp', 1440, 860, 'تقويم تجارب القيادة في Odoo', 'The test drives calendar in Odoo', 'تجارب القيادة على التقويم', 'Test drives on the calendar')}
${shot('test-drives-list.webp', 1440, 860, 'قائمة تجارب القيادة في Odoo', 'The test drives list in Odoo', 'قائمة تجارب القيادة', 'The test drives list')}
${shot('lead-form-ar.webp', 1440, 860, 'نموذج العميل المحتمل بالواجهة العربية', 'The lead form in the Arabic interface', 'النموذج نفسه بالواجهة العربية', 'The same form in the Arabic interface')}
</div>

<h3>${t('كيف بنيته', 'How it is built')}</h3>
<ul class="adds">${items([
  ['15 اختباراً آلياً', '15 automated tests', 'تغطي وقت الرد والفئات وقواعد أول تواصل والتنبيه وتجارب القيادة. آخر تشغيل على Odoo 17: نجحت كلها.', 'They cover the response time and bands, the first contact rules, the alert and the test drive rules. Last run on Odoo 17: all passed.'],
  ['حقول محسوبة ومخزنة', 'Stored computed fields', 'وقت الرد وفئته محسوبان ومخزنان، فيمكن تجميعهما وفلترتهما في التقارير دون إبطاء قائمة العملاء.', 'Response time and band are computed and stored, so they can be grouped and filtered in reports without slowing the lead list.'],
  ['أول تواصل لا يتغير', 'The first contact is kept', 'تسجيل التواصل مرة ثانية لا يحرك التاريخ الأول، فلا يمكن تحسين وقت الرد بعد وقوعه.', 'Marking a lead as contacted twice does not move the first date, so the response time cannot be improved after the fact.'],
  ['قراءة البيانات من خارج Odoo', 'Reading the data from outside Odoo', 'أداة Python تقرأ الحالات المغلقة عبر الـ API الخارجي (XML-RPC) بصلاحية قراءة فقط، وتكتب ملف Excel، وتتحقق أن عدد الصفوف يساوي العدد في Odoo.', 'A Python tool reads closed leads through the external API (XML-RPC), read only, writes an Excel file and checks that the number of rows equals the number Odoo counts.'],
])}</ul>
<p class="tools">${t('الأدوات: <bdi dir="ltr">Odoo 17, Python, PostgreSQL, XML, Docker</bdi>', 'Tools: Odoo 17, Python, PostgreSQL, XML, Docker')}</p>
</section>
</main>

<section class="dawn" id="contact">
<div class="wrap">
<h2>${t('عني', 'About me')}</h2>
<p class="say">${t('سحر سلطان، أخصائية تحول رقمي في المدينة المنورة. في عملي أتعامل مع بيانات Odoo: أفهم موديلاته، وأستخرج البيانات عبر الـ API، وأحولها إلى تقارير.', 'Sahar Sultan, digital transformation specialist in Madinah. In my job I work with Odoo data: mapping its models, extracting data through the API and turning it into reports.')}</p>
<div class="acts"><a class="btn" href="../">${t('البورتفوليو الكامل', 'Full portfolio')}</a><a class="btn line" href="../Sahar_Sultan_CV.pdf" download>${t('السيرة الذاتية', 'CV')}</a>${out('https://www.linkedin.com/in/sahar-sultan-/', 'LinkedIn', 'LinkedIn', 'btn line')}${out('https://github.com/Saahar2001', 'GitHub', 'GitHub', 'btn line')}${out('https://wa.me/966557915079', 'واتساب', 'WhatsApp', 'btn line')}<a class="btn line" href="mailto:saharismail2001@gmail.com">${t('البريد', 'Email')}</a></div>
<p class="note">${t('المشروعان شخصيان، وبياناتهما تجريبية مولّدة بسكربت ولا تصف شركة حقيقية.', 'Both are personal projects. Their data is sample data generated by a script and does not describe a real company.')}</p>
<footer>${mark}${t('سحر سلطان', 'Sahar Sultan')}${t('أخصائية تحول رقمي', 'Digital Transformation Specialist')}<span>© 2026</span></footer>
</div>
</section>
<script>
(() => {
  const root = document.documentElement, btn = document.getElementById('lang'), meta = ${JSON.stringify({ ar: meta.ar.title, en: meta.en.title })};
  const set = l => { root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr'; document.title = meta[l]; btn.textContent = l === 'ar' ? 'English' : 'العربية'; btn.lang = l === 'ar' ? 'en' : 'ar';
    document.querySelectorAll('img[data-en]').forEach(i => { i.alt = i.dataset[l]; }); try { localStorage.setItem('workLang', l); } catch {} };
  const asked = new URLSearchParams(location.search).get('lang'); let saved = null; try { saved = localStorage.getItem('workLang'); } catch {}
  const first = ['ar', 'en'].includes(asked) ? asked : ['ar', 'en'].includes(saved) ? saved : 'ar'; if (first !== 'ar') set(first);
  btn.addEventListener('click', () => set(root.lang === 'ar' ? 'en' : 'ar'));
})();
</script>
</body>
</html>
`;

mkdirSync(join(root, 'data-odoo'), { recursive: true });
writeFileSync(join(root, 'data-odoo', 'index.html'), html);
console.log('data-odoo/index.html', (html.length / 1024).toFixed(1) + ' KB');
