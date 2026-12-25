// What does the film do behind the words? travelling-check.mjs knows where
// the picture and the words stand, travelling-sweep.mjs how the words fall;
// neither sees what passes under a line while the film plays on (calendar
// leaves, grains, a frame's edge). This takes every line's place from the
// built page, draws the film without the site, small, and measures at every
// moment what is under that line: `dark`, the share of it where the letters
// are hard to read (contrast under 4.5), and `busy`, how much edge there is.
// Also: what in the top bar touches the source note.
//
//   bash build.sh && node website/scripts/travelling-behind.mjs [scene[:unit] …] [--size 927x800] [--for 24] [--all] [--show out.png]
//
// It opens each answer by its address, so it does not see the arrival.
// Not part of the build: it needs a browser. About seven minutes for all (alone).

import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARRANGED } from '../travelling/captions.js';
import { addressOf } from '../travelling/world.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = resolve(site, '../dist');
const args = process.argv.slice(2);
const opt = (name, other) => { const i = args.indexOf(`--${name}`); return i < 0 ? other : args.splice(i, 2)[1]; };
const [W, H] = opt('size', '927x800').split('x').map(Number);
const long = Number(opt('for', 24));
const show = opt('show', null); // a picture of each place's worst moment, the lines drawn over it
const every = args.includes('--all') && !!args.splice(args.indexOf('--all'), 1);
const places = ARRANGED.questions.flatMap((name, q) => [0, 1, 2, 3].map((unit) => ({ name, unit, to: addressOf(q, unit) })))
  .filter(({ name, unit }) => !args.length || args.some((a) => a === name || a === `${name}:${unit}`));

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  let file = join(DIST, decodeURIComponent(req.url.split('?')[0]));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
  return createReadStream(file).pipe(res);
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const base = `http://127.0.0.1:${server.address().port}/travelling`;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

// 1. Where every line is, in the film's own measure (0..1).
const bar = [];
const lines = async (page, place) => {
  await page.goto(base + place.to);
  await page.waitForSelector('.trv-film.shown[data-plays]', { timeout: 30000 });
  await page.waitForFunction(() => document.querySelector('.trv-words:not(.gone) .trv-words__under'), null, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(700);
  const got = await page.evaluate(() => {
    const f = document.querySelector('.trv-film').getBoundingClientRect();
    const rects = (el) => { const r = document.createRange(); r.selectNodeContents(el); return [...r.getClientRects()].filter((q) => q.width > 2); };
    const out = [];
    const walker = document.createTreeWalker(document.querySelector('.trv-words:not(.gone)'), NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.data.trim() || node.parentElement.closest('video, .trv-words__film i')) continue;
      const r = document.createRange(); r.selectNodeContents(node);
      const [, ...c] = getComputedStyle(node.parentElement).color.match(/rgba?\((\d+), (\d+), (\d+)/) || [0, 69, 74, 108];
      let first = true;
      for (const q of r.getClientRects()) if (q.width > 3) out.push({ first: first && !(first = false), says: node.data.trim().slice(0, 34), ink: c.map(Number), box: [(q.left - f.left) / f.width, (q.top - f.top) / f.height, q.width / f.width, q.height / f.height] });
    }
    // The bar, as it is once a way has been walked: then "All four" is there too.
    const panel = document.querySelector('.trv-console'); panel.classList.add('walked');
    const note = panel.querySelector('.trv-console__note');
    const near = note ? [...panel.querySelectorAll('.trv-console__units button, .trv-console__more, h2')].flatMap((e) => {
      const x = e.getBoundingClientRect();
      return rects(note).filter((a) => a.bottom > x.top && a.top < x.bottom && a.left < x.right + 2 && a.right > x.left - 2).map(() => e.textContent.trim() || e.className);
    }) : [];
    return { out, near: [...new Set(near)] };
  });
  if (got.near.length) bar.push(`${place.name}:${place.unit}: the source note touches ${got.near.join(', ')}`);
  return got.out;
};
const todo = [...places];
await Promise.all([0, 1, 2, 3].map(async () => {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.addInitScript(() => { for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) window.WebGL2RenderingContext.prototype[n] = () => {}; });
  while (todo.length) { const p = todo.shift(); p.lines = await lines(page, p); }
  await page.close();
}));

if (process.env.TIMES) console.log('lines', performance.now() / 1000);
// 2. The film without the site, and what is under those lines.
const names = [...new Set(places.map((p) => p.name))];
const { outputFiles } = await build({
  stdin: {
    contents: `import { DefaultLoadingManager } from 'three';
      import { makeStage } from './travelling/film/stage.js';
      import { arrange } from './travelling/captions.js';
      import { shapeStage, STAGE } from './travelling/world.js';
      ${names.map((n, i) => `import s${i} from './travelling/film/scenes/${n}.js';`).join('\n')}
      const canvas = document.createElement('canvas');
      const stage = makeStage(canvas, { ${names.map((n, i) => `${JSON.stringify(n)}: s${i}`).join(', ')} }, { shadows: 256 });
      shapeStage(${W - 32}, ${H - 24});
      const k = 460 / STAGE.w, w = 460, h = Math.round(STAGE.h * k);
      stage.size(w, h, 1);
      const sheet = document.createElement('canvas'); sheet.width = w; sheet.height = h;
      const c = sheet.getContext('2d', { willReadFrequently: true });
      const lum = (r, g, b) => { const f = (v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      let clock = 0;
      const drawn = (p, t) => {
        c.textBaseline = 'middle';
        for (const l of p.lines) {
          const [bx, by, bw, bh] = [l.box[0] * w, l.box[1] * h, l.box[2] * w, l.box[3] * h];
          c.strokeStyle = 'rgba(28,28,110,.35)'; c.lineWidth = 0.6; c.strokeRect(bx, by, bw, bh);
          if (l.first) { c.fillStyle = 'rgb(' + l.ink + ')'; c.font = bh * 0.72 + 'px sans-serif'; c.fillText(l.says, bx, by + bh / 2, Math.max(bw, 20)); }
        }
        c.fillText(p.name + ':' + p.unit + ' @ ' + t.toFixed(1), 8, 10);
        return sheet.toDataURL();
      };
      window.watch = async (p, long, show) => {
        const { x, y, tall } = arrange(p.name, p.unit).film;
        stage.look({ x: x * k, y: y * k, tall: tall * k });
        const from = clock; stage.go(p.name, p.unit, from, 'here');
        const seen = p.lines.map(() => []); let worst = 0, picture = null;
        for (let t = 3; t <= long; t += 0.6) {
          stage.draw(from + t); clock = from + t + 5;
          if (t < 4) continue;
          c.fillStyle = '#dfe8f5'; c.fillRect(0, 0, w, h); c.drawImage(canvas, 0, 0);
          let bad = 0;
          p.lines.forEach((l, n) => {
            const [bx, by, bw, bh] = [l.box[0] * w, l.box[1] * h, l.box[2] * w, l.box[3] * h].map(Math.round);
            if (bw < 2 || bh < 2 || bx < 0 || by < 0 || bx + bw > w || by + bh > h) return;
            const d = c.getImageData(bx, by, bw, bh).data; const ink = lum(...l.ink);
            let dark = 0, busy = 0; const L = new Float32Array(bw * bh);
            for (let i = 0; i < L.length; i += 1) { L[i] = lum(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); if ((L[i] + 0.05) / (ink + 0.05) < 4.5) dark += 1; }
            for (let i = 0; i < L.length; i += 1) if ((i % bw && Math.abs(L[i] - L[i - 1]) > 0.09) || (i >= bw && Math.abs(L[i] - L[i - bw]) > 0.09)) busy += 1;
            seen[n].push([t, dark / L.length, busy / L.length]); bad += Math.max(dark, busy) / L.length;
          });
          if (show && bad > worst) { worst = bad; picture = drawn(p, t); }
        }
        return { seen, picture };
      };`,
    resolveDir: site,
  },
  bundle: true, define: { 'import.meta.env.BASE_URL': '"/"' }, write: false, format: 'iife', target: 'es2022',
});
if (process.env.TIMES) console.log('built', performance.now() / 1000);
const found = [];
const pictures = [];
const left = [...places];
await Promise.all([0, 1, 2].map(async () => {
  const page = await browser.newPage();
  page.on('pageerror', (e) => found.push({ line: `✗ ${e.message}`, worst: 9 }));
  await page.route('http://film.test/**', (r) => { const file = resolve(site, 'public', new URL(r.request().url()).pathname.slice(1)); return existsSync(file) && statSync(file).isFile() ? r.fulfill({ path: file }) : r.fulfill({ body: '', contentType: 'text/html' }); });
  await page.goto('http://film.test/');
  await page.addScriptTag({ content: outputFiles[0].text });
  while (left.length) {
    const p = left.shift();
    const { seen, picture } = await page.evaluate((a) => window.watch(...a), [p, long, !!show]);
    if (picture) pictures.push(picture);
    p.lines.forEach((l, n) => {
      if (!seen[n].length) return;
      for (const [kind, i, most] of [['dark', 1, 0.04], ['busy', 2, 0.04]]) {
        const top = seen[n].reduce((a, b) => (b[i] > a[i] ? b : a));
        const often = seen[n].filter((s) => s[i] > most).length / seen[n].length;
        if (every || top[i] > most) found.push({ worst: top[i] / most, line: `${`${p.name}:${p.unit}`.padEnd(12)} ${kind} ${top[i].toFixed(2)} at ${top[0].toFixed(1)} s, ${Math.round(often * 100)}% of the time: "${l.says}"` });
      }
    });
  }
}));
if (process.env.TIMES) console.log('watched', performance.now() / 1000);
if (show) {
  const page = await browser.newPage({ viewport: { width: 1860, height: 400 } });
  await page.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(4,1fr);gap:4px">${pictures.map((p) => `<img src="${p}" style="width:100%">`).join('')}`);
  await page.screenshot({ path: show, fullPage: true });
}
await browser.close();
server.close();
found.sort((a, b) => b.worst - a.worst).forEach((f) => console.log(f.line));
bar.forEach((b) => console.log('✗', b));
console.log(`[travelling-behind] ${places.length} places, ${places.reduce((n, p) => n + p.lines.length, 0)} lines at ${W}x${H}: ${found.length} with something behind them, ${bar.length} in the bar`);
