/* node pack.mjs frames out : each reel becomes one file, so the page asks for four files and not for 588.
   What a file holds: how many pictures (4 bytes), then the number and the length of each one (4 + 4 bytes),
   then the pictures one after another, rough first, then finer and finer. */
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const [FROM, OUT] = process.argv.slice(2); mkdirSync(OUT, { recursive: true });
for (const reel of ['g', 'gm', 'd', 'dm']) {
  const files = readdirSync(`${FROM}/${reel}`).filter(f => f.endsWith('.webp')).sort(), n = files.length, order = [], seen = new Set();
  const add = (k, at) => { if (!seen.has(k)) { seen.add(k); if (at === undefined) order.push(k); else order.splice(at, 0, k); } };
  add(n - 1); order.length = 0;
  for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < n; i += step) add(i);
  order.splice(6, 0, n - 1);
  const data = order.map(k => readFileSync(`${FROM}/${reel}/${String(k).padStart(3, '0')}.webp`)), head = new Uint32Array(1 + 2 * n);
  head[0] = n; order.forEach((k, i) => { head[1 + 2 * i] = k; head[2 + 2 * i] = data[i].length; });
  if (new Set(order).size !== n) throw new Error('a picture is missing or doubled in ' + reel);
  writeFileSync(`${OUT}/${reel}.bin`, Buffer.concat([Buffer.from(head.buffer), ...data]));
  console.log(reel, n, 'pictures,', Math.round((head.byteLength + data.reduce((a, b) => a + b.length, 0)) / 1024), 'KB, first', order.slice(0, 9).join(' '));
}
