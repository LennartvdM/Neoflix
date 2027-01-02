/**
 * travelling-tells.mjs — every picture says what is in it (travelling/tells/README.md). Opens every page and asks three things:
 *   is there a drawing that is large enough to be one, and says nothing (wider/figures/alt.js)
 *   does pointing at one bring its words, the same a screen reader gets, without lying over what one reads
 *   can it be had with the keys alone, and does Escape send it away
 *   BASE=http://localhost:4179 node scripts/travelling-tells.mjs [page …]        (needs dist/ served; some 40 seconds)
 */
import { createRequire } from 'node:module';
import { ORDER } from '../travelling/site.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.env.BASE || 'http://127.0.0.1:4179';
const asked = process.argv.slice(2);
const slugs = asked.length ? asked : ['', ...ORDER];
const wrong = [];
let [pictures, pointed] = [0, 0];
const browser = await chromium.launch();

const one = async () => {
  for (let slug; (slug = slugs.shift()) !== undefined;) {
    const began = Date.now();
    const no = (what) => wrong.push(`/questions/${slug}: ${what}`);
    const page = await browser.newPage({ viewport: { width: 1185, height: 820 }, reducedMotion: 'reduce' });
    // (The film isn't looked at here, and without it five pages at a time are no trouble.)
    await page.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function no(kind, ...rest) { return /webgl/.test(kind) ? null : get.call(this, kind, ...rest); }; });
    page.on('pageerror', (e) => no(e.message));
    await page.goto(`${base}/questions/${slug}${slug ? '/' : ''}`);
    await page.waitForSelector('.trv-pg h1');
    await page.waitForFunction(() => [...document.querySelectorAll('.trv-pg__leaf .nfg')].every((el) => !el.matches('.not-here')), null, { timeout: 15000 }).catch(() => no('a figure didn’t come'));
    await page.waitForTimeout(500);
    const found = await page.evaluate(() => {
      const large = (r) => r.width > 90 && r.height > 30;
      const name = (el) => el.closest('[role="img"][aria-label]')?.getAttribute('aria-label') || el.closest('[data-tells]')?.dataset.tells || el.getAttribute('aria-label') || el.alt;
      const all = [...document.querySelectorAll('.trv-pg__leaf :is(.nfg svg, .trv-pg__draw img, .trv-pg__clip :is(video, img), .nfg img)')].filter((el) => !el.parentElement.closest('svg, .nfg-walk__probe') && large(el.getBoundingClientRect()));
      const bare = all.filter((el) => !name(el)).map((el) => el.closest('.nfg')?.className.match(/nfg-[\w-]+/)?.[0] || el.parentElement.className);
      const stops = [...document.querySelectorAll('.trv-pg__leaf .nfg-walk__stop')].filter((el) => !el.querySelector('[role="img"][aria-label]')).length;
      // (The doodles in the margin have their words for who hears them, and nothing to point at: the owner, 2027-01-02.)
      const pointed = all.filter((el) => getComputedStyle(el).pointerEvents !== 'none');
      pointed.forEach((el, n) => { el.dataset.nr = n; });
      return { every: all.length, all: pointed.length, bare, stops };
    });
    pictures += found.every;
    if (found.bare.length) no(`${found.bare.length} without a word about what is in them: ${[...new Set(found.bare)].join(', ')}`);
    if (found.stops) no(`${found.stops} stops of a scrollytell without words for their picture`);
    // Three of them, from the top, the middle and the end.
    for (const n of new Set([0, Math.floor(found.all / 2), found.all - 1].filter((k) => k >= 0 && k < found.all))) {
      const el = page.locator(`[data-nr="${n}"]`);
      await el.evaluate((it) => { const r = it.closest('.trv-pg__scroll'); r.scrollTop += it.getBoundingClientRect().top - r.getBoundingClientRect().top - 220; });
      await page.waitForTimeout(650);
      const spot = await el.evaluate((it) => { const r = it.getBoundingClientRect(); for (const [a, b] of [[0.5, 0.6], [0.3, 0.5], [0.7, 0.5], [0.5, 0.2], [0.5, 0.85]]) { const [x, y] = [r.left + r.width * a, r.top + r.height * b]; const at = document.elementFromPoint(x, y); if (at && (it.contains(at) || at.contains(it) || at.closest('.trv-pg__clip')?.contains(it))) return [x, y]; } return null; });
      if (!spot) continue; // (out of sight: the strip of a session is further on)
      await page.mouse.move(spot[0] - 3, spot[1]); await page.mouse.move(...spot);
      const came = await page.waitForSelector('.tl:not([hidden]):not(.goes)', { timeout: 2500 }).catch(() => null);
      if (!came) { no(`nothing comes at picture ${n} (${await el.evaluate((it) => it.closest('.nfg, .trv-pg__clip, .trv-pg__draw').className)})`); continue; }
      pointed += 1;
      const is = await page.evaluate(() => {
        const card = document.querySelector('.trv-pg > .tl'); const c = card.getBoundingClientRect(); const words = card.querySelector('p').textContent;
        const names = [...document.querySelectorAll('.trv-pg__leaf :is([aria-label], img[alt], [data-tells])')].map((it) => it.getAttribute('aria-label') || it.alt || it.dataset.tells);
        return { out: c.left < 0 || c.top < 0 || c.right > innerWidth || c.bottom > innerHeight, same: names.includes(words) };
      });
      if (is.out) no(`the words of picture ${n} run out of the window`);
      if (!is.same) no(`picture ${n} says something else than what is read aloud`);
      await page.keyboard.press('Escape'); await page.waitForTimeout(220);
      if (await page.locator('.trv-pg > .tl:not([hidden])').count()) no(`Escape doesn’t send the words of picture ${n} away`);
      if (!(await page.locator('.trv-pg').count())) { no('Escape shut the page as well'); break; }
      await page.mouse.move(2, 2);
    }
    // With the keys.
    if (found.all) {
      await page.evaluate(() => { document.querySelectorAll('.trv-pg__scroll').forEach((el) => { el.scrollTop = 0; }); document.querySelector('.trv-pg__tells').focus(); });
      await page.keyboard.press('Enter');
      let came = false;
      for (let k = 0; k < 120 && !came; k += 1) { await page.keyboard.press('Tab'); if (await page.evaluate(() => document.activeElement.matches('[data-stops]'))) { came = true; await page.waitForSelector('.trv-pg > .tl:not([hidden])', { timeout: 2500 }).catch(() => no('with the Tab key at a picture, its words don’t come')); } }
      if (!came) no('the Tab key finds no picture');
    }
    if (process.env.TIMES) console.log(slug, Math.round((Date.now() - began) / 100) / 10);
    await page.close();
  }
};
await Promise.all([one(), one(), one(), one(), one()]);
await browser.close();
if (wrong.length) { console.error(`[tells]\n  ${wrong.join('\n  ')}`); process.exit(1); }
console.log(`[tells] ${pictures} pictures, and every one says what is in it; ${pointed} pointed at, and on every page with the keys: all good`);
