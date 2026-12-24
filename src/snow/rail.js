/* The menu walks along with the visitor: a small flake rolls on a line under the names of all sections. */
export function rail($, $$) {
  const folds = $$('.me polygon'), sign = $('.me .mark'), still = matchMedia('(prefers-reduced-motion: reduce)');
  const nav = $('nav'), box = $('.rail'), dot = $('#here'), done = $('#gone'), links = $$('a', box), root = document.documentElement;
  let c = [], view = 0, wide = 0, lit = -2, last = '';
  const bring = (i, soft) => { if (i < 0 || wide <= view + 4) return; const x = c[i] - view / 2; nav.scrollTo({ left: root.dir === 'rtl' ? x - (wide - view) : x, behavior: soft ? 'smooth' : 'instant' }); };
  const me = {
    ids: links.map(a => a.hash.slice(1)),
    measure() { c = links.map(a => a.offsetLeft + a.offsetWidth / 2); wide = box.offsetWidth; view = nav.clientWidth; last = ''; if (me.k !== undefined) me.at(me.k); bring(lit); },
    /* k = 2.5: half way between the third and the fourth name */
    at(k) {
      me.k = k = Math.max(0, Math.min(c.length - 1, k)); const i = Math.min(c.length - 2, Math.floor(k)), x = c[i] + (c[i + 1] - c[i]) * (k - i), s = x.toFixed(1); if (s === last) return; last = s;
      dot.style.transform = `translateX(${s}px) rotate(${(k * (root.dir === 'rtl' ? -240 : 240)).toFixed(1)}deg)`; const a = c[0]; done.style.transform = `translateX(${Math.min(a, x).toFixed(1)}px) scaleX(${Math.abs(x - a).toFixed(1)})`;
    },
    /* a light runs along the band of her sign, fold after fold: when the snow comes out of it, and at every new section */
    glint(big) { if (still.matches || !sign.animate) return; folds.forEach((p, i) => p.animate([{ fill: 'var(--lit)', stroke: 'var(--lit)', offset: .3 }], { duration: big ? 420 : 340, delay: i * (big ? 105 : 80), easing: 'ease-out' })); if (big) sign.animate([{ scale: 1.18, offset: .28 }, { scale: 1.1, offset: .7 }], { duration: 1500, easing: 'ease-in-out' }); },
    light(i) { if (i === lit) return; if (lit > -2) me.glint(); lit = i; links.forEach((a, j) => j === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); bring(i, true); },
  };
  me.measure(); new ResizeObserver(() => me.measure()).observe(box); return me;
}
