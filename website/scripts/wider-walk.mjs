/**
 * wider-walk.mjs — every sheet by its address, on to the page it goes with, and to a source and back.
 *   node scripts/wider-walk.mjs      (after build.sh)
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PLACES } from '../wider/content/places.js';
import { SHEETS } from '../wider/content/sheets.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const dist = resolve(dirname(fileURLToPath(import.meta.url)), '../../dist');
const server = spawn('python3', ['-m', 'http.server', '4182', '-d', dist], { stdio: 'ignore' });
const wrong = [];
try {
  await new Promise((r) => setTimeout(r, 900));
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 927, height: 800 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(5000);
  page.on('pageerror', (e) => wrong.push(e.message));
  const at = async (path, title) => {
    await page.waitForFunction((t) => document.querySelector('h1')?.textContent === t, title).catch(() => wrong.push(`${path}: not "${title}" but "${page.url()}"`));
    if (!page.url().replace(/\/$/, '').endsWith(path.replace(/\/$/, ''))) wrong.push(`${path}: is at ${page.url()}`);
  };
  const click = (what) => page.locator(what).last().evaluate((a) => a.click());
  // The pages themselves are walked by travelling-pages.mjs, since /questions opens them under the film.
  for (const [id, { title }] of Object.entries(SHEETS)) {
    await page.goto(`http://localhost:4182/sheets/${id}/`);
    await at(`/sheets/${id}/`, title);
    const back = Object.keys(PLACES).find((slug) => PLACES[slug].sheets?.includes(id));
    await click('.wd-on a');
    await page.waitForFunction((t) => document.querySelector('.trv-pg h1')?.textContent === t, PLACES[back].title, { timeout: 20000 }).catch(() => wrong.push(`/sheets/${id}: back leads to ${page.url()}`));
  }
  // To a source and back by the card that comes along, by finger and by mouse.
  for (const [width, height] of [[384, 780], [1280, 800]]) {
    const p = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    p.setDefaultTimeout(5000);
    for (const from of ['/sheets/chair', '/sheets/proposal']) {
      await p.goto(`http://localhost:4182${from}/`);
      await p.locator('.wd a[href^="/toolbox/"], .wd a[href^="/publications/"]').first().click();
      await p.locator('.walk-card__back').click().catch(() => wrong.push(`${width}, ${from}: no way back from a source`));
      await p.waitForSelector('.wd h1').catch(() => {});
      if (!p.url().replace(/\/$/, '').endsWith(from)) wrong.push(`${width}, ${from}: the way back leads to ${p.url()}`);
    }
    await p.close();
  }
  await browser.close();
} finally {
  server.kill();
}
if (wrong.length) {
  console.error([...new Set(wrong)].map((w) => `✗ ${w}`).join('\n'));
  process.exit(1);
}
console.log('wider-walk: every sheet, on to its page, and to a source and back');
