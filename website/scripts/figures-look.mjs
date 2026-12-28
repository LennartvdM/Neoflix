/**
 * figures-look.mjs — where the reading is heaviest, and what a page looks like as a whole: for the figures (wider/figures/).
 *
 *   node scripts/figures-look.mjs <out folder> [page ...] [--at 1026x712] [--no-photos]        (needs dist/ served at :4179)
 *
 * A table per page: words that stand open, how high the text is, and the longest stretch of it without anything to look at (a figure, a drawing,
 * a photo, a clip), in windows of what shows at once. Photographs the whole length of each page, with the film left out.
 */
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { ORDER } from '../travelling/site.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const args = process.argv.slice(2);
const base = process.env.BASE || 'http://localhost:4179';
const at = args.includes('--at') ? args.splice(args.indexOf('--at'), 2)[1] : '1026x712';
const photos = !args.includes('--no-photos');
const [out, ...only] = args.filter((a) => !a.startsWith('--'));
const [width, height] = at.split('x').map(Number);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const rows = [];
const look = async (slug) => {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  await page.goto(`${base}/questions/${slug}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.trv-pg h1');
  await page.waitForTimeout(1200);
  await page.evaluate(() => {
    const leaf = document.querySelector('.trv-pg__leaf');
    leaf.style.width = `${leaf.getBoundingClientRect().width}px`;
    const css = document.createElement('style');
    css.textContent = `html, body, #root, .trv, .trv-pg, .trv-pg__sheet-of-paper, .trv-pg__leaves, .trv-pg__leaf, .trv-pg__scroll { position: static !important; height: auto !important; max-height: none !important; overflow: visible !important; transform: none !important; animation: none !important; display: block !important; clip-path: none !important; }
      .trv-fit, .trv-pg__band, .trv-pg__crumb, .trv-pg__leaf::before, .trv-pg__leaf::after, .trv-pg__aside.floats { display: none !important; }`;
    document.head.append(css);
  });
  await page.waitForTimeout(400);
  const got = await page.evaluate(() => {
    const read = document.querySelector('.trv-pg__read');
    const box = read.getBoundingClientRect();
    const seen = [...read.querySelectorAll('.nfg, .trv-pg__draw, .trv-pg__moments, .trv-pg__clips')].map((el) => el.getBoundingClientRect()).filter((r) => r.height > 30).map((r) => [r.top - box.top, r.bottom - box.top]).sort((a, b) => a[0] - b[0]);
    let from = 0; let longest = [0, 0];
    for (const [a, b] of [...seen, [box.height, box.height]]) { if (a - from > longest[1] - longest[0]) longest = [from, a]; from = Math.max(from, b); }
    const mid = (longest[0] + longest[1]) / 2;
    const near = [...read.querySelectorAll('h2')].filter((h) => h.getBoundingClientRect().top - box.top < mid).pop()?.textContent || 'the answer';
    return { words: read.innerText.split(/\s+/).length, high: Math.round(box.height), seen: seen.length, longest: Math.round(longest[1] - longest[0]), near };
  });
  rows.push({ page: slug, ...got, windows: +(got.longest / (height * 0.68)).toFixed(1) });
  if (photos) await page.screenshot({ path: `${out}/${slug}.png`, fullPage: true });
  await page.close();
};
const todo = only.length ? only : [...ORDER];
await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length) await look(todo.shift()); }));
await browser.close();
rows.sort((a, b) => b.longest - a.longest);
console.table(rows);
