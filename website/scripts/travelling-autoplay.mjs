/**
 * travelling-autoplay.mjs — the story by itself (travelling/autoplay.js), as on a stand: it walks on, is run back after the four units and begins again; whoever
 * touches it has it in hand; Space stops it; the logo runs it back from the middle, and pressed twice one is there at once; "Skip to the end" is the four units; without motion it goes round as well. Needs dist/ served.
 *   node scripts/travelling-autoplay.mjs [--base http://localhost:4179] [--only loop,hand,middle,twice,end,pause,still,phone]
 */
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const arg = (name, or) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : or);
const base = arg('--base', 'http://localhost:4179');
const only = arg('--only', 'loop,hand,middle,twice,end,pause,still,phone').split(',');
const faults = [];
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const at = (page) => page.evaluate(() => ({
  place: [...document.querySelectorAll('.trv-words')].at(-1)?.querySelector('.trv-words__tag')?.textContent ?? '',
  says: document.querySelector('.trv-plays')?.getAttribute('aria-pressed') ?? null,
  rewinds: document.querySelector('.trv').classList.contains('rewinds'),
  quiet: document.querySelector('.trv').classList.contains('unattended'),
  words: document.querySelector('.trv-words')?.innerText ?? '',
}));
const until = async (page, what, is, secs) => {
  const ends = Date.now() + secs * 1000;
  for (;;) {
    const now = await at(page);
    if (is(now)) return now;
    if (Date.now() > ends) { faults.push(`${what}: not after ${secs} s (${JSON.stringify(now)})`); return null; }
    await page.waitForTimeout(150);
  }
};
const opens = async (place, more = {}) => {
  const context = await browser.newContext({ viewport: { width: 620, height: 420 }, ...more });
  const page = await context.newPage();
  page.on('pageerror', (error) => faults.push(`${place}: ${error.message}`));
  await page.goto(`${base}/travelling/?at=${place}`);
  await page.waitForSelector('.trv-plays', { timeout: 30000 });
  await page.waitForTimeout(more.reducedMotion ? 800 : 5000);
  return page;
};
const PRESS = (page) => page.locator('.trv-plays').dispatchEvent('click');
// (Before the film is there one is simply at the beginning: wait for it.)
const LOGO = async (page) => {
  await page.waitForFunction(() => document.querySelector('.trv-film')?.dataset.plays, null, { timeout: 60000 });
  await page.locator('.trv-wayin__brand').dispatchEvent('click');
};
const checks = {
  async loop() {
    const page = await opens('units');
    await PRESS(page);
    await until(page, 'loop: the buttons go once nobody is there', (x) => x.quiet, 12);
    await until(page, 'loop: run back after the four units', (x) => x.rewinds, 200);
    await until(page, 'loop: at the beginning again', (x) => !x.rewinds && /in the room/i.test(x.place), 60);
    const now = await at(page);
    if (now.says !== 'true') faults.push(`loop: it doesn't play on after that (${now.says})`);
    await until(page, 'loop: and on to the second place', (x) => /afterwards/i.test(x.place), 150);
  },
  async hand() {
    const page = await opens('offer');
    await PRESS(page);
    await page.waitForTimeout(500);
    await page.mouse.move(300, 200);
    await page.mouse.wheel(0, 120);
    await until(page, 'hand: a scroll takes it over', (x) => x.says === 'false', 8);
    await PRESS(page);
    await until(page, 'hand: and it plays on', (x) => x.says === 'true', 3);
    await page.locator('body').press(' ');
    await until(page, 'hand: Space stops it', (x) => x.says === 'false', 3);
    if ((await at(page)).rewinds) faults.push('hand: Space ran it back');
  },
  async middle() {
    const page = await opens('desk');
    await LOGO(page);
    await until(page, 'middle: run back from there', (x) => x.rewinds, 12);
    await until(page, 'middle: at the beginning', (x) => !x.rewinds && /in the room/i.test(x.place) && /lectures/.test(x.words), 60);
    const now = await at(page);
    if (now.says !== 'false') faults.push(`middle: it doesn't wait there (${now.says})`);
  },
  async twice() {
    const page = await opens('plan');
    await LOGO(page);
    await until(page, 'twice: it is run back', (x) => x.rewinds, 12);
    await page.waitForTimeout(700);
    await LOGO(page);
    await until(page, 'twice: and one is there', (x) => !x.rewinds && /in the room/i.test(x.place) && /lectures/.test(x.words), 15);
    await LOGO(page);
    await page.waitForSelector('.trv-pg h1', { timeout: 15000 }).catch(() => faults.push('twice: at the beginning the logo doesn’t open the contents'));
  },
  async end() {
    const page = await opens('moment');
    await page.locator('.trv-wayin__skip').dispatchEvent('click');
    await until(page, 'end: it leads to the four units', (x) => /four units/i.test(x.place), 30);
    if (await page.locator('.trv-wayin__skip').count()) faults.push('end: it still offers to skip');
  },
  // Paused and on again, on a visit that began at the beginning: the opening's video (film/Opening.jsx) is not put over it a second time. (The owner saw it, over the four units and through the whole rewind.)
  async pause() {
    const page = await opens('moment');
    const over = async (when) => { if (await page.locator('.trv-opening').count()) faults.push(`pause: ${when}, the opening's video lies over the film`); };
    await page.waitForFunction(() => document.querySelector('.trv-film')?.dataset.plays, null, { timeout: 60000 });
    await page.locator('.trv-wayin__skip').dispatchEvent('click');
    await until(page, 'pause: at the four units', (x) => /four units/i.test(x.place), 30);
    await PRESS(page);
    for (const name of ['Pause', 'Play']) {
      await page.locator(`.trv-moves[aria-label="${name}"]`).first().dispatchEvent('click');
      await page.waitForTimeout(3500);
    }
    await over('after a pause');
    if ((await at(page)).says !== 'true') faults.push('pause: autoplay went off with it');
    await LOGO(page);
    await until(page, 'pause: it is run back', (x) => x.rewinds, 12);
    await page.waitForTimeout(1500);
    await over('while it is run back');
    await until(page, 'pause: at the beginning again', (x) => !x.rewinds && /in the room/i.test(x.place), 60);
    await over('at the beginning');
  },
  async still() {
    const page = await opens('units', { reducedMotion: 'reduce' });
    await PRESS(page);
    await until(page, 'still: round to the beginning', (x) => /in the room/i.test(x.place), 60);
    await until(page, 'still: and on', (x) => /afterwards/i.test(x.place), 30);
  },
  async phone() {
    const page = await opens('offer', { viewport: { width: 384, height: 700 }, hasTouch: true, isMobile: true });
    const box = await page.locator('.trv-plays').boundingBox();
    if (!box || box.width < 24 || box.x < 0 || box.x + box.width > 384) faults.push(`phone: the button is ${JSON.stringify(box)}`);
    const first = (await at(page)).words;
    await PRESS(page);
    await until(page, 'phone: the second line', (x) => x.words !== first, 90);
  },
};
await Promise.all(only.map((name) => checks[name]().catch((error) => faults.push(`${name}: ${error.message.split('\n')[0]}`))));
await browser.close();
faults.forEach((fault) => console.log(`✗ ${fault}`));
console.log(`[travelling-autoplay] ${only.join(', ')}: ${faults.length ? `${faults.length} faults` : 'all good'}`);
process.exit(faults.length ? 1 : 0);
