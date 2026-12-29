/**
 * travelling-paper.mjs — how large each sheet to take along can be printed and still be one page, A4 or Letter: measured on every sheet, written to travelling/paper.js.
 * It can't be reckoned: in two columns with parts that don't break, smaller type now and then takes more paper. So the size is one that fits and whose neighbour half a point down fits
 * as well (another browser breaks a line elsewhere). Needs dist/ served, like travelling-pages.mjs, which says when a sheet has outgrown its size:
 *   node scripts/travelling-paper.mjs --base http://localhost:4179      then build again
 */
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
import { ORDER } from '../travelling/site.js';
import { PLACES } from '../wider/content/places.js';

const at = process.argv.indexOf('--base');
const base = at > 0 ? process.argv[at + 1] : 'http://localhost:4179';
const SIZES = [13, 12.5, 12, 11.5, 11, 10.5, 10, 9.5, 9, 8.5];
const margin = { top: '14mm', bottom: '14mm', left: '14mm', right: '14mm' };
const browser = await chromium.launch();
const sizes = {};
const slugs = ORDER.filter((slug) => PLACES[slug]?.sheets?.length);
const one = async (slug) => {
  const page = await (await browser.newContext({ viewport: { width: 1185, height: 820 } })).newPage();
  await page.route('**/assets/stage-*', (route) => route.abort()); // (the film isn't on a sheet)
  await page.goto(`${base}/questions/${slug}/`);
  await page.waitForSelector('.trv-pg__sheet');
  await page.waitForTimeout(1500);
  for (const id of await page.$$eval('.trv-pg__sheet', (all) => all.map((x) => x.id))) {
    await page.evaluate((id) => {
      document.querySelectorAll('.prints').forEach((x) => x.classList.remove('prints'));
      document.getElementById(id).classList.add('prints');
      document.querySelector('.trv-pg').dataset.prints = '';
    }, id);
    const fits = async (pt) => {
      await page.evaluate(([id, pt]) => document.getElementById(id).style.setProperty('--alone', `${pt}pt`), [id, pt]);
      for (const format of ['A4', 'Letter']) {
        const paper = await page.pdf({ format, margin });
        if ((paper.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length !== 1) return false;
      }
      return true;
    };
    const does = [];
    for (const pt of SIZES) {
      does.push(await fits(pt));
      if (does.at(-1) && (does.at(-2) || pt === SIZES.at(-1))) break;
    }
    const n = does.length - 1;
    if (!does[n]) { console.error(`✗ ${id}: more than one page, even at ${SIZES[n]} points`); process.exitCode = 1; }
    sizes[id.replace('sheet-', '')] = SIZES[does[n - 1] ? n - 1 : n];
  }
  await page.context().close();
};
await Promise.all([0, 1, 2].map(async (lane) => { for (let k = lane; k < slugs.length; k += 3) await one(slugs[k]); }));
await browser.close();
const rows = Object.keys(sizes).sort().filter((id) => sizes[id] !== 13).map((id) => `  ${/^\w+$/.test(id) ? id : `'${id}'`}: ${sizes[id]},`);
writeFileSync(fileURLToPath(new URL('../travelling/paper.js', import.meta.url)), `/** Made by scripts/travelling-paper.mjs: how large each sheet to take along is printed by itself, in points. What isn't in it is 13. Run it again when a sheet changes. */
export const PAPER = {
${rows.join('\n')}
};
`);
console.log(`[travelling-paper] ${Object.keys(sizes).length} sheets:`, sizes);
