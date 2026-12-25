// Walks the whole visit in the preview (travelling-preview.mjs): the story, all eight questions, back at the fork, and on; and says what
// breaks: what is not packed along only shows on the station that needs it, and
// what goes wrong in leaving a scene only when you really travel (so with motion;
// only the drawing itself is left out, as in travelling-sweep.mjs). At the end the
// graphics are taken away once, and it has to come back.
//   node scripts/travelling-preview-walk.mjs <preview.html>
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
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
await page.goto(`file://${resolve(process.argv[2])}`);
await page.waitForSelector('.trv-film.shown', { timeout: 60000 });
const on = () => page.evaluate(() => [...document.querySelectorAll('.trv-words')].map((e) => e.dataset.words).pop());
const seen = [];
await page.waitForSelector('.trv-film[data-plays]', { timeout: 60000 });
for (let i = 0; i < 40 && !wrong.length; i++) {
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
await browser.close();
if (seen.length < ALL && !wrong.length) wrong.push(`came no further than ${seen.at(-1)}`);
wrong.forEach((w) => console.log(`✗ ${w}`));
console.log(`[travelling-preview-walk] ${seen.join(' ')}${wrong.length ? '' : ', all good'}`);
process.exit(wrong.length ? 1 : 0);
