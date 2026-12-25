/**
 * travelling-weight.mjs — what a frame of the film costs, everywhere: draw calls and
 * triangles of all its passes together (shadows, the picture in the picture, the sheet
 * at the end), and how much of that is the line round everybody (film/outline.js).
 *
 *   node scripts/travelling-weight.mjs [scene[:unit] …] [--top 12] [--what 15] [--thrift] [--bare]
 *
 * --thrift: as on a machine that cannot keep up (film/pace.js).
 * --bare: as on one that cannot do that either: no shadows, no line round things.
 * --what: which shapes it goes to, at that heaviest moment (one frame, all passes).
 * Without a scene: all of them, also on the way there. It tells the heaviest moment of each,
 * the heaviest first. Counts, not milliseconds: those say nothing here, without a graphics card.
 */
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const i = args.indexOf('--top');
const top = i < 0 ? 12 : Number(args.splice(i, 2)[1]);
const thrift = args.includes('--thrift') && !!args.splice(args.indexOf('--thrift'), 1);
const bare = args.includes('--bare') && !!args.splice(args.indexOf('--bare'), 1);
const j = args.indexOf('--what');
const what = j < 0 ? 0 : Number(args.splice(j, 2)[1]);
const STORY = ['moment', 'beside', 'offer', 'rounds', 'onfilm', 'desk', 'notes', 'peer', 'plan', 'together', 'packet', 'wider', 'teach', 'units', 'fork'];
const ASKED = ['recorded', 'firstlook', 'room', 'staff', 'family', 'kept', 'shown', 'changed'];
const every = [...STORY, ...ASKED.flatMap((s) => [0, 1, 2, 3].map((u) => `${s}:${u}`)), 'yours'];
const plan = (args.length ? args : every).map((s) => s.split(':')).map(([name, unit = '0']) => ({ name, unit: Number(unit) }));
const names = [...new Set(plan.map((p) => p.name))];
const code = await build({
  stdin: {
    contents: `import { makeStage } from './travelling/film/stage.js';
      import { LINE } from './travelling/film/outline.js';
      ${names.map((n, k) => `import s${k} from './travelling/film/scenes/${n}.js';`).join('\n')}
      const stage = makeStage(document.createElement('canvas'), { ${names.map((n, k) => `${JSON.stringify(n)}: s${k}`).join(', ')} }, { shadows: 256 });
      stage.size(96, 62, 1); if (${thrift || bare}) stage.thrift(true); if (${bare}) stage.shadows(false);
      const { info } = stage.renderer; info.autoReset = false;
      const wide = LINE.wide;
      const count = (t, on) => { LINE.wide = on ? wide : 0; info.reset(); stage.draw(t); return { calls: info.render.calls, triangles: info.render.triangles }; };
      const draws = stage.renderer.renderBufferDirect;
      window.shapes = ({ name, unit, s }, n) => {
        const sum = {};
        stage.go(name, unit, 1e4 + s, 'start');
        [0.05, 0.034, 0.017].forEach((d) => stage.draw(1e4 + 2 * s - d));
        stage.renderer.renderBufferDirect = (cam, sc, geo, mat, o, group) => {
          const { type, parameters: q = {} } = geo;
          const each = (geo.index || geo.attributes.position).count / 3;
          let up = o; while (up && !up.name) up = up.parent;
          const key = [type, Object.values(q).filter((v) => typeof v === 'number').slice(0, 5).map((v) => +v.toFixed(3)).join('/'), up?.name || '', each].join(' ');
          const it = (sum[key] ||= { each, draws: 0, all: 0 });
          it.draws += 1; it.all += each * (o.isInstancedMesh ? o.count : 1);
          draws(cam, sc, geo, mat, o, group);
        };
        stage.draw(1e4 + 2 * s);
        stage.renderer.renderBufferDirect = draws;
        return Object.entries(sum).sort((a, b) => b[1].all - a[1].all).slice(0, n);
      };
      window.weigh = (plan) => { let t = 0; return plan.map(({ name, unit }) => {
        stage.go(name, unit, t, 'start');
        const from = t; const seen = [];
        for (const s of [0.6, 1.5, 3, 6, 10, 16]) { t = from + s; [0.05, 0.034, 0.017].forEach((d) => stage.draw(t - d));
          // Four recordings at once take turns (film/headcam.js): two frames in a row, and of those the middle.
          const [a, b, c, d] = [count(t, true), count(t + 0.016, true), count(t + 0.033, false), count(t + 0.05, false)];
          const mid = (x, y) => ({ calls: Math.round((x.calls + y.calls) / 2), triangles: (x.triangles + y.triangles) / 2 });
          seen.push({ s, all: mid(a, b), bare: mid(c, d) }); }
        t += 0.1;
        return { name, unit, seen };
      }); };`,
    resolveDir: site,
  },
  bundle: true,
  define: { 'import.meta.env.BASE_URL': '"/"' },
  write: false,
  format: 'iife',
  target: 'es2022',
});
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
await page.route('http://film.test/**', (r) => r.fulfill({ body: '' }));
await page.goto('http://film.test/');
await page.addScriptTag({ content: code.outputFiles[0].text });
const found = await page.evaluate((p) => window.weigh(p), plan);
const heaviest = found.map(({ name, unit, seen }) => ({ place: `${name}:${unit}`, ...seen.reduce((a, b) => (b.all.triangles > a.all.triangles ? b : a)), calls: Math.max(...seen.map((x) => x.all.calls)) }));
heaviest.sort((a, b) => b.all.triangles - a.all.triangles);
const k = (n) => `${Math.round(n / 1000)}k`.padStart(6);
console.log('place           at    triangles  without line   calls  without   most calls');
heaviest.slice(0, top).forEach((h) => console.log(`${h.place.padEnd(12)} ${String(h.s).padStart(5)} s  ${k(h.all.triangles)}      ${k(h.bare.triangles)}      ${String(h.all.calls).padStart(5)}    ${String(h.bare.calls).padStart(5)}        ${h.calls}`));
const mid = heaviest[Math.floor(heaviest.length / 2)];
console.log(`[travelling-weight] ${heaviest.length} places, the middle one ${k(mid.all.triangles).trim()} triangles in ${mid.all.calls} calls`);
if (what) for (const h of heaviest.slice(0, top)) {
  const [name, unit] = h.place.split(':');
  console.log(`\n${h.place} at ${h.s} s`);
  (await page.evaluate(([p, n]) => window.shapes(p, n), [{ name, unit: Number(unit), s: h.s }, what])).forEach(([key, { draws, all }]) => console.log(`${k(all)}  in ${String(draws).padStart(3)}  ${key}`));
}
await browser.close();
