/**
 * travelling-pages.mjs — every page under the story (travelling/Page.jsx, site.js), opened by its address in a window and on a
 * phone: it is there with its own title, nothing in it is wider than the window, a link in it to another page opens that page,
 * and shutting it leaves the film. (A part begins where its drawing does: on a phone that stands above its name.) Needs dist/ served:  node scripts/travelling-pages.mjs [http://localhost:4179]
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { MORE } from '../wider/content/more.js';
import { PLACES } from '../wider/content/places.js';
import { ASK, CONTENTS_PAGE, MARKS, ORDER, partAddress } from '../travelling/site.js';
import { find } from '../wider/find.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.argv.slice(2).find((a) => /^https?:/.test(a)) || 'http://localhost:4179';
const faults = [];
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
// (The parts don't depend on each other: they run side by side. `--only window|phone|paper|colour|sections|pointing|ends|into|address|film`: one of them.)
const only = process.argv.slice(2).find((a) => !a.startsWith('-') && !/^https?:/.test(a)) || null; // (with or without the `--only`: without it, a name was not heard, and all eight ran at once)
const inWindow = async (name, viewport, phone) => {
  const context = await browser.newContext({ viewport, ...(phone ? { hasTouch: true, isMobile: true } : {}) });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const fault = (slug, what) => faults.push(`${name}: ${slug}: ${what}`);
  // (On a phone a place is told in beats, travelling/phone.js: to the last one, where its page can be opened.)
  const told = async () => {
    if (!phone) return;
    await page.waitForSelector('.trv-words:not(.gone) .beat.on', { timeout: 60000 }).catch(() => null);
    for (let n = 0; n < 6 && (await page.locator('.trv-wayin.tells').count()); n += 1) {
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(400);
    }
  };
  for (const slug of [CONTENTS_PAGE, ...ORDER]) {
    await page.goto(`${base}${slug === CONTENTS_PAGE ? '/questions/' : `/questions/${slug}/`}`);
    const there = await page.waitForSelector('.trv-pg h1', { timeout: 20000 }).catch(() => null);
    if (!there) { fault(slug, 'no page'); continue; }
    await page.waitForTimeout(300);
    const got = await page.evaluate(() => {
      const el = document.querySelector('.trv-pg');
      const wide = [...el.querySelectorAll('.trv-pg__sheet-of-paper *')].filter((x) => !x.closest('.trv-pg__table > div, .nfg-walk__picture > div, .nfg-walk__probe, .trv-pg__clip > .behind') && x.getBoundingClientRect().right > window.innerWidth + (x.closest('svg') ? 12 : 1)).map((x) => `${x.tagName.toLowerCase()}.${x.getAttribute('class') || ''} in ${(x.closest('.nfg') || x.parentElement).getAttribute('class')}, ${Math.round(x.getBoundingClientRect().right)} px`);
      // (Somebody who comes into a drawing takes the first step from just outside it: that is within 12 px.)
      // On a phone the picture of a walk stays in view while its text goes by under it: so there has to be room under it.
      // (By the time one is there the paper has gone over the film, Page.jsx `tucks`: so it is that room, and at most half of it.)
      const scroller = el.querySelector('.trv-pg__scroll');
      const up = el.matches('.phone') ? el.querySelector('.trv-pg__sheet-of-paper').getBoundingClientRect().top : 0;
      const [room, most] = [scroller.clientHeight + up, up ? 0.5 : 0.7];
      const covers = [...el.querySelectorAll('.nfg-walk[data-lies="flow"] .nfg-walk__picture')].filter((x) => getComputedStyle(x).position === 'sticky' && x.offsetHeight > most * room).map((x) => `${x.offsetHeight} of ${room}`);
      return { covers, named: document.title, title: el.querySelector('h1').textContent, wide: [...new Set(wide)].slice(0, 4), small: [...el.querySelectorAll('.trv-pg__sheet-of-paper *')].filter((x) => x.childElementCount === 0 && x.textContent.trim() && parseFloat(getComputedStyle(x).fontSize) < 12).length };
    });
    if (got.covers.length) fault(slug, `the picture of a walk covers its text (${got.covers.join('; ')} px)`);
    if (slug !== CONTENTS_PAGE && got.title !== PLACES[slug].title) fault(slug, `is called "${got.title}"`);
    if (slug !== CONTENTS_PAGE && !got.named.startsWith(PLACES[slug].title)) fault(slug, `the window is called "${got.named}"`);
    if (got.wide.length) fault(slug, `wider than the window: ${got.wide.join(', ')}`);
    if (got.small) fault(slug, `${got.small} texts under 12 px`);
    // "On this page": every door has what it names, and the last one brings it to the top of the window.
    const doors = await page.evaluate(() => [...document.querySelectorAll('.trv-pg__here a, .trv-pg__parts a')].map((a) => ({ to: a.getAttribute('href'), is: !!document.querySelector(a.getAttribute('href')) })));
    for (const door of doors) if (!door.is) fault(slug, `"On this page" names ${door.to}, which isn't there`);
    if (doors.length) {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.locator('.trv-pg__here a, .trv-pg__parts a').last().click();
      await page.waitForTimeout(200);
      const top = await page.evaluate((to) => { const el = document.querySelector(to); return (el.closest('.nfg-beside') || el).getBoundingClientRect().top - el.closest('.trv-pg__scroll').getBoundingClientRect().top; }, doors.at(-1).to);
      const end = await page.evaluate(() => { const el = document.querySelector('.trv-pg__scroll'); return el.scrollTop + el.clientHeight >= el.scrollHeight - 2; });
      if (!end && (top < 0 || top > 90)) fault(slug, `the door to ${doors.at(-1).to} lands at ${Math.round(top)} px`);
    }
  }
  // Whatever a browser brings into view (a word it found, a link one tabs to): only the text goes there, never the page itself.
  await page.goto(`${base}/questions/${ORDER.at(-1)}/`);
  await page.waitForSelector('.trv-pg h1');
  const slips = await page.evaluate(() => {
    [...document.querySelectorAll('.trv-pg__part')].at(-1).scrollIntoView({ block: 'center' });
    [...document.querySelectorAll('.trv-pg__scroll a')].at(-1).focus();
    return [...document.querySelectorAll('html, body, .trv, .trv-stage, .trv-pg, .trv-pg__leaf, .trv-pg__band')].filter((x) => x.scrollTop || x.scrollLeft).map((x) => `${x.className || x.tagName} ${Math.round(x.scrollTop)}`);
  });
  if (slips.length) fault(ORDER.at(-1), `the page itself scrolls with its text (${slips.join(', ')} px)`);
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
  await told();
  await page.click('.trv-wayin__more', { timeout: 60000 }).catch(() => fault('the story', 'no door to a page at its fourth place'));
  await page.waitForSelector('.trv-pg h1', { timeout: 8000 }).catch(() => null);
  if (!/^\/questions\/[\w-]+$/.test(new URL(page.url()).pathname)) fault('the story', `through its door, the address is ${page.url()}`);
  await page.goBack();
  await page.waitForSelector('.trv-pg', { state: 'detached', timeout: 8000 }).catch(() => fault('the story', 'Back does not shut the page'));
  if (!/^\/travelling\/?$/.test(new URL(page.url()).pathname)) fault('the story', `after Back, the address is ${page.url()}`);
  // The door to the contents, at the wall of questions: it opens the contents, and one Back is the wall again.
  await page.goto(`${base}/travelling/?at=questions`);
  await page.click('.trv-wayin__brand', { timeout: 60000 }).catch(() => fault('the wall', 'no door to the contents'));
  await page.waitForSelector('#trv-lookup', { timeout: 20000 }).catch(() => fault('the wall', 'its door does not open the contents'));
  await page.goBack();
  await page.waitForTimeout(600);
  if (await page.$('.trv-pg h1')) fault('the wall', 'Back from the contents does not shut it');
  // The name is that door everywhere: in the way in's bar and in the questions' bar.
  // Where the film stands beside the text, what is on the page can be reached from the first screen.
  if (!phone) {
    for (const slug of ['a-session', 'does-it-work']) {
      await page.goto(`${base}/questions/${slug}/`);
      if (!(await page.waitForSelector('.trv-pg.beside .trv-pg__drops button', { timeout: 6000 }).catch(() => null))) fault(slug, 'no list of parts in the bar');
    }
  }
  // A place of the story has an address: one lands there, and walking on it goes along.
  await page.goto(`${base}/travelling/?at=desk`);
  const lands = await page.waitForFunction(() => /Have a look at it yourself first/.test(document.querySelector('.trv-sr')?.textContent)).catch(() => null);
  if (!lands) fault('?at=desk', `it lands somewhere else: ${await page.evaluate(() => document.querySelector('.trv-sr')?.textContent.slice(0, 60))}`);
  await page.evaluate(() => document.addEventListener('keydown', (e) => { window.heard = e.defaultPrevented; }));
  await told();
  await page.keyboard.press('ArrowDown');
  await page.waitForFunction(() => window.location.search === '?at=notes', null, { timeout: 5000 }).catch(async () => fault('?at=desk', `one step on the address is ${page.url()} (the key was ${await page.evaluate(() => (window.heard ? 'heard' : 'not heard'))})`));
  // Places that share a page: walking on beside the text, the text goes to the part of the next one (site.js, `PARTS`), and back at the first to the top.
  await page.goto(`${base}/travelling/?at=desk`);
  await told();
  await page.locator('.trv-wayin__more:not(.later)').click({ timeout: 60000 }).catch(() => fault('?at=desk', 'no door to its page'));
  await page.waitForSelector('.trv-pg h1');
  for (const [key, wants] of [['ArrowRight', 'Three more questions, and why'], ['ArrowRight', 'Ruben looks back'], ['ArrowLeft', 'Three more questions, and why'], ['ArrowLeft', null]]) {
    await page.waitForTimeout(900);
    await page.keyboard.press(key);
    const there = await page.waitForFunction((name) => {
      const el = document.querySelector('.trv-pg__leaf:not(.goes) .trv-pg__scroll');
      if (!name) return el.scrollTop < 2;
      const part = [...el.querySelectorAll('.trv-pg__part h2')].find((x) => x.textContent === name);
      const top = part && part.getBoundingClientRect().top - el.getBoundingClientRect().top;
      return top > 0 && top < 110;
    }, wants, { timeout: 8000 }).catch(() => null);
    if (!there) fault('?at=desk', `walking on (${key}), the text doesn’t go to “${wants ?? 'the top'}”`);
  }
  // A part one is brought to stands under what fades at the top of the text, not in it.
  await page.goto(`${base}/questions/the-room/`);
  await page.waitForSelector('.trv-pg__here a, .trv-pg__parts a', { state: 'attached' });
  const under = await page.evaluate(async () => {
    const a = [...document.querySelectorAll('.trv-pg__here a, .trv-pg__parts a')].find((x) => x.textContent.includes('Who comes'));
    a.click();
    await new Promise((done) => setTimeout(done, 1600));
    const el = document.getElementById(a.getAttribute('href').split('#')[1]);
    return el.getBoundingClientRect().top - el.closest('.trv-pg__scroll').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('.trv-pg__leaf'), '::before').height);
  });
  if (!(under > -1 && under < 40)) fault('the-room', `a part one goes to lands ${Math.round(under)} px under what fades`);
  // Once the page's name has scrolled away it stands in the film's place, instead of the film's words, and at the top those are back.
  for (const slug of ['we-debrief', 'does-it-work', 'contents']) {
    await page.goto(`${base}/questions/${slug === 'contents' ? '' : `${slug}/`}`);
    await page.waitForSelector('.trv-pg__band .name', { state: 'attached' });
    // (On a phone the film has no words; the name is in the bar there, over what is on the page.)
    const says = () => page.evaluate(() => document.querySelector('.trv-pg.phone') ? document.querySelector('.trv-pg__drops > button')?.textContent ?? 'film' : [...document.querySelectorAll('.trv-pg__band .trv-pg__said')].filter((x) => getComputedStyle(x).opacity > 0.9).map((x) => (x.matches('.name') ? x.querySelector('b').textContent : 'film')).join());
    // (As long as it takes on a busy machine, and not a fixed time.)
    const shows = async (top, wants) => {
      await page.evaluate((to) => document.querySelector('.trv-pg__scroll').scrollTo({ top: to, behavior: 'instant' }), top);
      await page.waitForTimeout(200);
      let got = await says();
      for (let n = 0; got !== wants && n < 25; n += 1) { await page.waitForTimeout(200); got = await says(); }
      return got;
    };
    const name = await page.evaluate(() => document.querySelector('.trv-pg h1').textContent);
    for (const [top, wants] of [[0, 'film'], [500, name], [0, 'film']]) { const got = await shows(top, wants); if (got !== wants) fault(slug, `scrolled to ${top} the film's place says \u201c${got}\u201d, not \u201c${wants}\u201d`); }
  }
  // A unit's name brings that unit on in the film, and the page stays where it was.
  await page.goto(`${base}/questions/the-room/`);
  const vienna = page.locator('.trv-pg__units button', { hasText: 'Vienna' });
  await vienna.click();
  if (!(await page.waitForSelector('.trv-pg__units button[aria-pressed=true]:has-text("Vienna")', { timeout: 4000 }).catch(() => null))) fault('the-room', 'Vienna doesn\u2019t come on in the film');
  if (!page.url().includes('/questions/the-room')) fault('the-room', `a unit\u2019s name leads away: ${page.url()}`);
  for (const [where, at, name] of [['a story place', '/travelling/?at=rounds', '.trv-wayin__brand'], ['a question', '/travelling/?q=the-room&unit=leiden', '.trv-console__brand button'], ['the start', '/travelling/', '.trv-wayin__brand']]) {
    await page.goto(base + at);
    await page.click(name, { timeout: 60000 }).catch(() => fault(where, 'the logo cannot be pressed'));
    await page.waitForSelector('#trv-lookup', { timeout: 20000 }).catch(() => fault(where, 'the logo does not open the contents'));
    await page.goBack();
    await page.waitForTimeout(600);
    if (await page.$('.trv-pg h1')) fault(where, 'Back from the contents does not shut it');
  }
  // From a page too; and on the contents it leads to the start of the story. Its rings are together by then.
  await page.goto(`${base}/questions/the-room/`);
  await page.click('.trv-pg__home', { timeout: 60000 }).catch(() => fault('a page', 'the logo cannot be pressed'));
  await page.waitForSelector('.trv-pg__leaf:not(.goes) #trv-lookup', { timeout: 20000 }).catch(() => fault('a page', 'the logo does not open the contents'));
  await page.waitForTimeout(900);
  await page.click('.trv-pg__home', { timeout: 20000 }).catch(() => fault('the contents', 'the logo cannot be pressed'));
  await page.waitForFunction(() => !document.querySelector('.trv-pg') && document.querySelector('.trv-wayin.shown') && !/[?&](at|q)=/.test(window.location.search), null, { timeout: 20000 }).catch(() => fault('the contents', 'the logo does not lead to the start of the story'));
  await page.waitForTimeout(700);
  const off = await page.evaluate(() => [...document.querySelectorAll('.trv-wayin .trv-logo__ring')].map((el) => Math.abs(parseFloat(el.style.rotate))));
  if (off.length !== 2 || off.some((x) => !(x < 4))) fault('the contents', `the logo's rings stay apart: ${off}`);
  // Where the story ends it goes on as pages: the wall's ninth room, the closing place, and its one button opens "How do we start?" under the film.
  await page.goto(`${base}/travelling/?at=questions`);
  await page.getByText('How do we start?').first().click({ timeout: 60000 }).catch(() => fault('the wall', 'no ninth room'));
  await told();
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
    const at = await page.evaluate((name) => { const h = [...document.querySelectorAll('.trv-pg h2')].find((x) => x.textContent === name); return h ? Math.round((h.closest('.nfg-beside') || h).getBoundingClientRect().top - h.closest('.trv-pg__scroll').getBoundingClientRect().top) : null; }, part);
    if (at == null || at < 0 || at > 110) fault('contents', `"${part}", found by looking up, is at ${at} px`);
    await page.goBack();
    await page.waitForTimeout(600);
    const asked = await page.inputValue('#trv-lookup').catch(() => null);
    if (asked !== 'GDPR') fault('contents', `Back from what was found is not the contents with the question still asked (${asked})`);
  }
  // What a page is about, over its text: one press opens all there is on it beside the text, another closes it.
  if (!phone) {
    const other = await page.context().newPage();
    await other.goto(new URL('/questions/does-it-work/', page.url()).href);
    const about = other.locator('.trv-pg__about');
    await about.click({ timeout: 20000 }).catch(() => fault('about', 'no subject over “Does it work?”'));
    await other.waitForTimeout(600);
    if ((await other.locator('.trv-col ol a').count()) < 8) fault('about', 'pressing the subject over the text does not open all there is on it');
    await about.click().catch(() => {});
    await other.waitForTimeout(600);
    if (await other.locator('.trv-col ol a').count()) fault('about', 'pressing the subject again does not close it');
    await other.close();
  }
  // A hospital chosen: the list tells what each page says about it, and leads there. From page to page by what stands beside the text: Back is where one was reading, and then the contents as they were.
  if (phone) await page.locator('.trv-pg__follows > summary').click();
  await page.locator(phone ? '.trv-pg__threads button' : '.trv-col__all button', { hasText: 'Melbourne' }).click();
  const says = page.locator('.trv-pg__story a.says');
  if ((await says.count()) < 8) fault('contents', `only ${await says.count()} lines about Melbourne in the list`);
  await says.nth(1).click();
  await page.waitForTimeout(1500);
  if (!phone) {
    const reads = () => page.evaluate(() => { const el = document.querySelector('.trv-pg__leaf:not(.goes) .trv-pg__scroll'); const part = [...el.querySelectorAll('.trv-pg__part')].filter((x) => x.getBoundingClientRect().top < 300).pop(); return [document.querySelector('.trv-pg__leaf:not(.goes) h1').textContent, part?.querySelector('h2')?.textContent, Math.round(part?.getBoundingClientRect().top)]; });
    await page.evaluate(() => { document.querySelector('.trv-pg__scroll').scrollTop += 700; });
    await page.waitForTimeout(700);
    const before = await reads();
    await page.locator('.trv-col a').last().click();
    await page.waitForTimeout(1800);
    if ((await reads())[0] === before[0]) fault('Back', 'the column beside the text leads to the same page');
    await page.goBack();
    await page.waitForTimeout(2200);
    const after = await reads();
    if (after[0] !== before[0] || after[1] !== before[1] || Math.abs(after[2] - before[2]) > 24) fault('Back', `one was at ${before.join(', ')} and comes back at ${after.join(', ')}`);
  }
  await page.goBack();
  await page.waitForTimeout(1200);
  if ((await says.count()) < 8) fault('Back', 'the contents are not as one left them, with Melbourne chosen');
  await page.locator('.trv-pg__storyhead button').click({ timeout: 5000 }).catch(() => fault('contents', 'Melbourne cannot be put away at the list'));
  if (await says.count()) fault('contents', 'Melbourne put away is still in the list');
  const lost = await page.evaluate(() => [...document.querySelectorAll('.trv-pg__tools a')].length);
  if (lost < 25) fault('contents', `only ${lost} things to use`);
  for (const n of [1, 12, 22]) {
    await page.goto(`${base}/questions/`);
    await page.waitForSelector('.trv-pg__tools a', { state: 'attached' });
    const tool = page.locator('.trv-pg__tools a').nth(n);
    await tool.evaluate((el) => { const folds = el.closest('details'); if (folds) folds.open = true; }); // (on a phone they lie folded up)
    const sheet = (await tool.getAttribute('class')) === 'sheet';
    const name = (await tool.innerText()).split('\n')[0];
    await tool.click();
    await page.waitForTimeout(500);
    const near = await page.evaluate(() => [...document.querySelectorAll('.trv-pg__main h2')].filter((x) => { const t = (x.closest('.nfg-beside') || x).getBoundingClientRect().top - x.closest('.trv-pg__scroll').getBoundingClientRect().top; return t >= 0 && t < 210; }).length);
    if (sheet && await page.evaluate((t) => [...document.querySelectorAll('.trv-pg__sheet.closed h2')].some((h) => h.textContent === t), name)) fault('contents', `"${name}" is not open for who comes for it`);
    if (!near) fault('contents', `"${name}"${sheet ? ' (a sheet)' : ''} doesn't open at its part of the page`);
  }
  await page.goto(`${base}/travelling/?read=${ORDER[2]}`);
  await page.waitForSelector('.trv-pg h1', { timeout: 20000 }).catch(() => fault(ORDER[2], 'does not open by ?read='));
  // The film never leaves the window: the text scrolls by itself under it, and fades where there is more of it. The wheel over the film walks on in
  // the story, and the text comes after it; two steps in a row are two places and one text.
  await page.goto(`${base}/questions/${ORDER[0]}/`);
  await page.waitForSelector('.trv-film[data-plays]', { state: 'attached', timeout: 60000 }).catch(() => fault('walking on', 'no film'));
  const text = () => page.evaluate(() => { const l = document.querySelector('.trv-pg__leaf'); return { h: l.querySelector('h1').textContent, top: Math.round(l.querySelector('.trv-pg__scroll').scrollTop), above: l.classList.contains('above'), below: l.classList.contains('below'), film: Math.round(document.querySelector('.trv-pg__band').getBoundingClientRect().top), n: document.querySelectorAll('.trv-pg__leaf').length }; });
  const first = await text();
  if (!first.below || first.above) fault('the text', 'does not fade only below at its top');
  await page.evaluate(() => { const el = document.querySelector('.trv-pg__scroll'); el.scrollTo(0, el.scrollHeight); });
  await page.waitForTimeout(200);
  const last = await text();
  if (last.below || !last.above || !last.top) fault('the text', 'does not fade only above at its end');
  if (last.film !== 0) fault('the text', 'takes the film out of the window');
  const walks = async (key) => {
    if (phone) await page.keyboard.press(key);
    else {
      await page.mouse.move(600, 120);
      await page.mouse.wheel(0, key === 'ArrowRight' ? 120 : -120);
    }
  };
  if (!phone) {
    await page.mouse.move(400, 500);
    await page.mouse.wheel(0, -300);
    await page.waitForTimeout(300);
    const scrolled = await text();
    if (scrolled.top >= last.top || scrolled.h !== first.h) fault('the text', 'the wheel over it does not scroll it, and only it');
  }
  const turned = (not) => page.waitForFunction((h) => { const all = document.querySelectorAll('.trv-pg__leaf'); return all.length === 1 && all[0].querySelector('h1').textContent !== h; }, not, { timeout: 20000, polling: 200 }).catch(() => null);
  // (The first places share a page: so on until there is another.)
  for (let n = 0; n < 6 && (await text()).h === first.h; n += 1) { await walks('ArrowRight'); await page.waitForTimeout(1500); }
  if (!(await turned(first.h))) fault('walking on', 'the text does not follow');
  else {
    const now = await text();
    if (now.top) fault('walking on', 'the next text does not begin at its top');
    if (!/^\/questions\/[\w-]+$/.test(new URL(page.url()).pathname) || page.url().endsWith(ORDER[0])) fault('walking on', `the address stays ${page.url()}`);
  }
  // The strip is an index too: a mark for every place of the story, all of them in it; a press on one goes there, film and text.
  const marks = () => page.evaluate(() => {
    const band = document.querySelector('.trv-pg__band').getBoundingClientRect();
    const all = [...document.querySelectorAll('.trv-pg__marks button')];
    return { all: all.length, out: all.filter((x) => { const r = x.getBoundingClientRect(); return r.left < band.left || r.right > band.right || r.bottom > band.bottom + 1; }).length, is: all.filter((x) => x.classList.contains('is')).map((x) => x.getAttribute('aria-label')) };
  });
  const said = await marks();
  if (said.out || said.is.length !== 1) fault('the marks', `${said.out} of ${said.all} stand outside the strip, and ${said.is.length} say where one is`);
  if (!phone) {
    for (const [slug, name] of [['the-room', 'The room'], [MARKS.flat().at(-1).slug, null]]) {
      const label = await page.evaluate(([slug_, name_]) => { const all = [...document.querySelectorAll('.trv-pg__marks button')]; return (name_ ? all.find((x) => x.getAttribute('aria-label').startsWith(name_)) : all[all.length - 1])?.getAttribute('aria-label'); }, [slug, name]);
      if (!label) { fault('the marks', `none for ${slug}`); continue; }
      await page.click(`.trv-pg__marks button[aria-label="${label}"]`);
      await page.waitForTimeout(1500);
      const now = await marks();
      if (!page.url().replace(/\/$/, '').endsWith(slug) || now.is[0] !== label || now.out) fault('the marks', `"${label}" leads to ${page.url()}, says "${now.is[0]}", ${now.out} outside`);
    }
  }
  // Also far down the contents one can look something up: it is in the bar, and brings one to the field.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${base}/questions/`);
  await page.waitForSelector('.trv-pg h1');
  await page.evaluate(() => { document.querySelector('.trv-pg__scroll').scrollTop = 2000; });
  await page.click('.trv-pg__drops > button', { timeout: 20000 }).catch(() => fault('contents', 'nothing to go anywhere with far down'));
  await page.click('.trv-pg__drops a[href="#look-up"]', { timeout: 20000 }).catch(() => fault('contents', 'no way back to the field'));
  await page.waitForTimeout(300);
  if (!(await page.evaluate(() => { const el = document.activeElement; const r = el.getBoundingClientRect(); return el.id === 'trv-lookup' && r.top > 0 && r.bottom < window.innerHeight; }))) fault('contents', 'the way back does not end in the field');
  // Walked on, the text is there first: before the scene above it is.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(`${base}/questions/the-first-look/`);
  await page.waitForSelector('.trv-film[data-plays]', { state: 'attached', timeout: 60000 }).catch(() => fault('walking on', 'no film'));
  await page.waitForTimeout(3000);
  // (One hiccup late in a long run isn't slowness: what is too late is timed once more.)
  let took = null;
  for (let k = 0; k < 2 && (took == null || took > 700); k += 1) {
    await page.evaluate(() => { delete window.tookMs; });
    await page.evaluate((h) => {
      const at = performance.now();
      const looks = () => { const all = [...document.querySelectorAll('.trv-pg__leaf:not(.goes) h1')]; if (all.some((x) => x.textContent !== h)) window.tookMs = performance.now() - at; else requestAnimationFrame(looks); };
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      looks();
    }, await page.evaluate(() => document.querySelector('.trv-pg__leaf h1').textContent));
    await page.waitForTimeout(1500);
    took = await page.evaluate(() => window.tookMs ?? null);
  }
  if (took == null || took > 700) fault('walking on', `the next text is there after ${took == null ? 'more than 1500' : Math.round(took)} ms`);
  // What is on the page stays at hand however far one scrolls: in the bar.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(`${base}/questions/how-to-begin/`);
  await page.waitForSelector('.trv-film[data-plays]', { state: 'attached', timeout: 60000 }).catch(() => fault('at hand', 'no film'));
  await page.waitForTimeout(1200);
  const scrolls = (to) => page.evaluate((y) => { document.querySelector('.trv-pg__scroll').scrollTop = y; }, to);
  if (phone) {
    await scrolls(2200);
    await page.click('.trv-pg__drops > button', { timeout: 20000 }).catch(() => fault('at hand', 'no "On this page" in the bar'));
    const box = await page.locator('.trv-pg__drops .trv-pg__parts').boundingBox({ timeout: 3000 }).catch(() => null);
    if (!box || box.x < 0 || box.x + box.width > page.viewportSize().width) fault('at hand', `the list of parts stands at ${JSON.stringify(box)}`);
    // There is no column here: a hospital or a subject is chosen in the contents, all of it comes into sight there, and it goes along to the page one takes from it, up to its end.
    await page.goto(`${base}/questions/`);
    await page.locator('.trv-pg__follows > summary').click({ timeout: 5000 }).catch(() => {}); // (folded up on a phone)
    await page.locator('.trv-pg__threads > p button', { hasText: 'Melbourne' }).click({ timeout: 20000 }).catch(() => fault('at hand', 'no hospitals in the contents'));
    await page.locator('.trv-pg__strand').waitFor({ timeout: 20000 }).catch(() => null); // (a busy machine takes its time)
    await page.waitForTimeout(1500);
    const strand = await page.locator('.trv-pg__strand').boundingBox({ timeout: 3000 }).catch(() => null);
    if (!strand || strand.y < 0 || strand.y + strand.height > page.viewportSize().height) fault('at hand', `what one chose in the contents stands at ${JSON.stringify(strand)}`);
    await page.locator('.trv-pg__strand li a').nth(1).click({ timeout: 5000 }).catch(() => fault('at hand', 'no way on along it'));
    if (!(await page.waitForFunction(() => document.querySelector('.trv-pg__leaf:not(.goes) .trv-pg__strand li.is') && document.querySelector('.trv-pg__leaf:not(.goes) .trv-pg__on a.next').textContent.includes('Melbourne'), null, { timeout: 8000 }).catch(() => null))) fault('at hand', 'it doesn’t go along to the page');
  } else {
    // And the column beside the text goes along with it: other ways on at another section, the whole of a thread at its name, and along that to another page. The wheel over it is the text's.
    const says = () => page.evaluate(() => [...document.querySelectorAll('.trv-col a')].map((a) => a.textContent).join('|'));
    const first = await says();
    if (!first) fault('at hand', 'nothing in the column');
    const reads = async (name) => {
      await page.evaluate((x) => { const all = document.querySelector('.trv-pg__scroll'); const h = [...all.querySelectorAll('h2')].find((el) => el.textContent === x); all.scrollTop += h.getBoundingClientRect().top - 140; }, name);
      if (!(await page.waitForFunction((x) => document.querySelector('.trv-pg__drops button').textContent === x, name, { timeout: 5000 }).catch(() => null))) fault('at hand', `at “${name}” the bar says “${await page.textContent('.trv-pg__drops button')}”`);
    };
    await reads('What holds other units back');
    if ((await says()) === first) fault('at hand', 'the column doesn’t go along with the text');
    const over = await page.locator('.trv-col').boundingBox();
    const inText = () => page.evaluate(() => document.querySelector('.trv-pg__scroll').scrollTop);
    const top = await inText();
    await page.mouse.move(over.x + 60, over.y + 8);
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(300);
    if ((await inText()) <= top) fault('at hand', 'the wheel over the column does nothing');
    await reads('What holds other units back');
    await page.click('.trv-col__near section > button');
    const now = await page.locator('.trv-col__whole a[aria-current]').count();
    if (now !== 1) fault('at hand', `along a thread ${now} of its places are where one is`);
    await page.click('.trv-col__whole li:has([aria-current]) + li a');
    if (!(await page.waitForFunction(() => document.querySelector('.trv-pg__leaf:not(.goes) h1').textContent !== 'How do we start?' && document.querySelectorAll('.trv-col__whole a[aria-current]').length === 1, null, { timeout: 8000 }).catch(() => null))) fault('at hand', 'the next place of a thread doesn’t open');
    // And at the end of the page the way on is along that thread as well.
    const [follows, stops] = await page.evaluate(() => [document.querySelector('.trv-col__whole h2').textContent, document.querySelector('.trv-pg__leaf:not(.goes) .trv-pg__on a.next').textContent]);
    if (!stops.includes(follows)) fault('at hand', `along ${follows}, the way on says “${stops}”`);
  }
  errors.forEach((e) => fault('an error', e.slice(0, 200)));
  await context.close();
};
// On paper (an A4 sheet between its margins is about 690 px wide): nothing scrolls there, so a table has to fit whole, the sheet says where it is from,
// and a thing to take along is one sheet of paper by itself.
const onPaper = async () => {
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
    // A text never stands in a strip on paper, as it did beside a scene that isn't printed but whose column was.
    const strips = await page.evaluate(() => [...document.querySelectorAll('.trv-pg__part')].filter((part) => { const text = part.querySelector('.trv-pg__history, .trv-pg__steps, .nfg-beside > section, .trv-pg__said-there, .nfg-beside > *:not(.nfg)'); const w = text?.getBoundingClientRect().width; return w && w < 300; }).map((part) => part.querySelector('h2')?.textContent || part.textContent.slice(0, 30)));
    if (strips.length) faults.push(`paper: ${slug}: a strip of text in ${strips.join(', ')}`);
    // A scrollytell has on paper, at every stop, its picture beside the text (Walk.jsx, `paper`): it once printed as a strip of text without any, and an empty sheet after it.
    const tells = await page.evaluate(() => {
      window.dispatchEvent(new Event('beforeprint'));
      const all = [...document.querySelectorAll('.nfg-walk__stop')].map((stop) => {
        const [text, still, whole] = [stop.querySelector('p'), stop.querySelector('.nfg-walk__still svg'), stop].map((el) => el?.getBoundingClientRect());
        return { name: stop.querySelector('h3').textContent, pictured: still?.height > 60, wide: text.width / whole.width, empty: whole.height - Math.max(still?.height || 0, stop.lastElementChild.getBoundingClientRect().bottom - whole.top) };
      });
      window.dispatchEvent(new Event('afterprint'));
      return all;
    });
    for (const { name, pictured, wide, empty } of tells) if (!pictured || wide < 0.4 || empty > 60) faults.push(`paper: ${slug}: the stop "${name}" has ${pictured ? 'its picture' : 'no picture'}, text over ${Math.round(wide * 100)}% of the sheet and ${Math.round(empty)} px of nothing under it`);
    // Each thing to take along, printed by itself ("Print this", Page.jsx printOnly): one sheet of paper, also the longest.
    for (const id of await page.$$eval('.trv-pg__sheet', (all) => all.map((one) => one.id))) {
      await page.evaluate((id) => { document.getElementById(id).classList.add('prints'); document.querySelector('.trv-pg').dataset.prints = ''; }, id);
      for (const format of ['A4', 'Letter']) {
        const paper = await page.pdf({ format, margin: { top: '14mm', bottom: '14mm', left: '14mm', right: '14mm' } });
        const sheets = (paper.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
        if (sheets !== 1) faults.push(`paper: ${slug}: "${id}" by itself takes ${sheets} sheets of ${format} (run travelling-paper.mjs, and build again)`);
      }
      await page.evaluate((id) => { document.getElementById(id).classList.remove('prints'); delete document.querySelector('.trv-pg').dataset.prints; }, id);
    }
  }
  await context.close();
};
// What is on film is warm; beside a text it goes quiet (film/footage.js, `colours`), and back in the film it has all of its colour again, whichever way one goes back. (It hadn't: the owner, 2026-12-29.)
const inColour = async () => {
  const context = await browser.newContext({ viewport: { width: 1160, height: 900 } });
  const page = await context.newPage();
  const warm = async () => {
    const shot = (await page.screenshot({ type: 'png' })).toString('base64');
    return page.evaluate(async (b64) => {
      const picture = new Image();
      picture.src = `data:image/png;base64,${b64}`;
      await picture.decode();
      const on = Object.assign(document.createElement('canvas'), { width: picture.width, height: picture.height }).getContext('2d');
      on.drawImage(picture, 0, 0);
      const { data } = on.getImageData(0, 0, picture.width, picture.height);
      let n = 0;
      for (let i = 0; i < data.length; i += 4) if (data[i] - data[i + 2] > 40) n += 1;
      return n;
    }, shot);
  };
  // (A machine that is busy takes its time to get there: until it is so, or for half a minute.)
  const until = async (is) => { let n = 0; for (let k = 0; k < 20; k += 1) { n = await warm(); if (is(n)) break; await page.waitForTimeout(1500); } return n; };
  await page.goto(`${base}/travelling/?at=desk`);
  const before = await until((n) => n > 2000);
  if (before <= 2000) faults.push(`colour: only ${before} warm pixels on the screen on his desk`);
  for (const [way, back] of [
    ['"Back to the film"', () => page.locator('.trv-pg__film').first().click()],
    ['a press on the picture', () => page.locator('.trv-pg__back').first().click({ position: { x: 60, y: 60 } })],
    ['Escape', () => page.keyboard.press('Escape')],
  ]) {
    await page.locator('.trv-wayin__more').first().click();
    await page.waitForSelector('.trv-pg h1');
    await page.mouse.move(300, 500);
    const beside = await until((n) => n < before / 10);
    if (beside >= before / 10) faults.push(`colour: beside a text there are still ${beside} warm pixels of ${before}`);
    await back();
    await page.waitForSelector('.trv-pg', { state: 'detached' });
    const after = await until((n) => n > before * 0.6);
    if (after <= before * 0.6) faults.push(`colour: back in the film by ${way} ${after} of the ${before} warm pixels are left`);
  }
  await context.close();
};
// At the end of a page a turn of the wheel goes on to the next, and at its top back to the one before, at its end (Page.jsx, `onward`; the owner, 2026-12-29). First it lights up; who spins to the top isn't thrown out of the page.
const byEnds = async () => {
  const context = await browser.newContext({ viewport: { width: 1185, height: 880 } });
  const page = await context.newPage();
  await page.route('**/assets/stage-*', (route) => route.abort());
  const [first, second] = [PLACES[ORDER[0]].title, PLACES[ORDER[1]].title];
  await page.goto(`${base}/questions/${ORDER[1]}/`);
  await page.waitForSelector('.trv-pg.unfilmed h1');
  await page.waitForTimeout(1200);
  await page.mouse.move(400, 500);
  const is = async (what, title, at, lit) => {
    const now = await page.evaluate(() => {
      const leaf = document.querySelector('.trv-pg__leaf:not(.goes)');
      const el = leaf.querySelector('.trv-pg__scroll');
      return { title: leaf.querySelector('h1').textContent, at: el.scrollTop < 3 ? 'top' : el.scrollHeight - el.clientHeight - el.scrollTop < 3 ? 'end' : 'between', lit: leaf.querySelector('.trv-pg__before.ready') ? 'back' : leaf.querySelector('.trv-pg__on .ready') ? 'on' : '' };
    });
    if (now.title !== title || now.at !== at || now.lit !== lit) faults.push(`ends: ${what}: “${now.title}”, ${now.at}, ${now.lit || 'nothing'} lit up; not “${title}”, ${at}, ${lit || 'nothing'}`);
  };
  const turns = async (n, by, rests = 1300) => { for (let i = 0; i < n; i += 1) { await page.mouse.wheel(0, by); await page.waitForTimeout(80); } await page.waitForTimeout(rests); };
  await is('opened', second, 'top', '');
  await turns(5, 100);
  await turns(14, -100);
  await is('spun back to the top', second, 'top', 'back');
  await turns(1, -100);
  await is('and up once more', first, 'end', '');
  await turns(1, 100);
  await is('down again', first, 'end', 'on');
  await turns(1, 100);
  await is('and down once more', second, 'top', '');
  await page.keyboard.press('PageUp');
  await page.waitForTimeout(900);
  await is('by a key', second, 'top', 'back');
  await page.keyboard.press('PageUp');
  await page.waitForTimeout(1300);
  await is('and the key again', first, 'end', '');
  await page.click('.trv-pg__leaf:not(.goes) .trv-pg__before');
  await page.waitForSelector('#trv-lookup', { timeout: 8000 }).catch(() => faults.push('ends: before the first page there is no contents'));
  await page.waitForTimeout(900);
  await page.evaluate(() => { const el = document.querySelector('.trv-pg__leaf:not(.goes) .trv-pg__scroll'); el.scrollTop = el.scrollHeight; });
  await page.waitForTimeout(700);
  await turns(1, 100);
  if (!(await page.$('.trv-pg__leaf:not(.goes) .trv-pg__on .ready'))) await turns(1, 100);
  await turns(1, 100);
  await is('on from the end of the contents', first, 'top', '');
  // On again while the page is still turning: it goes on from where it is (Page.jsx, `from`).
  const [was, then] = await page.evaluate(async () => {
    const leaf = () => document.querySelector('.trv-pg__leaf:not(.goes)');
    const at = (l) => Math.round(l.getBoundingClientRect().left - l.parentElement.getBoundingClientRect().left);
    const turned = async (from) => { for (let n = 0; n < 200 && leaf() === from; n += 1) await new Promise(requestAnimationFrame); };
    const held = (ms) => document.querySelectorAll('.trv-pg__leaf').forEach((l) => l.getAnimations().forEach((a) => { a.pause(); a.currentTime = ms; }));
    const [one] = [leaf()];
    one.querySelector('.trv-pg__on a.next').click();
    await turned(one);
    held(250);
    const two = leaf();
    const before = at(two);
    two.querySelector('.trv-pg__on a.next').click();
    await turned(two);
    if (!leaf()) return [before, 'no page at all'];
    held(0);
    const after = at(two);
    document.querySelectorAll('.trv-pg__leaf').forEach((l) => l.getAnimations().forEach((a) => a.play()));
    return [before, after];
  });
  if (was < 20 || was !== then) faults.push(`ends: on in the middle of a turn: the page was at ${was} px, and then ${then}`);
  await page.waitForTimeout(1600);
  await is('on twice', PLACES[ORDER[2]].title, 'top', '');
  await context.close();
};
// Every section of a page is met where it begins, by whoever turns the wheel, on and back (travelling/sections.js; the owner, 2026-12-29: "a subtle scroll snap that the user can feel as a new distinct section").
/** What one points at takes a step forward (forward.js), and stays there also when one points at its very edge: a piece that comes loose from the pointer goes to and fro. */
const byPointing = async () => {
  const context = await browser.newContext({ viewport: { width: 1185, height: 820 } });
  const page = await context.newPage();
  await page.route('**/assets/stage-*', (route) => route.abort());
  let tried = 0;
  for (const slug of ['we-debrief', 'a-mistake', 'a-session', 'two-units', 'what-is-recorded', 'the-staffs-say', 'like-ours', 'to-keep-going']) {
    await page.goto(`${base}/questions/${slug}/`);
    await page.waitForSelector('.trv-pg__main .trv-pg__part');
    const many = await page.evaluate(async () => {
      const el = document.querySelector('.trv-pg__leaf:not(.goes) .trv-pg__scroll');
      for (let y = 0; y < el.scrollHeight; y += 500) { el.scrollTo({ top: y, behavior: 'instant' }); await new Promise((done) => setTimeout(done, 100)); }
      const kinds = new Set();
      window.pieces = [...el.querySelectorAll('.nfg svg')].filter((svg) => !svg.closest('.nfg-walk') && !svg.parentElement.closest('svg') && svg.getClientRects().length).filter((svg) => { const kind = `${svg.parentElement.className}${svg.closest('.nfg > *')?.className}`; return !kinds.has(kind) && kinds.add(kind); });
      return window.pieces.length;
    });
    // The film doesn't come here (`stage-*` above). Then the column stays, with the picture of the place: the text beside it must not jump wider.
    await page.waitForSelector('.trv-pg.unfilmed', { timeout: 20000 }).catch(() => faults.push(`pointing: ${slug} doesn’t say that there is no film`));
    const left = await page.evaluate(() => { const pic = document.querySelector('.trv-pg.column .trv-pg__back .trv-pic'); return pic && getComputedStyle(pic).opacity === '1' && document.querySelector('.trv-pg__sheet-of-paper').getBoundingClientRect().right < innerWidth - 200; });
    if (!left) faults.push(`pointing: without the film ${slug} loses its column, or the picture in it`);
    for (let k = 0; k < many; k += 1) {
      await page.mouse.move(3, 3);
      await page.evaluate((n) => window.pieces[n].scrollIntoView({ block: 'center', behavior: 'instant' }), k);
      await page.waitForTimeout(700);
      const box = await page.evaluate((n) => { const { left, top, width, bottom } = window.pieces[n].getBoundingClientRect(); return { x: left + width / 2, top, bottom, free: [8, 1.5].every((up) => window.pieces[n].contains(document.elementFromPoint(left + width / 2, bottom - up))) }; }, k);
      if (!box.free) continue; // (out of the window, or under some text)
      await page.mouse.move(box.x, box.bottom - 8);
      await page.mouse.move(box.x, box.bottom - 1.5);
      const seen = await page.evaluate(async (n) => {
        const out = [];
        for (const until = performance.now() + 700; performance.now() < until;) { await new Promise(requestAnimationFrame); out.push(Boolean(window.pieces[n].closest('[data-forward]'))); }
        return { off: out.slice(4).filter((is) => !is).length, top: window.pieces[n].getBoundingClientRect().top };
      }, k);
      tried += 1;
      if (seen.off) faults.push(`pointing: a drawing on ${slug} (nr ${k + 1}) lets go of the pointer at its lower edge`);
      else if (box.top - seen.top < 1.5 || box.top - seen.top > 14) faults.push(`pointing: a drawing on ${slug} (nr ${k + 1}) steps ${Math.round(box.top - seen.top)} px forward`);
    }
  }
  if (tried < 15) faults.push(`pointing: only ${tried} drawings found to point at`);
  await context.close();
};

const bySections = async () => {
  const context = await browser.newContext({ viewport: { width: 1100, height: 900 } });
  const page = await context.newPage();
  await page.route('**/assets/stage-*', (route) => route.abort()); // (without the film: it is about the text)
  await page.goto(`${base}/questions/we-debrief/`);
  await page.waitForSelector('.trv-pg__main .trv-pg__part');
  await page.waitForTimeout(1500);
  const looks = () => page.evaluate(() => {
    const el = document.querySelector('.trv-pg__leaf:not(.goes) .trv-pg__scroll');
    const top = el.getBoundingClientRect().top + Math.max(34, Math.min(84, 0.1 * el.clientHeight));
    const parts = [...el.querySelectorAll('.trv-pg__main > .trv-pg__part:has([id^="part-"], [id^="sheet-"]):not(:has(.nfg-walk))')];
    return { many: parts.length, at: parts.findIndex((part) => Math.abs(part.getBoundingClientRect().top - top) < 3), end: el.scrollHeight - el.clientHeight - el.scrollTop < 4, top: el.scrollTop < 4 };
  });
  await page.mouse.move(300, 500);
  for (const [way, by] of [['on', 120], ['back', -120]]) {
    const met = new Set();
    let last = null;
    for (let k = 0; k < 120; k += 1) {
      await page.mouse.wheel(0, by);
      await page.waitForTimeout(1150);
      last = await looks();
      if (last.at >= 0) met.add(last.at);
      if (by > 0 ? last.end : last.top) break;
    }
    if (!(by > 0 ? last.end : last.top)) faults.push(`sections: going ${way} by the wheel one doesn't get to the end`);
    if (met.size < last.many - 1) faults.push(`sections: going ${way} only ${met.size} of ${last.many} are met where they begin`); // (the last may be too near the end for that)
  }
  // And somebody calm isn't carried past one: the rest of the same turn of the hand pays for what the catch went ahead by (the owner, 2027-01-01: "people who aren't in a rush add their scroll to the snap and overshoot").
  const begins = await page.evaluate(() => {
    const el = document.querySelector('.trv-pg__leaf:not(.goes) .trv-pg__scroll');
    const top = el.getBoundingClientRect().top + Math.max(34, Math.min(84, 0.1 * el.clientHeight)) - el.scrollTop;
    return [...el.querySelectorAll('.trv-pg__main > .trv-pg__part:has([id^="part-"], [id^="sheet-"]):not(:has(.nfg-walk))')].map((part) => part.getBoundingClientRect().top - top).filter((y) => y > 400 && y < el.scrollHeight - el.clientHeight - 100);
  });
  for (const [clicks, before] of [[2, 100], [3, 200], [4, 300]]) {
    await page.evaluate((y) => document.querySelector('.trv-pg__leaf:not(.goes) .trv-pg__scroll').scrollTo({ top: y, behavior: 'instant' }), begins[0] - before);
    await page.waitForTimeout(500);
    for (let k = 0; k < clicks; k += 1) { await page.mouse.wheel(0, 100); await page.waitForTimeout(40); }
    await page.waitForTimeout(1300);
    const past = Math.round((await page.evaluate(() => document.querySelector('.trv-pg__leaf:not(.goes) .trv-pg__scroll').scrollTop)) - begins[0]);
    if (Math.abs(past) > 4) faults.push(`sections: one turn of ${clicks} clicks from ${before} px before a section ends ${past} px past where it begins`);
  }
  await page.evaluate(() => document.querySelector('.trv-pg__leaf:not(.goes) .trv-pg__scroll').scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(500);
  // Whoever is in a hurry isn't held up: many quick clicks bring one at least as far as they would without it ("the user's own scrolling has to be added to the motion and not be capped by it").
  const quick = await page.evaluate(() => document.querySelector('.trv-pg__leaf:not(.goes) .trv-pg__scroll').scrollTop);
  for (let k = 0; k < 24; k += 1) { await page.mouse.wheel(0, 100); await page.waitForTimeout(70); }
  await page.waitForTimeout(1200);
  const far = (await page.evaluate(() => document.querySelector('.trv-pg__leaf:not(.goes) .trv-pg__scroll').scrollTop)) - quick;
  if (far < 2300) faults.push(`sections: 24 quick clicks of 100 px bring one only ${Math.round(far)} px on`);
  await page.evaluate(() => document.querySelector('.trv-pg__leaf:not(.goes) .trv-pg__scroll').scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(400);
  // Fingers that go on pulling (a trackpad) get past it as well: it rests, and lets go.
  const y = () => page.evaluate(() => document.querySelector('.trv-pg__leaf:not(.goes) .trv-pg__scroll').scrollTop);
  let [still, from, before] = [0, await y(), await y()];
  for (const until = Date.now() + 14000; Date.now() < until;) {
    await page.mouse.wheel(0, 14);
    await page.waitForTimeout(14);
    const now = await y();
    if (now !== before) [before, from] = [now, Date.now()];
    else if (from > 1e6) still = Math.max(still, Date.now() - from);
  }
  if (before < 1200 || still > 2500) faults.push(`sections: a steady pull on a trackpad gets stuck (at ${Math.round(before)} px, ${still} ms without moving)`);
  await context.close();
};
// Out of the film into a page and back (travelling/into.js): whatever moved on the way is where it belongs and in full, one can scroll before it is all there, and the focus goes to the name and back to the door. Twice, and shut halfway.
const intoAndBack = async () => {
  const fault = (what) => faults.push(`into: ${what}`);
  // (Two at a time: with four films at once every moment of it takes a second here.)
  const all = [['desk', { width: 1185, height: 880 }, {}], ['notes', { width: 927, height: 820 }, {}], ['?q=what-is-recorded&unit=leiden', { width: 1185, height: 880 }, {}], ['desk', { width: 1185, height: 880 }, { reducedMotion: 'reduce' }]];
  const looks = async ([at, viewport, more]) => {
    const context = await browser.newContext({ viewport, ...more });
    const page = await context.newPage();
    page.on('pageerror', (e) => fault(e.message));
    const how = `${at} at ${viewport.width}${more.reducedMotion ? ', without motion' : ''}`;
    await page.goto(`${base}/travelling/${at.startsWith('?') ? at : `?at=${at}`}`);
    await page.waitForSelector('.trv-film[data-plays]', { state: 'attached', timeout: 60000 }).catch(() => fault(`${how}: no film`));
    const door = page.locator('.trv-wayin.shown .trv-wayin__more:not(.later), .trv-sign.text, .trv-words__more').first();
    const opens = async () => { await door.click({ timeout: 60000 }).catch(() => fault(`${how}: no door`)); await page.waitForSelector('.trv-pg:not(.clears) h1', { state: 'attached', timeout: 15000 }).catch(() => fault(`${how}: does not open`)); };
    // (A busy machine takes its time to begin; once it has, it is a second.)
    const settles = async () => { await page.waitForTimeout(300); await page.waitForFunction(() => !document.querySelector('.trv-pg')?.hasAttribute('data-enters'), null, { timeout: 20000 }).catch(() => null); await page.waitForTimeout(500); };
    const lies = () => page.evaluate(() => {
      const all = [...document.querySelectorAll('.trv-pg__sheet-of-paper, .trv-pg__ground, .trv-pg__band, .trv-pg__band > *, .trv-pg__crumb, .trv-col, .trv-pg__leaf *')].filter((x) => x.getClientRects().length);
      return { moved: all.filter((x) => !['none', '0px'].includes(getComputedStyle(x).translate)).map((x) => x.className || x.tagName).slice(0, 3), faint: ['.trv-pg__sheet-of-paper', '.trv-pg__crumb', '.trv-pg__leaf h1', '.trv-pg__answer', '.trv-col'].filter((x) => { const el = document.querySelector(x); return el && getComputedStyle(el).opacity !== '1'; }), on: document.activeElement.tagName, enters: document.querySelector('.trv-pg').hasAttribute('data-enters'), top: document.querySelector('.trv-pg__scroll').scrollTop };
    });
    await opens();
    await settles();
    const first = await lies();
    if (first.moved.length || first.faint.length || first.enters) fault(`${how}: a while later it still comes in: ${JSON.stringify(first)}`);
    if (first.on !== 'H1') fault(`${how}: the focus is on ${first.on}`);
    if (at === 'notes') {
      const below = await page.evaluate(() => { const all = document.querySelector('.trv-pg__scroll'); const h = [...all.querySelectorAll('h2')].find((x) => x.textContent === 'Three more questions, and why'); return h.getBoundingClientRect().top - all.getBoundingClientRect().top; });
      if (below < 30 || below > 130) fault(`${how}: the part it is opened at stands ${Math.round(below)} px under the top`);
    }
    await page.locator('.trv-pg__band > .trv-pg__film').click();
    await page.waitForSelector('.trv-pg', { state: 'detached', timeout: 8000 }).catch(() => fault(`${how}: the page stays after it is shut`));
    if (!(await page.waitForFunction(() => document.activeElement?.matches('.trv-wayin__more, .trv-sign.text, .trv-words__under *'), null, { timeout: 8000 }).catch(() => null))) fault(`${how}: back in the film the focus isn't on the door`);
    if (await page.evaluate(() => { const el = document.querySelector('.trv-words:not(.gone)'); const own = getComputedStyle(el); return own.opacity !== '1' || !['none', '0px'].includes(own.translate); })) fault(`${how}: the film's own words don't come back`);
    // Shut while it still comes in, and opened again: then it is simply there. And a turn of the wheel during it is heard.
    await opens();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(60);
    await page.waitForFunction(() => !document.querySelector('.trv-fit').inert, null, { timeout: 5000 }).catch(() => fault(`${how}: Escape during it does nothing`));
    await opens();
    await page.mouse.move(300, 500);
    await page.mouse.wheel(0, 60);
    await page.waitForTimeout(100);
    await page.mouse.move(4, 500); // (a drawing one points at takes a step forward: that is not coming in)
    await settles();
    const again = await lies();
    if (again.moved.length || again.faint.length || again.enters) fault(`${how}: opened again, it is not all there: ${JSON.stringify(again)}`);
    if (again.top < first.top + 20) fault(`${how}: a turn of the wheel while it comes in is not heard`);
    await context.close();
  };
  await Promise.all([0, 1].map(async (n) => { for (const one of all.filter((_, k) => k % 2 === n)) await looks(one); }));
};

/** A part of a page has an address (site.js, `partAddress`): it opens there, the address goes along with what one reads, and Back and a link know it too. */
const byAddress = () => Promise.all([[1185, 860], [384, 700]].map(async ([width, height]) => {
  const phone = width < 480;
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', ...(phone ? { hasTouch: true, isMobile: true } : {}) });
  const page = await context.newPage();
  const fault = (what) => faults.push(`address, ${width} wide: ${what}`);
  /** What the address says, and which part stands near the top. */
  const at = () => page.evaluate(() => {
    const el = document.querySelector('.trv-pg__leaf:not(.goes) .trv-pg__scroll');
    const [up, mark] = [el?.getBoundingClientRect().top, (x) => x.querySelector('[id^="part-"], [id^="sheet-"]')];
    const part = [...(el?.querySelectorAll('.trv-pg__part') || [])].filter((x) => mark(x)).find((x) => Math.abs((mark(x).closest('.nfg-beside') || mark(x)).getBoundingClientRect().top - up - 60) < 90);
    return { hash: window.location.hash, page: window.location.pathname.replace(/\/$/, ''), part: part ? mark(part).textContent.trim() : null, top: el?.scrollTop };
  });
  const comes = async (how, page_, hash, part) => {
    let got;
    for (let n = 0; n < 40; n += 1) {
      got = await at();
      if (got.page === `/questions/${page_}` && got.hash === hash && (part ? got.part?.startsWith(part) : got.top < 5)) return;
      await page.waitForTimeout(300);
    }
    fault(`${how}: ${JSON.stringify(got)}`);
  };
  const [slug, name] = ['a-mistake', 'If it ended badly'];
  const own = partAddress(slug, name);
  await page.goto(base + own);
  await comes('a link from outside', slug, '#if-it-ended-badly', name);
  await page.reload();
  await comes('loaded again', slug, '#if-it-ended-badly', name);
  await page.evaluate((to) => { window.location.hash = to; }, 'Two ways of looking');
  await comes('typed, by its name', slug, '#two-ways-of-looking', 'Two ways of looking');
  await page.locator('.trv-pg__leaf:not(.goes) .trv-pg__scroll').evaluate((el) => { el.dispatchEvent(new Event('wheel')); el.scrollTo(0, 0); });
  await comes('at the top again', slug, '', null);
  const link = page.locator('.trv-pg__leaf:not(.goes) .trv-pg__main a[href*="/questions/"][href*="#"]').first();
  const to = (await link.getAttribute('href').catch(() => null))?.match(/^\/questions\/([\w-]+)(#[\w-]+)$/);
  if (!to) return void fault('no link to a part on this page');
  await link.evaluate((a) => a.click());
  await comes(`the link to ${to[0]}`, to[1], to[2], MORE[to[1]].find((x) => x.name && partAddress(to[1], x.name) === to[0])?.name || ' ');
  await page.goBack();
  await comes('Back', slug, '', null);
  await page.goto(`${base}/questions/${slug}#nothing-by-that-name`);
  await page.waitForSelector('.trv-pg h1');
  await comes('a part that is no more', slug, '', null);
  await context.close();
}));

/**
 * The session film, played by the site itself (travelling/reel/). With a film that is not the film (stand-in-film.mp4: it shows what second it is): a quote plays from where it is said and no further,
 * in the frame beside the text, and the text stays where it is; the large one goes on there when one scrolls past it; Escape shuts the film and not the page; what somebody says can be looked up.
 */
const byFilm = async () => {
  const film = readFileSync(new URL('./stand-in-film.mp4', import.meta.url));
  const gives = (route) => {
    const [, from, to] = /bytes=(\d+)-(\d*)/.exec(route.request().headers().range || 'bytes=0-');
    const end = to ? Number(to) : film.length - 1;
    return route.fulfill({ status: 206, contentType: 'video/mp4', headers: { 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${from}-${end}/${film.length}` }, body: film.subarray(Number(from), end + 1) });
  };
  await Promise.all([[1185, 860], [384, 700]].map(async ([width, height]) => {
    const phone = width < 480;
    const context = await browser.newContext({ viewport: { width, height }, ...(phone ? { hasTouch: true, isMobile: true } : {}) });
    const page = await context.newPage();
    const fault = (what) => faults.push(`film, ${width} wide: ${what}`);
    page.on('pageerror', (e) => fault(e.message));
    await page.route('https://film.test/**', gives);
    await page.addInitScript(() => {
      window.NEOFLIX_FILM = 'https://film.test/session.mp4';
      const { play } = HTMLMediaElement.prototype;
      HTMLMediaElement.prototype.play = function plays() { if (this.src.includes('film.test')) window.REEL = this; return play.call(this); };
    });
    const at = () => page.evaluate(() => ({ t: window.REEL?.currentTime, plays: window.REEL ? !window.REEL.paused : false, frame: window.REEL?.closest('.trv-reel')?.className || '', now: document.querySelector('.trv-said.now')?.textContent, says: document.querySelector('.trv-col h2')?.textContent }));
    const until = async (what, is) => { let got; for (let n = 0; n < 40; n += 1) { got = await at(); if (is(got)) return got; await page.waitForTimeout(250); } fault(`${what}: ${JSON.stringify(got)}`); return null; };
    const press = (el) => el.evaluate((a) => a.click());

    await page.goto(`${base}/questions/the-room/`);
    const quote = page.locator('.trv-said', { hasText: 'Currently you’re levying' });
    await quote.waitFor({ timeout: 20000 });
    await quote.evaluate((a) => a.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(700);
    const stood = (await quote.boundingBox()).y;
    await press(quote);
    await until('a quote', ({ t, plays, frame, now }) => plays && t > 225 && t < 236 && /(column|foot) on/.test(frame) && now?.startsWith('“Currently'));
    if (Math.abs((await quote.boundingBox()).y - stood) > 1) fault('the text moves when a quote plays');
    // What is being said stands in the picture, in English, and can be switched off and on.
    const subtitle = page.locator('.trv-reel.on .trv-reel__subtitle');
    if (!(await subtitle.textContent({ timeout: 4000 }).catch(() => '')).includes('levying')) fault('no subtitle under a quote');
    await press(page.locator('.trv-reel.on .subs'));
    if (await subtitle.count()) fault('the subtitles can’t be switched off');
    await press(page.locator('.trv-reel.on .subs'));
    if (!phone) await until('beside it', ({ says }) => says === 'A senior nurse is worried');
    await page.evaluate(() => { window.REEL.currentTime = 254.6; });
    await until('the end of the quotes', ({ t, plays }) => !plays && t > 255 && t < 256.5);
    await page.keyboard.press('Escape');
    await until('Escape', ({ frame }) => !/ on\b/.test(frame));
    if (!(await page.locator('.trv-pg h1').count())) fault('Escape shuts the page with the film');

    // The title over it is there to be read, and not under it.
    await press(quote);
    await until('a quote, once more', ({ plays }) => plays);
    if (!phone) {
      await page.waitForTimeout(600);
      const over = await page.evaluate(() => { const [title, film] = ['.trv-pg__said.name', '.trv-reel.column'].map((s) => getComputedStyle(document.querySelector(s))); return Number(title.zIndex) > Number(film.zIndex) && title.opacity === '1'; });
      if (!over) fault('the title beside the text is not to be seen while the film plays');
    }

    // The small buttons in the picture (reel/signs.js): point at one and what it leads to is there, and the film holds; press it and one is there, and the film waits.
    await page.evaluate(() => { window.REEL.currentTime = 171; });
    const sign = page.locator('.trv-reel.on .trv-reel__at:not(.goes) .trv-reel__sign');
    await sign.waitFor({ timeout: 6000 }).catch(() => fault('no sign in the picture'));
    if (phone) {
      if (!(await sign.locator('span').isVisible())) fault('a sign doesn’t say where it leads, where nobody can point');
      await sign.tap();
    } else {
      await sign.hover();
      await page.locator('.pk[data-in=film]', { hasText: 'How they went about it' }).waitFor({ timeout: 6000 }).catch(() => fault('a sign shows nothing of where it leads'));
      await until('pointing at a sign', ({ plays }) => !plays);
      await page.mouse.move(300, 500, { steps: 4 });
      await until('no longer pointing at it', ({ plays }) => plays);
      await sign.click();
    }
    await page.waitForURL('**/questions/two-units**', { timeout: 15000 }).catch(() => fault('a sign doesn’t lead to its page'));
    await until('after a sign', ({ plays, frame }) => !plays && /(column|foot) on/.test(frame));

    await page.goto(`${base}/questions/a-session/`);
    const begin = page.locator('.trv-reel__begin');
    await begin.waitFor({ timeout: 20000 });
    await begin.evaluate((a) => a.scrollIntoView({ block: 'center' }));
    await press(page.locator('.trv-pg__session > div a', { hasText: '3:22' }));
    const was = await until('the large one', ({ t, plays, frame }) => plays && t > 201 && t < 215 && frame.includes('text on'));
    await page.locator('.trv-pg__leaf:not(.goes) .trv-pg__scroll').evaluate((el) => el.scrollTo(0, el.scrollHeight));
    const goes = await until('scrolled past it', ({ t, plays, frame }) => plays && /(column|foot) on/.test(frame) && t > (was?.t ?? 0));
    if (goes && was && goes.t > was.t + 14) fault(`it jumps when it goes beside the text: ${was.t} to ${goes.t}`);

    await page.goto(`${base}/questions/`);
    await page.locator('#trv-lookup').fill('propofol');
    await page.locator('.trv-pg__infilm + ol a').first().waitFor({ timeout: 8000 }).catch(() => fault('looked up: propofol isn’t found in the film'));
    await press(page.locator('.trv-pg__infilm + ol a').first());
    await until('looked up', ({ t, plays }) => plays && t > 292 && t < 302);

    // In the story: large, out of a card; the keys are the film's, and a chapter says where to read on.
    if (!phone) {
      await page.goto(`${base}/travelling/?at=together`);
      const card = page.locator('.trv-words:not(.gone) .trv-words__plays').first();
      await card.waitFor({ timeout: 40000 }).catch(() => fault('no card in the story that plays'));
      await press(card);
      const large = await until('a card in the story', ({ t, plays, frame }) => plays && t > 271 && t < 284 && /stage on/.test(frame));
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowRight');
      const on = await until('five seconds on', ({ t, frame }) => t > (large?.t ?? 0) + 4 && /stage on/.test(frame));
      if (on && !page.url().includes('at=together')) fault('a key for the film moves the story behind it');
      await press(page.locator('.trv-reel__chapters button', { hasText: 'The exact dose' }));
      await until('a chapter', ({ t, plays }) => plays && t > 305 && t < 316);
      await press(page.locator('.trv-reel__chapters .about').first());
      await page.waitForURL('**/questions/what-changed**', { timeout: 15000 }).catch(() => fault('a chapter doesn’t lead to its page'));
      await until('reading on', ({ plays, frame }) => !plays || !/stage on/.test(frame));
    }
    await context.close();
  }));
  // Somebody wants another tab, or there is no film of our own (`SESSION_FILE`): the page with the film, from that second. And coming in by that address, it stands there, from that second, and the address is the page's again.
  const page = await browser.newPage();
  await page.addInitScript(() => { window.NEOFLIX_FILM = false; });
  await page.goto(`${base}/questions/a-session/`);
  const to = await page.locator('.trv-pg__moments a').first().getAttribute('href', { timeout: 20000 }).catch(() => null);
  if (to !== '/questions/a-session?film=57') faults.push(`film: without one of our own the first moment leads to ${to}`);
  if (await page.locator('.trv-reel, .trv-said').count()) faults.push('film: there is a player, and nothing to play');
  const comes = await browser.newPage({ viewport: { width: 1185, height: 820 } });
  await comes.goto(`${base}/questions/a-session/?film=57`);
  await comes.locator('.trv-reel.text.on').waitFor({ timeout: 20000 }).catch(() => faults.push('film: its own address doesn’t put it on'));
  const stands = await comes.evaluate(() => { const r = document.querySelector('.trv-reel.text').getBoundingClientRect(); const v = document.querySelector('.trv-reel.text video'); return { seen: r.top > -20 && r.bottom < window.innerHeight + 20, src: v?.src || '', at: window.location.search }; });
  if (!stands.seen || !/#t=57$/.test(stands.src) || stands.at.includes('film')) faults.push(`film: its own address gives ${JSON.stringify(stands)}`);
  await comes.close();
  await page.close();
};

await Promise.all([
  ['window', () => inWindow('window', { width: 927, height: 640 }, false)],
  ['phone', () => inWindow('phone', { width: 384, height: 700 }, true)],
  ['paper', onPaper],
  ['colour', inColour],
  ['sections', bySections],
  ['ends', byEnds],
  ['pointing', byPointing],
  ['into', intoAndBack],
  ['address', byAddress],
  ['film', byFilm],
].filter(([name]) => !only || name === only).map(([, part]) => part()));
await browser.close();
console.log(faults.length ? faults.map((f) => `✗ ${f}`).join('\n') : `[travelling-pages] ${ORDER.length + 1} pages in two windows and on paper, all good`);
process.exit(faults.length ? 1 : 0);
