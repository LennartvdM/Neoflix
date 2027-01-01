/**
 * live.mjs — does the site itself open as it should? After a release:  node framer/live.mjs [https://neoflix.care]
 *
 * The stand-in (stand-in.mjs) has everything at one address; on the site the files come from Framer's own, and what a page may do with those is less (EXPLORATION 497: the opening video was
 * fetched, and could not be drawn). So: the video plays, both for a mouse and for a finger, and the second sentence of the first slide comes when everybody is in.
 */
import { createRequire } from 'node:module';
import { IN } from '../travelling/film/opening.js';

const { chromium } = createRequire(import.meta.url)('playwright');

const base = process.argv[2] || 'https://neoflix.care';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const faults = [];
for (const [name, more] of [['wide', { viewport: { width: 1185, height: 820 } }], ['phone', { viewport: { width: 384, height: 700 }, hasTouch: true, isMobile: true }]]) {
  const context = await browser.newContext(more);
  const page = await context.newPage();
  page.on('pageerror', (e) => faults.push(`${name}: ${e.message}`));
  await page.addInitScript(() => {
    const { play } = HTMLMediaElement.prototype;
    HTMLMediaElement.prototype.play = function plays() { window.OPENING ||= Object.assign(this, { began: performance.now() }); return play.call(this); };
  });
  await page.goto(`${base}/`, { waitUntil: 'commit' });
  const began = await page.waitForFunction(() => window.OPENING?.currentTime > 0 && Math.round(window.OPENING.began), null, { timeout: 12000, polling: 50 }).then((x) => x.jsonValue()).catch(() => null);
  if (!began) faults.push(`${name}: the opening does not play`);
  else if (name === 'wide') {
    const at = await page.waitForFunction(() => document.querySelector('.trv-words__turn.on') && window.OPENING.currentTime, null, { timeout: 15000, polling: 30 }).then((x) => x.jsonValue()).catch(() => null);
    if (!at || at < IN) faults.push(`${name}: the second sentence comes at second ${at} of the opening, and they are all there at ${IN}`);
  }
  console.log(`[live] ${name}: the opening plays from ${began} ms`);
  await context.close();
}
await browser.close();
console.log(faults.length ? faults.map((f) => `✗ ${f}`).join('\n') : `[live] ${base}: all good`);
process.exit(faults.length ? 1 : 0);
