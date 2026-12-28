/**
 * figures-sheet.mjs — all the figures (wider/figures/) side by side on one page that stands by itself: for the owner to look at.
 *   BASE=http://localhost:4180 node scripts/figures-sheet.mjs <out.html>        (a dev server, or dist/ served)
 */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { PLACES } from '../wider/content/places.js';
import { ORDER } from '../travelling/site.js';
import { WHERE } from '../wider/figures/where.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.env.BASE || 'http://localhost:4179';
const site = 'https://neoflix.care';
const pages = ORDER.filter((slug) => WHERE[slug]);
const got = {};
const todo = [...pages];
await Promise.all([0, 1, 2, 3].map(async () => {
  const browser = await chromium.launch(); // (one each: a page behind another one stands still, and a scrollytell with it)
  while (todo.length) {
    const slug = todo.shift();
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    await page.goto(`${base}/questions/${slug}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction((n) => { const all = [...document.querySelectorAll('.nfg:not(.nfg-glance, .nfg-mark)')]; return all.length === n && all.every((x) => x.childElementCount); }, Object.keys(WHERE[slug]).length, { timeout: 20000 });
    // A scrollytell (Walk.jsx) is one picture that changes as one reads: here every stop has its own, over its words.
    for (let w = 0; w < await page.locator('.nfg-walk').count(); w += 1) {
      const walk = page.locator('.nfg-walk').nth(w);
      const stops = [];
      for (let n = 0; n < await walk.locator('.nfg-walk__stop').count(); n += 1) {
        const stop = walk.locator('.nfg-walk__stop').nth(n);
        // (More than once if need be: what is above it can still become higher.)
        for (let again = 0; again < 20; again += 1) {
          await stop.evaluate((el) => { const all = el.closest('.trv-pg__scroll'); all.scrollTop += el.getBoundingClientRect().top - all.getBoundingClientRect().top - all.clientHeight * 0.5; });
          await page.waitForTimeout(150);
          if (await stop.evaluate((el) => el.classList.contains('on'))) break;
          if (again === 19) throw new Error(`${slug}: the picture doesn't come to stop ${n + 1}`);
        }
        stops.push(await stop.evaluate((el) => {
          const picture = [...el.closest('.nfg-walk').querySelectorAll('.nfg-walk__picture svg')].find((svg) => !svg.matches('.nfg-walk__beyond') && !svg.parentNode.closest('svg'));
          return `<figure>${picture.outerHTML}<div>${[...el.children].filter((x) => x.matches('h3, p')).map((x) => x.outerHTML).join('')}</div></figure>`;
        }));
      }
      await walk.evaluate((el, html) => { el.dataset.stops = html; }, stops.join(''));
    }
    await page.evaluate(() => document.querySelectorAll('[data-stops]').forEach((el) => { const all = document.createElement('div'); all.className = 'sheet-stops'; all.innerHTML = el.dataset.stops; el.replaceWith(all); }));
    got[slug] = await page.evaluate(() => { document.querySelectorAll('.nfg').forEach((el) => el.classList.add('in')); return [...document.querySelectorAll('.nfg')].filter((el) => el.querySelector('*') && !el.matches('.nfg-mark') && !(el.matches('.nfg-glance') && !el.querySelector('svg'))).map((el) => ({ small: !!el.closest('.nfg-beside, article.open, .trv-pg__units'), name: el.closest('.nfg-part, .nfg-beside')?.querySelector('h2')?.textContent || el.closest('.trv-pg__units article')?.querySelector('button')?.textContent || '', html: el.outerHTML })); });
    await page.close();
  }
  await browser.close();
}));
const css = ['figures.css', 'stage.css'].map((f) => readFileSync(new URL(`../wider/figures/${f}`, import.meta.url), 'utf8')).join('\n');
const all = pages.flatMap((slug) => got[slug]);
const away = (html) => html.replace(/href="\/(?!\/)/g, `href="${site}/`);
writeFileSync(process.argv[2], `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Neoflix figures</title>
<meta name="claude:search" content="All figures and small scenes drawn for the Neoflix pages, on one sheet, page by page: charts, flows, diagrams and characters in pale blue, indigo and teal. To look at side by side.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500&display=swap">
<style>
:root{color-scheme:light;--ink:#16163a;--soft:#454a6c;--ink-soft:#454a6c;--brand:#1c1c6e;--accent:#3b5bdb;--teal:#0c6a70;--display:'Space Grotesk','Inter',system-ui,sans-serif;--text:'Inter',system-ui,sans-serif}
*{box-sizing:border-box;min-width:0}:where(h1,h2,h3,p,ul,ol,dl,dd,figure){margin:0;padding:0}:where(ul,ol){list-style:none}
body{margin:0;background:#e9effa;color:var(--ink);font:16px/1.6 var(--text);overflow-x:clip}
main,header{max-width:1040px;margin:0 auto;padding:0 18px}header{padding-top:44px}
h1{font:500 clamp(34px,6vw,54px)/1.05 var(--display);letter-spacing:-.02em;color:var(--brand)}header p{margin-top:12px;max-width:62ch;color:var(--soft)}
nav{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}nav a{padding:7px 13px 8px;border-radius:99px;background:#fff;color:var(--ink);font-size:14px;line-height:1.3;text-decoration:none}nav a:hover{background:var(--brand);color:#fff}
.page{padding-top:58px}.page>h2{font:500 32px/1.15 var(--display);color:var(--brand);margin-bottom:18px}
.sheet-one{container-type:inline-size;margin-bottom:30px}.sheet-one>h3{font:500 19px/1.3 var(--display);color:var(--brand);margin-bottom:8px}
.scenes{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;margin-bottom:30px}.scenes figure{display:flex;flex-direction:column;justify-content:space-between;gap:12px;padding:18px 14px 14px;border-radius:16px;background:rgba(255,255,255,.62)}
.scenes .nfg{margin:auto 0}.scenes .nfg>svg{width:100%;max-width:230px;margin:0 auto}figcaption{font-size:14px;line-height:1.35;color:var(--soft)}
a{color:var(--accent)}.trv-pg__small{font-size:14px;line-height:1.5;color:var(--soft)}footer{padding:50px 0 60px;color:var(--soft);font-size:14px}
${css}
.nfg-along { height: auto !important; } .nfg-along__frame { position: static; overflow-x: auto; } .nfg-along__frame::after { display: none; } .nfg-along__strip { transform: none !important; grid-template-columns: repeat(auto-fill, minmax(min(100%, 400px), 1fr)) !important; gap: 22px !important; }
.sheet-stops{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,400px),1fr));gap:22px}.sheet-stops figure{border-radius:16px;background:#fff;overflow:hidden}.sheet-stops figure>svg{display:block;width:100%;height:auto}.sheet-stops figure>div{padding:16px 22px 22px}.sheet-stops h3{font:500 19px/1.3 var(--display);color:var(--brand)}.sheet-stops p{margin-top:8px;font-size:15.5px;line-height:1.6}
.sheet-stops :is(.title.said,.nfg-near){display:none}.sheet-stops .nfg-peek{display:inline}
</style></head><body>
<header><h1>Every figure so far</h1><p>${all.length} of them, page by page: ${all.filter((x) => !x.small).length} that carry a table, a list or a number, and ${all.filter((x) => x.small).length} small ones that stand in the free strip beside a list. On the pages each has its source under it.</p>
<nav>${pages.map((slug) => `<a href="#${slug}">${PLACES[slug].title}</a>`).join('')}</nav></header>
<main>${pages.map((slug) => { const big = got[slug].filter((x) => !x.small); const small = got[slug].filter((x) => x.small); return `<section class="page" id="${slug}"><h2>${PLACES[slug].title}</h2>${big.map((x) => `<div class="sheet-one">${x.name ? `<h3>${x.name}</h3>` : ''}${away(x.html)}</div>`).join('')}${small.length ? `<div class="scenes">${small.map((x) => `<figure>${x.html}<figcaption>${x.name}</figcaption></figure>`).join('')}</div>` : ''}</section>`; }).join('')}
<footer>Drawn from the numbers and words on the pages. Nothing here is estimated.</footer></main></body></html>`);
console.log(`[figures] ${all.length} on one sheet: ${process.argv[2]}`);
