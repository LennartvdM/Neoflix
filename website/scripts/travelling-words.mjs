/**
 * travelling-words.mjs — follows the words through every step, in slow motion. The owner, of a phone, 2026-12-26: "copy text doesn't
 * fit well especially during the travels", and: "the travels are fast so you might miss them in storyboard". A picture every half
 * second did miss them. So here the clock of the page and everything that moves on it go at a quarter of their speed, and at every
 * frame of a step each line of words is measured:
 *
 *   cut     part of it is outside the window
 *   over    it lies over another line, or a button
 *   busy    what the film has behind it is not a plain wall: somebody stands in it
 *
 *   bash build.sh, serve dist/ at 4179, and:  node website/scripts/travelling-words.mjs [phone|wide] [--size 384x700] [--only 3,4] [--pictures <folder>]
 *
 * `--fresh`: from the opening on, as somebody comes in.
 * `--prove`: without the rule that has the words go in time (travelling.css), so it has to find something.
 *
 * A step is told as `from → to`: s:0 … s:15 the story, 0:0 … the questions (question:unit). `s:3 ‹ s:4` is the way back.
 */
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');

const flag = (name, or) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : process.argv[i + 1]; };
const phone = !process.argv.includes('wide');
const [W, H] = flag('size', phone ? '384x700' : '1440x900').split('x').map(Number);
const only = flag('only', null)?.split(',').map(Number);
const folder = flag('pictures', null);
if (folder) mkdirSync(folder, { recursive: true });
const URL_ = 'http://localhost:4179/travelling/';
const SLOW = 4;
const LONG = 0.15; // seconds: shorter than that nobody sees it
const AFTER = 1.2; // seconds that are followed once the new words are there
const MOST = 45; // seconds we wait for those (ours, not the film's)

/** The clock of the page, which can go slower from any moment on. */
const clock = () => {
  const real = { now: performance.now.bind(performance), date: Date.now.bind(Date), raf: window.requestAnimationFrame.bind(window), later: window.setTimeout.bind(window) };
  let [k, at, was] = [1, 0, 0]; // how much slower; since when; what it said then
  const now = () => was + (real.now() - at) / k;
  performance.now = now;
  const zero = real.date();
  Date.now = () => Math.round(zero + now());
  // Right after the film has drawn its picture can be read; a moment later it is empty.
  let drew = false;
  for (const name of ['drawElements', 'drawArrays', 'drawElementsInstanced']) {
    const own = WebGL2RenderingContext.prototype[name];
    WebGL2RenderingContext.prototype[name] = function draws(...all) { drew = true; return own.apply(this, all); };
  }
  window.requestAnimationFrame = (f) => real.raf(() => { drew = false; f(now()); if (drew) window.__look?.(); });
  window.setTimeout = (f, ms = 0, ...rest) => real.later(f, ms * k, ...rest);
  window.__slow = (to) => { [was, at] = [now(), real.now()]; k = to; };
};

/** On the page: writes down, frame by frame, what is wrong with the words. */
const watch = () => {
  const small = Object.assign(document.createElement('canvas'), { width: 48, height: 16 });
  const pen = small.getContext('2d', { willReadFrequently: true });
  const seen = (el) => { let o = 1; for (let x = el; x && x.nodeType === 1; x = x.parentElement) { const s = getComputedStyle(x); if (s.visibility === 'hidden') return 0; o *= Number(s.opacity); } return o; };
  const LINES = '.trv-words__tag,.trv-words__ask,.trv-words__h,.trv-words__turn,.trv-words__b,.trv-words__parts li,.trv-words__label,.trv-words__film,.trv-words__under,.trv-wayin__on span,.trv-wayin__skip,.trv-opens.path > span';
  const spread = (box) => {
    const film = document.querySelector('canvas.trv-film');
    if (!film) return 0;
    const f = film.getBoundingClientRect();
    const k = film.width / f.width;
    pen.fillStyle = '#e2e9f5'; // (where the film leaves the wall open)
    pen.fillRect(0, 0, 48, 16);
    try { pen.drawImage(film, (box.left - f.left) * k, (box.top - f.top) * k, box.width * k, box.height * k, 0, 0, 48, 16); } catch { return 0; }
    const d = pen.getImageData(0, 0, 48, 16).data;
    let [n, sum, sq] = [0, 0, 0];
    for (let i = 0; i < d.length; i += 4) { const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; n += 1; sum += l; sq += l * l; }
    return n ? Math.sqrt(Math.max(sq / n - (sum / n) ** 2, 0)) : 0;
  };
  window.__log = [];
  const from = performance.now();
  window.__look = () => {
    const t = (performance.now() - from) / 1000;
    const all = [...document.querySelectorAll(LINES)].map((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const [a, b] = [range.getBoundingClientRect(), el.getBoundingClientRect()];
      return { el, o: seen(el), box: a.width ? { left: Math.max(a.left, b.left - 400), right: a.right, top: a.top, bottom: a.bottom, width: a.width, height: a.height } : b, text: el.textContent.slice(0, 34) };
    }).filter((l) => l.o > 0.12 && l.box.width > 4 && l.box.height > 4);
    const row = { t, lines: all.length, bad: [] };
    all.forEach((l, i) => {
      const { box } = l;
      const cut = Math.max(-box.left, box.right - innerWidth, -box.top, box.bottom - innerHeight);
      const goes = innerWidth > innerHeight * 0.95 && l.el.closest('.gone'); // (what was said goes out of sight with its room there)
      if (cut > 1.5 && !goes) row.bad.push(['cut', l.text, Math.round(cut)]);
      for (const m of all.slice(i + 1)) {
        if (l.el.contains(m.el) || m.el.contains(l.el)) continue;
        const [w, h] = [Math.min(box.right, m.box.right) - Math.max(box.left, m.box.left), Math.min(box.bottom, m.box.bottom) - Math.max(box.top, m.box.top)];
        if (w > 3 && h > 3) row.bad.push(['over', `${l.text} × ${m.text}`, Math.round(Math.min(w, h))]);
      }
      if (l.el.matches('.trv-words__h')) { const under = getComputedStyle(l.el.closest('.trv-words__at'), '::before'); // (the ground they stand on: upright, and in the corridor)
        const ground = under.backgroundImage.startsWith('linear') ? 0.94 : Number(under.backgroundColor.match(/^rgba\(.*, ([\d.]+)\)$/)?.[1] ?? 0);
        const s = spread(box) * (1 - ground * Number(under.opacity)); row.most = Math.max(row.most || 0, s); if (s > 14) row.bad.push(['busy', l.text, Math.round(s)]); }
    });
    window.__log.push(row);
  };
};

const QUESTIONS = ['what-is-recorded', 'the-first-look', 'the-room', 'the-staffs-say', 'the-familys-say', 'kept-for', 'the-family-sees-it', 'what-changed'];
const STEPS = [
  ...Array.from({ length: 15 }, (_, s) => ({ name: `s:${s} → s:${s + 1}`, walk: s, key: 'ArrowDown' })).slice(0, 14),
  ...[3, 8, 12].map((s) => ({ name: `s:${s - 1} ‹ s:${s}`, walk: s, key: 'ArrowUp' })),
  { name: 's:4 → s:3 → s:4, quickly', walk: 4, turn: 'ArrowUp', key: 'ArrowDown' },
  { name: 's:8 → s:7 → s:8, quickly', walk: 8, turn: 'ArrowUp', key: 'ArrowDown' },
  { name: '0:0 → 1:0', q: 'what-is-recorded', key: 'ArrowDown' },
  { name: '2:0 → 2:1', q: 'the-room', key: 'ArrowRight' },
  { name: '7:0 → 7:1', q: 'what-changed', key: 'ArrowRight' },
  { name: '4:0 → 5:0', q: 'the-familys-say', key: 'ArrowDown' },
  { name: '3:0 → fork', q: 'the-staffs-say', key: 'Escape' },
  // 24 to 47: every question, from each unit to the next one.
  ...QUESTIONS.flatMap((q) => ['leiden', 'vienna', 'philadelphia'].map((unit) => ({ name: `${q} ${unit} →`, q, unit, key: 'ArrowRight' }))),
].map((s, n) => ({ ...s, n })).filter((s) => !only || only.includes(s.n));

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const told = [];
async function one(step) {
  const context = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: phone, isMobile: phone });
  await context.addInitScript(clock);
  const page = await context.newPage();
  const dev = await context.newCDPSession(page);
  await dev.send('Animation.enable');
  await page.goto(step.q ? `${URL_}?q=${step.q}&unit=${step.unit || 'leiden'}` : `${URL_}?at=questions`);
  await page.waitForSelector('.trv-film[data-plays]', { timeout: 60000 });
  await page.waitForTimeout(2500);
  // From the fork back to where the step begins: back is quick, who comes back is there at once.
  for (let s = 14; !step.q && s > step.walk; s -= 1) { await page.keyboard.press('ArrowUp'); await page.waitForTimeout(700); }
  await page.waitForTimeout(1500);
  await page.waitForFunction(() => document.querySelector('.trv-words.said:not(.gone)'), null, { timeout: 40000 }); // (there: how long that takes depends on the machine)
  await page.waitForTimeout(1500);
  await page.evaluate((k) => window.__slow(k), SLOW);
  await dev.send('Animation.setPlaybackRate', { playbackRate: 1 / SLOW });
  if (process.argv.includes('--prove')) await page.evaluate(() => [...document.styleSheets].forEach((sheet) => { try { [...sheet.cssRules].forEach((rule, i) => rule.selectorText === '.upright .trv-words.gone' && (sheet.deleteRule(i), sheet.insertRule('.x{}', i))); } catch { /* not ours */ } }));
  await page.evaluate(watch);
  if (step.turn) { await page.keyboard.press(step.turn); await page.waitForTimeout(700 * SLOW); }
  await page.keyboard.press(step.key);
  const begun = Date.now();
  let there = 0;
  for (let i = 0; Date.now() - begun < MOST * 1000 && (!there || Date.now() - there < AFTER * SLOW * 1000); i += 1) {
    await page.waitForTimeout(folder ? 400 : 250);
    if (folder) await page.screenshot({ path: `${folder}/${String(step.n).padStart(2, '0')}-${String(i).padStart(3, '0')}.png` });
    // Of the place we go to, not of the one we leave.
    if (!there && Date.now() - begun > 1200 && await page.evaluate(() => !!document.querySelector('.trv-words.said:not(.gone)'))) there = Date.now();
  }
  const log = await page.evaluate(() => { window.__look = null; return window.__log; });
  await context.close();
  report(step, log);
}
function report(step, log) {
  const runs = new Map();
  log.forEach(({ t, bad }, i) => {
    const next = log[i + 1]?.t ?? t;
    for (const [what, who, much] of bad) {
      const r = runs.get(what + who) || { what, who, from: t, lasts: 0, much: 0 };
      Object.assign(r, { lasts: r.lasts + next - t, much: Math.max(r.much, much) });
      runs.set(what + who, r);
    }
  });
  if (!log.length) runs.set('0', { what: 'still', who: 'the new words are there and the film has not moved yet', from: 0, lasts: 1, much: 0 });
  const wrong = [...runs.values()].filter((r) => r.lasts >= LONG);
  const empty = log.reduce((sum, { t, lines }, i) => sum + (lines <= 1 ? (log[i + 1]?.t ?? t) - t : 0), 0); // (only the way past is there)
  told.push({ n: step.n, out: `${wrong.length ? '✗' : ' '} ${step.name.padEnd(34)} ${String(log.length).padStart(4)} frames, behind them ${Math.round(Math.max(0, ...log.map((r) => r.most || 0)))}, without words ${empty.toFixed(1)} s${wrong.map((r) => `\n     ${r.what} ${r.much}, ${r.lasts.toFixed(1)} s from ${r.from.toFixed(1)}: ${r.who}`).join('')}`, wrong: wrong.length });
}
/**
 * `--fresh`: as somebody comes in. Opened at the beginning, and pressed on: as soon as there is something to read, or after a while (`patient`).
 * At its own speed (on this machine that is slow, like a phone), one step after the other. All the other steps begin at the fork, where the
 * film has long been there: they were all good while the very first walk, from the opening, had its words over it from beginning to end.
 */
async function fresh(patient, row) {
  const context = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: phone, isMobile: phone });
  await context.addInitScript(clock);
  const page = await context.newPage();
  await page.goto(URL_);
  for (let s = 0; s < WALK; s += 1) {
    await page.waitForFunction((at) => document.querySelector('.trv-words.said:not(.gone)') && (at === 0 || document.querySelector('.trv-words.said:not(.gone)').dataset.words === `s:${at}`), s, { timeout: 60000 });
    await page.waitForTimeout(patient ? 3500 : 250);
    await page.evaluate(watch);
    // (Pressed while they still come down, it only lands them: then once more.)
    for (let i = 0; i < 8; i += 1) {
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(500);
      if (await page.evaluate((at) => [...document.querySelectorAll('[data-words]')].some((w) => w.dataset.words === `s:${at + 1}`), s)) break;
    }
    await page.waitForFunction((at) => document.querySelector('.trv-words.said:not(.gone)')?.dataset.words === `s:${at + 1}`, s, { timeout: 60000 });
    await page.waitForTimeout(900);
    report({ n: row + s, name: `fresh, ${patient ? 'after a while' : 'at once'}: s:${s} → s:${s + 1}` }, await page.evaluate(() => { window.__look = null; return window.__log; }));
  }
  await context.close();
}
const WALK = Number(flag('walk', 5));
if (process.argv.includes('--fresh')) {
  const goes = (patient, row) => fresh(patient, row).catch((e) => told.push({ n: row + WALK, out: `✗ fresh: ${e.message.split('\n')[0]}`, wrong: 1 }));
  if (W < 600) await Promise.all([goes(false, 0), goes(true, 20)]);
  else for (const patient of [false, true]) await goes(patient, patient ? 20 : 0); // (two large ones at once are more than this machine can do)
}
const queue = process.argv.includes('--fresh') ? [] : [...STEPS];
await Promise.all([0, 1, 2].map(async () => { while (queue.length) { const step = queue.shift(); try { await one(step); } catch (e) { told.push({ n: step.n, out: `✗ ${step.name}: ${e.message.split('\n')[0]}`, wrong: 1 }); } } }));
await browser.close();
told.sort((a, b) => a.n - b.n).forEach((r) => console.log(r.out));
const bad = told.filter((r) => r.wrong).length;
console.log(`[travelling-words] ${W}x${H}, ${told.length} steps: ${bad ? `${bad} with something wrong` : 'all good'}`);
process.exit(bad ? 1 : 0);
