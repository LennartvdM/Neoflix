// Pictures of one step on the travelling interface, at exact moments.
//
// Drawing the film in software is far too slow to watch a step as it
// happens. Here the page's clock is ours: time goes on in steps of a
// frame, and only the moments asked for are painted.
//
//   node scripts/travelling-hop.mjs <out.png> <address> <key> [seconds,…] [WxH]
//   node scripts/travelling-hop.mjs hop.png "?q=what-is-recorded&unit=leiden" ArrowDown
//   node scripts/travelling-hop.mjs hop.png "" .trv-wayin__skip   (a jump: click that instead)
//   node scripts/travelling-hop.mjs hop.png "" ArrowDown+ArrowDown   (the second step: twelve seconds after the first)
//
// Opens the built page (dist/, so: bash build.sh first), waits there for
// six seconds, presses the key and puts the moments on one sheet.

import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const [, , out = 'hop.png', address = '', key = 'ArrowDown', at = '0.3,1,2,3,4,4.5,4.8,5.1,5.4,5.8,6.3,7.5', size = '1200x750'] = process.argv;
const [width, height] = size.split('x').map(Number);
const moments = at.split(',').map(Number);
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
const page = await browser.newPage({ viewport: { width, height } });
page.on('pageerror', (e) => console.log('error:', e.message));
await page.addInitScript(() => {
  window.painting = true; // the light is painted once, at the start
  for (const name of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
    const paint = WebGL2RenderingContext.prototype[name];
    WebGL2RenderingContext.prototype[name] = function draw(...a) {
      if (window.painting) paint.apply(this, a);
    };
  }
  // What CSS animates has a clock of its own: hold it, and move it along.
  window.along = (ms) =>
    document.getAnimations().forEach((a) => {
      if (a.playState === 'finished') return;
      a.pause();
      const end = a.effect.getComputedTiming().endTime;
      const now = Number(a.currentTime || 0) + ms;
      if (now >= end) a.finish();
      else a.currentTime = now;
    });
});
await page.clock.install();
await page.goto(`http://127.0.0.1:${server.address().port}/travelling${address}`);
await page.waitForFunction(() => document.querySelector('.trv-film canvas, canvas'));
await page.waitForTimeout(2500);
await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 5000); // ahead of a busy machine
await page.evaluate(() => { window.painting = false; });
const go = async (ms, step = 50) => {
  for (let left = ms; left > 0.5; left -= step) {
    const d = Math.round(Math.min(step, left));
    await page.clock.runFor(d);
    await page.evaluate((n) => window.along(n), d);
  }
};
await go(6000, 100);
const press = (what) => (/^[.[]/.test(what) ? page.evaluate((s) => document.querySelector(s).click(), what) : page.keyboard.press(what));
const keys = key.split('+');
for (const before of keys.slice(0, -1)) {
  await press(before);
  await go(12000, 100);
}
await press(keys.at(-1));
const shots = [];
let now = 0;
for (const moment of moments) {
  await go(moment * 1000 - now - 17, 25);
  await page.evaluate(() => { window.painting = true; });
  await go(17, 17);
  shots.push([moment, (await page.screenshot({ type: 'jpeg', quality: 85 })).toString('base64')]);
  await page.evaluate(() => { window.painting = false; });
  now = moment * 1000;
}
const w = shots.length > 1 ? 480 : width; // one moment: as large as it is
const sheet = await browser.newPage({ viewport: { width: w * Math.min(4, shots.length), height: Math.ceil(shots.length / 4) * Math.round((w * height) / width) } });
await sheet.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(4,${w}px);font:600 13px sans-serif}div{position:relative}img{width:100%;display:block}b{position:absolute;left:8px;bottom:6px;color:#2b9aa0}</style>${shots.map(([t, d]) => `<div><img src="data:image/jpeg;base64,${d}"><b>${t.toFixed(2)} s</b></div>`).join('')}`);
await sheet.screenshot({ path: out });
await browser.close();
server.close();
console.log(out);
