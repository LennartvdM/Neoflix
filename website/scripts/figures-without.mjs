/**
 * figures-without.mjs — every page as it is when the drawings don't come (a poor connection): what a figure stands in place of has to be there in words (wider/figures/Plain.jsx), and nothing keeps an empty
 * place. And printed before they are here: no sheet is blank.   node scripts/figures-without.mjs [address of the site, dev or served dist]
 */
import { createRequire } from 'node:module';
import { ORDER } from '../travelling/site.js';
import { MORE } from '../wider/content/more.js';
import { figureAt } from '../wider/figures/where.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const site = process.argv[2] || 'http://localhost:4180';
const DRAWINGS = /figures\/all\.jsx|assets\/all-[\w-]+\.js/;
const browser = await chromium.launch();
const wrong = [];
const todo = [...ORDER];
let kept = 0;
await Promise.all([0, 1, 2].map(async () => {
  while (todo.length) {
    const slug = todo.shift();
    const page = await browser.newPage({ viewport: { width: 836, height: 975 }, reducedMotion: 'reduce' });
    page.on('pageerror', (e) => wrong.push(`${slug}: ${e.message.slice(0, 120)}`));
    await page.route(DRAWINGS, (route) => { kept += 1; route.abort(); });
    await page.goto(`${site}/questions/${slug}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.nfg.not-here', { state: 'attached', timeout: 15000 }).catch(() => {});
    await page.emulateMedia({ media: 'print' });
    const empty = await page.evaluate(() => [...document.querySelectorAll('.nfg.not-here')].filter((el) => el.offsetHeight > 60 && !el.innerText.trim()).map((el) => el.className));
    if (empty.length) wrong.push(`${slug}, printed: an empty place for ${empty.join(', ')}`);
    await page.emulateMedia({ media: 'screen' });
    await page.waitForSelector('.nfg.failed', { state: 'attached', timeout: 15000 }).catch(() => wrong.push(`${slug}: it never says that the drawings won't come`));
    const said = await page.evaluate(() => [...document.querySelectorAll('.nfg.failed > .nfg-plain')].filter((el) => el.innerText.trim().length > 20).length);
    const should = (MORE[slug] || []).filter((part) => figureAt(slug, part)?.how === 'instead').length;
    if (said < should) wrong.push(`${slug}: ${should} parts have a figure in place of their words, and ${said} of them have words without it`);
    await page.close();
  }
}));
await browser.close();
if (!kept) wrong.push('no drawing was kept back: does DRAWINGS still say what their file is called?');
if (wrong.length) { console.error(`[figures-without] ${wrong.length} wrong:\n  ${wrong.join('\n  ')}`); process.exit(1); }
console.log(`[figures-without] ${ORDER.length} pages can be read without a single drawing`);
