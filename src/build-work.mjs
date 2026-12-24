// node src/build-work.mjs  ->  data-odoo/index.html
// The page for the two personal projects: the showroom sales analysis and the Odoo module.
// It wears the portfolio's own stylesheet (css/site.css) and adds only what this page needs,
// so a change to that stylesheet shows here too: rebuild both pages and look at both.
// Arabic comes first, English is on the button. The motion is the portfolio's own: js/motion.js.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { V, spark, mark, rocket, ridge, veil, prog, early, libs } from './parts.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const P = 1; // version of this page's own pictures
const page = 'https://saahar2001.github.io/Sahar-Portfoilo/data-odoo/';
const dash = 'https://saahar2001.github.io/showroom-sales-analytics/';
const repo1 = 'https://github.com/Saahar2001/showroom-sales-analytics';
const repo2 = 'https://github.com/Saahar2001/odoo-showroom-crm';
const excel = repo1 + '/raw/main/reports/Showroom_Management_Report.xlsx';

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const t = (ar, en) => `<span class="ar" lang="ar">${ar}</span><span class="en" lang="en">${en}</span>`;
const out = (href, ar, en, cls = 'btn ghost') => `<a class="${cls}" href="${href}" target="_blank" rel="noopener">${t(ar, en)}</a>`;
const img = (file, w, h, ar, en) => `<img src="../assets/work/${file}?v=${P}" width="${w}" height="${h}" alt="${esc(ar)}" data-ar="${esc(ar)}" data-en="${esc(en)}" loading="lazy" decoding="async">`;
// A picture that opens large when pressed. Pictures keep their own shape and are never cropped.
const shot = (file, w, h, ar, en) => `<button type="button" class="shot" style="--r:${(w / h).toFixed(4)}">${img(file, w, h, ar, en)}</button>`;
const fig = (file, w, h, ar, en, capAr, capEn) => `<figure>${shot(file, w, h, ar, en)}<figcaption>${t(capAr, capEn)}</figcaption></figure>`;
// Bars: one colour, and every value written beside its bar
const bars = (max, unit, capAr, capEn, rows) => `<figure class="chart"><figcaption>${t(capAr, capEn)}</figcaption><ul class="rates">${rows.map(([ar, en, v]) => `<li>${t(ar, en)}<i style="--v:${(v / max * 100).toFixed(1)}"></i><b>${v.toFixed(1)}${unit}</b></li>`).join('')}</ul></figure>`;
const items = list => list.map(([a, b, c, d]) => `<li><b>${t(a, b)}</b><p>${t(c, d)}</p></li>`).join('');
const part = (ar, en) => `<h3 class="part">${spark()}${t(ar, en)}</h3>`;
const kit = list => `<div class="kit"><b>${t('الأدوات', 'Tools')}</b><ul class="tags" dir="ltr">${list.map(n => `<li>${n}</li>`).join('')}</ul></div>`;

const meta = {
  ar: { title: 'سحر سلطان، أعمال تحليل البيانات و Odoo', desc: 'مشروعان شخصيان مترابطان: تحليل مبيعات معرض سيارات مع لوحة تفاعلية، وموديول CRM للمعارض على Odoo 17.' },
  en: { title: 'Sahar Sultan, data analysis and Odoo work', desc: 'Two personal projects that belong together: a car showroom sales analysis with a live dashboard, and a showroom CRM module for Odoo 17.' },
};

// Only what this page adds to css/site.css
const css = `
html[lang=ar] .en,html[lang=en] .ar{display:none}
h4{margin:0}
.hero.page{min-height:max(84svh,480px)}
.hero.page h1{font:300 clamp(31px,4.9vw,58px)/1.12 Jost,sans-serif;letter-spacing:0;text-transform:none;white-space:normal;text-wrap:balance;margin-top:10px}
[lang=ar] .hero.page h1{font:500 clamp(46px,6.2vw,80px)/1.02 "Markazi Text",serif;margin-top:6px}
.hero.page .sub{margin-top:0;max-width:33em;font-size:17px;color:var(--deep)}
main .pj{padding-block:0}
.proj{padding-block:var(--sec)}
.pj h2{font-size:clamp(30px,3.8vw,46px);margin-top:6px}
[lang=ar] .pj h2{font-size:clamp(38px,4.8vw,58px)}
.words>p:not(.credit){margin-top:12px}
.vis figcaption{text-align:center;max-width:44em;margin-inline:auto}

/* The dashboard sits in a plain browser window and opens the live dashboard */
.frame{display:block;border:1.5px solid var(--line);border-radius:14px;overflow:hidden;background:var(--ice);box-shadow:0 12px 30px -20px rgba(11,40,86,.5);transition:border-color .2s}
.frame:hover{border-color:var(--blue)}
.frame::before{content:"";display:block;height:28px;background:radial-gradient(circle at 16px 14px,var(--pale) 4.5px,transparent 5px),radial-gradient(circle at 31px 14px,var(--line) 4.5px,transparent 5px),radial-gradient(circle at 46px 14px,#dfeaf6 4.5px,transparent 5px)}
.frame img{width:100%;height:auto;border-top:1px solid var(--line)}

.part{display:flex;align-items:center;gap:10px;font:400 clamp(23px,2.5vw,30px)/1.2 Jost,sans-serif;margin:clamp(44px,6vw,76px) 0 20px}
[lang=ar] h3.part{font:600 clamp(30px,3.2vw,40px)/1.2 "Markazi Text",serif}
.part .spk{width:14px;height:14px;color:var(--sky)}

/* What the data says: four findings, each with its numbers drawn */
.finds{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
.finds>li{background:#fff;border:1px solid var(--line);border-radius:18px;padding:clamp(18px,2.4vw,28px)}
.finds h4{font:500 19px/1.4 Jost,sans-serif;color:var(--deep)}
[lang=ar] .finds h4{font:600 26px/1.3 "Markazi Text",serif}
.finds p{color:var(--mid);font-size:15.5px;margin-top:8px}
.finds .aside{font-size:14px;margin-top:14px}
.chart{margin-top:18px}
.chart figcaption,.cmp caption{margin:0 0 10px;font-weight:600;font-size:14.5px;line-height:1.5;color:var(--deep);text-align:start}
.rates{display:grid;gap:8px}
.rates li{display:grid;grid-template-columns:minmax(0,8.4em) minmax(0,1fr) 3.3em;align-items:center;gap:10px;font-size:14.5px;line-height:1.35;color:var(--ink)}
.rates i{display:block;height:12px;width:calc(var(--v)*1%);min-width:2px;border-radius:0 4px 4px 0;background:var(--blue)}
[dir=rtl] .rates i{border-radius:4px 0 0 4px}
.rates b{font:500 14.5px/1 Jost,sans-serif;font-variant-numeric:tabular-nums;text-align:end;color:var(--deep)}
.cmp{width:100%;border-collapse:collapse;margin-top:18px}
.cmp th{font-weight:500;font-size:14.5px;line-height:1.4;color:var(--mid);text-align:start;padding:9px 0}
.cmp thead>tr>*{border-bottom:1px solid var(--line)}
.cmp thead th{padding-inline-start:10px}
.cmp td{font:300 28px/1.2 Jost,sans-serif;color:var(--deep);padding:9px 0 9px;padding-inline-start:10px}
.cmp tbody tr+tr>*{border-top:1px solid var(--line)}

/* A real sequence, so it is numbered */
.steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:26px clamp(18px,3vw,36px);counter-reset:s}
.steps li{counter-increment:s;border-top:1.5px solid var(--pale);padding-top:12px}
.steps li::before{content:counter(s);display:block;font:300 44px/1 Jost,sans-serif;color:var(--sky)}
.steps b,.adds b{display:block;font-weight:600;font-size:1.05em;color:var(--deep);margin-top:8px}
.steps p,.adds p{color:var(--mid);font-size:15.5px;margin-top:4px}
.adds{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 clamp(22px,4vw,48px)}
.adds.two{grid-template-columns:repeat(2,minmax(0,1fr))}
.adds li{border-top:1.5px solid var(--pale);padding:6px 0 22px}
.kit{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-top:26px}
.kit b{font-weight:600;color:var(--deep)}
.kit .tags{margin-top:0}
.gal{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(20px,3vw,34px)}

.end .lead{max-width:42em}
.note{color:var(--mid);font-size:15px}
.card .pacts{margin-top:16px}
@media(min-width:901px){
  .pj.flip{grid-template-columns:minmax(0,7fr) minmax(0,5fr)}
  .pj.flip .words{order:2}
}
@media(max-width:900px){
  .finds{grid-template-columns:minmax(0,1fr)}
  .steps,.adds{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:700px){
  .hero.page .intro{padding-block:88px 230px}
  .steps,.adds,.adds.two,.gal{grid-template-columns:minmax(0,1fr)}
  .rates li{grid-template-columns:minmax(0,8.2em) minmax(0,1fr) 3.2em}
  .cmp td{font-size:24px}
}
`;

const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${meta.ar.title}</title>
<meta name="description" content="${meta.ar.desc}">
<meta name="theme-color" content="#6a9fd8">
<link rel="canonical" href="${page}">
<meta property="og:type" content="website">
<meta property="og:locale" content="ar_SA">
<meta property="og:title" content="${meta.ar.title}">
<meta property="og:description" content="${meta.ar.desc}">
<meta property="og:url" content="${page}">
<meta property="og:image" content="https://saahar2001.github.io/Sahar-Portfoilo/assets/work/share.jpg?v=2">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../assets/icon.svg?v=${V}" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Jost:wght@300..600&family=Markazi+Text:wght@400..700&family=Noto+Sans+Arabic:wght@400;500;600&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display&text=S&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
<link rel="preload" as="image" href="../assets/scene/day.webp" fetchpriority="high">
<link rel="stylesheet" href="../css/site.css?v=${V}">
<style>${css}</style>
<script>(()=>{let l=new URLSearchParams(location.search).get('lang');if(l!=='ar'&&l!=='en'){l=null;try{l=localStorage.getItem('workLang')}catch{}}if(l==='en'){const r=document.documentElement;r.lang='en';r.dir='ltr'}})()</script>
${early}
</head>
<body>
${veil}${prog}
<a class="skip" href="#analysis">${t('انتقال إلى المشاريع', 'Skip to the projects')}</a>
<header class="top"><a class="me" href="../" data-home>${mark}<span>${t('سحر سلطان', 'Sahar Sultan')}</span></a>
<nav id="nav"><a href="#analysis">${t('تحليل المبيعات', 'Sales analysis')}</a><a href="#odoo">${t('موديول Odoo', 'Odoo module')}</a><a href="#contact">${t('تواصل', 'Contact')}</a><a class="cta" href="../" data-home>${t('البورتفوليو الكامل', 'Full portfolio')}</a></nav>
<div class="tools"><button type="button" id="lang" lang="en">English</button><button type="button" id="menu" aria-expanded="false" aria-controls="nav">${t('القائمة', 'Menu')}</button></div></header>
<main>
<section class="hero page" id="home">
<div class="scene" aria-hidden="true"><img class="land" src="../assets/scene/day.webp" alt="" width="2560" height="1333" fetchpriority="high"><img class="planet" src="../assets/scene/planet.webp" alt="" width="900" height="539">${rocket()}</div>
<div class="wrap"><div class="intro"><p class="role">${t('مشروعان شخصيان على بيانات تجريبية', 'Two personal projects on sample data')}</p>
<h1>${t('أعمالي في تحليل البيانات و Odoo', 'My work in data analysis and Odoo')}</h1><div class="rule"><i></i>${spark()}<i></i></div>
<p class="sub">${t('الأول يحلل مبيعات معرض سيارات ويصل إلى نتيجة واضحة: العميل المحتمل الذي يُرد عليه بسرعة يشتري أكثر. والثاني يحوّل هذه النتيجة إلى موديول يعمل داخل Odoo ويقيسها كل يوم.', 'The first analyses the sales of a car showroom and reaches a clear finding: leads that get a fast answer buy more often. The second turns that finding into a module that runs inside Odoo and measures it every day.')}</p>
<div class="acts"><a class="btn" href="#analysis">${t('تحليل مبيعات المعرض', 'The sales analysis')}</a><a class="btn ghost" href="#odoo">${t('موديول Odoo', 'The Odoo module')}</a></div></div></div>
</section>

<div class="sheet">${ridge}
<section class="feat" id="analysis"><div class="wrap">
<article class="pj"><div class="words"><p class="credit">${spark()}<span>${t('مشروع شخصي في تحليل البيانات، على بيانات تجريبية أولّدها بسكربت', 'Personal project in data analysis, on sample data I generate with a script')}</span></p>
<h2>${t('تحليل مبيعات معرض سيارات', 'Showroom sales analytics')}</h2>
<p>${t('تحليل كامل لمعرض سيارات بثلاثة فروع: من أين يأتي العملاء المحتملون، ما الذي يحوّل الاستفسار إلى بيع، وكم من المال ينتظر في المخزون القديم. البيانات على شكل جداول Odoo في CRM والمبيعات والمخزون، وجعلتها غير مرتبة عن قصد، كما يخرج أي تصدير من نظام حقيقي.', 'An end to end analysis of a car showroom with three branches: where its leads come from, what turns a lead into a sale, and how much money is waiting in old stock. The data is shaped like the Odoo tables behind CRM, Sales and Inventory, and it is untidy on purpose, the way an export from a live system is.')}</p>
<div class="pacts">${out(dash, 'فتح اللوحة التفاعلية', 'Open the live dashboard', 'btn')}${out(repo1, 'الكود على GitHub', 'Code on GitHub')}${out(excel, 'تحميل تقرير Excel', 'Download the Excel report')}</div></div>
<figure class="vis"><a class="frame" href="${dash}" target="_blank" rel="noopener">${img('dashboard.webp', 1600, 1269, 'لوحة مبيعات المعرض: ستة مؤشرات، الإيراد الشهري، نسبة البيع حسب المصدر وحسب وقت أول تواصل', 'The showroom sales dashboard: six key figures, revenue by month, sale rate by lead source and by time to first contact')}</a><figcaption>${t('اللوحة تعمل على الجوال، وتفلتر بالفرع والفترة، وكل رسم فيها متاح كجدول. الضغط على الصورة يفتحها.', 'The dashboard works on a phone, filters by branch and period, and offers every chart as a table. Select the picture to open it.')}</figcaption></figure></article>

${part('ماذا تقول البيانات', 'What the data says')}
<ul class="finds">
<li><h4>${t('وسائل التواصل تجلب ثلث العملاء المحتملين وقليلاً من المبيعات', 'Social media brings a third of the leads and few of the sales')}</h4>
<p>${t('من يزور المعرض مباشرة أو يأتي بتوصية ينتهي بالشراء في 48.0% و43.7% من الحالات. إنستقرام وسناب شات يجلبان معاً 35% من الحالات المغلقة، ولا يشتري منها إلا 7.8% و6.2%.', 'Walk in and referral leads end in a sale 48.0% and 43.7% of the time. Instagram and Snapchat together bring 35% of all closed leads and convert at 7.8% and 6.2%.')}</p>
${bars(50, '%', 'نسبة البيع حسب مصدر العميل المحتمل', 'Sale rate by lead source', [['زيارة المعرض', 'Walk in', 48.0], ['توصية', 'Referral', 43.7], ['اتصال هاتفي', 'Phone call', 21.8], ['الموقع الإلكتروني', 'Website', 13.7], ['المعارض', 'Exhibition', 9.4], ['إنستقرام', 'Instagram', 7.8], ['سناب شات', 'Snapchat', 6.2]])}</li>
<li><h4>${t('من يُرد عليه خلال ساعتين يشتري أكثر، وثلث العملاء فقط يُرد عليهم بهذه السرعة', 'Leads answered within two hours are won more often, and only a third are answered that fast')}</h4>
<p>${t('باستثناء زوار المعرض، 18.6% ممن رُد عليهم خلال ساعتين اشتروا، مقابل 8.2% ممن انتظروا أكثر من ثلاثة أيام. والفرق نفسه يظهر داخل كل مصدر على حدة، فاختلاف المصادر وحده لا يفسره.', 'Leaving walk ins out, 18.6% of leads answered within two hours became a sale, against 8.2% of those who waited more than three days. The same gap shows inside every source, so the sources alone do not explain it.')}</p>
${bars(20, '%', 'نسبة البيع حسب وقت أول تواصل', 'Sale rate by time to first contact', [['خلال ساعتين', 'Within 2 hours', 18.6], ['من 2 إلى 24 ساعة', '2 to 24 hours', 16.0], ['من يوم إلى 3 أيام', '1 to 3 days', 11.8], ['أكثر من 3 أيام', 'Over 3 days', 8.2]])}
<p class="aside">${t('هذه علاقة بين رقمين وليست إثباتاً للسبب. على بيانات حقيقية أختبرها قبل بناء قرار عليها.', 'This is an association, not proof of cause. On real data I would test it before acting on it.')}</p></li>
<li><h4>${t('نصف قيمة المخزون أقدم من 90 يوماً', 'Half of the stock value is older than 90 days')}</h4>
<p>${t('34.4 مليون ريال من أصل 69.4 مليون واقفة منذ أكثر من 90 يوماً. وللانتظار ثمن: السيارة التي تباع في أول 30 يوماً متوسط خصمها 1.9% وهامش ربحها 9.4%، وبعد 90 يوماً يرتفع الخصم إلى 5.3% وينخفض الهامش إلى 6.8%.', 'SAR 34.4M of the SAR 69.4M in stock has stood for more than 90 days. Waiting has a price: cars sold in their first 30 days carry an average discount of 1.9% and a margin of 9.4%, cars sold after 90 days carry 5.3% and 6.8%.')}</p>
<table class="cmp"><caption>${t('الخصم والهامش حسب مدة بقاء السيارة قبل بيعها', 'Discount and margin by time in stock before the sale')}</caption>
<thead><tr><td></td><th scope="col">${t('أول 30 يوماً', 'First 30 days')}</th><th scope="col">${t('بعد 90 يوماً', 'After 90 days')}</th></tr></thead>
<tbody><tr><th scope="row">${t('متوسط الخصم', 'Average discount')}</th><td>1.9%</td><td>5.3%</td></tr><tr><th scope="row">${t('هامش الربح', 'Margin')}</th><td>9.4%</td><td>6.8%</td></tr></tbody></table></li>
<li><h4>${t('المبيعات نمت 9.6% عن الأشهر نفسها من العام السابق', 'Sales grew 9.6% on the same months a year earlier')}</h4>
<p>${t('من يناير إلى نوفمبر 2026 بلغت المبيعات 161.4 مليون ريال، مقابل 147.3 مليون ريال في 2025. وأعلى شهرين في الفترة كلها وقعا في رمضان.', 'January to November 2026 closed at SAR 161.4M against SAR 147.3M in 2025. The two highest months of the period both fall in Ramadan.')}</p>
${bars(170, '', 'المبيعات من يناير إلى نوفمبر، بالمليون ريال', 'Sales from January to November, in SAR million', [['2025', '2025', 147.3], ['2026', '2026', 161.4]])}</li>
</ul>

${part('كيف بنيته', 'How it is built')}
<ol class="steps">${items([
  ['تصديرات خام غير مرتبة', 'Untidy raw exports', 'سكربت Python يكتب ملفات CSV فيها مشاكل حقيقية: صفوف مكررة، تواريخ بأكثر من صيغة، وأسماء مكتوبة بأكثر من طريقة.', 'A Python script writes CSV exports with real problems: duplicates, mixed date formats, names typed in several ways.'],
  ['التنظيف', 'Cleaning', '14 فحصاً وإصلاحاً، وكل إصلاح معدود في تقرير جودة البيانات. بعدها يطابق إجمالي كل طلب مجموع بنوده.', '14 checks and fixes, each one counted in a data quality report. Afterwards every order total matches the sum of its lines.'],
  ['الأسئلة بلغة SQL', 'Questions in SQL', '12 استعلاماً، كل استعلام يجيب عن سؤال إداري واحد، باستخدام JOIN و CTE و Window Functions.', '12 queries, one business question each, with joins, CTEs and window functions.'],
  ['النتائج', 'Results', 'لوحة تفاعلية، وتقرير Excel للإدارة من 13 ورقة برسوم أصلية، وتوصيات واضحة.', 'A live dashboard, an Excel report for management with 13 sheets and native charts, and clear recommendations.'],
])}</ol>
${kit(['Python', 'pandas', 'SQL (SQLite)', 'matplotlib', 'Excel', 'JavaScript'])}
</div></section>

<section class="band"><div class="wrap about"><div><h2>${t('من النتيجة إلى النظام', 'From the finding to the system')}</h2>
<p class="lead">${t('نظام Odoo القياسي لا يسجل متى حصل أول تواصل مع العميل المحتمل، ولا تجارب القيادة. لذلك بنيت موديولاً يسجلهما ويقيسهما، حتى تخرج الأرقام من النظام نفسه وليس من ملف جانبي.', 'Standard Odoo CRM records neither the first contact with a lead nor the test drives. So I built a module that records and measures both, so the numbers come from the system and not from a spreadsheet kept on the side.')}</p></div>
<dl class="facts"><div><dd>18.6%</dd><dt>${t('نسبة البيع عند الرد خلال ساعتين', 'Sale rate when answered within two hours')}</dt></div><div><dd>8.2%</dd><dt>${t('نسبة البيع عند الرد بعد أكثر من ثلاثة أيام', 'Sale rate when answered after more than three days')}</dt></div></dl></div></section>

<section class="wrap proj" id="odoo">
<article class="pj flip"><div class="words"><p class="credit">${spark()}<span>${t('مشروع شخصي في تطوير Odoo. الشاشات من قاعدة بيانات محلية للتجربة، بياناتها تجريبية', 'Personal project in Odoo development. The screens show a local test database filled with sample data')}</span></p>
<h2>${t('موديول CRM للمعارض على Odoo 17', 'Showroom CRM for Odoo 17')}</h2>
<p>${t('موديول يقيس كم ينتظر كل عميل محتمل حتى أول تواصل، وينبّه المستشار عند تجاوز الوقت المستهدف، ويحجز تجارب القيادة على العميل نفسه، ويعرض نسبة البيع حسب سرعة الرد.', 'An Odoo 17 module that measures how long every lead waits for a first contact, reminds the sales advisor when that wait passes a target, books test drives on the lead, and reports the sale rate by response time.')}</p>
<div class="pacts">${out(repo2, 'الكود على GitHub', 'Code on GitHub', 'btn')}</div></div>
<figure class="vis"><div class="lap">${shot('lead-form.webp', 1440, 860, 'نموذج العميل المحتمل في Odoo وفيه تبويب وقت الرد وتجارب القيادة', 'The Odoo lead form with the Response and Test Drives tab')}</div><figcaption>${t('تبويب وقت الرد وتجارب القيادة داخل نموذج العميل المحتمل', 'The Response and Test Drives tab on the lead form')}</figcaption></figure></article>

${part('ماذا يضيف', 'What it adds')}
<ul class="adds">${items([
  ['وقت الرد على كل عميل محتمل', 'Response time on every lead', 'تاريخ أول تواصل، ووقت الرد بالساعات، وفئة الرد. مع زر لتسجيل التواصل، ونقل العميل إلى مرحلة أخرى يُحسب تواصلاً أيضاً.', 'First contact date, response time in hours and a response band. A Mark as Contacted button, and moving the lead to another stage also counts as a first contact.'],
  ['تنبيه واحد لكل عميل', 'One alert per lead', 'إجراء مجدول يعمل كل 30 دقيقة. إذا تجاوز الانتظار الوقت المستهدف تصل المستشار مهمة واحدة دون تكرار. والوقت المستهدف يُضبط من الإعدادات، وافتراضياً ساعتان.', 'A scheduled action runs every 30 minutes. A lead that has waited longer than the target gets one To Do activity for its advisor, not a new one on every run. The target is a setting, two hours by default.'],
  ['تجارب القيادة', 'Test drives', 'موديل جديد بقائمته الخاصة: رقم مرجعي تلقائي، موديل السيارة، المستشار، الموعد، المدة، الحالة ورأي العميل. بعروض القائمة والنموذج والتقويم والتحليل.', 'A new model with its own menu: reference from a sequence, vehicle model, advisor, date, duration, status and customer feedback. List, form, calendar, pivot and graph views.'],
  ['تقرير نسبة البيع', 'Sale rate report', 'نسبة البيع ومتوسط وقت الرد للحالات المغلقة، حسب فئة الرد أو المصدر أو المستشار أو الفريق.', 'Sale rate and average response time of closed leads, by response band, source, advisor or team.'],
  ['الصلاحيات', 'Access rules', 'المستشار يرى تجارب القيادة الخاصة به، ومدير المبيعات يراها كلها، والسجلات تبقى داخل شركتها.', 'Advisors see their own test drives, sales managers see all of them, and records stay inside their company.'],
  ['اللغة العربية', 'Arabic', 'الواجهة بالإنجليزية ومعها ترجمة عربية.', 'English interface with an Arabic translation.'],
])}</ul>

${part('الشاشات', 'Screens')}
<div class="gal">
${fig('response-pivot.webp', 1440, 860, 'تقرير تحليل وقت الرد في Odoo', 'The response time analysis report in Odoo', 'نسبة البيع ومتوسط وقت الرد حسب فئة الرد', 'Sale rate and average response time by response band')}
${fig('test-drives-calendar.webp', 1440, 860, 'تقويم تجارب القيادة في Odoo', 'The test drives calendar in Odoo', 'تجارب القيادة على التقويم', 'Test drives on the calendar')}
${fig('test-drives-list.webp', 1440, 860, 'قائمة تجارب القيادة في Odoo', 'The test drives list in Odoo', 'قائمة تجارب القيادة', 'The test drives list')}
${fig('lead-form-ar.webp', 1440, 860, 'نموذج العميل المحتمل بالواجهة العربية', 'The lead form in the Arabic interface', 'النموذج نفسه بالواجهة العربية', 'The same form in the Arabic interface')}
</div>

${part('كيف بنيته', 'How it is built')}
<ul class="adds two">${items([
  ['15 اختباراً آلياً', '15 automated tests', 'تغطي وقت الرد والفئات وقواعد أول تواصل والتنبيه وتجارب القيادة. آخر تشغيل على Odoo 17: نجحت كلها.', 'They cover the response time and bands, the first contact rules, the alert and the test drive rules. Last run on Odoo 17: all passed.'],
  ['حقول محسوبة ومخزنة', 'Stored computed fields', 'وقت الرد وفئته محسوبان ومخزنان، فيمكن تجميعهما وفلترتهما في التقارير دون إبطاء قائمة العملاء.', 'Response time and band are computed and stored, so they can be grouped and filtered in reports without slowing the lead list.'],
  ['أول تواصل لا يتغير', 'The first contact is kept', 'تسجيل التواصل مرة ثانية لا يحرك التاريخ الأول، فلا يمكن تحسين وقت الرد بعد وقوعه.', 'Marking a lead as contacted twice does not move the first date, so the response time cannot be improved after the fact.'],
  ['قراءة البيانات من خارج Odoo', 'Reading the data from outside Odoo', 'أداة Python تقرأ الحالات المغلقة عبر الـ API الخارجي (XML-RPC) بصلاحية قراءة فقط، وتكتب ملف Excel، وتتحقق أن عدد الصفوف يساوي العدد في Odoo.', 'A Python tool reads closed leads through the external API (XML-RPC), read only, writes an Excel file and checks that the number of rows equals the number Odoo counts.'],
])}</ul>
${kit(['Odoo 17', 'Python', 'PostgreSQL', 'XML', 'Docker'])}
</section>
</div>
</main>

<section class="end" id="contact"><img class="land" src="../assets/scene/night.webp" alt="" width="2560" height="1156" loading="lazy" aria-hidden="true"><img class="planet" src="../assets/scene/planet.webp" alt="" width="900" height="539" loading="lazy" aria-hidden="true">${rocket('2', 'rocket2')}
<div class="wrap"><h2>${t('عني', 'About me')}</h2>
<p class="lead">${t('سحر سلطان، أخصائية تحول رقمي في المدينة المنورة. في عملي أتعامل مع بيانات Odoo: أفهم موديلاته، وأستخرج البيانات عبر الـ API، وأحولها إلى تقارير.', 'Sahar Sultan, digital transformation specialist in Madinah. In my job I work with Odoo data: mapping its models, extracting data through the API and turning it into reports.')}</p>
<div class="card"><div class="end-grid"><div><a class="mail" href="mailto:saharismail2001@gmail.com" dir="ltr">saharismail2001<wbr>@gmail.com</a>
<ul class="social"><li><a href="https://www.linkedin.com/in/sahar-sultan-/" target="_blank" rel="noopener">LinkedIn</a></li><li><a href="https://github.com/Saahar2001" target="_blank" rel="noopener">GitHub</a></li><li><a href="https://wa.me/966557915079" target="_blank" rel="noopener">${t('واتساب', 'WhatsApp')}</a></li><li><a href="../Sahar_Sultan_CV.pdf" download>${t('السيرة الذاتية', 'CV')}</a></li></ul></div>
<div><p class="note">${t('المشروعان شخصيان، وبياناتهما تجريبية مولّدة بسكربت ولا تصف شركة حقيقية.', 'Both are personal projects. Their data is sample data generated by a script and does not describe a real company.')}</p>
<div class="pacts"><a class="btn" href="../" data-home>${t('البورتفوليو الكامل', 'Full portfolio')}</a></div></div></div></div></div>
<footer><div class="wrap">${mark}<span>${t('سحر سلطان', 'Sahar Sultan')}</span><span>${t('أخصائية تحول رقمي', 'Digital Transformation Specialist')}</span><span>© 2026</span></div></footer></section>
<dialog id="view"><button type="button" id="close" aria-label="إغلاق">×</button><div id="body"></div></dialog>
${libs('../')}
<script type="module">
import * as M from '../js/motion.js?v=${V}';
{
  const root = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const title = ${JSON.stringify({ ar: meta.ar.title, en: meta.en.title })}, btn = $('#lang');
  /* Language: the choice stays on this page, and the links back to the portfolio carry it */
  function set(l, keep) {
    const y = scrollY / Math.max(1, root.scrollHeight - innerHeight);
    root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr'; document.title = title[l];
    btn.textContent = l === 'ar' ? 'English' : 'العربية'; btn.lang = l === 'ar' ? 'en' : 'ar'; $('#close').ariaLabel = l === 'ar' ? 'إغلاق' : 'Close';
    $$('img[data-en]').forEach(i => { i.alt = i.dataset[l]; }); $$('a[data-home]').forEach(a => { a.href = '../?lang=' + l; });
    if (y > .01) scrollTo({ top: y * (root.scrollHeight - innerHeight), behavior: 'instant' });
    if (keep) { try { localStorage.setItem('workLang', l); } catch {} }
  }
  btn.addEventListener('click', () => M.swap(btn, () => set(root.lang === 'ar' ? 'en' : 'ar', true)));
  set(root.lang === 'en' ? 'en' : 'ar');
  /* The top bar turns solid once the page leaves the opening */
  const update = () => root.classList.toggle('lit', scrollY > 30); let asked = false;
  addEventListener('scroll', () => { if (!asked) { asked = true; requestAnimationFrame(() => { asked = false; update(); }); } }, { passive: true }); update();
  /* Menu */
  const menu = $('#menu'), openMenu = on => { root.classList.toggle('menu', on); menu.setAttribute('aria-expanded', on); if (on) M.menuIn($('#nav')); };
  menu.addEventListener('click', () => openMenu(!root.classList.contains('menu')));
  addEventListener('keydown', e => { if (e.key === 'Escape') openMenu(false); });
  $('#nav').addEventListener('click', e => { if (e.target.closest('a')) openMenu(false); });
  /* A full picture, with its caption */
  const view = $('#view'), body = $('#body'); let from = null;
  document.addEventListener('click', e => {
    const shot = e.target.closest('button.shot'); if (!shot) return;
    const i = shot.querySelector('img'), n = new Image(), p = document.createElement('p'); n.src = i.src; n.alt = i.alt; p.textContent = i.alt; body.replaceChildren(n, p); view.showModal(); from = i; M.viewIn(i, n, p);
  });
  const shut = () => M.viewOut(view, from, () => view.close());
  $('#close').onclick = shut; view.addEventListener('click', e => { if (e.target === view || e.target === body) shut(); });
  view.addEventListener('cancel', e => { e.preventDefault(); shut(); });
  M.init();
}
</script>
</body>
</html>
`;

mkdirSync(join(root, 'data-odoo'), { recursive: true });
writeFileSync(join(root, 'data-odoo', 'index.html'), html);
console.log('data-odoo/index.html', (html.length / 1024).toFixed(1) + ' KB');
