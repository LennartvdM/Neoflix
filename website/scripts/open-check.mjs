#!/usr/bin/env node
/**
 * open-check.mjs — opens every page of the finished build in a real browser,
 * as a laptop and as a phone, and fails when one shows the error page, throws,
 * or stays empty.
 *
 * The build and smoke-check.mjs look at files. A page that compiles and then
 * stops while it draws passes both, and a visitor sees “Something went wrong”
 * (2026-12-22: a hook called in the wrong place took down /neoflix that way).
 *
 *   npm run check:pages                    # after a build
 *   npm run check:pages -- /neoflix /      # only these
 *
 * Needs Playwright (`npm i -g playwright`) and Chromium or Chrome; neither is
 * a dependency of the site, and Netlify's build doesn't run this. GitHub does,
 * on every pull request (.github/workflows/build.yml).
 */
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../dist');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.pdf': 'application/pdf' };

let chromium;
for (const name of ['playwright', 'playwright-core']) {
  try {
    ({ chromium } = createRequire(import.meta.url)(name)); // finds a global one too, through NODE_PATH
    break;
  } catch {
    /* the next */
  }
}
if (!chromium) {
  console.error('This needs Playwright: npm i -g playwright && npx playwright install chromium');
  process.exit(1);
}
if (!existsSync(join(ROOT, 'sitemap.xml'))) {
  console.error('No finished build in dist/. Run `bash build.sh` first.');
  process.exit(1);
}

const server = createServer((req, res) => {
  let file = join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  const found = file.startsWith(ROOT) && existsSync(file);
  res.writeHead(found ? 200 : 404, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
  res.end(found ? readFileSync(file) : '');
});
await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
const base = `http://127.0.0.1:${server.address().port}`;

const asked = process.argv.slice(2).filter((a) => a.startsWith('/'));
const listed = [...readFileSync(join(ROOT, 'sitemap.xml'), 'utf8').matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g)].map((m) => m[1] || '/');
const pages = asked.length ? asked : [...listed, ...(existsSync(join(ROOT, 'toolbox/print')) ? ['/toolbox/print'] : []), '/studio/', '/a-page-that-is-not-there'];

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || undefined });
const wrong = [];
for (const [device, options] of [
  ['laptop', { viewport: { width: 1440, height: 900 } }],
  ['phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }],
]) {
  const context = await browser.newContext(options);
  // Nothing but the build itself: no film host, no counting of visits.
  await context.route((url) => !url.href.startsWith(base), (route) => route.abort());
  const todo = [...pages];
  const work = async () => {
    for (let path = todo.shift(); path; path = todo.shift()) {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && /render error/.test(m.text()) && errors.push(m.text().split('\n')[0]));
      try {
        // An address nobody has is answered by 404.html, as Netlify does.
        await page.goto(base + (path === '/a-page-that-is-not-there' ? '/404.html' : path), { waitUntil: 'load' });
        await page.waitForFunction(() => document.body.innerText.trim().length > 40, null, { timeout: 15000 });
        await page.waitForTimeout(600); // a page that stops does so in its first moments
      } catch (e) {
        errors.push(`nothing to read (${e.message.split('\n')[0]})`);
      }
      if (errors.length) wrong.push(`${path} (${device}): ${[...new Set(errors)].join(' | ')}`);
      await page.close();
    }
  };
  await Promise.all(Array.from({ length: 4 }, work));
  await context.close();
}
await browser.close();
server.close();

if (wrong.length) {
  console.error(`[open-check] ${wrong.length} of ${pages.length * 2} didn’t open:\n  ${wrong.sort().join('\n  ')}`);
  process.exit(1);
}
console.log(`[open-check] ${pages.length} pages open, on a laptop and on a phone`);
