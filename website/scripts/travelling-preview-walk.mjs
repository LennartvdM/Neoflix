// Walks the whole visit in the preview (travelling-preview.mjs): the story, all eight questions, back at the fork, and on; and says what
// breaks: what is not packed along only shows on the station that needs it, and
// what goes wrong in leaving a scene only when you really travel (so with motion;
// only the drawing itself is left out, as in travelling-sweep.mjs). At the end the
// graphics are taken away once, and it has to come back.
//   node scripts/travelling-preview-walk.mjs <the preview's folder>
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, resolve, sep } from 'node:path';
import { QUESTIONS, STORY } from '../travelling/places.js';

const ALL = STORY.length + QUESTIONS.length + 1; // the fork twice

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 420, height: 300 } });
await page.addInitScript(() => {
  for (const name of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) window.WebGL2RenderingContext.prototype[name] = () => {};
});
const wrong = [];
page.on('pageerror', (e) => wrong.push(e.message));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webm': 'video/webm', '.mp4': 'video/mp4', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const root = resolve(process.argv[2]);
const server = createServer(({ url }, answer) => {
  const file = resolve(root, `.${decodeURI(new URL(url, 'http://x').pathname)}`, url === '/' ? 'index.html' : '');
  const there = file.startsWith(root + sep) && existsSync(file) && statSync(file).isFile();
  if (!there && !url.endsWith('favicon.ico')) wrong.push(`not in the preview: ${url}`);
  answer.writeHead(there ? 200 : 404, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(there ? readFileSync(file) : '');
});
await new Promise((on) => server.listen(0, '127.0.0.1', on));
await page.goto(`http://127.0.0.1:${server.address().port}/`);
await page.waitForSelector('.trv-film.shown', { timeout: 60000 });
const on = () => page.evaluate(() => [...document.querySelectorAll('.trv-words')].map((e) => e.dataset.words).pop());
const seen = [];
await page.waitForSelector('.trv-film[data-plays]', { timeout: 60000 });
for (let i = 0; i < 120 && !wrong.length; i++) { // (so small a window is a phone: a place there is told in beats)
  const now = await on();
  if (!now) wrong.push(`nothing there after ${seen.at(-1)}`);
  if (now !== seen.at(-1)) seen.push(now);
  if (seen.length >= ALL) break;
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(700);
  await page.waitForFunction(() => !document.querySelector('.is-hopping'), null, { timeout: 30000 }).catch(() => wrong.push(`does not arrive after ${now}`));
  await page.waitForTimeout(300);
}
// A phone takes the graphics back from a tab that has been away: the film is put up anew, where you were.
if (!wrong.length) {
  const was = await on();
  await page.evaluate(() => {
    const film = document.querySelector('.trv-film');
    film.dataset.old = 1;
    film.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext();
  });
  await page.waitForSelector('.trv-film.shown[data-plays]:not([data-old])', { timeout: 30000 }).catch(() => wrong.push('the graphics were taken away, and the film does not come back'));
  if ((await on()) !== was) wrong.push(`the graphics were taken away at ${was}, and now it is ${await on()}`);
}
// And a page of text, opened by its address: it comes, dressed, with its own scroll. (On 2026-12-30 the pages had lost their styles, and a walk through the film alone did not see it.)
await page.setViewportSize({ width: 1185, height: 880 });
await page.goto(`http://127.0.0.1:${server.address().port}/index.html?read=two-units`);
await page.waitForSelector('.trv-pg h1', { timeout: 30000 }).catch(() => wrong.push('?read=two-units: no page'));
const dressed = await page.evaluate(() => ({ h1: getComputedStyle(document.querySelector('.trv-pg h1') || document.body).fontFamily, scroll: getComputedStyle(document.querySelector('.trv-pg__scroll') || document.body).overflowY }));
if (!dressed.h1.includes('Space Grotesk') || !/auto|scroll/.test(dressed.scroll)) wrong.push(`a page of text has lost its styles: ${JSON.stringify(dressed)}`);
await browser.close();
server.close();
if (seen.length < ALL && !wrong.length) wrong.push(`came no further than ${seen.at(-1)}`);
wrong.forEach((w) => console.log(`✗ ${w}`));
console.log(`[travelling-preview-walk] ${seen.join(' ')}${wrong.length ? '' : ', all good'}`);
process.exit(wrong.length ? 1 : 0);
