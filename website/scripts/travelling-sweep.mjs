// Measures the travelling interface's words in a real browser.
//
// travelling-check.mjs knows where the cards are, not how their text
// falls. This opens the built page (dist/) at every place, stays until
// everything is up, and reports text lying over text, text cut off or
// hanging out of its card, a headline word broken over two lines, and, in a narrow window, anything
// that sticks out of it. It also walks a few steps, opens a source and
// comes back. Not part of the build: it needs a browser.
//
//   bash build.sh && node website/scripts/travelling-sweep.mjs

import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { QUESTIONS, UNITS } from '../travelling/places.js';
import { STAGE, VIEW, DEPTHS, addressOf } from '../travelling/world.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const DIST = resolve(fileURLToPath(import.meta.url), '../../../dist');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

const server = createServer((req, res) => {
  let file = join(DIST, decodeURIComponent(req.url.split('?')[0]));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
  return createReadStream(file).pipe(res);
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const base = `http://127.0.0.1:${server.address().port}/travelling`;

/** Runs in the page: what is wrong with the words in the map's window. */
function measure(view) {
  const seen = (el) => {
    let o = 1;
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const c = getComputedStyle(e);
      if (c.visibility === 'hidden') return 0;
      o *= Number(c.opacity);
    }
    return o;
  };
  // The unit's name, huge and faint behind a card, is meant to lie under.
  const behind = '.trv-st__city';
  const each = (root, fn) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) if (walker.currentNode.data.trim()) fn(walker.currentNode);
  };
  const boxes = (node, from = 0, to = node.length) => {
    const range = document.createRange();
    range.setStart(node, from);
    range.setEnd(node, to);
    return [...range.getClientRects()].filter((r) => r.width > 2);
  };
  const wrong = [];
  document.querySelectorAll(`.trv-view .trv-st:not(.here) ${behind}`).forEach((el) => {
    if (el.getClientRects().length) wrong.push(`a white card shows its big name: "${el.textContent}"`);
  });
  const texts = [];
  const panel = document.querySelector('.trv-console');
  const edge = panel.getBoundingClientRect();
  const read = (node) => {
    const el = node.parentElement;
    if (el.closest(behind) || seen(el) < 0.15) return;
    const inPanel = panel.contains(el);
    const lines = boxes(node).filter((r) => inPanel || (r.bottom > view.top && r.top < view.bottom && r.right > 0 && r.left < view.width));
    // Letters as large as they are on the glass (the page is at its design
    // size here; a laptop's window makes everything a seventh smaller).
    const px = lines.length ? (parseFloat(getComputedStyle(el).fontSize) * el.getBoundingClientRect().width) / (el.offsetWidth || Infinity) : Infinity;
    if (px > 0 && px < view.least) wrong.push(`only ${px.toFixed(1)} px: "${node.data.trim().slice(0, 40)}"`);
    if (inPanel && lines.some((r) => r.bottom > edge.bottom - 10)) wrong.push(`runs to the panel's edge: "${node.data.trim().slice(0, 40)}"`);
    if (lines.length) texts.push({ says: node.data.trim().slice(0, 40), of: el.closest('.trv-st__hd, .trv-st__wide b') || el, lines });
  };
  each(document.querySelector('.trv-view'), read);
  each(panel, read);
  texts.forEach((a, n) =>
    texts.slice(n + 1).forEach((b) => {
      if (a.of === b.of) return; // two halves of one headline
      const over = a.lines.some((r) =>
        b.lines.some((t) => Math.min(r.right, t.right) - Math.max(r.left, t.left) > 2 && Math.min(r.bottom, t.bottom) - Math.max(r.top, t.top) > 1.5)
      );
      if (over) wrong.push(`"${a.says}" lies over "${b.says}"`);
    })
  );
  // Every line of a card's text stays inside the card, or whatever in
  // it clips.
  document.querySelectorAll('.trv-view .trv-st.here, .trv-view .trv-sat, .is-wide .trv-st.mate').forEach((card) =>
    each(card, (node) => {
      const el = node.parentElement;
      if (el.closest(behind) || seen(el) < 0.15) return;
      let clip = el;
      while (clip !== card && getComputedStyle(clip).overflow === 'visible') clip = clip.parentElement;
      const c = clip.getBoundingClientRect();
      if (boxes(node).some((r) => r.left < c.left - 1 || r.right > c.right + 1 || r.top < c.top - 1 || r.bottom > c.bottom + 1)) wrong.push(`outside its card: "${node.data.trim().slice(0, 40)}"`);
    })
  );
  // What lies under the station keeps its words clear of it.
  const over = document.querySelector('.trv-view .trv-st.here:not(.carried)').getBoundingClientRect();
  document.querySelectorAll('.trv-view .trv-sat').forEach((sat) =>
    each(sat, (node) => {
      if (boxes(node).some((r) => r.left < over.right - 2 && r.right > over.left + 2 && r.top < over.bottom - 3 && r.bottom > over.top)) wrong.push(`under the station: "${node.data.trim().slice(0, 40)}"`);
    })
  );
  each(document.querySelector('.trv-st.here .trv-st__hd'), (node) => {
    for (const word of node.data.matchAll(/\S+/g)) {
      const rows = new Set(boxes(node, word.index, word.index + word[0].length).map((r) => Math.round(r.top)));
      if (rows.size > 1) wrong.push(`broken over two lines: "${word[0]}"`);
    }
  });
  return wrong;
}

// The map's window, and the smallest letters allowed in it at rest.
const WINDOW = { top: VIEW.top + 8, bottom: VIEW.bottom - 8, width: STAGE.w, least: 10 };
const browser = await chromium.launch();
const found = [];
const jobs = QUESTIONS.flatMap((question, q) => UNITS.map((unit, u) => ({ question, unit, to: addressOf(q, u) })));
let visited = 0;

async function visit() {
  const page = await browser.newPage({ viewport: { width: STAGE.w, height: STAGE.h } });
  let at = '';
  page.on('pageerror', (e) => found.push(`${at}: ${e.message}`));
  while (jobs.length) {
    const { question, unit, to } = jobs.shift();
    at = `${question.short} / ${unit.name}`;
    await page.goto(`${base}${to}`);
    await page.waitForTimeout(900);
    if ((await page.locator('.trv-console h2').textContent()) !== question.question) found.push(`${at}: the address does not lead there`);
    await page.locator('.trv-console__depth button').nth(DEPTHS.length - 1).click({ force: true });
    await page.mouse.move(STAGE.w / 2, STAGE.h - 5);
    await page.waitForTimeout(2300);
    for (const what of await page.evaluate(measure, WINDOW)) found.push(`${at}: ${what}`);
    visited += 1;
    // Stepped back, once per question: four faces, whole and in the window.
    if (unit === UNITS[0]) {
      await page.locator('.trv-hub.on').dispatchEvent('click');
      await page.waitForTimeout(2400);
      const wide = await page.evaluate(measure, WINDOW);
      const out = await page.evaluate((v) => {
        const faces = [...document.querySelectorAll('.is-wide .trv-st__wide')].map((e) => e.getBoundingClientRect());
        return faces.length !== 4 || faces.some((r) => r.top < v.top || r.bottom > v.bottom || r.left < 0 || r.right > v.width);
      }, { top: VIEW.top, bottom: VIEW.bottom, width: STAGE.w });
      if (out) wide.push('not all four answers are in the window');
      for (const what of wide) found.push(`${at}, stepped back: ${what}`);
    }
  }
  await page.close();
}

async function narrow() {
  const width = 800;
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  page.on('pageerror', (e) => found.push(`narrow: ${e.message}`));
  await page.goto(base);
  await page.waitForTimeout(1200);
  const [panel, card, out] = await page.evaluate((w) => {
    const top = (q) => document.querySelector(q).getBoundingClientRect().top;
    const sticks = [...document.querySelectorAll('.trv-console, .trv-st')].filter((e) => {
      const r = e.getBoundingClientRect();
      return r.left < 0 || r.right > w;
    });
    return [top('.trv-console'), top('.trv-st.here'), sticks.length];
  }, width);
  if (out) found.push(`narrow: ${out} cards stick out of the window`);
  if (panel > card || card > 900) found.push('narrow: the panel and the answer are not at the top');
  await page.close();
}

/** A walk by the keys: cards pile up, a source opens, and its card leads back. */
async function walk() {
  const page = await browser.newPage({ viewport: { width: STAGE.w, height: STAGE.h } });
  page.on('pageerror', (e) => found.push(`walk: ${e.message}`));
  page.setDefaultTimeout(8000);
  const state = () => page.evaluate(() => [window.location.search, ...[...document.querySelectorAll('.trv-pile__hd')].map((e) => e.textContent)].join(' | '));
  try {
    await page.goto(`${base}${addressOf(0, 0)}`);
    await page.waitForTimeout(1500);
    for (const key of ['ArrowDown', 'ArrowRight', 'ArrowDown']) {
      await page.keyboard.press(key);
      await page.waitForTimeout(1900);
    }
    const before = await state();
    if (before.split(' | ').length !== 4) found.push(`walk: three steps left another pile: ${before}`);
    await page.locator('.trv-console__depth button').nth(2).click();
    await page.waitForTimeout(1000);
    await page.locator('a.trv-sat.slip[href^="/"]').first().click({ position: { x: 50, y: 90 } });
    await page.locator('.walk-card__back').click();
    await page.waitForTimeout(1500);
    if ((await state()) !== before) found.push(`walk: back from a source is not where it left: ${await state()}`);
    if (await page.locator('.walk-card').count()) found.push('walk: the card is still there after coming back');
  } catch (e) {
    found.push(`walk: ${e.message.split('\n')[0]}`);
  }
  await page.close();
}

await Promise.all([visit(), visit(), visit(), visit(), narrow(), walk()]);
await browser.close();
server.close();

found.sort().forEach((line) => console.log(`✗ ${line}`));
console.log(`[travelling-sweep] ${visited} places, ${found.length ? `${found.length} faults` : 'all good'}`);
process.exit(found.length ? 1 : 0);
