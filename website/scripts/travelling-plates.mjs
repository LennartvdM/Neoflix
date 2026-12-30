/**
 * travelling-plates.mjs — the story on three plates: photographs of the site itself, not of the film.
 *
 *   bash build.sh && node website/scripts/travelling-plates.mjs <folder> [place …]      (only those are photographed again; `page` none)
 *
 * The storyboard (travelling-storyboard.mjs) has the film's bare pictures with the words beside them, and that is not what one
 * sees (the owner, 2026-12-30: "the initial story boards didn't match the site at all. Give the story in 3 plates"). Here the
 * built page is walked through from the first place to the last with the arrow key, on a clock of its own, and every place is
 * photographed when both voices stand in the picture; under it three moments of the same visit (film/storyboard.js says what
 * one sees there). Ask for `plan` together with `peer`: whoever waits at the desk goes for coffee, and then everything after it is
 * later. Into <folder>: plate-1.jpg to -3.jpg.
 */
import { createRequire } from 'node:module';
import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync, copyFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { QUESTIONS, STORY, UNITS } from '../travelling/places.js';
import { BOARD } from '../travelling/film/storyboard.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = resolve(site, '../dist');
const [folder, ...only] = process.argv.slice(2);
if (!folder) { console.error('where to? node scripts/travelling-plates.mjs <folder> [place …]'); process.exit(1); }
const dir = resolve(folder);
mkdirSync(join(dir, 'shots'), { recursive: true });
const WINDOW = { width: Number(process.env.W) || 1185, height: Number(process.env.H) || 860 };

/** Per place: when both voices stand there (in seconds from the step), and the three moments under it. */
const PLATES = {
  moment: [11.9, 4.6, 9.9, 14.9], beside: [11.6, 2.7, 12.8, 18.4], offer: [12, 1.8, 10.1, 15.7], rounds: [8.7, 1.8, 2.7, 5.9],
  onfilm: [21, 3.6, 9, 13.5], desk: [12.5, 1.8, 6.3, 21.5], notes: [10.5, 1.8, 12.9, 22], peer: [10.4, 2.7, 7.8, 16.2],
  plan: [14, 6.3, 18, 21], together: [11.4, 4.5, 14.2, 19.8], packet: [10.6, 0.9, 6.4, 7.8], wider: [11, 4.5, 26, 36],
  teach: [10.5, 4.5, 11, 32], units: [13, 4.5, 8.6, 11.4], fork: [11.5, 2.7, 4.5, 5.4], yours: [11, 2.7, 13.3, 20.3],
};
/** What one sees where the photograph is of another moment than the storyboard's (the first place starts by itself, a little before we have the clock). */
const SAYS = { rounds: ['The doctor walks on. What the camera sees floats ahead, as a picture.', 'We go in through the back of the doctor’s head, into that picture.', 'Down the corridor, past the portraits on the wall.'], moment: ['The pale one wants to see it too, and bends down for it. No.', 'On their toes, then. No.', 'The pale one looks at us. The monitor shows the airway, not what the hands do.'] };
/** Since when all of a unit's answer is in the picture. */
const ANSWERED = [18, 14, 18, 10]; // (look at what comes out: what a camera saw while nothing was drawn is black)
/** Not places of the story, but where it leads: a question with its four answers, and the page it ends on. */
const cellOf = (q, u) => QUESTIONS[q].cells[u].h;
const BESIDE = [
  { after: 'fork', scene: 'question', tag: 'Say you ask the first one', small: UNITS.slice(1).map((u, k) => ({ says: `${u.name ?? u.city}: “${cellOf(0, k + 1)}”` })) },
  { after: 'yours', scene: 'reads', tag: 'And from there, the text', small: [{ says: 'The film stays beside it as you read on.' }, { says: 'Small drawings go along with the text.' }, { says: 'All pages together: the contents.' }] },
];
const sceneOf = (id) => (id === 'film' ? 'onfilm' : id);
const places = STORY.map((p, i) => {
  const scene = sceneOf(p.id);
  const says = Object.fromEntries([...(BOARD[scene].way ?? []), BOARD[scene].at, ...(BOARD[scene].then ?? [])]);
  const [main, ...small] = PLATES[scene];
  small.forEach((s) => { if (!SAYS[scene] && !says[s]) { console.error(`${scene}: nothing is said in film/storyboard.js about second ${s}`); process.exit(1); } });
  return { ...p, n: i + 1, scene, main, small: small.map((s, k) => ({ s, says: SAYS[scene]?.[k] ?? says[s] })) };
});

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2' };
const server = createServer((req, res) => {
  let file = join(DIST, decodeURIComponent(req.url.split('?')[0]));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) return res.writeHead(404).end();
  const type = TYPES[extname(file)] || 'application/octet-stream';
  const size = statSync(file).size;
  const part = /bytes=(\d+)-(\d*)/.exec(req.headers.range || '');
  if (!part) { res.writeHead(200, { 'content-type': type, 'accept-ranges': 'bytes', 'content-length': size }); return createReadStream(file).pipe(res); }
  const [a, b] = [+part[1], part[2] ? +part[2] : size - 1];
  res.writeHead(206, { 'content-type': type, 'accept-ranges': 'bytes', 'content-range': `bytes ${a}-${b}/${size}`, 'content-length': b - a + 1 });
  return createReadStream(file, { start: a, end: b }).pipe(res);
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

/** A page with a clock of its own; what comes back lets it run for so many seconds. */
async function clocked(page) {
  // The page's own clock (as in travelling-strip.mjs): only what is photographed is drawn.
  await page.addInitScript(() => {
    window.__draw = true;
    for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
      const f = WebGL2RenderingContext.prototype[k];
      WebGL2RenderingContext.prototype[k] = function (...a) { if (window.__draw) return f.apply(this, a); };
    }
    let [v, due, id] = [0, [], 1];
    const raf = requestAnimationFrame.bind(window);
    window.__until = 1e9;
    const beat = () => {
      raf(beat);
      for (let i = 0; i < (window.__draw ? 1 : 30); i++) {
        if (v >= window.__until) return;
        v = Math.min(v + 28, window.__until);
        window.__v = v;
        window.__draw = window.__until > 1e8 || (v >= window.__until - 170 && window.__shoot);
        const all = due; due = [];
        all.forEach(([, f]) => f(v));
      }
    };
    raf(beat);
    performance.now = () => v;
    window.requestAnimationFrame = (f) => { due.push([++id, f]); return id; };
    window.cancelAnimationFrame = (n) => { due = due.filter(([i]) => i !== n); };
  });
  return async (seconds, shoot) => {
    await page.evaluate(([ms, s]) => { window.__shoot = s; window.__draw = false; window.__until = window.__v + ms; }, [seconds * 1000, shoot]);
    await page.waitForFunction(() => window.__v >= window.__until, null, { polling: 30 });
  };
}

const wanted = only.includes('page') ? [] : places.filter(({ id, scene }) => !only.length || only.includes(id) || only.includes(scene));
if (wanted.length) {
  const page = await browser.newPage({ viewport: WINDOW, deviceScaleFactor: 1.5 });
  page.setDefaultTimeout(120000);
  page.on('pageerror', (e) => console.error('ERR', e.message));
  const to = await clocked(page);
  // From the place before the first one asked for, so that several of these can run side by side.
  const first = Math.max(0, wanted[0].n - 2);
  await page.goto(`http://127.0.0.1:${server.address().port}/travelling/${first ? `?at=${places[first].id}` : ''}`);
  await page.waitForSelector('.trv-film.shown[data-plays]');
  await page.waitForTimeout(1500);
  const last = Math.max(...wanted.map(({ n }) => n));
  for (const place of places.slice(first, last)) {
    if (place.n > first + 1) {
      // From the wall the next step is the first question; the last place is behind the ninth room.
      if (place.id === 'yours') await page.getByText('How do we start?').first().click({ force: true });
      else await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(60);
    }
    let was = 0;
    if (wanted.includes(place)) {
      const all = [{ s: place.main, name: 'main' }, ...place.small.map(({ s }, k) => ({ s, name: k + 1 }))].sort((a, b) => a.s - b.s);
      for (const { s, name } of all) {
        await to(Math.max(0.001, s - was), true);
        was = s;
        await page.waitForTimeout(1600); // (what CSS moves goes by the real clock)
        await page.screenshot({ path: join(dir, `shots/${place.scene}-${name}.png`) });
      }
      console.log(`${place.n} ${place.scene}`);
    }
    await to(Math.max(1, 26 - was), false);
    await page.waitForTimeout(700);
  }
  await page.close();
}

// ── what is beside the story ──
const asked = (scene) => !only.length || only.includes(scene);
const shoot = (page, name) => page.screenshot({ path: join(dir, `shots/${name}.png`) });
const base = `http://127.0.0.1:${server.address().port}`;
const open = async (address, wait) => {
  const page = await browser.newPage({ viewport: WINDOW, deviceScaleFactor: 1.5 });
  await page.goto(`${base}${address}`, { timeout: 120000 });
  await page.waitForTimeout(wait);
  return page;
};
if (asked('question')) {
  await Promise.all(UNITS.map(async ({ slug }, u) => {
    const page = await browser.newPage({ viewport: WINDOW, deviceScaleFactor: 1.5 });
    page.setDefaultTimeout(200000);
    const to = await clocked(page);
    await page.goto(`${base}/travelling/?q=${QUESTIONS[0].slug}&unit=${slug}`);
    await page.waitForSelector('.trv-film.shown[data-plays]');
    let was = 0;
    const tries = process.env.TRY?.split(',').map(Number) ?? [ANSWERED[u]];
    for (const at of tries) {
      await to(at - was, true);
      was = at;
      await page.waitForTimeout(1600);
      await shoot(page, tries.length > 1 ? `try-${u}-${at}` : `question-${u || 'main'}`);
    }
    await page.close();
  }));
}
if (asked('reads')) {
  const [page, all] = await Promise.all([open('/questions/how-to-begin', 20000), open('/questions', 15000)]);
  await shoot(all, 'reads-3');
  await shoot(page, 'reads-main');
  for (const [k, part] of [0.3, 0.6].entries()) {
    await page.evaluate((x) => { const o = document.querySelector('.trv-pg__scroll'); o.scrollTop = (o.scrollHeight - o.clientHeight) * x; }, part);
    await page.waitForTimeout(5000);
    await shoot(page, `reads-${k + 1}`);
  }
}

// ── the plates ──
const cells = places.flatMap((p) => [p, ...BESIDE.filter(({ after }) => after === p.id)]);
const cut = [[0, 6], [6, 12], [12, 18]];
for (const f of ['space-grotesk-latin', 'inter-latin', 'inter-latin-ext']) {
  const from = ['public/fonts', 'shared/fonts'].map((d) => join(site, d, `${f}.woff2`)).find(existsSync);
  if (from) copyFileSync(from, join(dir, `${f}.woff2`));
}
const cell = ({ n, tag, scene, small }) => `<section><h2>${n ? `<b>${n}</b>` : ''}${tag}</h2><img src="shots/${scene}-main.png">
<div class="s">${small.map(({ says }, k) => `<figure><img src="shots/${scene}-${k + 1}.png"><figcaption>${says}</figcaption></figure>`).join('')}</div></section>`;
for (const [i, [a, b]] of cut.entries()) {
  if (only.length && !only.includes('page')) break;
  const page = await browser.newPage({ viewport: { width: 2400, height: 1200 }, deviceScaleFactor: 1.5 });
  const file = join(dir, `plate-${i + 1}.html`);
  writeFileSync(file, `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:SG;src:url(space-grotesk-latin.woff2);font-weight:300 700}@font-face{font-family:IN;src:url(inter-latin.woff2);font-weight:300 700}
*{box-sizing:border-box;margin:0}body{width:2400px;padding:44px;background:#fff;color:#14145a;font:400 17px/1.35 IN,sans-serif}
header{display:flex;justify-content:space-between;font:600 24px SG;margin-bottom:28px}header span{font-weight:400;color:#4a5080}
main{display:grid;grid-template-columns:repeat(3,1fr);gap:44px 36px}h2{font:600 24px SG;margin-bottom:12px}h2 b{color:#3b5bdb;margin-right:12px}
img{display:block;width:100%;border-radius:10px;outline:1px solid #ccd6f2}.s{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:14px}.s img{border-radius:6px}figcaption{margin-top:7px;color:#3a4170}</style>
<header>Neoflix: the story, as it is on the site<span>Plate ${i + 1} of 3</span></header><main>${cells.slice(a, b).map(cell).join('')}</main>`);
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(dir, `plate-${i + 1}.jpg`), type: 'jpeg', quality: 88, fullPage: true });
  await page.close();
}
await browser.close();
server.close();
