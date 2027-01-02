/**
 * travelling-peeks.mjs — the peeks (travelling/peek/README.md): what one sees of a thing before going there.
 *
 * First without a browser: every link in the texts leads to something that has a peek, every section gets one by what it is, and one of a kind nobody has thought of gets its first words. Then in a window: in every place where links stand,
 * the peek comes, at the level of the table, inside the window and not over the link; it goes when one leaves, scrolls or presses Escape (and the page stays); the Tab key shows it; a click goes through; nothing of it is
 * loaded before somebody points; a phone has none.
 *
 *   node scripts/travelling-peeks.mjs [http://localhost:4179] [--pictures <folder>]      (dist/ served; under a minute)
 */
import { createRequire } from 'node:module';
import { MORE } from '../wider/content/more.js';
import { PLACES, cut } from '../wider/content/places.js';
import { TOOLS } from '../wider/content/tools.js';
import { THREADS } from '../travelling/threads.js';
import { ORDER } from '../travelling/site.js';
import { HAS, chosen, looksLike, targetOf } from '../travelling/peek/levels.js';

const faults = [];
const must = (is, what) => { if (!is) faults.push(what); };

const texts = JSON.stringify([PLACES, MORE]);
const links = new Set([...texts.matchAll(/\]\((\/(?:questions|sheets)\/[^)]+)\)/g)].map((m) => m[1]));
TOOLS.forEach((group) => group.of.forEach((x) => links.add(x.sheet ? `/sheets/${x.sheet}` : `/questions/${x.page}#${x.part}`)));
THREADS.forEach((thread) => { links.add(`/threads/${thread.id}`); thread.stops.forEach((stop) => links.add(`/questions/${stop.page}#${stop.part}`)); });
links.forEach((to) => { const target = targetOf(to); must(target && HAS[target.is], `${to}: nothing to show`); must(!to.includes('#') || target?.is === 'section', `${to}: that section isn't there`); });
ORDER.forEach((page) => { (MORE[page] || []).forEach((part) => must(looksLike(page, part), `${page}: ${part.name} looks like nothing`)); must(chosen(page).shown.length > 0, `${page}: nothing on it`); });
must(looksLike('we-debrief', { kind: 'something new', name: 'Something new', text: 'x' }) === 'words', 'a kind nobody knows has no peek');
must(cut('a [b](/sheets/chair)').length === 2, 'the texts are cut otherwise than here');

const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.argv.slice(2).find((a) => /^https?:/.test(a)) || 'http://localhost:4179';
const folder = process.argv.includes('--pictures') ? process.argv[process.argv.indexOf('--pictures') + 1] : null;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const opens = async (path, viewport, more = {}) => {
  const context = await browser.newContext({ viewport, ...more });
  const page = await context.newPage();
  // (The film isn't looked at here, and without it four pages at a time are no trouble.)
  await page.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function no(kind, ...rest) { return /webgl/.test(kind) ? null : get.call(this, kind, ...rest); }; });
  page.asked = [];
  page.on('request', (r) => page.asked.push(r.url()));
  page.on('pageerror', (e) => faults.push(`${path}: ${e.message}`));
  await page.goto(`${base}${path}`);
  await page.waitForSelector('.trv-pg h1', { timeout: 30000 });
  await page.waitForTimeout(1800);
  return page;
};
const peek = (page) => page.evaluate(() => { const el = document.querySelector('.pk:not(.goes)'); if (!el) return null; const { x, y, width: w, height: h } = el.getBoundingClientRect(); return { x, y, w, h, level: Number(el.dataset.level), in: el.dataset.in }; });
const comes = (page, ms = 3000) => page.waitForSelector('.pk:not(.goes)', { state: 'attached', timeout: ms }).then(() => page.waitForTimeout(350)).then(() => peek(page), () => null);
const gone = (page) => page.waitForFunction(() => !document.querySelector('.pk'), null, { timeout: 700 }).then(() => true, () => false);
/** Brings a link into sight and points at it. */
const points = async (page, sel, nth = 0) => {
  const at = await page.evaluate(async ([s, n]) => {
    const el = document.querySelectorAll(s)[n];
    if (!el) return null;
    el.scrollIntoView({ block: 'center' });
    await new Promise((r) => { setTimeout(r, 700); });
    return [...el.getClientRects()].map(({ x, y, width, height }) => ({ x, y, width, height }));
  }, [sel, nth]);
  if (!at) return null;
  const [x, y] = [at[0].x + Math.min(20, at[0].width / 2), at[0].y + at[0].height / 2];
  await page.mouse.move(x - 3, y);
  await page.mouse.move(x, y, { steps: 3 });
  return at;
};

const WHERE = [
  ['/questions/we-debrief/', '.trv-pg__answer a', 'text', 1],
  ['/questions/we-debrief/', '.trv-pg__before', null, 0], // (before it are the contents: nothing to show)
  ['/questions/what-is-recorded/', '.trv-pg__before', 'before', 1],
  ['/questions/we-debrief/', '.trv-pg__aside a', 'sources', 1],
  ['/questions/we-debrief/', '.trv-col a', 'column', 2],
  ['/questions/we-debrief/', '.trv-col section > button', 'column', 2],
  ['/questions/we-debrief/', '.trv-pg__here a', 'rows', 2],
  ['/questions/we-debrief/', '.trv-pg__on a.next', 'ahead', 3],
  ['/questions/', '.trv-pg__story ul a', 'story', 3],
  ['/questions/', '.trv-pg__tools a', 'tools', 2],
];
const inWindow = async (width, height) => {
  const name = `${width}x${height}`;
  for (const path of [...new Set(WHERE.map(([p]) => p))]) {
    const page = await opens(path, { width, height });
    must(!page.asked.some((url) => /\/Peek-/.test(url)), `${name} ${path}: loaded before anybody points`);
    for (const [, sel, context, level] of WHERE.filter(([p]) => p === path)) {
      const at = await points(page, sel);
      if (!at) { must(sel.startsWith('.trv-col'), `${name} ${path}: no ${sel}`); continue; }
      const is = context ? await comes(page) : (await page.waitForTimeout(900), await peek(page));
      if (folder && is) await page.screenshot({ path: `${folder}/${name}-${context}.png` });
      if (!context) { must(!is, `${name} ${path} ${sel}: a peek of nothing`); continue; }
      must(is, `${name} ${path} ${sel}: no peek`);
      if (!is) continue;
      must(is.in === context && is.level === level, `${name} ${sel}: is ${is.in} at ${is.level}, not ${context} at ${level}`);
      must(is.x >= 0 && is.y >= 0 && is.x + is.w <= width && is.y + is.h <= height, `${name} ${sel}: outside the window (${[is.x, is.y, is.w, is.h].map(Math.round)})`);
      must(at.every((r) => is.x >= r.x + r.width || is.x + is.w <= r.x || is.y >= r.y + r.height || is.y + is.h <= r.y), `${name} ${sel}: lies over its own link`);
      await page.mouse.move(is.x > 200 ? 4 : width - 4, 70);
      must(await gone(page), `${name} ${sel}: is still there after one has left`);
    }
    await page.context().close();
  }
};
const manners = async () => {
  const page = await opens('/questions/we-debrief/', { width: 1185, height: 880 });
  const link = '.trv-pg__answer a';
  await points(page, link); must(await comes(page), 'manners: no peek');
  await page.keyboard.press('Escape');
  must(await gone(page), 'Escape doesn’t put it away');
  must(await page.evaluate(() => !!document.querySelector('.trv-pg:not(.clears)')), 'Escape shut the page as well');
  await page.mouse.move(500, 60);
  await points(page, link, 1); must(await comes(page), 'manners: no second peek');
  const top = () => page.evaluate(() => document.querySelector('.trv-pg__scroll').scrollTop);
  const was = await top();
  await page.mouse.wheel(0, 160);
  must(await gone(page), 'scrolling doesn’t put it away');
  await page.waitForTimeout(400);
  must((await top()) > was, 'the wheel doesn’t scroll the text');
  // The keys.
  await page.mouse.move(500, 60);
  await page.evaluate((s) => { const el = document.querySelector(s); el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }); }, link);
  await page.waitForTimeout(500);
  await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab');
  must(await comes(page), 'the Tab key shows none');
  must(await page.evaluate(() => { const el = document.querySelector('.pk'); return el?.getAttribute('aria-hidden') === 'true' && !document.activeElement.closest('.pk'); }), 'a screen reader comes across it');
  // Sweeping past shows nothing.
  await page.mouse.click(520, 200); await page.waitForTimeout(500);
  const rows = await page.evaluate(() => [...document.querySelectorAll('.trv-col a')].map((a) => a.getBoundingClientRect()).map((r) => [r.x + 30, r.y + r.height / 2]));
  await page.mouse.move(rows[0][0], rows[0][1] - 90);
  await page.mouse.move(rows.at(-1)[0], rows.at(-1)[1] + 60, { steps: 14 });
  must(!(await peek(page)), 'it comes while one only passes');
  // A click goes to what is under it.
  await points(page, link); await comes(page);
  await page.mouse.down(); await page.mouse.up();
  await page.waitForTimeout(900);
  must(!page.url().includes('we-debrief'), 'a click doesn’t go through');
  must(!(await peek(page)), 'it stays after a click');
  await page.context().close();
};
/** One can go to it: along a hand's own line, also where that crosses other links, at any pace; there it stays, and pressed it does what its link does. And whoever goes elsewhere is rid of it. */
const reached = async () => {
  const page = await opens('/questions/what-changed/', { width: 1185, height: 880 });
  const middle = (is) => [is.x + is.w / 2, is.y + is.h / 2];
  for (const [sel, nth, steps, pace] of [['.trv-col a', 0, 24, 14], ['.trv-col a', 1, 9, 30], ['.trv-pg__answer a', 0, 12, 14], ['.trv-pg__aside a', 0, 20, 14], ['.trv-pg__here a', 1, 20, 14]]) {
    if (!(await points(page, sel, nth))) continue;
    const is = await comes(page);
    if (!is) { must(false, `${sel}: no peek to go to`); continue; }
    const says = () => page.evaluate(() => document.querySelector('.pk:not(.goes)')?.textContent ?? null);
    const said = await says();
    const at = await page.evaluate(([s, n]) => { const r = document.querySelectorAll(s)[n].getClientRects()[0]; return [r.x + Math.min(20, r.width / 2), r.y + r.height / 2]; }, [sel, nth]);
    const [x, y] = middle(is);
    for (let n = 1; n <= steps; n += 1) { await page.mouse.move(at[0] + ((x - at[0]) * n) / steps, at[1] + ((y - at[1]) * n) / steps); await page.waitForTimeout(pace); }
    await page.waitForTimeout(600);
    must((await says()) === said, `${sel}: is gone before one is there`);
    await page.mouse.move(is.x > 200 ? 4 : 1180, 70, { steps: 4 });
    must(await gone(page), `${sel}: stays once one has been on it`);
  }
  await points(page, '.trv-col a'); const is = await comes(page);
  const was = page.url();
  if (is) { await page.mouse.move(...middle(is), { steps: 12 }); await page.mouse.down(); await page.mouse.up(); }
  await page.waitForTimeout(900);
  must(page.url() !== was, 'pressed, it doesn’t do what its link does');
  await page.context().close();
};
/** The list of what is on the page comes by pointing at it, stays while one is in it or at what is shown beside it, and goes after that. */
const listed = async () => {
  const page = await opens('/questions/we-debrief/', { width: 1440, height: 880 });
  const list = () => page.evaluate(() => !!document.querySelector('.trv-pg__drops .trv-pg__parts'));
  const button = await page.locator('.trv-pg__drops > button').boundingBox();
  await page.mouse.move(button.x + 30, button.y + 90); await page.mouse.move(button.x + 30, button.y + 15, { steps: 4 });
  await page.waitForTimeout(400);
  must(await list(), 'the list doesn’t come by pointing at it');
  await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(150);
  must(await list(), 'who points and presses as well shuts the list');
  const row = await page.evaluate(() => { const r = document.querySelectorAll('.trv-pg__drops .trv-pg__parts a')[2].getBoundingClientRect(); return [r.x + 40, r.y + r.height / 2]; });
  await page.mouse.move(...row, { steps: 8 });
  const is = await comes(page);
  must(is, 'nothing is shown beside the list');
  if (is) {
    await page.mouse.move(is.x + is.w / 2, is.y + is.h / 2, { steps: 20 }); await page.waitForTimeout(900);
    must((await list()) && (await peek(page)), 'the list, or what is beside it, goes while one is on that');
    const top = () => page.evaluate(() => document.querySelector('.trv-pg__leaf:not(.goes) .trv-pg__scroll').scrollTop);
    const was = await top();
    await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(1200);
    must((await top()) > was + 100, 'pressed, what is beside the list leads nowhere');
    must(!(await list()), 'the list stays once one has chosen');
  }
  await page.mouse.move(300, 500); await page.mouse.move(button.x + 30, button.y + 15, { steps: 4 }); await page.waitForTimeout(300);
  await page.mouse.move(300, 500, { steps: 5 }); await page.waitForTimeout(700);
  must(!(await list()), 'the list stays once one has left');
  await page.context().close();
};
/** What it costs: the longest the page is held up when one comes, over a dozen pages of the contents, the heaviest there are. (Without the film: here that is drawn without a graphics card, and every picture of it is longer than this.) */
const costs = async () => {
  const page = await opens('/questions/', { width: 1185, height: 880 });
  await points(page, '.trv-pg__story ul a'); await comes(page); // (the first also loads it)
  await page.evaluate(() => { window.long = []; new PerformanceObserver((all) => all.getEntries().forEach((x) => window.long.push(Math.round(x.duration)))).observe({ type: 'longtask' }); });
  for (let n = 1; n < 13; n += 1) { await points(page, '.trv-pg__story ul a', n); await comes(page, 1500); }
  return page.evaluate(() => Math.max(0, ...window.long)).finally(() => page.context().close());
};
const phone = async () => {
  const page = await opens('/questions/we-debrief/', { width: 390, height: 844 }, { hasTouch: true, isMobile: true });
  await page.evaluate(() => document.querySelector('.trv-pg__answer a')?.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'touch' })));
  await page.waitForTimeout(700);
  must(!(await peek(page)) && !page.asked.some((url) => /\/Peek-/.test(url)), 'a phone has one');
  await page.context().close();
};
await Promise.all([inWindow(1185, 880), inWindow(927, 820), manners(), phone()]);
await Promise.all([reached(), listed()]);
const cost = await costs();
await browser.close();
if (faults.length) { console.error(`travelling-peeks: ${faults.length} wrong\n  ${faults.join('\n  ')}`); process.exit(1); }
console.log(`travelling-peeks: ${links.size} links and every section have a peek; ${WHERE.length} places in two windows, the keys, the wheel and a phone are right; the page is held up ${cost ? `${cost} ms at most` : 'less than 50 ms'} when one comes`);
