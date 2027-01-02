/**
 * film-strip.mjs — looks at the film without the site: draws moments of
 * a scene (or of the passage from one to the next) on the stage's own
 * grey, as one contact sheet.
 *
 *   node scripts/film-strip.mjs <out.png> <scene[:unit]>[@seconds] ... [--at 0,0.5,1,…] [--cols 4] [--size 640x400] [--upright] [--thrift] [--bare]
 *
 *   node scripts/film-strip.mjs a.png moment beside@3 --at 0,1,2,3,3.5,4,5,6
 *       opens on `moment`, goes to `beside` at second 3
 *
 * `beside@3!` comes back to it from the other side: already arrived.
 * `shown@3~` skips there, as by a link (stage.js, `SKIP`).
 * `shown:0=` as the first: opened by its address, as the page does it (nobody comes from anywhere).
 * `--thrift`: as on a machine that cannot keep up (film/pace.js). Take `--step 0.034` with it.
 * `--bare`: as on one that cannot do that either (pace.js, 3): no shadows, no line round things.
 * `--plain`: no seconds written in the pictures. And an `<out>` that ends in .webp is written as one (scripts/travelling-stills.mjs).
 * `--degree 0`: what is on film in another degree of colour (film/palette.js, `DEGREE`), to compare.
 * `--pale`: what is on film in the colours of all the rest, as beside a text (film/footage.js, `colours`).
 * `--upright`: as in an upright window, the film at the top (try --size 192x370).
 * `--point fork:3@16,fork:-1@19`: the visitor points at the fourth thing there from second 16 on, and at none from 19.
 * `--rewind 13@3`: from second 3 on the story is run back, from its 13th place (film/rewind.js; 0 is the first). Take `--step 0.05` with it.
 * `--quick`: with a `--step`, what lies in between is played and not drawn.
 * `--over 220x195@14,-1x0@16`: the pointer is there in the picture from second 14 on, and nowhere from 16 (film/notice.js). Take `--step 0.05` with it.
 * `--step 0.08`: draws what lies between two pictures as well, that finely: for a scene that keeps count of its own time.
 * Real footage that moves (broll.js) is wound to the second it should be at, for every picture: on the film's clock, not the machine's.
 * `--from 5 --to 12 --every 0.1`: instead of `--at`, all of that stretch.
 * Units are 0 Leiden, 1 Vienna, 2 Philadelphia, 3 Melbourne. An `@` step
 * with the same scene and another unit is a step round the question.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, other) => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? other : args.splice(i, 2)[1];
};
const [from, to, every] = [Number(opt('from', 0)), Number(opt('to', 0)), Number(opt('every', 0.1))];
const given = opt('at', '0,0.6,1.2,1.8,2.4,3,3.6,4.2,5,6,7.5,9').split(',').map(Number);
const at = to ? Array.from({ length: Math.round((to - from) / every) + 1 }, (_, i) => +(from + i * every).toFixed(3)) : given;
const cols = Number(opt('cols', 4));
const [w, h] = opt('size', '640x400').split('x').map(Number);
const step = Number(opt('step', 0));
const quick = args.includes('--quick') && args.splice(args.indexOf('--quick'), 1);
const points = opt('point', '').split(',').filter(Boolean).map((one) => { const [, name, n, sec] = one.match(/^(\w+):(-?\d+)@([\d.]+)$/); return { name, n: Number(n), at: Number(sec) }; });
const overs = opt('over', '').split(',').filter(Boolean).map((one) => { const [, x, y, sec] = one.match(/^(-?\d+)x(-?\d+)@([\d.]+)$/); return { point: [Number(x), Number(y)], at: Number(sec) }; });
const degree = opt('degree', '');
const back = opt('rewind', '').split('@').filter(Boolean).map(Number);
const swap = opt('swap', '').split('|'); // --swap "spectacles.js|WORN = 1|WORN = 3": one thing otherwise in one file, to compare
const thrift = args.includes('--thrift') && args.splice(args.indexOf('--thrift'), 1);
const bare = args.includes('--bare') && args.splice(args.indexOf('--bare'), 1);
const upright = args.includes('--upright') && args.splice(args.indexOf('--upright'), 1);
const plain = args.includes('--plain') && args.splice(args.indexOf('--plain'), 1);
const pale = args.includes('--pale') && args.splice(args.indexOf('--pale'), 1);
const [out, ...steps] = args;
const plan = steps.map((s) => {
  const end = s.endsWith('!') ? 'end' : s.endsWith('=') ? 'here' : s.endsWith('~') ? 'skip' : 'start';
  const [what, sec = '0'] = s.replace(/[!=~]$/, '').split('@');
  const [name, unit = '0'] = what.split(':');
  return { name, unit: Number(unit), at: Number(sec), end };
});
const names = [...new Set(plan.map((p) => p.name))];
const result = await build({
  stdin: {
    contents: `import { DefaultLoadingManager } from 'three';
      import { makeStage } from './travelling/film/stage.js';
      import { colours } from './travelling/film/footage.js';
      import { arrange } from './travelling/captions.js';
      import { shapeStage } from './travelling/world.js';
      ${names.map((n, i) => `import s${i} from './travelling/film/scenes/${n}.js';`).join('\n')}
      const SCENES = { ${names.map((n, i) => `${JSON.stringify(n)}: s${i}`).join(', ')} };
      const canvas = document.createElement('canvas');
      const stage = makeStage(canvas, SCENES, { shadows: 1024 });
stage.size(${w}, ${h}, 1); stage.thrift(${!!thrift || !!bare}); if (${!!bare}) stage.shadows(false); if (${!!pale}) colours(false);
      // Upright: every place as the page frames it on a phone (captions.js).
      const k = ${upright ? `shapeStage(${w}, ${h})` : 0};
      const frame = (p) => { if (!k) return; const { x, y, tall } = arrange(p.name, p.unit).film; stage.look({ x: x * k, y: y * k, tall: tall * k }); };
      // Photographs in it (broll.js) are fetched when they are to be seen: then the same moment once more.
      let loading = 0; DefaultLoadingManager.itemStart = ((was) => (u) => { loading += 1; was(u); })(DefaultLoadingManager.itemStart); DefaultLoadingManager.itemEnd = ((was) => (u) => { loading -= 1; was(u); })(DefaultLoadingManager.itemEnd);
      // What moves plays by itself, in real time: here it is wound to where it should be, and handed over.
      HTMLMediaElement.prototype.play = () => Promise.resolve();
      const wind = async () => {
        const moves = []; stage.world().traverse((o) => o.userData.clip?.video && moves.push(o.userData.clip));
        let any = false;
        for (const c of moves) {
          const { video } = c;
          for (let i = 0; (video.readyState < 2 || !c.texture()) && i < 100; i += 1) await new Promise((r) => setTimeout(r, 30));
          const second = Math.min(Math.max(c.second, 0), video.duration - 0.02);
          if (!(c.second > -0.3 && c.second < video.duration + 1) || Math.abs(video.currentTime - second) < 0.005) continue;
          await new Promise((r) => { video.addEventListener('seeked', r, { once: true }); video.currentTime = second; setTimeout(r, 1500); });
          any = true;
          if (c.texture()) c.texture().needsUpdate = true;
        }
        return any;
      };
      window.shoot = async (plan, times, points) => {
        const sheet = document.getElementById('sheet'); const c = sheet.getContext('2d');
        let next = 0; const took = []; const renders = stage.renderer.render.bind(stage.renderer);
        // Draws the steps in between too, coarsely, as the site would.
        const all = [...new Set([...times, ...plan.map((p) => p.at), ...points.map((p) => p.at)${step ? `, ...Array.from({ length: Math.ceil((Math.max(...times) - plan.at(-1).at + 1) / ${step}) }, (_, i) => +(plan.at(-1).at - 1 + i * ${step}).toFixed(3))` : ''}])].sort((a, b) => a - b).filter((t) => t >= plan[0].at && t <= Math.max(...times));
        let pointed = 0;
        for (const t of all) {
          while (next < plan.length && plan[next].at <= t) { if (next) stage.draw(plan[next].at); frame(plan[next]); stage.go(plan[next].name, plan[next].unit, plan[next].at, plan[next].end); next += 1; }
          while (pointed < points.length && points[pointed].at <= t) { stage.picks(points[pointed].name, points[pointed].n); pointed += 1; }
          const over = ${JSON.stringify(overs)}.filter((o) => o.at <= t).pop(); stage.points(over && over.point[0] >= 0 ? over.point : null);
          if (${back.length ? `t >= ${back[1] ?? 0} && !window.runs` : false}) { const [x, y, tall] = [${w * 0.58}, ${h * 0.5}, ${h * 0.9}]; window.runs = t + stage.rewinds(${back[0]}, t, { x, y, tall }); stage.look({ x, y, tall }); }
          if (window.runs && t >= window.runs) { window.runs = Infinity; stage.go(plan[0].name, 0, t, 'anew'); }
          ${quick ? 'stage.renderer.render = all.indexOf(t) < 3 || times.some((one) => one >= t && one - t < 0.15) ? renders : () => {};' : ''} const t0 = performance.now(); stage.draw(t); took.push(performance.now() - t0);
          if (await wind()) stage.draw(t);
          const n = times.indexOf(t); if (n < 0) continue;
          for (let i = 0; loading > 0 && i < 40; i += 1) { await new Promise((r) => setTimeout(r, 50)); if (!loading) stage.draw(t); }
          const x = (n % ${cols}) * ${w}, y = Math.floor(n / ${cols}) * ${h};
          const g = c.createRadialGradient(x + ${w * 0.6}, y + ${h * 0.1}, 0, x + ${w * 0.5}, y + ${h * 0.5}, ${w * 0.8}); g.addColorStop(0, '#eef4fc'); g.addColorStop(1, '#d0ddec');
          c.fillStyle = g; c.fillRect(x, y, ${w}, ${h}); c.drawImage(canvas, x, y);
          if (${!plain}) { c.fillStyle = '#55597a'; c.font = '13px sans-serif'; c.fillText(t.toFixed(2) + ' s', x + 10, y + 20); }
        }
        return { calls: stage.renderer.info.render.calls, triangles: stage.renderer.info.render.triangles, ms: Math.round(took.reduce((a, b) => a + b, 0) / took.length) };
      };`,
    resolveDir: site,
  },
  bundle: true,
  define: { 'import.meta.env.BASE_URL': '"/"' },
  write: false,
  plugins: swap[0] ? [{ name: 'swap', setup: (b) => b.onLoad({ filter: new RegExp(`${swap[0].replace('.', '\\.')}$`) }, ({ path }) => ({ loader: 'js', contents: readFileSync(path, 'utf8').replace(swap[1], swap[2]) })) }] : degree ? [{ name: 'degree', setup: (b) => b.onLoad({ filter: /film\/palette\.js$/ }, ({ path }) => ({ loader: 'js', contents: readFileSync(path, 'utf8').replace(/DEGREE = \d/, `DEGREE = ${degree}`) })) }] : [],
  format: 'iife',
  target: 'es2022',
});
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: cols * w, height: Math.ceil(at.length / cols) * h } });
const wrong = [];
page.on('pageerror', (e) => wrong.push(e.message));
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text()) && wrong.push(m.text().slice(0, 600)));
await page.route('http://film.test/**', (r) => { const file = resolve(site, 'public', new URL(r.request().url()).pathname.slice(1)); const part = r.request().headers().range?.match(/bytes=(\d+)-(\d*)/);
  if (part && existsSync(file)) { const all = readFileSync(file); const [a, b] = [Number(part[1]), Number(part[2] || all.length - 1)]; return r.fulfill({ status: 206, headers: { 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'content-range': `bytes ${a}-${b}/${all.length}` }, body: all.subarray(a, b + 1) }); }
  return existsSync(file) && file !== resolve(site, 'public') ? r.fulfill({ path: file }) : r.fulfill({ contentType: 'text/html', body: '' }); });
await page.goto('http://film.test/');
await page.setContent(`<body style="margin:0"><canvas id="sheet" width="${cols * w}" height="${Math.ceil(at.length / cols) * h}"></canvas></body>`);
await page.addScriptTag({ content: result.outputFiles[0].text });
const info = await page.evaluate(([p, t, o]) => window.shoot(p, t, o), [plan, at, points]);
if (out.endsWith('.webp')) writeFileSync(out, Buffer.from((await page.evaluate(() => document.getElementById('sheet').toDataURL('image/webp', 0.86))).split(',')[1], 'base64'));
else await page.locator('#sheet').screenshot({ path: out });
await browser.close();
console.log(out, info, wrong.length ? `\n✗ ${[...new Set(wrong)].join('\n✗ ')}` : 'no errors');
process.exit(wrong.length ? 1 : 0);
