/**
 * footage-look.mjs — the footage of real people (film/broll.js) as a visitor sees it: on the real page, with the words there.
 *
 *   bash build.sh, serve dist/ at 4179 (python3 -m http.server 4179 -d dist), and from website/:
 *   node scripts/footage-look.mjs <folder> [--size 1440x900,1185x800,927x800,384x854] [--only offer,plan] [--at 0.25,0.5,1.5] [--slow 6]
 *
 * It walks from the station before to the one with the footage, with the page's clock slowed down, and takes a picture at each of
 * `--at` (seconds of the shot; as many as you like, also after its end). `--back`: comes to it from the other side.
 */
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const flag = (name, or) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : process.argv[i + 1]; };
const back = process.argv.includes('--back');
const STATIONS = [['offer', 'glasses'], ['notes', 'notes'], ['peer', 'points'], ['plan', 'plans'], ['plan', 'agreed'], ['together', 'watch'], ['yours', 'setup']];
const ORDER = ['moment', 'beside', 'offer', 'rounds', 'film', 'desk', 'notes', 'peer', 'plan', 'together', 'packet', 'wider', 'teach', 'units', 'questions', 'yours'];
const folder = process.argv[2];
const only = flag('only', null)?.split(',');
const at = flag('at', '1.4').split(',').map(Number);
const SLOW = Number(flag('slow', 6));
const sizes = flag('size', '1440x900').split(',').map((s) => s.split('x').map(Number));
mkdirSync(folder, { recursive: true });

const clock = () => {
  const real = { now: performance.now.bind(performance), date: Date.now(), raf: requestAnimationFrame.bind(window), later: setTimeout.bind(window) };
  let [k, from, was] = [1, 0, 0];
  const now = () => was + (real.now() - from) / k;
  performance.now = now;
  Date.now = () => Math.round(real.date + now());
  window.requestAnimationFrame = (f) => real.raf(() => f(now()));
  window.setTimeout = (f, ms = 0, ...rest) => real.later(f, ms * k, ...rest);
  window.__slow = (to) => { [was, from] = [now(), real.now()]; k = to; };
  // A clip plays in the machine's own time: so it goes as slowly.
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function plays() { this.playbackRate = Math.max(1 / k, 0.0625); return play.call(this); };
  window.__at = {};
  // Until it is nearly there nothing is drawn (`__idle`): without a graphics card that is what takes the time. Then the clock slows down.
  for (const name of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
    const own = WebGL2RenderingContext.prototype[name];
    WebGL2RenderingContext.prototype[name] = function draws(...all) { return window.__idle ? undefined : own.apply(this, all); };
  }
  window.__footage = (name, second) => {
    window.__at[name] = second;
    if (window.__idle === name && second > -0.35) { window.__idle = null; window.__slow(window.__k); }
  };
};
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let wrong = 0;
async function one([id, clip], [w, h]) {
  const phone = w < 600;
  const context = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: phone, isMobile: phone });
  await context.addInitScript(clock);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const dev = await context.newCDPSession(page);
  await dev.send('Animation.enable');
  const n = ORDER.indexOf(id);
  const from = ORDER[n + (back ? 1 : -1)];
  await page.goto(from === 'yours' ? 'http://localhost:4179/travelling/?at=questions' : `http://localhost:4179/travelling/?at=${from}`);

  await page.waitForSelector('.trv-film[data-plays]', { timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.evaluate(([k, c]) => { window.__k = k; window.__idle = c; }, [SLOW, clip]); // (not sooner: what is drawn once, at the start, has to be drawn)
  await page.waitForFunction(() => document.querySelector('.trv-words.said:not(.gone)'), null, { timeout: 40000 }).catch(() => {});
  await page.waitForTimeout(1500);
  if (id === 'yours' && !back) await page.locator('.trv-opens.path.yours').dispatchEvent('click');
  else for (let i = 0; i < 9 && !(await page.evaluate((to) => location.search === `?at=${to}`, id)); i += 1) { // (on a phone a station has more than one thought to it)
    await page.keyboard.press(back ? 'ArrowUp' : 'ArrowDown');
    await page.waitForTimeout(1800);
  }
  await page.waitForFunction((c) => window.__idle !== c, clip, { timeout: 60000, polling: 30 }).catch(() => {});
  await dev.send('Animation.setPlaybackRate', { playbackRate: 1 / SLOW });
  for (const second of at) {
    const came = await page.waitForFunction(([c, s]) => (window.__at[c] ?? -9) >= s && window.__at[c] < s + 2, [clip, second], { timeout: 40000, polling: 30 }).then(() => true, () => false);
    if (!came) { errors.push(`no second ${second} of ${clip} (${await page.evaluate((c) => `${window.__at[c]}, ${location.search}, ${document.querySelector('.trv-words.said')?.textContent.slice(0, 60)}`, clip)})`); break; }
    await page.screenshot({ path: `${folder}/${id}-${w}-${String(second).replace('.', '_')}.png` });
  }
  if (errors.length) { wrong += 1; console.log(`✗ ${id} ${w}x${h}: ${[...new Set(errors)].join('; ')}`); } else console.log(`${id} ${w}x${h}`);
  await context.close().catch(() => {});
}
const jobs = sizes.flatMap((size) => STATIONS.filter(([id]) => !only || only.includes(id)).map((s) => [s, size]));
await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await one(...jobs.shift()); }));
await browser.close();
process.exit(wrong ? 1 : 0);
