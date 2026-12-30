/**
 * figures-changed.mjs — which drawings look different from before. A rule meant for one figure can reach another (that gave somebody a blue face for three rounds): two sheets with all figures, before and after, laid over each other.
 *   node scripts/figures-sheet.mjs <after.html>
 *   node scripts/figures-changed.mjs <before.html> <after.html> [folder for the pictures]
 */
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const [before, after, folder] = process.argv.slice(2);
const browser = await chromium.launch();
const shots = async (file) => {
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 }, reducedMotion: 'reduce' });
  await page.goto(pathToFileURL(file).href, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
  const [all, got, times] = [page.locator('.nfg:not(.nfg .nfg)'), new Map(), {}];
  for (let n = 0; n < await all.count(); n += 1) {
    const name = (await all.nth(n).getAttribute('class')).match(/nfg-([\w-]+)/)[1];
    times[name] = (times[name] || 0) + 1;
    got.set(`${name} ${times[name]}`, await all.nth(n).screenshot());
  }
  await page.close();
  return got;
};
const [old, now] = [await shots(before), await shots(after)];
const page = await browser.newPage();
/** How much differs, in thousandths of the picture; blurred a little, since a letter may fall a fraction of a pixel further on. */
const differs = (a, b) => page.evaluate(async ([x, y]) => {
  const [one, two] = await Promise.all([x, y].map((data) => { const img = new Image(); img.src = `data:image/png;base64,${data}`; return img.decode().then(() => img); }));
  const [width, height] = [Math.min(one.width, two.width), Math.min(one.height, two.height)];
  const [p, q] = [one, two].map((img) => { const c = document.createElement('canvas'); Object.assign(c, { width, height }); const g = c.getContext('2d', { willReadFrequently: true }); g.filter = 'blur(3px)'; g.drawImage(img, 0, 0); return g.getImageData(0, 0, width, height).data; });
  let n = 0;
  for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 36) n += 1;
  return { part: (1000 * n) / (width * height), higher: two.height - one.height };
}, [a.toString('base64'), b.toString('base64')]);
const said = [];
for (const [name, shot] of now) {
  if (!old.has(name)) { said.push([1e6, `${name}: new`]); continue; }
  const { part, higher } = await differs(old.get(name), shot);
  if (part < 0.8 && Math.abs(higher) < 3) continue;
  said.push([part + Math.abs(higher), `${name}: ${part.toFixed(1)} in a thousand differs${Math.abs(higher) < 3 ? '' : `, and ${Math.abs(higher)} pixels ${higher > 0 ? 'higher' : 'lower'}`}`]);
  if (folder) { mkdirSync(folder, { recursive: true }); writeFileSync(`${folder}/${name.replace(' ', '-')}-before.png`, old.get(name)); writeFileSync(`${folder}/${name.replace(' ', '-')}-after.png`, shot); }
}
for (const name of old.keys()) if (!now.has(name)) said.push([1e6, `${name}: gone`]);
await browser.close();
console.log(said.length ? `[figures-changed]\n  ${said.sort((a, b) => b[0] - a[0]).map(([, x]) => x).join('\n  ')}` : '[figures-changed] nothing looks different');
