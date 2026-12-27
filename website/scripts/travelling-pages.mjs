/**
 * travelling-pages.mjs — every page under the story (travelling/Page.jsx, site.js), opened by its address in a window and on a
 * phone: it is there with its own title, nothing in it is wider than the window, a link in it to another page opens that page,
 * and shutting it leaves the film. Needs dist/ served:  node scripts/travelling-pages.mjs [http://localhost:4179]
 */
import { createRequire } from 'node:module';
import { PLACES } from '../wider/content/places.js';
import { ASK, CONTENTS_PAGE, ORDER } from '../travelling/site.js';
import { find } from '../wider/find.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.argv[2] || 'http://localhost:4179';
const faults = [];
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [name, viewport, phone] of [['window', { width: 927, height: 640 }, false], ['phone', { width: 384, height: 700 }, true]]) {
  const context = await browser.newContext({ viewport, ...(phone ? { hasTouch: true, isMobile: true } : {}) });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const fault = (slug, what) => faults.push(`${name}: ${slug}: ${what}`);
  for (const slug of [CONTENTS_PAGE, ...ORDER]) {
    await page.goto(`${base}${slug === CONTENTS_PAGE ? '/questions/' : `/questions/${slug}/`}`);
    const there = await page.waitForSelector('.trv-pg h1', { timeout: 20000 }).catch(() => null);
    if (!there) { fault(slug, 'no page'); continue; }
    await page.waitForTimeout(300);
    const got = await page.evaluate(() => {
      const el = document.querySelector('.trv-pg');
      const wide = [...el.querySelectorAll('.trv-pg__sheet-of-paper *')].filter((x) => !x.closest('.trv-pg__table > div') && x.getBoundingClientRect().right > window.innerWidth + 1).map((x) => x.className || x.tagName);
      return { named: document.title, title: el.querySelector('h1').textContent, wide: [...new Set(wide)].slice(0, 4), small: [...el.querySelectorAll('.trv-pg__sheet-of-paper *')].filter((x) => x.childElementCount === 0 && x.textContent.trim() && parseFloat(getComputedStyle(x).fontSize) < 12).length };
    });
    if (slug !== CONTENTS_PAGE && got.title !== PLACES[slug].title) fault(slug, `is called "${got.title}"`);
    if (slug !== CONTENTS_PAGE && !got.named.startsWith(PLACES[slug].title)) fault(slug, `the window is called "${got.named}"`);
    if (got.wide.length) fault(slug, `wider than the window: ${got.wide.join(', ')}`);
    if (got.small) fault(slug, `${got.small} texts under 12 px`);
    // "On this page": every door has what it names, and the last one brings it to the top of the window.
    const doors = await page.evaluate(() => [...document.querySelectorAll('.trv-pg__here a')].map((a) => ({ to: a.getAttribute('href'), is: !!document.querySelector(a.getAttribute('href')) })));
    for (const door of doors) if (!door.is) fault(slug, `"On this page" names ${door.to}, which isn't there`);
    if (doors.length) {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.locator('.trv-pg__here a').last().click();
      await page.waitForTimeout(200);
      const top = await page.evaluate((to) => document.querySelector(to).getBoundingClientRect().top, doors.at(-1).to);
      const end = await page.evaluate(() => { const el = document.querySelector('.trv-pg'); return el.scrollTop + el.clientHeight >= el.scrollHeight - 2; });
      if (!end && (top < 50 || top > 140)) fault(slug, `the door to ${doors.at(-1).to} lands at ${Math.round(top)} px`);
    }
  }
  // On to the next from a page, and back to the film.
  await page.goto(`${base}/questions/${ORDER[0]}/`);
  await page.waitForSelector('.trv-pg h1');
  await page.click('.trv-pg__on a.next');
  await page.waitForFunction((title) => document.querySelector('.trv-pg h1')?.textContent === title, PLACES[ORDER[1]].title, { timeout: 8000 }).catch(() => fault(ORDER[0], 'its way on does not open the next page'));
  if (!new URL(page.url()).pathname.endsWith(`/questions/${ORDER[1]}`)) fault(ORDER[0], `on at the next page, the address is ${page.url()}`);
  await page.click('.trv-pg__film');
  await page.waitForSelector('.trv-pg', { state: 'detached', timeout: 8000 }).catch(() => fault(ORDER[1], 'does not shut'));
  if (!/^\/travelling\/?$/.test(new URL(page.url()).pathname)) fault(ORDER[1], `shut, and the address is ${page.url()}`);
  // By the story's door: the address is the page's own, and one Back is the story again. And the old address (the preview's) still opens it.
  await page.goto(`${base}/travelling/?s=3`);
  await page.click('.trv-wayin__more', { timeout: 60000 }).catch(() => fault('the story', 'no door to a page at its fourth place'));
  await page.waitForSelector('.trv-pg h1', { timeout: 8000 }).catch(() => null);
  if (!/^\/questions\/[\w-]+$/.test(new URL(page.url()).pathname)) fault('the story', `through its door, the address is ${page.url()}`);
  await page.goBack();
  await page.waitForSelector('.trv-pg', { state: 'detached', timeout: 8000 }).catch(() => fault('the story', 'Back does not shut the page'));
  if (!/^\/travelling\/?$/.test(new URL(page.url()).pathname)) fault('the story', `after Back, the address is ${page.url()}`);
  // The door to the contents, at the wall of questions (the one place where a phone has it too): it opens the contents, and one Back is the wall again.
  await page.goto(`${base}/travelling/?at=questions`);
  await page.click('.trv-wayin__all', { timeout: 60000 }).catch(() => fault('the wall', 'no door to the contents'));
  await page.waitForSelector('#trv-lookup', { timeout: 20000 }).catch(() => fault('the wall', 'its door does not open the contents'));
  await page.goBack();
  await page.waitForTimeout(600);
  if (await page.$('.trv-pg h1')) fault('the wall', 'Back from the contents does not shut it');
  // The name is that door everywhere: in the way in's bar and in the questions' bar.
  for (const [where, at, name] of [['a story place', '/travelling/?s=3', '.trv-wayin__brand'], ['a question', '/travelling/?q=the-room&unit=leiden', '.trv-console__brand button']]) {
    await page.goto(base + at);
    await page.click(name, { timeout: 60000 }).catch(() => fault(where, 'the name cannot be pressed'));
    await page.waitForSelector('#trv-lookup', { timeout: 20000 }).catch(() => fault(where, 'the name does not open the contents'));
    await page.goBack();
    await page.waitForTimeout(600);
    if (await page.$('.trv-pg h1')) fault(where, 'Back from the contents does not shut it');
  }
  // Where the story ends it goes on as pages: the wall's ninth room, the closing place, and its one button opens "How do we start?" under the film.
  await page.goto(`${base}/travelling/?at=questions`);
  await page.getByText('How do we start?').first().click({ timeout: 60000 }).catch(() => fault('the wall', 'no ninth room'));
  await page.click('.trv-wayin__on.first:not(.later)', { timeout: 70000 }).catch(() => fault('the closing place', 'no way on'));
  if (!(await page.waitForFunction(() => document.querySelector('.trv-pg h1')?.textContent === 'How do we start?', null, { timeout: 8000 }).catch(() => null))) fault('the closing place', 'its way on does not open "How do we start?"');
  // A picture on the contents leads to that place of the film, and one is there: the words do not wait for a journey (a step on foot takes over
  // twenty seconds on this machine, a landing about six).
  await page.goto(`${base}/questions/`);
  await page.waitForSelector('.trv-pg__beat', { timeout: 20000 });
  await page.waitForTimeout(2500);
  await page.click('.trv-pg__beat >> nth=4');
  if (!(await page.waitForFunction(() => { const door = document.querySelector('.trv-wayin__more'); return !document.querySelector('.trv-pg h1') && door && !door.classList.contains('later'); }, null, { timeout: 15000, polling: 250 }).catch(() => null))) fault('the contents', 'a picture leads into a journey, not to its place (no words after 15 s)');
  // The contents: looking something up leads to that part of its page, Back is the contents again with what was asked; and everything "to use" has its part.
  await page.goto(`${base}/questions/`);
  await page.waitForSelector('#trv-lookup');
  // (the questions offered under the empty field: each finds its page first, and pressing one asks it)
  for (const [asked, slug] of ASK) if (find(asked)[0]?.page !== slug) fault('contents', `"${asked}" leads to ${find(asked)[0]?.page || find(asked)[0]?.sheet || 'nothing'} first, not to ${slug}`);
  await page.click('.trv-pg__ask button');
  if (!(await page.waitForSelector('.trv-pg__found a', { timeout: 5000 }).catch(() => null))) fault('contents', 'a question offered under the field finds nothing');
  if (await page.$('.trv-pg__ask')) fault('contents', 'the offered questions stay once something is asked');
  await page.fill('#trv-lookup', 'GDPR');
  const hit = page.locator('.trv-pg__found a', { has: page.locator('i') }).first(); // (one that is a part of a page)
  const part = await hit.locator('b').innerText().catch(() => null);
  if (!part) fault('contents', 'looking up "GDPR" finds no part of a page');
  else {
    await hit.click();
    await page.waitForTimeout(500);
    const at = await page.evaluate((name) => { const h = [...document.querySelectorAll('.trv-pg h2')].find((x) => x.textContent === name); return h ? Math.round(h.getBoundingClientRect().top) : null; }, part);
    if (at == null || at < 40 || at > 160) fault('contents', `"${part}", found by looking up, is at ${at} px`);
    await page.goBack();
    await page.waitForTimeout(600);
    const asked = await page.inputValue('#trv-lookup').catch(() => null);
    if (asked !== 'GDPR') fault('contents', `Back from what was found is not the contents with the question still asked (${asked})`);
  }
  const lost = await page.evaluate(() => [...document.querySelectorAll('.trv-pg__tools a')].length);
  if (lost < 25) fault('contents', `only ${lost} things to use`);
  for (const n of [1, 12, 22]) {
    await page.goto(`${base}/questions/`);
    await page.waitForSelector('.trv-pg__tools a');
    const tool = page.locator('.trv-pg__tools a').nth(n);
    const sheet = (await tool.getAttribute('class')) === 'sheet';
    const name = (await tool.innerText()).split('\n')[0];
    await tool.click();
    await page.waitForTimeout(500);
    const near = await page.evaluate(() => [...document.querySelectorAll('.trv-pg__main h2')].filter((x) => { const t = x.getBoundingClientRect().top; return t > 40 && t < 260; }).length);
    if (!near) fault('contents', `"${name}"${sheet ? ' (a sheet)' : ''} doesn't open at its part of the page`);
  }
  await page.goto(`${base}/travelling/?read=${ORDER[2]}`);
  await page.waitForSelector('.trv-pg h1', { timeout: 20000 }).catch(() => fault(ORDER[2], 'does not open by ?read='));
  errors.forEach((e) => fault('an error', e.slice(0, 200)));
  await context.close();
}
// On paper (an A4 sheet between its margins is about 690 px wide): nothing scrolls there, so a table has to fit whole, the sheet says where it is from,
// and a thing to take along is one sheet of paper by itself.
{
  const context = await browser.newContext({ viewport: { width: 690, height: 980 } });
  const page = await context.newPage();
  await page.emulateMedia({ media: 'print' });
  for (const slug of ORDER) {
    await page.goto(`${base}/questions/${slug}/`);
    if (!(await page.waitForSelector('.trv-pg h1', { timeout: 20000 }).catch(() => null))) { faults.push(`paper: ${slug}: no page`); continue; }
    const got = await page.evaluate(() => ({
      wide: [...document.querySelectorAll('.trv-pg__table table')].filter((t) => t.getBoundingClientRect().right > window.innerWidth + 1).length,
      from: getComputedStyle(document.querySelector('.trv-pg__printed')).display !== 'none' && document.querySelector('.trv-pg__printed').textContent,
      bar: getComputedStyle(document.querySelector('.trv-pg__crumb')).display !== 'none',
    }));
    if (got.wide) faults.push(`paper: ${slug}: ${got.wide} table(s) wider than the sheet`);
    if (!got.from || !got.from.includes(`/questions/${slug}`)) faults.push(`paper: ${slug}: the sheet doesn't say where it is from`);
    if (got.bar) faults.push(`paper: ${slug}: the bar prints`);
    // Each thing to take along, printed by itself ("Print this", Page.jsx printOnly): one sheet of paper, also the longest.
    for (const id of await page.$$eval('.trv-pg__sheet', (all) => all.map((one) => one.id))) {
      await page.evaluate((id) => { document.getElementById(id).classList.add('prints'); document.querySelector('.trv-pg').dataset.prints = ''; }, id);
      const paper = await page.pdf({ format: 'A4', margin: { top: '14mm', bottom: '14mm', left: '14mm', right: '14mm' } });
      const sheets = (paper.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
      if (sheets !== 1) faults.push(`paper: ${slug}: "${id}" by itself takes ${sheets} sheets of paper`);
      await page.evaluate((id) => { document.getElementById(id).classList.remove('prints'); delete document.querySelector('.trv-pg').dataset.prints; }, id);
    }
  }
  await context.close();
}
await browser.close();
console.log(faults.length ? faults.map((f) => `✗ ${f}`).join('\n') : `[travelling-pages] ${ORDER.length + 1} pages in two windows and on paper, all good`);
process.exit(faults.length ? 1 : 0);
