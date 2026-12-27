/**
 * wider-check.mjs — a page of the wider site in three windows: is every drawing there and large enough, does nothing stick out, no errors.
 *   node scripts/wider-check.mjs [address] [dir for pictures]     (after wider-preview.mjs to wider/out/drawn.html, which it serves: the drawn page has no address on the site for now)
 */
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const dist = resolve(dirname(fileURLToPath(import.meta.url)), '../wider/out');
const [address = '/drawn.html#what-changed', shots] = process.argv.slice(2);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json' };
const server = createServer((q, a) => {
  let file = join(dist, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) return a.writeHead(404).end();
  a.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
  return createReadStream(file).pipe(a);
}).listen(0);
await new Promise((r) => server.once('listening', r));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const wrong = [];
await Promise.all([[1440, 900], [927, 800], [384, 780]].map(async ([width, height]) => {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on('pageerror', (e) => wrong.push(`${width}: ${e.message}`));
  await page.goto(`http://localhost:${server.address().port}${address}`);
  await page.waitForSelector('.wd-act');
  await page.waitForTimeout(1500);
  const tall = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < tall; y += height * 0.8) {
    await page.evaluate((to) => window.scrollTo(0, to), y);
    await page.waitForTimeout(500);
  }
  const found = await page.evaluate(() => {
    const out = [];
    const over = document.documentElement.scrollWidth - innerWidth;
    if (over > 0) out.push(`the page is ${over} px too wide`);
    document.querySelectorAll('.wd-act').forEach((act) => {
      const { width: w, height: h } = act.getBoundingClientRect();
      const name = act.querySelector('img').src.split('/').pop();
      if (w < 200 || h < 120) out.push(`${name} is ${Math.round(w)} x ${Math.round(h)}`);
      if (act.querySelector('canvas') && act.querySelector('img').style.opacity !== '0') out.push(`${name} was never drawn`);
    });
    document.querySelectorAll('.wd-page > *').forEach((o) => o.scrollWidth > o.clientWidth + 1 && out.push(`"${o.textContent.slice(0, 30)}" sticks out`));
    return out;
  });
  wrong.push(...found.map((f) => `${width}: ${f}`));
  console.log(`${width}: ${(tall / height).toFixed(1)} screens`);
  if (shots) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: join(shots, `wider-${width}.png`), fullPage: true });
  }
}));
await browser.close();
server.close();
if (wrong.length) {
  console.error(wrong.map((w) => `✗ ${w}`).join('\n'));
  process.exit(1);
}
console.log('wider-check: all there');
