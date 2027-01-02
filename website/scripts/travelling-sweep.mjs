// Measures the travelling interface's words in a real browser.
//
// travelling-check.mjs knows where the words are to be, not how they
// fall. This opens the built page (dist/) at every place, stays until
// everything is up, and reports text lying over text, text cut off or
// hanging out of its card, a headline word broken over two lines, and, in a narrow window, anything
// that sticks out of it. It also walks a few steps, opens a source and
// comes back. Not part of the build: it needs a browser.
//
//   bash build.sh && node website/scripts/travelling-sweep.mjs [desk | beside | tale | walk]

import { PHONE } from '../travelling/phone.js';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { QUESTIONS, UNITS } from '../travelling/places.js';
import { CLOSING, FORK, SCENES, DEPTHS, addressOf, shapeStage } from '../travelling/world.js';
import { AIM, ARRANGED, arrange } from '../travelling/captions.js';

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
  const asks = panel.querySelector('h2');
  if (asks.scrollWidth > asks.clientWidth) wrong.push('the question is cut off');
  const edge = panel.getBoundingClientRect();
  const read = (node) => {
    const el = node.parentElement;
    if (el.closest(behind) || seen(el) < 0.15) return;
    const inPanel = panel.contains(el);
    const lines = boxes(node).filter((r) => inPanel || (r.bottom > view.top && r.top < view.bottom && r.right > view.left && r.left < view.right));
    // Letters as large as they are on the glass.
    const px = lines.length ? (parseFloat(getComputedStyle(el).fontSize) * el.getBoundingClientRect().width) / (el.offsetWidth || Infinity) : Infinity;
    if (px > 0 && px < view.least) wrong.push(`only ${px.toFixed(1)} px: "${node.data.trim().slice(0, 40)}"`);
    if (inPanel && lines.some((r) => r.bottom > edge.bottom - Math.min(10, edge.height * 0.17))) wrong.push(`runs to the panel's edge: "${node.data.trim().slice(0, 40)}"`);
    if (lines.length) texts.push({ says: node.data.trim().slice(0, 40), of: el.closest('.trv-st__hd, .trv-st__wide b, .trv-words__h') || el, lines });
  };
  const inFilm = !!document.querySelector('.trv-words');
  if (view.film !== inFilm) wrong.push(view.film ? 'the words are not in the picture' : 'without a film there are no cards');
  if (!inFilm) each(document.querySelector('.trv-view'), read);
  // Words in the picture stay clear of the panel, the route and the buttons.
  const words = document.querySelector('.trv-words:not(.gone)');
  if (words) {
    each(words, read);
    // What stands under the name at the first place, clear of the buttons round it.
    const what = document.querySelector('.trv-wayin.shown .trv-wayin__what:not(.gone)');
    if (what) document.querySelectorAll('.trv-wayin button').forEach((e) => {
      const [r, t] = [e.getBoundingClientRect(), what.getBoundingClientRect()];
      if (seen(e) > 0.15 && r.left < t.right && r.right > t.left && r.top < t.bottom && r.bottom > t.top) wrong.push(`under the name, over a button: "${e.textContent.slice(0, 40)}"`);
    });
    const solid = [...document.querySelectorAll('.trv-wayin__what:not(.gone), .trv-sign, .trv-route__stop, .trv-laid__card, .trv-wayin.shown button, .trv-wayin.shown a, .trv-console:not(.is-away)')].filter((e) => seen(e) > 0.15).map((e) => e.getBoundingClientRect());
    // What stands at a thing in the picture fades near the edge: at rest it has to be there altogether.
    words.querySelectorAll('.trv-words__label').forEach((el) => {
      const there = Number(el.style.getPropertyValue('--seen'));
      if (there < 0.95) wrong.push(`only ${there} there: "${el.textContent}"`);
    });
    each(words, (node) => {
      if (node.parentElement.closest('.trv-disclaimer')) return undefined; // the lawyer's: only when asked for
      if (node.parentElement.closest('.beat:not(.on)')) return undefined; // (on a phone one beat at a time)
      if (seen(node.parentElement) < 0.15) return wrong.push(`never said: "${node.data.trim().slice(0, 40)}"`);
      for (const r of boxes(node)) {
        if (r.top < view.top - 8 || r.bottom > view.bottom + 8 || r.left < view.left + 8 || r.right > view.right - 8) return wrong.push(`outside the window: "${node.data.trim().slice(0, 40)}"`);
        if (solid.some((s) => r.left < s.right && r.right > s.left && r.top < s.bottom && r.bottom > s.top)) return wrong.push(`behind a button or the panel: "${node.data.trim().slice(0, 40)}"`);
      }
    });
  }
  // The ground is to be read when you step back; under the film it is only passed over.
  each(document.querySelector('.trv-ground:not(.is-veiled)') || document.createElement('i'), read);
  each(document.querySelector('.trv-glass'), read);
  each(panel, read);
  texts.forEach((a, n) =>
    texts.slice(n + 1).forEach((b) => {
      if (a.of === b.of) return; // two halves of one headline
      // Without a film the map goes on under the frosted glass of these.
      if (!inFilm && [a, b].filter((t) => t.of.closest('.trv-sign, .trv-edge')).length === 1) return;
      const over = a.lines.some((r) =>
        b.lines.some((t) => Math.min(r.right, t.right) - Math.max(r.left, t.left) > 2 && Math.min(r.bottom, t.bottom) - Math.max(r.top, t.top) > 1.5)
      );
      if (over) wrong.push(`"${a.says}" lies over "${b.says}"`);
    })
  );
  // Every line of a card's text stays inside the card, or whatever in
  // it clips.
  document.querySelectorAll('.trv-view .trv-st.here, .trv-view .trv-sat, .is-wide .trv-st.mate, .trv-sign').forEach((card) =>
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
  const over = !inFilm && document.querySelector('.trv-view .trv-st.here:not(.carried)').getBoundingClientRect();
  if (over) document.querySelectorAll('.trv-view .trv-sat').forEach((sat) =>
    each(sat, (node) => {
      if (boxes(node).some((r) => r.left < over.right - 2 && r.right > over.left + 2 && r.top < over.bottom - 3 && r.bottom > over.top)) wrong.push(`under the station: "${node.data.trim().slice(0, 40)}"`);
    })
  );
  each(document.querySelector(inFilm ? '.trv-words:not(.gone) .trv-words__h' : '.trv-st.here .trv-st__hd'), (node) => {
    for (const word of node.data.matchAll(/\S+/g)) {
      const rows = new Set(boxes(node, word.index, word.index + word[0].length).map((r) => Math.round(r.top)));
      if (rows.size > 1) wrong.push(`broken over two lines: "${word[0]}"`);
    }
  });
  return wrong;
}

// Two windows: a tall one and what a laptop's browser leaves. `least` is
// the smallest letter allowed in it at rest, `wide` the smallest with the
// map stepped back.
const SCREENS = [
  { name: 'tall', width: 1440, height: 900, least: 9.9, wide: 9.9 },
  { name: 'low', width: 1440, height: 780, least: 10, wide: 9 },
  // Beside a conversation: less wide, and upright.
  { name: 'snug', width: 1000, height: 900, least: 9.3, wide: 9.3, some: true },
  { name: 'upright', width: 560, height: 880, least: 8, wide: 8, some: true },
  // A browser without 3D: the map and its cards.
  { name: 'no film', width: 1440, height: 900, least: 9.9, wide: 9.9, some: true, film: false },
  // A phone, in the browser and beside its bars.
  { name: 'phone', width: 384, height: 700, least: 9.4, wide: 9, touch: true },
  // As narrow, with a mouse: the same letters, and the sign to the next one.
  { name: 'narrow', width: 400, height: 760, least: 9.4, wide: 9 },
  // A phone on its side, under its browser's bar.
  { name: 'lying', width: 832, height: 330, least: 8.7, wide: 8, touch: true },
  // A laptop whose browser is at 200%: as low, less wide, and with a mouse.
  { name: 'at 200%', width: 720, height: 450, least: 8.7, wide: 8 },
  // The preview beside a conversation, as the owner has it open.
  { name: 'preview', width: 927, height: 640, least: 9, wide: 8 },
  // And lower: here the card into the text was missing (EXPLORATION.md, 509).
  { name: 'low preview', width: 891, height: 590, least: 8.6, wide: 8, some: true },
];
/** The map's window on this screen, without its feathered edges. */
const windowOf = (page) =>
  page.evaluate(() => {
    const r = document.querySelector('.trv-view').getBoundingClientRect();
    return { top: r.top + 8, bottom: r.bottom - 8, left: r.left, right: r.right };
  });
/**
 * What there is to see in a scene stands clear of the signposts: the measured box of it (captions.js, AIM) against theirs. A box is wider at the foot than
 * what is in it, so a little is allowed. (`recorded` goes down into a lens: there the picture is everywhere.)
 */
const UNDER = 52; // (four that are fine come to 48, the three that were not to 69 and more)
async function clearOfSigns(page, screen, q, u) {
  const name = ARRANGED.questions[q];
  if (screen.film === false || screen.touch || screen.width < 900 || name === 'recorded') return [];
  const signs = await page.evaluate(() => {
    const stage = document.querySelector('.trv-stage');
    const at = stage.getBoundingClientRect();
    const k = at.width / stage.offsetWidth;
    return [...document.querySelectorAll('.trv-sign:not(.text)')].map((el) => el.getBoundingClientRect()).map((r) => [(r.left - at.left) / k, (r.top - at.top) / k]);
  });
  if (!signs.length) return ['there are no signposts'];
  shapeStage(screen.width, screen.height); // (and read at once: the other windows are measured at the same time)
  const { film } = arrange(name, u);
  const [, , right, foot] = AIM[name][u] || AIM[name][0];
  const [x, y] = [0, 1].map((n) => Math.min(...signs.map((sign) => sign[n])));
  const deep = Math.round(film.y + (foot * film.tall) / 5.6 - y);
  return film.x + (right * film.tall) / 5.6 > x && deep > UNDER ? [`the scene stands ${deep} px behind the signposts`] : [];
}
const browser = await chromium.launch();
// The film plays, but nothing is painted: nine pages of 3D drawn in software
// at once leave no time for the words, which are what is measured here.
const open = async (options, film = true) => {
  const page = await browser.newPage(options);
  if (!film) await page.addInitScript(() => (HTMLCanvasElement.prototype.getContext = () => null));
  else await page.addInitScript(() => {
    for (const name of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) window.WebGL2RenderingContext.prototype[name] = () => {};
  });
  return page;
};
const found = [];
const jobs = SCREENS.map(({ some }) => QUESTIONS.flatMap((question, q) => UNITS.map((unit, u) => ({ question, unit, to: addressOf(q, u), skip: some && u !== 0 && u !== 1 + (q % 3) }))).filter((job) => !job.skip));
let visited = 0;

/** All there is at a place, at once: set by hand on the map; where the film plays, by the space bar. */
async function lastBeat(page) {
  for (let n = 0; n < 6 && !(await page.locator('.trv-words:not(.gone) .beat:last-of-type.on').count()); n += 1) {
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(500);
  }
}
async function deepest(page) {
  const set = page.locator('.trv-console__depth button');
  if (!(await set.count())) {
    await page.evaluate(() => document.activeElement?.blur());
    for (let i = 0; i <= DEPTHS.length; i += 1) await page.keyboard.press(' ');
    return;
  }
  const more = page.locator('.trv-console__more'); // (a narrow window shows it all)
  if (await more.count()) {
    await more.click();
    await page.waitForTimeout(500);
  }
  await set.nth(DEPTHS.length - 1).click({ force: true });
  if (await more.count()) await more.click();
}

async function visit(n) {
  const screen = SCREENS[n];
  const page = await open({ viewport: { width: screen.width, height: screen.height }, isMobile: !!screen.touch, hasTouch: !!screen.touch }, screen.film);
  let at = '';
  page.on('pageerror', (e) => found.push(`${at}: ${e.message}`));
  while (jobs[n].length) {
    const { question, unit, to } = jobs[n].shift();
    at = `${screen.name}: ${question.short} / ${unit.name}`;
    await page.goto(`${base}${to}`);
    await page.waitForTimeout(900);
    if (![question.short, question.question].includes(await page.locator('.trv-console h2').textContent())) found.push(`${at}: the address does not lead there`);
    await deepest(page);
    await page.mouse.move(screen.width / 2, screen.height - 3);
    await page.waitForTimeout(2300);
    // On a busy machine the cards are still sliding out by then.
    const slides = () => !document.getAnimations().some((a) => a.playState === 'running' && a.effect.getComputedTiming().iterations !== Infinity && a.effect.target?.closest?.('.trv-view .trv-sat, .trv-view .trv-st, .trv-words'));
    await page.waitForFunction(slides, null, { timeout: 15000 }).catch(() => found.push(`${at}: does not come to rest`));
    // The words come at the film's pace, and here that is a slow one.
    const said = () => [...document.querySelectorAll('.trv-words:not(.gone) *')].filter((e) => !e.matches('.beat:not(.on)') && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())).every((e) => {
      let o = 1;
      for (let p = e; p && !p.classList.contains('trv-words'); p = p.parentElement) o *= +getComputedStyle(p).opacity;
      return o > 0.15;
    });
    await page.waitForFunction(said, null, { timeout: 12000 }).catch(() => {});
    const view = await windowOf(page);
    const beats = Math.max(1, await page.locator('.trv-words:not(.gone) .beat').count()); // (travelling/phone.js)
    for (let beat = 0; beat < beats; beat += 1) {
      if (beat) {
        await page.keyboard.press('ArrowDown');
        await page.waitForTimeout(2600);
      }
      for (const what of await page.evaluate(measure, { ...view, least: screen.least, film: screen.film !== false })) found.push(`${at}${beats > 1 ? `, beat ${beat + 1}` : ''}: ${what}`);
    }
    for (const what of await clearOfSigns(page, screen, QUESTIONS.indexOf(question), UNITS.indexOf(unit))) found.push(`${at}: ${what}`);
    visited += 1;
    // Stepped back, once per question: every room, whole and in the window.
    if (unit === UNITS[0] && screen.film !== false) {
      await page.locator('.trv-console__units .all').dispatchEvent('click');
      await page.waitForTimeout(1600);
      // (On a busy machine the building was still on its way then, and its rooms outside the window.)
      await page.waitForFunction(() => !document.querySelector('.trv-section')?.getAnimations({ subtree: true }).some((a) => a.playState === 'running' && a.effect.getComputedTiming().iterations !== Infinity), null, { timeout: 15000 }).catch(() => {});
      const wide = [];
      const out = await page.evaluate(() => {
        const bad = [];
        const foot = document.querySelector('.trv-route').getBoundingClientRect().top;
        const top = document.querySelector('.trv-console').getBoundingClientRect().bottom;
        const rooms = [...document.querySelectorAll('.trv-section.shown .trv-section__room > span')];
        if (rooms.length !== 32) bad.push(`${rooms.length} rooms`);
        for (const room of rooms) {
          const box = room.getBoundingClientRect();
          const range = document.createRange();
          range.selectNodeContents(room);
          if (box.top < top || box.bottom > foot || box.left < 0 || box.right > innerWidth) bad.push(`a room outside the window: ${room.textContent}`);
          if ([...range.getClientRects()].some((r) => r.left < box.left + 3 || r.right > box.right - 3 || r.top < box.top + 2 || r.bottom > box.bottom - 2)) bad.push(`does not fit its room: ${room.textContent}`);
        }
        return bad;
      });
      wide.push(...out);
      for (const what of wide) found.push(`${at}, stepped back: ${what}`);
    }
  }
  await page.close();
}

async function narrow() {
  const width = 800;
  const page = await open({ viewport: { width, height: 900 }, isMobile: true, hasTouch: true }, false);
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

/** On a phone the film is there, and a swipe is a step: one, however far it goes. */
async function swipe() {
  const page = await open({ viewport: { width: 384, height: 740 }, isMobile: true, hasTouch: true });
  page.on('pageerror', (e) => found.push(`swipe: ${e.message}`));
  try {
    await page.goto(`${base}${addressOf(1, 0)}`);
    await page.waitForSelector('.trv-film.shown[data-plays]');
    await page.waitForTimeout(1500);
    const touch = await page.context().newCDPSession(page);
    const send = (type, ...at) => touch.send('Input.dispatchTouchEvent', { type, touchPoints: at.length ? [{ x: at[0], y: at[1] }] : [] });
    for (const [dx, dy, to] of [[0, -1, addressOf(2, 0)], [-1, 0, addressOf(2, 1)], [0, 1, addressOf(1, 1)]]) {
      if (dy < 0) await lastBeat(page); // (a swipe up is the next beat first)
      await send('touchStart', 190, 380);
      for (let k = 1; k <= 12; k += 1) await send('touchMove', 190 + dx * k * 14, 380 + dy * k * 14);
      await send('touchEnd');
      await page.waitForTimeout(400);
      await page.keyboard.press(' ');
      await page.waitForFunction(() => !document.querySelector('.is-hopping'));
      await page.waitForTimeout(900);
      const at = await page.evaluate(() => window.location.search);
      if (at !== to) found.push(`swipe: it ends at ${at}, not at ${to}`);
    }
    // The panel opens, and nothing in the film leads to the toolbox as it was published.
    const was = await page.evaluate(() => window.location.search);
    await page.locator('.trv-console__more').click();
    await page.waitForTimeout(500);
    if (await page.locator('.trv-console__switch').count()) found.push('swipe: the panel still offers the toolbox as it was published');
    await page.locator('.trv-console__more').tap();
    await page.waitForTimeout(500);
    // And with a finger to its page and back: what leads back has to be on the screen there.
    // (What an answer rests on is on its page there, and the way to it comes with the last of its beats: phone.js.)
    await lastBeat(page);
    await page.locator('.trv-words__read').tap({ timeout: 15000 });
    await page.locator('.trv-pg__film').first().tap({ timeout: 9000 }).catch(() => found.push('swipe: no way back from a page'));
    await page.waitForTimeout(1500);
    if ((await page.evaluate(() => window.location.search)) !== was) found.push('swipe: back from its page is not where it left');
  } catch (e) {
    found.push(`swipe: ${e.message.split('\n')[0]}`);
  }
  await page.close();
}

/** A walk by the keys: cards pile up, a source opens, and its card leads back. */
async function walk() {
  const page = await open({ viewport: SCREENS[1] });
  page.on('pageerror', (e) => found.push(`walk: ${e.message}`));
  page.setDefaultTimeout(8000);
  const state = () => page.evaluate(() => [window.location.search, ...[...document.querySelectorAll('.trv-pile__hd')].map((e) => e.textContent)].join(' | '));
  try {
    await page.goto(`${base}${addressOf(0, 0)}`);
    await page.waitForTimeout(1500);
    for (const key of ['ArrowDown', 'ArrowRight', 'ArrowDown']) {
      await page.keyboard.press(key);
      await page.waitForTimeout(300);
      await page.keyboard.press(' '); // down now, if the film has a flight to fill
      await page.waitForFunction(() => !document.querySelector('.is-hopping'));
      await page.waitForTimeout(900);
    }
    const before = await state();
    if (before.split(' | ').length !== 4) found.push(`walk: three steps left another pile: ${before}`);
    await deepest(page);
    await page.waitForTimeout(1000);
    // (What it rests on is a part of the page under it: that opens over the film, and leads back to it.)
    await page.locator('.trv-words__under a[href^="/"]').first().click();
    await page.locator('.trv-pg__band > .trv-pg__film').click({ timeout: 30000 });
    await page.waitForSelector('.trv-pg', { state: 'detached', timeout: 15000 });
    await page.waitForTimeout(1500);
    if ((await state()) !== before) found.push(`walk: back from the page is not where it left: ${await state()}, and it was ${before}`);
  } catch (e) {
    found.push(`walk: ${e.message.split('\n')[0]}`);
  }
  await page.close();
}

/** The story, sentence by sentence, to the closing station: in this window. */
async function tale(n) {
  const screen = SCREENS[n];
  const inBeats = screen.touch || screen.width < 480; // (as `isPhone` in Travelling.jsx: as narrow as a phone it is told as on one, with a mouse as well)
  const page = await open({ viewport: { width: screen.width, height: screen.height }, isMobile: !!screen.touch, hasTouch: !!screen.touch });
  let at = 'the story';
  page.on('pageerror', (e) => found.push(`${at}: ${e.message}`));
  try {
    const said = async (name) => {
      at = `${screen.name}: ${name}`;
      await page.waitForFunction((w) => document.querySelector(`[data-words="${w}"]`) && !document.querySelector('.is-hopping'), name);
      await page.waitForTimeout(6200);
      const box = await page.evaluate(() => {
        const r = document.querySelector('.trv-stage').getBoundingClientRect();
        return { top: r.top + 8, bottom: r.bottom - 8, left: r.left, right: r.right };
      });
      for (const what of await page.evaluate(measure, { ...box, least: screen.least, film: true })) found.push(`${at}: ${what}`);
      visited += 1;
    };
    const on = async () => {
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(300);
      await page.keyboard.press(' ');
    };
    await page.goto(base);
    await page.waitForSelector('.trv-film.shown[data-plays]');
    for (let k = 0; k < FORK; k += 1) {
      // (On a phone a place has beats, travelling/phone.js: all of them first, and each is measured as well.)
      if (k && inBeats) {
        for (let beat = 1; beat < PHONE[SCENES.story[k - 1] === 'onfilm' ? 'film' : SCENES.story[k - 1]].length; beat += 1) {
          await page.keyboard.press('ArrowDown');
          await said(`s:${k - 1}`);
        }
      }
      if (k) await on();
      // (At `wider` the first step is held once: the rooms nobody opened come forward.)
      if (!inBeats && k === SCENES.story.indexOf('wider') + 1) {
        await page.waitForTimeout(1500);
        await on();
      }
      await said(`s:${k}`);
    }
    await page.goto(`${base}${addressOf(QUESTIONS.length - 1, 0)}`);
    await page.waitForSelector('.trv-film.shown[data-plays]');
    await page.waitForTimeout(1500);
    // Back to all eight, and out by the ninth.
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    await page.keyboard.press(' ');
    await said(`s:${FORK}`);
    await page.locator('.trv-opens.path.yours').dispatchEvent('click');
    await page.waitForTimeout(300);
    await page.keyboard.press(' ');
    await said(`s:${CLOSING}`);
  } catch (e) {
    found.push(`${at}: ${e.message.split('\n')[0]}`);
  }
  await page.close();
}

/**
 * The recorded double swipe, replayed over the map: two units on, not one,
 * not three. The second comes in the middle of the hop, so the unit in
 * between was not landed on and leaves no card.
 * That is on the map. While the film is on its way, the same step again lands at once (README).
 */
async function flick(film) {
  const { recordings } = JSON.parse(readFileSync(new URL('./wheel-recordings.json', import.meta.url)));
  const page = await open({ viewport: SCREENS[1] }, film);
  page.on('pageerror', (e) => found.push(`flick: ${e.message}`));
  await page.goto(`${base}${addressOf(1, 0)}`);
  await page.waitForTimeout(1500);
  await page.evaluate(async (events) => {
    const t0 = performance.now();
    for (const [t, deltaX, deltaY] of events) {
      const wait = t - (performance.now() - t0);
      if (wait > 0) await new Promise((next) => setTimeout(next, wait));
      const event = new WheelEvent('wheel', { deltaX, deltaY, bubbles: true, cancelable: true });
      // As a browser does: the time of the input, however late it is handed over.
      Object.defineProperty(event, 'timeStamp', { value: t0 + t });
      document.querySelector('.trv-view').dispatchEvent(event);
    }
  }, recordings['double-swipe-right'].map(([t, x, y]) => [t, Math.abs(x), y]));
  await page.waitForTimeout(2500);
  const at = await page.evaluate(() => window.location.search);
  const cards = await page.locator('.trv-pile__hd').count();
  if (!addressOf(1, film ? 1 : 2).endsWith(at) || cards !== 1) found.push(`flick, ${film ? 'with' : 'without'} the film: a double swipe ends at ${at} with ${cards} cards`);
  await page.close();
}

// All of it, or one part: `desk` (the large windows, and the preview's), `beside` (the small
// ones, and no film), `phone` (with `swipe`, which also goes alone), `tale` (the story), `walk`.
const part = process.argv[2];
if (part === 'swipe') await swipe();
if (part === 'low') await Promise.all([visit(10), visit(10), tale(10)]); // (the owner's window alone)
if (!part || part === 'desk') await Promise.all([visit(0), visit(0), visit(1), visit(1), visit(9), visit(9), visit(10)]);
if (!part || part === 'beside') await Promise.all([visit(2), visit(3), visit(4), visit(8), narrow()]);
if (!part || part === 'phone') await Promise.all([visit(5), visit(6), visit(7), swipe()]);
// (Five at a time: with ten films starting at once some weren't there within half a minute.)
if (!part || part === 'tale') for (const some of [[0, 1, 2, 3, 5], [6, 7, 8, 9, 10]]) await Promise.all(some.map(tale));
if (part === 'beats') await Promise.all([5, 7].map(tale)); // (the story on a phone alone: travelling/phone.js)
// These two are about time: not while the others keep the machine busy.
if (!part || part === 'walk') await Promise.all([walk(), flick(true), flick(false)]);
await browser.close();
server.close();

found.sort().forEach((line) => console.log(`✗ ${line}`));
console.log(`[travelling-sweep] ${visited} places, ${found.length ? `${found.length} faults` : 'all good'}`);
process.exit(found.length ? 1 : 0);
