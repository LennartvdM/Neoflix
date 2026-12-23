#!/usr/bin/env node
/**
 * bake-site-peeks.mjs — the Studio's snapshots of the site's pages.
 *
 * Resting the mouse on Home, Neoflix or Publications in the Studio's
 * sidebar shows the page as it is live (studio/app/components/SitePeek.jsx).
 * The live page is loaded in the background and can still be on its way
 * when the thumbnail opens; until it arrives the thumbnail shows the
 * snapshot baked here, and the live page fades in over it. A snapshot
 * that has gone a little out of date does no harm — it is on screen for
 * a moment at most — but re-bake after a page changes visibly:
 *
 *   cd website && npm run dev                      # or any running copy of the site
 *   npm run bake:site-peeks -- --base http://localhost:5173
 *
 * One page only: --only <page>.
 *
 * Needs Playwright with its Chromium (`npm i -g playwright && npx
 * playwright install chromium`); it is not a dependency of the site, and
 * the build never runs this. Writes studio/app/assets/site-peeks/<page>.jpg:
 * the first screen at a laptop's 1440×900, stored at 864×540 — twice the
 * size the thumbnail draws it, for sharp screens. (Not in reduced-motion
 * mode: that stops the homepage's opening at its first word.)
 */
import { mkdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_PAGES } from '../site.pages.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '../studio/app/assets/site-peeks');
// How long each page needs to reach its resting first screen: the
// homepage's opening runs for several seconds (the logo lands, then
// Record, Reflect, Refine one word at a time, then the tagline).
const SETTLE = { home: 10000, travelling: 12000 };
const PAGES = Object.fromEntries(
  SITE_PAGES.filter((p) => p.live).map((p) => [p.id, { path: `${p.live.replace(/\/$/, '')}/`, settle: SETTLE[p.id] || 2500 }]),
);
const SCALE = 0.6; // 1440×900 → 864×540

const arg = (name) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : null;
};
const base = (arg('base') || '').replace(/\/$/, '');
if (!base) {
  console.error('Usage: node scripts/bake-site-peeks.mjs --base http://localhost:5173');
  process.exit(1);
}

// A local install, or a global one (which only require() finds, through NODE_PATH).
let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  try {
    ({ chromium } = createRequire(import.meta.url)('playwright'));
  } catch {
    console.error('This needs Playwright: npm i -g playwright && npx playwright install chromium');
    process.exit(1);
  }
}

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: SCALE,
  });
  for (const [name, { path, settle }] of Object.entries(PAGES).filter(([name]) => !arg('only') || name === arg('only'))) {
    const page = await context.newPage();
    await page.goto(`${base}${path}`, { waitUntil: 'load' }); // not networkidle: the homepage's video keeps the network busy
    await page.waitForTimeout(settle);
    const file = resolve(OUT, `${name}.jpg`);
    await page.screenshot({ path: file, type: 'jpeg', quality: 82 });
    console.log(`${name.padEnd(13)} ${path.padEnd(15)} → ${Math.round(statSync(file).size / 1024)} KB`);
    await page.close();
  }
} finally {
  await browser.close();
}
