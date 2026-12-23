// What both pages share: the version that refreshes the stylesheet and script, the spark, her mark and the rocket.
// Used by src/build.mjs (the portfolio) and src/build-work.mjs (the projects page).
export const V = 12;
const SPK = 'M0-10C1.1-3.2 3.2-1.1 10 0 3.2 1.1 1.1 3.2 0 10-1.1 3.2-3.2 1.1-10 0-3.2-1.1-1.1-3.2 0-10Z';
export const spark = (c = 'spk') => `<svg class="${c}" viewBox="-10 -10 20 20" aria-hidden="true"><path d="${SPK}"/></svg>`;
// Her mark: the letter S in a ring, as in her profile picture.
export const mark = `<span class="mark" aria-hidden="true">S</span>`;
const body = 'M0-132C24-100 30-52 30 4L30 56L-30 56L-30 4C-30-52-24-100 0-132Z';
export const rocket = `<svg class="rocket" viewBox="-70 -140 140 360" aria-hidden="true"><defs>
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
