// What both pages share: the version that refreshes the stylesheet and scripts, the spark, her mark, the rocket,
// and the pieces the motion needs (the opening veil, the snow ridge, the line that follows the scroll).
// Used by src/build.mjs (the portfolio) and src/build-work.mjs (the projects page).
export const V = 13;
const SPK = 'M0-10C1.1-3.2 3.2-1.1 10 0 3.2 1.1 1.1 3.2 0 10-1.1 3.2-3.2 1.1-10 0-3.2-1.1-1.1-3.2 0-10Z';
export const spark = (c = 'spk') => `<svg class="${c}" viewBox="-10 -10 20 20" aria-hidden="true"><path d="${SPK}"/></svg>`;
// Her mark: the letter S in a ring, as in her profile picture.
export const mark = `<span class="mark" aria-hidden="true">S</span>`;
const body = 'M0-132C24-100 30-52 30 4L30 56L-30 56L-30 4C-30-52-24-100 0-132Z';
// The rocket. A page can hold two (one leaves the opening, one arrives at the end), so each gets its own ids.
export const rocket = (n = '', c = 'rocket') => `<svg class="${c}" viewBox="-70 -140 140 360" aria-hidden="true"><defs>
<linearGradient id="rk-tr${n}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="rk-bd${n}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#cfe2f5"/></linearGradient>
<linearGradient id="rk-dk${n}" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#143b76"/><stop offset="1" stop-color="#3273bd"/></linearGradient>
<linearGradient id="rk-wn${n}" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#b9daf5"/><stop offset="1" stop-color="#5f9fdc"/></linearGradient>
<clipPath id="rk-bc${n}"><path d="${body}"/></clipPath></defs><g class="rk">
<path class="trail" d="M-11 64L11 64L30 218L-30 218Z" fill="url(#rk-tr${n})"/>
<path d="M-30 2C-54 20-62 56-58 92L-30 58Z" fill="url(#rk-dk${n})"/><path d="M30 2C54 20 62 56 58 92L30 58Z" fill="url(#rk-dk${n})"/>
<path d="M-18 56L18 56L13 70L-13 70Z" fill="#143b76"/>
<path d="${body}" fill="url(#rk-bd${n})" stroke="#1d4f93" stroke-opacity=".5" stroke-width="1.4"/>
<rect x="-40" y="-134" width="80" height="58" fill="url(#rk-dk${n})" clip-path="url(#rk-bc${n})"/><rect x="-40" y="-70" width="80" height="6" fill="#6ea8e0" clip-path="url(#rk-bc${n})"/>
<circle cy="-30" r="14.5" fill="#143b76"/><circle cy="-30" r="9.8" fill="url(#rk-wn${n})"/>
<path d="M0 12C5.5 30 5.5 64 0 88C-5.5 64-5.5 30 0 12Z" fill="url(#rk-dk${n})"/></g></svg>`;

// Rolling snow hills, drawn once from a fixed seed so every build gives the same line.
const hills = (seed, n, lo, hi, W = 2880, H = 150) => {
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const p = Array.from({ length: n + 1 }, (_, i) => [Math.round(i * W / n), Math.round(H - (lo + rnd() * (hi - lo)))]);
  let d = `M0 ${H}V${p[0][1]}`;
  for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], m = Math.round((x0 + x1) / 2); d += `C${m} ${y0} ${m} ${y1} ${x1} ${y1}`; }
  return d + `V${H}Z`;
};
// The snow ridge that climbs over the opening scene as the page scrolls. Two rows of hills, the far one a little bluer.
export const ridge = `<svg class="ridge" viewBox="0 0 2880 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path class="r2" d="${hills(7, 15, 58, 146)}"/><path class="r1" d="${hills(41, 21, 26, 104)}"/></svg>`;
// The veil the page opens from: her S inside a ring. It is only shown when js/motion.js is going to open it.
export const veil = `<div class="veil" aria-hidden="true"><div class="veil-in"><svg class="veil-ring" viewBox="-60 -60 120 120"><circle r="56" pathLength="1"/></svg><span class="mark">S</span></div></div>`;
// The line at the top that follows the scroll, with a snowflake at its tip.
export const prog = `<div class="prog" aria-hidden="true"><i></i>${spark('spk tipk')}</div>`;
// Decides, before anything is painted, whether this visit opens from the veil: a first visit or a reload opens in full,
// a move between the two pages opens short, going back opens nothing. Never when the visitor asked for less motion.
export const early = `<script>(()=>{try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const r=document.documentElement,s=sessionStorage,n=s.getItem('nav'),e=performance.getEntriesByType('navigation')[0],k=e?e.type:'';s.removeItem('nav');if(k==='back_forward')return;if(n||!s.getItem('seen')||k==='reload'){r.classList.add('pre');if(n)r.classList.add('quick');setTimeout(()=>{if(!r.classList.contains('go'))r.classList.remove('pre')},4500)}}catch(e){}})()</script>`;
// The motion libraries, read before the page's own script. base is '' for the portfolio and '../' for the projects page.
export const libs = base => ['gsap', 'ScrollTrigger', 'SplitText', 'lenis'].map(f => `<script defer src="${base}js/vendor/${f}.min.js"></script>`).join('');
