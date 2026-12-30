/**
 * travelling-into.mjs — from the film into a page and back, frame by frame (travelling/INTO-THE-TEXT.md). Not part of the build: it needs a browser, and dist/ (bash build.sh).
 *
 *   node scripts/travelling-into.mjs <folder> [--sizes 1440x900,1185x880,927x820,384x700] [--at notes] [--q "?q=what-is-recorded&unit=leiden"] [--every 50] [--until 1500] [--numbers] [--calm] [--quick] [--unfaded] [--frames]
 *
 * The page's clock is ours, as in travelling-hop.mjs, so a slow machine sees what a visitor sees. For every size: into.png and back.png, a picture at every other moment, and a table of where the film's
 * picture, the paper, the title, the answer, the bar and the column are at each of those moments, and how much of them is to be seen. `--numbers`: only the tables (seconds instead of a minute). `--quick`: only
 * what is photographed is painted; the film is then pale while it goes quiet, and a recording on a phone black, which is not so.
 * `--frames`: every moment as a picture of its own instead of a strip, to make a recording of (`--every 33`). `--unfaded`: nothing fades. It has to read as well then (the owner: "Fading is allowed but it can't be what carries it").
 */
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2);
const opt = (name, or) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : or);
const out = args[0] && !args[0].startsWith('--') ? args[0] : '.';
const [EVERY, UNTIL, NUMBERS, CALM] = [Number(opt('every', 50)), Number(opt('until', 1100)), args.includes('--numbers'), args.includes('--calm')];
const [WHOLE, FRAMES] = [!args.includes('--quick') && !NUMBERS, args.includes('--frames')];
mkdirSync(out, { recursive: true });
const DIST = resolve(fileURLToPath(import.meta.url), '../../../dist');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  let file = join(DIST, decodeURIComponent(req.url.split('?')[0]));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
  return createReadStream(file).pipe(res);
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

const inSize = async (size) => { // (each its own page, side by side)
  const [width, height] = size.split('x').map(Number);
  const phone = width < 480;
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: CALM ? 'reduce' : 'no-preference', ...(phone ? { hasTouch: true, isMobile: true } : {}) });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    window.painting = true;
    for (const name of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
      const paint = WebGL2RenderingContext.prototype[name];
      WebGL2RenderingContext.prototype[name] = function draw(...a) { if (window.painting) paint.apply(this, a); };
    }
    window.along = (ms) => document.getAnimations().forEach((a) => {
      const end = a.effect.getComputedTiming().endTime;
      const now = Number(a.currentTime || 0) + ms;
      if (now >= end) a.finish(); else a.currentTime = now;
    });
    window.sees = () => {
      const seen = (el) => { let k = 1; for (let x = el; x && x !== document.body; x = x.parentElement) k *= Number(getComputedStyle(x).opacity); return k; };
      const of = (sel) => { const el = document.querySelector(sel); if (!el) return null; const b = el.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(100 * seen(el))]; };
      const c = document.querySelector('.trv-film');
      const box = c?.getBoundingClientRect();
      const f = c?.placed?.();
      const k = box ? box.width / c.offsetWidth : 1;
      return {
        film: f ? [Math.round(box.left + f.x * k), Math.round(box.top + f.y * k), Math.round(f.tall * k), Math.round(100 * seen(c))] : null,
        words: of('.trv-words'),
        paper: of('.trv-pg__ground'), title: of('.trv-pg__leaf:not(.goes) h1'), answer: of('.trv-pg__answer'), bar: of('.trv-pg__crumb > a'), said: of('.trv-pg__said:not(.name)'), column: of('.trv-col nav'), marks: of('.trv-pg__marks'), door: of('.trv-pg__film'),
      };
    };
  });
  if (args.includes('--unfaded')) await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => document.head.append(Object.assign(document.createElement('style'), { textContent: '.trv.reads .trv-stage > :not(.trv-film):not(.trv-opening):not(.trv-ground):not(.trv-haze) { transition: opacity 0s 0.5s !important; } @keyframes trv-into-under { from { opacity: 1; } }' }))));
  await page.clock.install();
  await page.goto(`http://127.0.0.1:${server.address().port}/travelling/${opt('q', '') || `?at=${opt('at', 'notes')}`}`);
  await page.waitForFunction(() => document.querySelector('.trv-film[data-plays]'), null, { timeout: 60000 }).catch(() => null);
  await page.waitForTimeout(2000);
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 5000);
  await (await context.newCDPSession(page)).send('Animation.setPlaybackRate', { playbackRate: 0 }); // (what CSS moves goes by `along` from here on)
  await page.evaluate(() => { window.painting = false; });
  const go = async (ms, step) => {
    for (let left = ms; left > 0.5; left -= step) {
      const d = Math.round(Math.min(step, left));
      await page.clock.runFor(d);
      await page.evaluate((n) => window.along(n), d);
    }
  };
  await go(6000, 100);
  for (let n = 0; phone && n < 6 && (await page.locator('.trv-wayin.tells').count()); n += 1) { await page.keyboard.press('ArrowDown'); await go(1500, 100); }
  const film = async (name) => {
    const [shots, rows] = [[], []];
    for (let t = 0; t <= UNTIL; t += EVERY) {
      if (t) {
        if (!NUMBERS && t === EVERY) await page.evaluate(() => { window.painting = true; }); // (what the film keeps of its last picture is of these)
        await go(EVERY - 16, WHOLE ? 34 : 17);
        if (!NUMBERS && (FRAMES || t % (2 * EVERY) === 0)) await page.evaluate(() => { window.painting = true; });
        await go(16, 16);
      }
      rows.push([t, await page.evaluate(() => window.sees())]);
      if (!NUMBERS && (FRAMES || t % (2 * EVERY) === 0)) shots.push([t, (await page.screenshot({ type: 'jpeg', quality: 85 })).toString('base64')]);
      if (!WHOLE) await page.evaluate(() => { window.painting = false; });
    }
    await page.evaluate(() => { window.painting = false; });
    const names = Object.keys(rows[0][1]);
    console.log(`\n${size} ${name}  (left, top, width or for the film its height, % to be seen)\n${['ms', ...names].map((x) => x.padEnd(20)).join('')}`);
    let last = '';
    for (const [t, row] of rows) {
      const line = names.map((x) => (row[x] ? row[x].join(' ') : '-').padEnd(20)).join('');
      console.log(`${String(t).padEnd(20)}${line === last ? '  the same' : line}`);
      last = line;
    }
    if (FRAMES) return void shots.forEach(([, d], n) => writeFileSync(join(out, `${size}-${name}-${String(n).padStart(3, '0')}.jpg`), Buffer.from(d, 'base64')));
    if (NUMBERS) return;
    const w = Math.min(width, phone ? 192 : 360);
    const per = phone ? 10 : 5;
    const sheet = await context.browser().newPage({ viewport: { width: w * per, height: Math.ceil(shots.length / per) * Math.round((w * height) / width) } });
    await sheet.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${per},${w}px);font:600 13px sans-serif}div{position:relative;outline:1px solid #fff}img{width:100%;display:block}b{position:absolute;right:6px;bottom:4px;color:#fff;background:#1c1c6e;padding:1px 5px}</style>${shots.map(([t, d]) => `<div><img src="data:image/jpeg;base64,${d}"><b>${t}</b></div>`).join('')}`);
    await sheet.screenshot({ path: join(out, `${size}-${name}.png`) });
    await sheet.close();
  };
  const before = await page.evaluate(() => window.sees());
  console.log(`${size}: the film before it was ${before.film?.join(' ')}`);
  if (!NUMBERS) { await page.evaluate(() => { window.painting = true; }); await go(34, 17); await page.evaluate(() => { window.painting = false; }); }
  const door = await page.evaluate(() => { const el = [...document.querySelectorAll('.trv-wayin.shown .trv-wayin__more, .trv-sign.text, .trv-words__more, .trv-words__read')].find((x) => x.getClientRects().length && !x.closest('[inert]')); el?.focus(); el?.click(); return !!el; });
  if (!door) console.log(`${size}: no door here`);
  await page.waitForTimeout(NUMBERS ? 400 : 700); // (the page's own code comes over the line: that is real time)
  await film('into');
  await go(2500, 100);
  await page.evaluate(() => document.querySelector('.trv-pg__film').click());
  await film('back');
  await go(1500, 100);
  console.log(`${size}: at the end the focus is on ${await page.evaluate(() => document.activeElement?.className || document.activeElement?.tagName)}${errors.length ? `; errors: ${errors.join(' | ')}` : ''}`);
  await context.close();
};
await Promise.all(opt('sizes', '1440x900,1185x880,927x820,384x700').split(',').map((size) => inSize(size).catch((e) => console.log(`${size}: ${e.message}`))));
await browser.close();
server.close();
