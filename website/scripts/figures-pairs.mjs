/**
 * figures-pairs.mjs — two without a face who stand close and turn to each other look like they are kissing (the owner; travelling/film/DIRECTION.md). Finds them in the drawings: on the sheet with all
 * figures and every stop (figures-sheet.mjs writes it), because there everybody stands still.   node scripts/figures-pairs.mjs <sheet.html, or the address of a page>
 */
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
const at = process.argv[2];
await page.goto(at.startsWith('http') ? at : pathToFileURL(at).href, { waitUntil: 'domcontentloaded' });
if (at.startsWith('http')) await page.waitForTimeout(4000);
const found = await page.evaluate(() => {
  const out = [];
  document.querySelectorAll('svg').forEach((svg) => {
    if (svg.parentElement.closest('svg')) return;
    const heads = [...svg.querySelectorAll('circle[data-look]')].map((el) => {
      const m = el.getScreenCTM();
      if (Math.abs(Math.atan2(m.b, m.a)) > 0.6) return { r: 0 }; // (who lies down)
      let seen = 1;
      for (let x = el; x && x !== svg; x = x.parentElement) seen *= +getComputedStyle(x).opacity;
      const r = el.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2, r: r.width / 2, look: +el.dataset.look, seen };
    }).filter((h) => h.r > 5 && h.seen > 0.3);
    heads.forEach((a) => heads.forEach((b) => {
      const room = (b.x - a.x - a.r - b.r) / ((a.r + b.r) / 2); // in heads: 0 is touching
      if (b.x > a.x && Math.abs(a.y - b.y) < (a.r + b.r) * 0.45 && Math.max(a.r, b.r) / Math.min(a.r, b.r) < 1.5 && a.look > 0.2 && b.look < -0.2 && room > -1.4 && room < 0.6) {
        const where = svg.closest('figure, .sheet-one, li');
        out.push([room.toFixed(2), `${a.look.toFixed(1)}/${b.look.toFixed(1)}`, svg.closest('.page')?.querySelector('h2')?.textContent, svg.closest('.sheet-one')?.querySelector('h3')?.textContent, (where?.textContent || '').trim().slice(0, 50)].join(' | '));
      }
    }));
  });
  return [...new Set(out)].sort((a, b) => parseFloat(a) - parseFloat(b));
});
await browser.close();
console.log(found.length ? `${found.length} pairs close and turned to each other (room between them, in heads; how far each looks):\n${found.join('\n')}` : '[figures-pairs] nobody close and turned to each other');
process.exit(found.length ? 1 : 0);
