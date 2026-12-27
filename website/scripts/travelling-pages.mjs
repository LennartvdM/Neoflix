/**
 * travelling-pages.mjs — every page under the story (travelling/Page.jsx, site.js), opened by its address in a window and on a
 * phone: it is there with its own title, nothing in it is wider than the window, a link in it to another page opens that page,
 * and shutting it leaves the film. Needs dist/ served:  node scripts/travelling-pages.mjs [http://localhost:4179]
 */
import { createRequire } from 'node:module';
import { PLACES } from '../wider/content/places.js';
import { CONTENTS_PAGE, ORDER } from '../travelling/site.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.argv[2] || 'http://localhost:4179';
const faults = [];
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [name, viewport, phone] of [['window', { width: 927, height: 640 }, false], ['phone', { width: 384, height: 700 }, true]]) {
  const context = await browser.newContext({ viewport, ...(phone ? { hasTouch: true, isMobile: true } : {}) });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const fault = (slug, what) => faults.push(`${name}: ${slug}: ${what}`);
  for (const slug of [CONTENTS_PAGE, ...ORDER]) {
    await page.goto(`${base}/travelling/?read=${slug}`);
    const there = await page.waitForSelector('.trv-pg h1', { timeout: 20000 }).catch(() => null);
    if (!there) { fault(slug, 'no page'); continue; }
    await page.waitForTimeout(300);
    const got = await page.evaluate(() => {
      const el = document.querySelector('.trv-pg');
      const wide = [...el.querySelectorAll('.trv-pg__sheet-of-paper *')].filter((x) => !x.closest('.trv-pg__table > div') && x.getBoundingClientRect().right > window.innerWidth + 1).map((x) => x.className || x.tagName);
      return { title: el.querySelector('h1').textContent, wide: [...new Set(wide)].slice(0, 4), small: [...el.querySelectorAll('.trv-pg__sheet-of-paper *')].filter((x) => x.childElementCount === 0 && x.textContent.trim() && parseFloat(getComputedStyle(x).fontSize) < 12).length };
    });
    if (slug !== CONTENTS_PAGE && got.title !== PLACES[slug].title) fault(slug, `is called "${got.title}"`);
    if (got.wide.length) fault(slug, `wider than the window: ${got.wide.join(', ')}`);
    if (got.small) fault(slug, `${got.small} texts under 12 px`);
  }
  // On to the next from a page, and back to the film.
  await page.goto(`${base}/travelling/?read=${ORDER[0]}`);
  await page.waitForSelector('.trv-pg h1');
  await page.click('.trv-pg__on a.next');
  await page.waitForFunction((title) => document.querySelector('.trv-pg h1')?.textContent === title, PLACES[ORDER[1]].title, { timeout: 8000 }).catch(() => fault(ORDER[0], 'its way on does not open the next page'));
  await page.click('.trv-pg__film');
  await page.waitForSelector('.trv-pg', { state: 'detached', timeout: 8000 }).catch(() => fault(ORDER[1], 'does not shut'));
  if (/[?&]read=/.test(page.url())) fault(ORDER[1], 'shut, and still in the address');
  errors.forEach((e) => fault('an error', e.slice(0, 200)));
  await context.close();
}
await browser.close();
console.log(faults.length ? faults.map((f) => `✗ ${f}`).join('\n') : `[travelling-pages] ${ORDER.length + 1} pages in two windows, all good`);
process.exit(faults.length ? 1 : 0);
