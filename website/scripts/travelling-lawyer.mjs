/**
 * travelling-lawyer.mjs: the lawyer's act (slide 3, film/lawyer.js) from the hover to the crew being back in their circle, as pictures on one sheet, each with its second.
 *
 *   node scripts/travelling-lawyer.mjs <out.png> [--by hover|tap|keys|still] [--size 1185x860] [--at 0.3,0.8,1.4,…] [--leave 9 [--back 4]] [--cols 5] [--wide 480]
 *
 * `tap` is a phone (384x700, or --size). `still` is for who has asked for no movement. `--leave`: at that second one points elsewhere; `--back`: so many seconds later at it again.
 * What isn't photographed isn't drawn either, so a thing the film draws only once (a small screen, a shadow) can be black or missing if the page was that quick: before you believe it, `left > 2` below to `false`.
 * Needs `dist/` served at :4179. The seconds are the page's own: this machine draws slowly, so the clock only goes on by what was asked for.
 */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, ...rest] = process.argv.slice(2);
const given = (name, or) => { const n = rest.indexOf(`--${name}`); return n < 0 ? or : rest[n + 1]; };
const by = given('by', 'hover');
const phone = by === 'tap';
const [w, h] = given('size', phone ? '384x700' : '1185x860').split('x').map(Number);
const at = given('at', '0.15,0.4,0.8,1.1,1.36,1.6,2.1,3,6,10,15,20,25,28,32,34,34.6,35.2,35.8,36.6').split(',').map(Number);
const [leave, back] = [Number(given('leave', NaN)), Number(given('back', NaN))];
const STEP = 1 / 30;

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: w, height: h }, ...(phone ? { isMobile: true, hasTouch: true } : {}), reducedMotion: by === 'still' ? 'reduce' : 'no-preference' });
page.setDefaultTimeout(60000);
page.on('pageerror', (e) => console.log('ERROR', e.message));
// A clock of our own: as it is until `hold`, and from then on it goes so many seconds further, a thirtieth at a time.
await page.addInitScript((step) => {
  const [raf, now] = [requestAnimationFrame.bind(window), performance.now.bind(performance)];
  const own = { held: null, blind: false };
  // What nobody will see is played and not drawn: that is nearly all of the work here.
  for (const what of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const draws = WebGL2RenderingContext.prototype[what]; WebGL2RenderingContext.prototype[what] = function (...how) { if (!own.blind) draws.apply(this, how); }; }
  window.__own = own;
  performance.now = () => own.held ?? now();
  let waiting = new Map();
  let last = 1e9;
  const cancels = cancelAnimationFrame.bind(window);
  window.cancelAnimationFrame = (id) => (waiting.delete(id) ? undefined : cancels(id)); // (without it what the page had called off went on, and broke off the clock)
  window.requestAnimationFrame = (f) => (own.held === null ? raf(() => f(performance.now())) : (waiting.set((last += 1), f), last));
  own.hold = () => { own.held = now(); };
  own.go = (seconds) => new Promise((done) => {
    let left = Math.round(seconds / step);
    const tick = () => { if (!left) return done(); left -= 1; own.blind = left > 2; own.held += step * 1000; const all = [...waiting]; waiting = new Map(); all.forEach(([, f]) => f(own.held)); return raf(tick); };
    raf(tick);
  });
}, STEP);
await page.goto('http://localhost:4179/travelling/?at=offer');
await page.waitForSelector('.trv-words.said .trv-hook');
await page.waitForTimeout(9000);
await page.evaluate(() => window.__own.hold());
const points = async () => { if (phone) await page.tap('.trv-hook'); else if (by === 'hover') await page.hover('.trv-hook'); else { await page.focus('.trv-hook'); await page.keyboard.press('Enter'); } };
await points();
const shots = [];
let t = 0;
const to = async (s) => { if (s > t) await page.evaluate((d) => window.__own.go(d), s - t); t = Math.max(t, s); };
const does = [...at.map((s) => [s, 'shot']), ...(leave ? [[leave, 'leave']] : []), ...(back ? [[leave + back, 'back']] : [])].sort((a, b) => a[0] - b[0]);
for (const [s, what] of does) {
  await to(s);
  if (what === 'shot') shots.push([s, (await page.screenshot()).toString('base64')]);
  else if (what === 'back') await points();
  else if (phone) await page.touchscreen.tap(w / 2, 90);
  else if (by === 'hover') await page.mouse.move(w * 0.5, h * 0.93);
  else await page.keyboard.press('Escape');
}
const [cols, wide] = [Number(given('cols', phone ? 7 : 5)), Number(given('wide', phone ? 300 : 480))];
const sheet = await browser.newPage({ viewport: { width: cols * (wide + 8) + 8, height: 100 } });
await sheet.setContent(`<body style="margin:8px;display:grid;grid-template-columns:repeat(${cols},${wide}px);gap:8px;font:600 15px sans-serif;background:#fff">${shots.map(([s, b]) => `<div style="position:relative"><img src="data:image/png;base64,${b}" style="width:100%;display:block"><b style="position:absolute;right:6px;bottom:6px;background:#fff;padding:1px 6px;border-radius:4px">${s} s</b></div>`).join('')}</body>`);
writeFileSync(out, await sheet.screenshot({ fullPage: true }));
await browser.close();
console.log(`${out}: ${shots.length} pictures, ${by}, ${w}x${h}`);
