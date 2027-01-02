/**
 * travelling-autoplay.mjs — the story by itself (travelling/autoplay.js), as on a stand: it walks on, is run back after the whiteboard and begins again; whoever
 * touches it has it in hand; Space stops it; the button runs it back from the middle; without motion it goes round as well. Needs dist/ served.
 *   node scripts/travelling-autoplay.mjs [--base http://localhost:4179] [--only loop,hand,middle,page,still,phone]
 */
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const arg = (name, or) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : or);
const base = arg('--base', 'http://localhost:4179');
const only = arg('--only', 'loop,hand,middle,page,still,phone').split(',');
const faults = [];
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const at = (page) => page.evaluate(() => ({
  place: [...document.querySelectorAll('.trv-words')].at(-1)?.querySelector('.trv-words__tag')?.textContent ?? '',
  says: document.querySelector('.trv-plays')?.getAttribute('aria-label') ?? null,
  rewinds: !!document.querySelector('.trv-rewind'),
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
const checks = {
  async loop() {
    const page = await opens('teach');
    await PRESS(page);
    await until(page, 'loop: the buttons go once nobody is there', (x) => x.quiet, 12);
    await until(page, 'loop: run back after the whiteboard', (x) => x.rewinds, 330);
    await until(page, 'loop: at the beginning again', (x) => !x.rewinds && /in the room/i.test(x.place), 60);
    const now = await at(page);
    if (now.says !== 'Rewind') faults.push(`loop: it doesn't play on after that (${now.says})`);
    await until(page, 'loop: and on to the second place', (x) => /afterwards/i.test(x.place), 150);
  },
  async hand() {
    const page = await opens('offer');
    await PRESS(page);
    await page.waitForTimeout(500);
    await page.mouse.move(300, 200);
    await page.mouse.wheel(0, 120);
    await until(page, 'hand: a scroll takes it over', (x) => x.says === 'Play the story', 8);
    await PRESS(page);
    await until(page, 'hand: and it plays on', (x) => x.says === 'Rewind', 3);
    await page.locator('body').press(' ');
    await until(page, 'hand: Space stops it', (x) => x.says === 'Play the story', 3);
    if ((await at(page)).rewinds) faults.push('hand: Space ran it back');
  },
  async middle() {
    const page = await opens('desk');
    await PRESS(page);
    await page.waitForTimeout(900);
    await PRESS(page);
    await until(page, 'middle: run back from there', (x) => x.rewinds, 12);
    await until(page, 'middle: at the beginning', (x) => !x.rewinds && /in the room/i.test(x.place) && /lectures/.test(x.words), 60);
    const now = await at(page);
    if (now.says !== 'Play the story') faults.push(`middle: it doesn't wait there (${now.says})`);
  },
  async page() {
    const page = await opens('desk');
    await PRESS(page);
    await page.waitForTimeout(900);
    await PRESS(page);
    await until(page, 'page: it is run back', (x) => x.rewinds, 12);
    await page.locator('.trv-wayin__brand').dispatchEvent('click');
    await page.waitForSelector('.trv-pg h1', { timeout: 15000 }).catch(() => faults.push('page: the contents don’t open during it'));
    await page.waitForTimeout(6000);
    if (await page.evaluate(() => !!document.querySelector('.trv-rewind'))) faults.push('page: it lies over the contents');
  },
  async still() {
    const page = await opens('teach', { reducedMotion: 'reduce' });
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
