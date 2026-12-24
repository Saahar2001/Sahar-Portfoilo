/* The letter in the heart of the flake. Every finished line lights two arms; when it is sent, the flake flies off with it and a new one comes down. */
export function letter({ $, $$, words, film }) {
  const form = $('#write'), heart = $('.heart'), send = $('.send', form), f = form.elements, to = $('.mail a').getAttribute('href').slice(7);
  const clean = e => e.value.trim(), good = { name: () => clean(f.name).length > 1, email: () => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean(f.email)), message: () => clean(f.message).length > 3 }, ask = { name: 'needName', email: 'needEmail', message: 'needMsg' };
  const state = s => { heart.dataset.state = s; send.disabled = s === 'sending'; const k = s === 'sending' ? 'sending' : 'send', b = $('span', send); b.dataset.t = k; b.textContent = words()[k]; };
  const count = () => { let n = 0; for (const k in good) { const ok = good[k](); f[k].classList.toggle('ok', ok); if (ok) n++; } film()?.letter.lit(n * 2); return n; };
  const say = $('.say', form), tell = k => { say.textContent = k ? words()[ask[k]] : ''; if (k) say.dataset.t = ask[k]; else say.removeAttribute('data-t'); for (const n in good) if (n === k) { f[n].setAttribute('aria-invalid', 'true'); f[n].setAttribute('aria-describedby', 'say'); } else { f[n].removeAttribute('aria-invalid'); f[n].removeAttribute('aria-describedby'); } };
  form.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') && good[e.target.name]()) tell(); count(); });
  /* the same words for the reader's own mail program, if the way from here is closed */
  const byMail = () => 'mailto:' + to + '?subject=' + encodeURIComponent(words().mailSubject + clean(f.name)) + '&body=' + encodeURIComponent(clean(f.message) + '\n\n' + clean(f.name) + '\n' + clean(f.email));
  async function post() {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 14000);
    try {
      const a = await fetch('https://formsubmit.co/ajax/' + to, { method: 'POST', signal: stop.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ name: clean(f.name), email: clean(f.email), message: clean(f.message), _subject: words().mailSubject + clean(f.name), _replyto: clean(f.email), _template: 'table', _captcha: 'false' }) });
      const j = await a.json().catch(() => ({})); return a.ok && String(j.success) !== 'false';
    } catch { return false; } finally { clearTimeout(t); }
  }
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (heart.dataset.state === 'sending') return;
    const miss = ['name', 'email', 'message'].find(k => !good[k]()); tell(miss); if (miss) { f[miss].focus({ preventScroll: true }); return; } if (f.website.value) { state('sent'); return; }
    document.activeElement?.blur(); state('sending'); const [ok] = await Promise.all([post(), new Promise(r => setTimeout(r, 500))]);
    if (!ok) { $('.fail a', heart).href = byMail(); state('fail'); $('.fail a', heart).focus({ preventScroll: true }); return; }
    const show = film(); if (show) { heart.classList.add('away'); show.letter.send(); await new Promise(r => setTimeout(r, 1500)); }
    form.reset(); count(); state('sent'); heart.classList.add('seed'); heart.classList.remove('away'); void heart.offsetWidth; heart.classList.remove('seed'); $('.sent button', heart).focus({ preventScroll: true });
  });
  for (const b of $$('.again-letter', heart)) b.addEventListener('click', () => { state('write'); count(); f.name.focus({ preventScroll: true }); });
  state('write');
}
