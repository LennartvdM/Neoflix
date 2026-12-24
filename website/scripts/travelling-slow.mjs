// The film as a slow machine sees it: fewer pixels, then no shadows and no
// ink lines (Film.jsx, tick). Every other check is over before a page gets
// that far, so what only breaks there stays out of sight (2026-12-24: the
// recordings were half black, and nobody had seen it).
//
// This stays on the first question until the page has let go of its shadows,
// steps along all eight, and fails on black in the picture: there is none in
// this film. Not part of the build: it needs a browser, and one that is slow
// (without a graphics card, as here; it says so when it never gets there).
//
//   bash build.sh && node website/scripts/travelling-slow.mjs [1080x675] [leiden]

import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { QUESTIONS } from '../travelling/places.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const DIST = resolve(fileURLToPath(import.meta.url), '../../../dist');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const [size = '1080x675', unit = 'leiden'] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
const [LEAST, EVER] = [40, 150000]; // pixels of it; how long it may take to become slow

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
const wrong = [];
page.on('pageerror', (e) => wrong.push(e.message));
// Shadows are drawn on a sheet of their own, 2048 across: when that was last.
await page.addInitScript(() => {
  const gl = WebGL2RenderingContext.prototype;
  const { viewport } = gl;
  gl.viewport = function (...a) {
    if (a[2] === 2048 && a[3] === 2048) window.shaded = performance.now();
    return viewport.apply(this, a);
  };
});
await page.goto(`http://127.0.0.1:${server.address().port}/travelling/?q=what-is-recorded&unit=${unit}`);
await page.waitForSelector('.trv-film.shown[data-plays]', { timeout: 60000 });
await page.addStyleTag({ content: 'video, img { visibility: hidden !important }' }); // (the real clips: people have dark hair)
const slow = await page.waitForFunction(() => window.shaded && performance.now() - window.shaded > 4000, null, { timeout: EVER, polling: 500 }).catch(() => null);
if (!slow) wrong.push('this machine is too quick: the page never let go of its shadows, so nothing was checked');

const black = async () => {
  const shot = (await page.screenshot()).toString('base64');
  return page.evaluate(async (data) => {
    const picture = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
    const c = new OffscreenCanvas(picture.width, picture.height);
    const g = c.getContext('2d');
    g.drawImage(picture, 0, 0);
    const { data: px } = g.getImageData(0, 0, c.width, c.height);
    let n = 0;
    for (let i = 0; i < px.length; i += 4) if (Math.max(px[i], px[i + 1], px[i + 2]) < 12) n += 1;
    return n;
  }, shot);
};
for (let i = 0; slow && i < QUESTIONS.length; i += 1) {
  if (i) {
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(400);
    await page.keyboard.press(' ');
  }
  let most = 0;
  for (let n = 0; n < 5; n += 1) {
    await page.waitForTimeout(1200);
    most = Math.max(most, await black());
  }
  if (most > LEAST) wrong.push(`question ${i + 1}: ${most} black pixels in the picture`);
}
await browser.close();
server.close();
if (wrong.length) {
  console.error(`✗ slow machine (${size}, ${unit}):\n  ${wrong.join('\n  ')}`);
  process.exit(1);
}
console.log(`✓ slow machine (${size}, ${unit}): no shadows, no lines, and nothing black at ${QUESTIONS.length} questions`);
