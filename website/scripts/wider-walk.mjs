/**
 * wider-walk.mjs — walks the wider site by its own links, as a visitor would: from the contents, "Next" until round, and every sheet and back.
 * A page can be fine by its address and break when one comes to it from another.
 *   node scripts/wider-walk.mjs      (after build.sh)
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GROUPS, PLACES } from '../wider/content/places.js';
import { SHEETS } from '../wider/content/sheets.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const dist = resolve(dirname(fileURLToPath(import.meta.url)), '../../dist');
const server = spawn('python3', ['-m', 'http.server', '4182', '-d', dist], { stdio: 'ignore' });
const wrong = [];
try {
  await new Promise((r) => setTimeout(r, 900));
  const browser = await chromium.launch(); // (without 3D: this is about the ways)
  const page = await browser.newPage({ viewport: { width: 927, height: 800 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(5000);
  page.on('pageerror', (e) => wrong.push(e.message));
  const at = async (path, title) => {
    await page.waitForFunction((t) => document.querySelector('h1')?.textContent === t, title).catch(() => wrong.push(`${path}: not "${title}" but "${page.url()}"`));
    if (!page.url().endsWith(path)) wrong.push(`${path}: is at ${page.url()}`);
  };
  const click = (what) => page.locator(what).last().evaluate((a) => a.click());
  await page.goto('http://localhost:4182/questions/');
  await page.waitForSelector('.wd-group a');
  const order = GROUPS.flatMap((g) => g.places);
  await click(`a[href="/questions/${order[0]}"]`);
  for (const [i, slug] of order.entries()) {
    await at(`/questions/${slug}`, PLACES[slug].title);
    for (const id of PLACES[slug].sheets || []) {
      await click(`aside a[href="/sheets/${id}"]`);
      await at(`/sheets/${id}`, SHEETS[id].title);
      await page.goBack();
      await at(`/questions/${slug}`, PLACES[slug].title);
    }
    await click('.wd-on a');
    if (i === order.length - 1) await at(`/questions/${order[0]}`, PLACES[order[0]].title);
  }
  // To a source and back by the card that comes along, by finger and by mouse.
  for (const [width, height] of [[384, 780], [1280, 800]]) {
    const p = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    p.setDefaultTimeout(5000);
    for (const from of ['/questions/the-room', '/questions/what-changed', '/sheets/chair']) {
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
console.log('wider-walk: round, and every sheet and back, and to a source and back');
