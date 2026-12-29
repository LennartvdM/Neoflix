/**
 * look.mjs — opens the stand-in in a browser: pictures, what goes wrong, what is fetched, and which people of flesh and blood would be.
 *   node framer/look.mjs <folder for the pictures> [path@ms ...]
 */
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const root = resolve(dirname(fileURLToPath(import.meta.url)), 'out/site');
const to = resolve(process.argv[2]);
mkdirSync(to, { recursive: true });
const what = process.argv.slice(3);
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.webm': 'video/webm', '.mp4': 'video/mp4', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  let file = resolve(root, `.${decodeURIComponent(new URL(req.url, 'http://x').pathname)}`);
  if (existsSync(file) && statSync(file).isDirectory()) file = resolve(file, 'index.html');
  if (!existsSync(file)) return void res.writeHead(404).end();
  res.writeHead(200, { 'content-type': TYPE[extname(file)] || 'text/plain' }).end(readFileSync(file));
}).listen(0);
const base = `http://localhost:${server.address().port}`;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let wrong = 0;
await Promise.all((what.length ? what : ['/@14000', '/questions/the-room@6000']).map(async (it) => {
  const [path, ms, act] = it.split('@');
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const [errors, asked] = [[], []];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 300)));
  page.on('pageerror', (e) => errors.push(`${e.message}`.slice(0, 300)));
  page.on('response', (r) => { asked.push(r.url().replace(base, '')); if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(base + path);
  await page.waitForTimeout(Number(ms || 6000));
  if (act === 'read') { await page.getByText('We already debrief').click(); await page.waitForTimeout(4000); }
  else if (act) { for (const key of act.split(',')) { if (/^y\d+$/.test(key)) await page.evaluate((y) => window.scrollTo(0, y), Number(key.slice(1))); else await page.keyboard.press(key); await page.waitForTimeout(2500); } }
  if (process.env.FULL) await page.screenshot({ path: resolve(to, "full.png"), fullPage: true });
  const name = `${path.replace(/\W+/g, '_') || '_'}${act ? `_${act.replace(/\W+/g, '')}` : ''}`;
  await page.screenshot({ path: resolve(to, `${name}.png`) });
  const canvases = await page.evaluate(() => [...document.querySelectorAll('canvas')].map((c) => `${c.className} ${c.width}x${c.height}`));
  const people = asked.filter((u) => /broll|session|clips/.test(u));
  wrong += errors.length;
  console.log(JSON.stringify({ path, at: page.url().replace(base, ''), errors: [...new Set(errors)].slice(0, 5), people, canvases, fetched: asked.length }, null, 1));
  await page.close();
}));
await browser.close();
server.close();
process.exitCode = wrong ? 1 : 0;
