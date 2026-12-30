/**
 * figures-letters.mjs — the letters in the drawings, measured on the pages at the size of a phone: none smaller than 12 pixels, none outside its drawing, and none over another. At every stop of a walk.
 *   BASE=http://localhost:4180 node scripts/figures-letters.mjs [page ...]      (WIDTH=836 for a window)
 */
import { createRequire } from 'node:module';
import { WHERE } from '../wider/figures/where.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.env.BASE || 'http://localhost:4180';
const width = Number(process.env.WIDTH || 384);
const phone = width < 600;
const least = 12;
const asked = process.argv.slice(2);
const browser = await chromium.launch();
const wrong = new Map();
for (const slug of asked.length ? asked : Object.keys(WHERE)) {
  const page = await browser.newPage({ viewport: { width, height: phone ? 854 : 975 }, isMobile: phone, hasTouch: phone, reducedMotion: 'reduce' });
  await page.goto(`${base}/questions/${slug}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => { const all = [...document.querySelectorAll('.nfg:not(.nfg-mark)')]; return all.length && all.every((x) => x.childElementCount); }, null, { timeout: 20000 });
  const look = async () => {
    const found = await page.evaluate((min) => {
      const out = [];
      const seen = (el) => { for (let e = el; e && !e.matches('.nfg'); e = e.parentElement) if (Number(getComputedStyle(e).opacity) < 0.1 || getComputedStyle(e).visibility === 'hidden') return false; return true; };
      for (const svg of document.querySelectorAll('.nfg svg')) {
        if (svg.parentElement.closest('svg')) continue;
        const texts = [...svg.querySelectorAll('text')].filter((t) => t.textContent.trim() && t.getBoundingClientRect().width && seen(t));
        const frame = svg.getBoundingClientRect();
        const name = svg.closest('.nfg').className.replace(/^nfg | in$/g, '').split(' ')[0];
        const boxes = texts.map((t) => ({ says: t.textContent.trim().slice(0, 40), box: t.getBoundingClientRect(), size: Math.min(...[t, ...t.querySelectorAll('tspan')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => parseFloat(getComputedStyle(e).fontSize) * t.getScreenCTM().a)) }));
        boxes.forEach(({ says, box, size }, n) => {
          if (size < min - 0.05) out.push(`${name}: “${says}” is ${size.toFixed(1)} pixels`);
          if (box.left < frame.left - 1 || box.right > frame.right + 1) out.push(`${name}: “${says}” runs out of its drawing`);
          boxes.slice(n + 1).forEach((b) => { if (box.left < b.box.right - 1 && b.box.left < box.right - 1 && box.top + box.height * 0.3 < b.box.bottom - b.box.height * 0.3 && b.box.top + b.box.height * 0.3 < box.bottom - box.height * 0.3) out.push(`${name}: “${says}” lies over “${b.says}”`); });
        });
      }
      return out;
    }, least);
    found.forEach((x) => wrong.set(`${slug} · ${x}`, true));
  };
  await look();
  const stops = page.locator('.nfg-walk__stop');
  for (let n = 0; n < await stops.count(); n += 1) {
    await stops.nth(n).evaluate((e) => e.scrollIntoView({ block: 'end', behavior: 'instant' }));
    await page.waitForTimeout(1500);
    await look();
  }
  await page.close();
}
await browser.close();
if (wrong.size) { console.log(`[figures-letters]\n  ${[...wrong.keys()].join('\n  ')}`); process.exit(1); }
console.log(`[figures-letters] at ${width}: every letter at least ${least} pixels, inside its drawing and clear of the others`);
