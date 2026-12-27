/**
 * travelling-present.mjs — is everything there? (The owner, 2026-12-27: "Sometimes assets go missing … The nurse who pushes
 * the eager one away first slide often lacks her head, completely.")
 *
 *   node scripts/travelling-present.mjs [--phone] [--for 60]
 *
 * Where a number goes wrong (NaN) the machine draws nothing, and says nothing: neither the build, nor a page, nor a check that
 * looks for what touches notices. So this plays the film, all scenes there and back, draws nothing, and asks of everything that is to be seen, in
 * every picture: is where it is a number, and is everybody's head on them, as large as it should be? The story's first scene goes on for seven minutes: what they do there in the end is not there in the beginning.
 * Exit 1 with what, from which second, for how long.
 */
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const { chromium } = createRequire(import.meta.url)('playwright');
const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const phone = args.includes('--phone');
const each = args.includes('--for') ? Number(args[args.indexOf('--for') + 1]) : 60;

const STORY = ['moment', 'beside', 'offer', 'rounds', 'onfilm', 'desk', 'notes', 'peer', 'plan', 'together', 'packet', 'wider', 'teach', 'units', 'fork'];
const ASK = ['recorded', 'firstlook', 'room', 'staff', 'family', 'kept', 'shown', 'changed'];
const jobs = [{ plan: [['moment', 0, 0]], to: 420 }];
const add = (list, secs) => jobs.push({ plan: list.map((s, i) => { const [name, u = 0] = s.replace('!', '').split(':'); return [name, Number(u), i * secs, s.endsWith('!') ? 'end' : 'start']; }), to: list.length * secs });
add(STORY.slice(0, 5), each);
add(STORY.slice(4, 9), each);
add(STORY.slice(8, 12), each);
add([...STORY.slice(11), 'yours'], each);
add(['yours', ...[...STORY].reverse().map((n) => `${n}!`)], 21);
add([...STORY, 'yours'], 2.3); // (on before they are there)
for (let u = 0; u < 4; u += 1) {
  add(['fork', ...ASK.map((n) => `${n}:${u}`), 'fork!'], 30);
  add([`changed:${u}`, ...[...ASK].reverse().slice(1).map((n) => `${n}:${u}!`)], 9);
}
ASK.forEach((n) => add([0, 1, 2, 3, 0, 2, 1, 3, 1, 0, 3, 2, 0].map((u) => `${n}:${u}`), 7));

const { outputFiles } = await build({
  stdin: {
    contents: `import { makeStage } from './travelling/film/stage.js';
      import { person } from './travelling/film/kit.js';
      import { STAGE, shapeStage } from './travelling/world.js';
      import { arrange } from './travelling/captions.js';
      import { FILM } from './travelling/film/scenes/index.js';
      const titled = (name, make) => Object.assign((o) => { const s = make(o); s.group.name ||= name; return s; }, make);
      const FILMED = Object.fromEntries(Object.entries(FILM).map(([n, s]) => [n, titled(n, s)]));
      const finite = (o) => o.matrixWorld.elements.every(Number.isFinite);
      /** What is wrong with it: [what, why], once for whatever hangs on it. */
      const wrong = (root) => {
        const out = [];
        let n = 0;
        const see = (o, path) => {
          if (!o.visible || o.isLight) return;
          const mine = path + '/' + (o.name === 'person' ? 'person #' + n++ : o.name || o.parent?.children.indexOf(o));
          if (!finite(o)) return void out.push([mine, 'is nowhere (no number)']);
          if (o.isInstancedMesh && !o.instanceMatrix.array.slice(0, o.count * 16).every(Number.isFinite)) out.push([mine, 'one of these is nowhere (no number)']);
          if (o.name === 'person' && o.parts) {
            const { head } = o.parts; const big = o.matrixWorld.getMaxScaleOnAxis();
            if (big > 0.05 && finite(head)) {
              const far = Math.hypot(...[12, 13, 14].map((i) => head.matrixWorld.elements[i] - o.matrixWorld.elements[i])) / big;
              if (!head.visible || !head.layers.mask) out.push([mine, 'their head is not to be seen']);
              else if (head.matrixWorld.getMaxScaleOnAxis() < big * 0.6) out.push([mine, 'their head is too small']);
              else if (far > 2) out.push([mine, 'their head is not on them']);
            }
          }
          o.children.forEach((c) => see(c, mine));
        };
        see(root, '');
        return out;
      };
      window.proves = () => {
        const [a, b, c] = [person(), person(), person()]; b.parts.head.position.x = NaN; c.parts.head.visible = false;
        return [a, b, c].map((p) => { p.updateMatrixWorld(true); return wrong(p).length; }).join() === '0,1,1';
      };
      window.run = ({ plan, to, phone }) => {
        phone ? shapeStage(384, 700) : shapeStage(1408, 876);
        const stage = makeStage(document.createElement('canvas'), FILMED, { shadows: 64 });
        const { renderer } = stage;
        const found = new Map();
        let [t, looked] = [0, 0];
        const notes = (root, what) => wrong(root).forEach(([id, why]) => { const key = what + id + ' ' + why; if (!found.has(key)) found.set(key, [t, 0]); found.get(key)[1] += 1 / FPS; });
        const FPS = 20;
        renderer.setRenderTarget = () => {}; renderer.clear = () => {}; renderer.compile = () => {};
        const done = new Set();
        renderer.render = (scene, camera) => {
          if (!camera?.isPerspectiveCamera || done.has(scene)) return;
          done.add(scene); looked += 1; scene.updateMatrixWorld(); notes(scene, camera.far === 80 ? '' : 'filmed: ');
          if (![camera.position.x, camera.position.y, camera.position.z, camera.fov].every(Number.isFinite)) notes(Object.assign(camera, { name: 'camera' }), '');
        };
        stage.thrift(phone); stage.size(STAGE.w, STAGE.h, 1, arrange(plan[0][0], plan[0][1]).film);
        let next = 0;
        for (let n = 0; n < to * FPS; n += 1) {
          t = n / FPS; done.clear();
          while (next < plan.length && plan[next][2] <= t) { const [name, unit, , how] = plan[next++]; stage.look(arrange(name, unit).film); stage.go(name, unit, t, how); }
          stage.draw(t);
        }
        stage.dispose?.();
        return { looked, found: [...found] };
      };`,
    resolveDir: site,
  },
  bundle: true, write: false, format: 'iife', target: 'es2022', define: { 'import.meta.env.BASE_URL': '"/"' },
});

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const faults = [];
const opens = async (at) => {
  const page = await browser.newPage();
  page.on('pageerror', (e) => faults.push(`${at}: ${e.message}`));
  await page.setContent('<body></body>');
  await page.addScriptTag({ content: outputFiles[0].text });
  return page;
};
const first = await opens('the proof');
if (!(await first.evaluate(() => window.proves()))) faults.push('it cannot tell a head that is there from one that is not');
await first.close();
let looked = 0;
const secs = jobs.reduce((a, j) => a + j.to, 0);
await Promise.all([0, 1, 2].map(async () => {
  while (jobs.length) {
    const job = jobs.shift();
    const page = await opens(job.plan[0][0]);
    const r = await page.evaluate((o) => window.run(o), { ...job, phone });
    await page.close();
    looked += r.looked;
    r.found.forEach(([what, [t, long]]) => {
      const [name, unit, at, how] = job.plan.filter((p) => p[2] <= t).at(-1);
      faults.push(`${name}:${unit}${how === 'end' ? '!' : ''}, ${(t - at).toFixed(1)} s in (after ${job.plan.filter((p) => p[2] < at).at(-1)?.[0] ?? 'nothing'}), ${long.toFixed(1)} s in all: ${what}`);
    });
  }
}));
await browser.close();
faults.sort().slice(0, 60).forEach((line) => console.log(`✗ ${line}`));
console.log(`[travelling-present] ${phone ? 'phone, ' : ''}${Math.round(secs / 60)} minutes of film, ${looked} pictures: ${faults.length ? `${faults.length} things missing` : 'everything is there'}`);
process.exit(faults.length ? 1 : 0);
