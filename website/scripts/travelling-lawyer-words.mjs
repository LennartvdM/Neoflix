/**
 * travelling-lawyer-words.mjs: whether what the lawyer says stays where it is while he says it (Words.jsx, `breaks`; the owner, 2026-12-31: "his text can definitely not re-adjust"). In five windows, all of his act:
 * every letter that is to be seen has to stand where it stands at the end, in its paragraph; and the block itself may not move, nor change its width or its letters, also not when one leaves and comes back.
 *
 *   node scripts/travelling-lawyer-words.mjs       needs `dist/` served at :4179
 */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const STEP = 1 / 30;
const WINDOWS = [[1185, 860], [1600, 760], [1185, 560], [384, 700, true], [384, 560, true]];
let bad = 0;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
await Promise.all(WINDOWS.map(async ([w, h, phone]) => {
const page = await (await browser.newContext({ viewport: { width: w, height: h }, ...(phone ? { isMobile: true, hasTouch: true } : {}) })).newPage();
page.setDefaultTimeout(90000);
page.on('pageerror', (e) => { bad += 1; console.log('ERROR', e.message); });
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
    const tick = () => { if (!left) return done(); left -= 1; own.blind = own.mute || left > 2; own.held += step * 1000; const all = [...waiting]; waiting = new Map(); all.forEach(([, f]) => f(own.held)); return raf(tick); };
    raf(tick);
  });
}, STEP);
await page.goto('http://localhost:4179/travelling/?at=offer');
await page.waitForSelector('.trv-words.said .trv-hook');
await page.waitForTimeout(9000);
await page.evaluate(() => { window.__own.hold(); window.__own.mute = true; });
const points = () => (phone ? page.tap('.trv-hook') : page.hover('.trv-hook'));
const leaves = () => (phone ? page.touchscreen.tap(w / 2, 90) : page.mouse.move(w * 0.5, h * 0.93));
/** Plays so many seconds, and looks every tenth of one where every letter is. */
const plays = (seconds) => page.evaluate(async (s) => {
  const seen = (window.__seen ??= { letters: {}, blocks: new Set(), looks: 0 });
  for (let t = 0; t < s; t += 0.1) {
    await window.__own.go(0.1);
    const el = document.querySelector('.trv-disclaimer');
    if (!el.classList.contains('on')) continue;
    seen.looks += 1;
    seen.blocks.add([el.style.width, el.style.transform, el.style.fontSize].join(' '));
    el.querySelectorAll('p').forEach((p, n) => {
      if (p.style.visibility === 'hidden') return;
      const box = p.getBoundingClientRect();
      let at = 0;
      p.querySelectorAll(':scope > span > span:first-child').forEach((typed) => {
        const words = typed.firstChild;
        for (let i = 0; words && i < words.length; i += 1) {
          const r = document.createRange();
          r.setStart(words, i);
          r.setEnd(words, i + 1);
          const one = r.getBoundingClientRect();
          const where = [one.left - box.left, one.top - box.top];
          const all = (seen.letters[`${n} ${at + i}`] ??= { from: where, most: 0 });
          if (words.data[i].trim()) all.most = Math.max(all.most, Math.hypot(where[0] - all.from[0], where[1] - all.from[1]));
        }
        at += typed.parentElement.textContent.length;
      });
    });
  }
}, seconds);
await points();
await plays(12);
await leaves();
await plays(1.5);
await points();
await plays(18);
const { letters, moved, blocks, looks } = await page.evaluate(() => { const all = Object.values(window.__seen.letters); return { letters: all.length, moved: all.filter((l) => l.most > 1).length, blocks: [...window.__seen.blocks], looks: window.__seen.looks }; });
const ok = letters > 850 && !moved && blocks.length === 1;
if (!ok) bad += 1;
console.log(`${ok ? 'good' : 'BAD '} ${w}x${h}: ${letters} letters, ${moved} moved, the block in ${blocks.length} place(s), looked ${looks} times${blocks.length > 1 ? ` ${blocks.join(' | ')}` : ''}`);
}));
await browser.close();
process.exit(bad ? 1 : 0);
