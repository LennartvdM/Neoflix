/**
 * travelling-layout.mjs — holds every section of every page to the rules of travelling/layout.css, in windows of all sorts and with texts of all sorts: as they are, far too short and far too long
 * (one day a CMS fills them: travelling/SECTIONS.md). It fails where text lies over text, where something stands out of its section, where text is cut off, or is squeezed into a column of a few letters.
 * Needs dist/ served:  node scripts/travelling-layout.mjs [http://localhost:4179] [--only <slug,…>] [--widths 836,1160] [--texts as-is,short,long]
 *   [--look letters=1.25,measure=480]   in another look than ours (look.js): as far as the board lets one go, it has to hold as well
 */
import { createRequire } from 'node:module';
import { CONTENTS_PAGE, ORDER } from '../travelling/site.js';
import { LOOK, lookOf } from '../travelling/look.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const arg = (name) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1].split(',') : null);
const base = process.argv.slice(2).find((a) => /^https?:/.test(a)) || 'http://localhost:4179';
const WIDTHS = (arg('--widths') || ['384', '620', '836', '1000', '1100', '1185', '1250', '1440', '1890']).map(Number);
const TEXTS = arg('--texts') || ['as-is', 'short', 'long'];
const CHOSEN = lookOf(Object.fromEntries((arg('--look') || []).map((one) => one.split('=')).map(([name, is]) => [name, LOOK.find((it) => it.name === name).type === 'number' ? Number(is) : is])));
const SLUGS = arg('--only') || [CONTENTS_PAGE, ...ORDER];

/** In the page: the texts of its sections made short or long. (What is drawn in a figure is drawn for its words, and stays.) */
function fill(how) {
  const LONG = 'and besides that whatever somebody else would add to it, for instance about Kwaliteitsverbeteringsmaatregelen';
  const root = document.querySelector('.trv-pg__main, .trv-pg__contents');
  const all = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const them = [];
  while (all.nextNode()) if (/\p{L}{2}/u.test(all.currentNode.data) && !all.currentNode.parentElement.closest('svg, style')) them.push(all.currentNode);
  them.forEach((text) => {
    const words = text.data.trim().split(/\s+/);
    if (how === 'short') text.data = ` ${words.slice(0, 2).join(' ')} `;
    // (A name gets a few words more, a paragraph as much again.)
    else text.data = words.length < 9 ? ` ${text.data} ${LONG.split(' ').slice(0, 3).join(' ')} ${words.length > 1 ? 'Kwaliteitsverbeteringsmaatregel' : ''} ` : ` ${text.data} ${LONG} ${words.join(' ')} `;
  });
}
/** In the page: what is wrong with it. */
function looks() {
  const faults = [];
  const root = document.querySelector('.trv-pg__read, .trv-pg__contents');
  const says = (el) => `${el.closest('[data-kind]')?.dataset.kind || 'page'} · ${(el.closest('[class]')?.getAttribute('class') || '').split(' ')[0]} “${el.textContent.trim().replace(/\s+/g, ' ').slice(0, 34)}”`;
  const shown = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  // Every line of text, with where it stands.
  const lines = [];
  const all = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (all.nextNode()) {
    const el = all.currentNode.parentElement;
    if (!all.currentNode.data.trim() || el.closest('style, title, desc, .nfg-hear, .nfg-walk__still, .nfg-walk__probe, .nfg-walk__stop:not(.on), details:not([open]) > :not(summary), .trv-pg__aside.floats, .trv-pg__printed') || !shown(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(all.currentNode);
    for (const r of range.getClientRects()) if (r.width > 2 && r.height > 2) lines.push({ el, r, drawn: !!el.closest('svg') });
  }
  // Over each other. (A letter's own box is higher than the letter: only the middle of it counts.)
  const mid = ({ top, bottom, left, right }) => ({ top: top + (bottom - top) * 0.28, bottom: bottom - (bottom - top) * 0.28, left: left + 1.5, right: right - 1.5 });
  const them = lines.map((l) => ({ ...l, m: mid(l.r) })).sort((a, b) => a.m.top - b.m.top);
  them.forEach((a, n) => {
    for (let k = n + 1; k < them.length && them[k].m.top < a.m.bottom; k += 1) {
      const b = them[k];
      if (a.el.closest('[data-lies="flow"]') && a.el.closest('.nfg-walk__picture') !== b.el.closest('.nfg-walk__picture')) continue; // (there the words go by under the picture, on purpose)
      if (a.el !== b.el && a.m.left < b.m.right && b.m.left < a.m.right && !(a.drawn && b.drawn)) faults.push(`over each other: ${says(a.el)} and ${says(b.el)}`);
    }
  });
  // A short word broken in two. ("Colleagu-e", under a head, where the column was 52 px.)
  new Set(lines.filter((l) => !l.drawn).map((l) => l.el)).forEach((el) => {
    const word = el.textContent.trim();
    if (el.childElementCount || !/^[\p{L}’]{2,13}$/u.test(word)) return;
    if (new Set(lines.filter((l) => l.el === el).map((l) => Math.round(l.r.top))).size > 1) faults.push(`broken in two: ${says(el)}`);
  });
  // Out of its section, or out of its card.
  const page = root.closest('.trv-pg__scroll').getBoundingClientRect();
  lines.filter((l) => !l.drawn).forEach(({ el, r }) => {
    const frame = (el.closest('.nfg-along__strip, .trv-pg__strand ol') ? null : el.closest('.nfg-card, article, .trv-pg__history, .trv-pg__number, .trv-pg__sheet, .trv-pg__part'))?.getBoundingClientRect();
    if (frame && (r.right > frame.right + 1.5 || r.left < frame.left - 1.5)) faults.push(`out of its frame by ${Math.round(Math.max(r.right - frame.right, frame.left - r.left))} px: ${says(el)}`);
    else if (!el.closest('.nfg-along__strip, .trv-pg__strand ol') && r.right > page.right + 1) faults.push(`out of the page: ${says(el)}`);
  });
  root.querySelectorAll('*').forEach((el) => {
    if (el.closest('svg, .nfg-hear, .nfg-walk__picture, .nfg-walk__still, details:not([open])') || !shown(el)) return;
    const css = getComputedStyle(el);
    // A panel to scroll sideways in, or text that is cut off.
    if (!el.matches('.trv-pg__strand ol') && el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0 && /auto|scroll/.test(css.overflowX)) faults.push(`has to be scrolled sideways: ${says(el)}`);
    if (/hidden|clip/.test(css.overflowY) && !el.closest('.nfg-along') && el.clientHeight > 0 && el.scrollHeight > el.clientHeight + 3 && el.textContent.trim()) faults.push(`cut off: ${says(el)}`);
    // Squeezed: a paragraph with only a few letters to a line.
    // (Not the names over a column of small pictures: those are a word or two, travelling/SECTIONS.md.)
    if (!el.closest('.nfg-uses thead') && el.textContent.trim().length > 70 && /block|list-item|table-cell|grid|flex/.test(css.display) && [...el.childNodes].some((x) => x.nodeType === 3 && x.data.trim().length > 25)) {
      const wide = el.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
      if (wide > 0 && wide / parseFloat(css.fontSize) < 8) faults.push(`squeezed into ${Math.round(wide)} px: ${says(el)}`);
    }
  });
  // (Did it look at anything at all?)
  if (lines.length < 20) faults.push(`only ${lines.length} lines of text found`);
  return [...new Set(faults)];
}

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const faults = new Map();
let seen = 0;
const queue = SLUGS.flatMap((slug) => TEXTS.map((text) => ({ slug, text })));
await Promise.all(Array.from({ length: 4 }, async () => {
  const page = await browser.newPage({ viewport: { width: WIDTHS[0], height: 960 }, reducedMotion: 'reduce' });
  // (The film isn't looked at here, and without it four pages at a time are no trouble.)
  await page.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function no(kind, ...rest) { return /webgl/.test(kind) ? null : get.call(this, kind, ...rest); }; });
  for (let job = queue.shift(); job; job = queue.shift()) {
    const { slug, text } = job;
    await page.setViewportSize({ width: WIDTHS[0], height: 960 });
    await page.goto(`${base}/questions/${slug === CONTENTS_PAGE ? '' : `${slug}/`}`);
    await page.waitForSelector('.trv-pg h1', { timeout: 20000 });
    await page.waitForFunction(() => [...document.querySelectorAll('.nfg')].every((x) => x.childElementCount) && document.fonts.status === 'loaded');
    await page.evaluate((look) => Object.entries(look).forEach(([name, is]) => document.querySelector('.trv').style.setProperty(name, is)), CHOSEN);
    if (text !== 'as-is') await page.evaluate(fill, text);
    // A sheet to print shows its beginning (Page.jsx, `Sheet`): is there anything to read between its head and the button, in every width? Then open them, so that all their words are looked at.
    for (const width of (await page.$('.trv-pg__sheet.closed')) ? WIDTHS : []) {
      await page.setViewportSize({ width, height: 960 });
      await page.waitForTimeout(120);
      for (const what of await page.$$eval('.trv-pg__sheet.closed', (all) => all.map((el) => [el.id, Math.round(el.querySelector('.trv-pg__all').getBoundingClientRect().top - el.querySelector('header').getBoundingClientRect().bottom)]).filter(([, room]) => room < 60).map(([id, room]) => `${id} shows only ${room} px of itself while it is closed`))) {
        const key = `${slug}: ${what}`;
        faults.set(key, [...(faults.get(key) || []), `${text} ${width}`]);
      }
    }
    await page.$$eval('.trv-pg__sheet.closed .trv-pg__all', (all) => all.forEach((el) => el.click()));
    await page.waitForFunction(() => !document.querySelector('.trv-pg__sheet.closed'));
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 960 });
      await page.waitForTimeout(260);
      seen += 1;
      for (const what of await page.evaluate(looks)) {
        const key = `${slug}: ${what}`;
        if (!faults.has(key)) faults.set(key, []);
        faults.get(key).push(`${text} ${width}`);
      }
    }
  }
}));
await browser.close();
for (const [what, where] of faults) console.log(`✗ ${what}  [${where.join(', ')}]`);
console.log(faults.size ? `${faults.size} faults in ${seen} looks` : `layout: ${seen} looks (${SLUGS.length} pages, ${WIDTHS.length} widths, ${TEXTS.length} kinds of text), nothing over, out of, cut off or squeezed`);
process.exit(faults.size ? 1 : 0);
