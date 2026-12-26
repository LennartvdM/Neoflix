/**
 * travelling-passes.mjs — where a frame of the film goes, pass by pass, in a phone's window: what is drawn and
 * how many triangles that is, and how long our own part of it takes (JavaScript, with a graphics card that does nothing).
 *
 *   node scripts/travelling-passes.mjs [scene[:unit] …] [--wide] [--profile] [--full]
 *
 * Without a scene: the heaviest ones. The passes: `shadow` (who throws one), `soft` (that made soft, two sheets full), `scene`,
 * `round` (the line round everybody, outline.js), `lines` (the drawn line and the last sheet, cel.js); and with `in ` before it the
 * same for a picture in the picture (headcam.js). All are the mean of 24 frames after each other, so what goes every other frame counts for half.
 * --profile: which functions our own time goes to. --wide: a desktop window. --full: not as a phone begins (pace.js), but with everything.
 * The milliseconds are this container's, three times as quick as a phone, give or take: only to compare with each other.
 */
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`) && !!args.splice(args.indexOf(`--${name}`), 1);
const [wide, profile, full] = ['wide', 'profile', 'full'].map(flag);
const HEAVY = ['moment', 'beside', 'offer', 'rounds', 'onfilm', 'desk', 'notes', 'peer', 'plan', 'together', 'packet', 'wider', 'teach', 'units', 'fork', 'recorded:0', 'firstlook:1', 'room:0', 'family:2', 'changed:0', 'yours'];
const plan = (args.length ? args : HEAVY).map((s) => s.split(':')).map(([name, unit = '0']) => ({ name, unit: Number(unit) }));
const [W, H] = wide ? [1440, 900] : [384, 700];
const code = await build({
  stdin: {
    contents: `import { makeStage } from './travelling/film/stage.js';
      import { FILM } from './travelling/film/scenes/index.js';
      const stage = makeStage(document.createElement('canvas'), FILM, { shadows: ${wide ? 2048 : 1024} });
      stage.size(${W}, ${H}, 2, ${wide ? '{}' : `{ x: ${W} / 2, y: ${H} * 0.27, tall: ${W} / 1.5 }`});
      stage.thrift(${!full && !wide});
      const { renderer } = stage;
      const direct = renderer.renderBufferDirect;
      const kind = (m) => (m.isMeshDepthMaterial || m.isMeshDistanceMaterial ? 'shadow' : m.defines?.VSM_SAMPLES ? 'soft' : m.uniforms?.deep && m.uniforms?.much ? 'lines' : m.uniforms?.tone && m.uniforms?.paler ? 'round' : 'scene');
      let T = 0;
      window.go = ({ name, unit }, s) => { stage.go(name, unit, T, 'start'); const till = T + s; while (T < till) { T += 0.1; stage.draw(T); } };
      window.frames = (n) => { const t = performance.now(); for (let i = 0; i < n; i++) stage.draw(T += 0.0167); return (performance.now() - t) / n; };
      window.passes = (n) => {
        const sum = {};
        renderer.renderBufferDirect = (cam, sc, geo, mat, o, group) => {
          const it = (sum[(renderer.into ? 'in ' : '') + kind(mat)] ||= { calls: 0, triangles: 0 });
          it.calls += 1 / n;
          it.triangles += ((geo.index || geo.attributes.position).count / 3) * (o.isInstancedMesh ? o.count : 1) / n;
          direct.call(renderer, cam, sc, geo, mat, o, group);
        };
        window.frames(n);
        renderer.renderBufferDirect = direct;
        return sum;
      };`,
    resolveDir: site,
    loader: 'js',
  },
  bundle: true, write: false, format: 'iife', define: { 'import.meta.env.BASE_URL': '"/"', 'import.meta.env': '{}' }, logLevel: 'silent',
});
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error(e.message));
await page.addInitScript(() => {
  for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'blitFramebuffer', 'clear']) WebGL2RenderingContext.prototype[name] = () => {};
});
await page.goto('data:text/html,<meta charset=utf-8>');
await page.addScriptTag({ content: code.outputFiles[0].text });
const cdp = await page.context().newCDPSession(page);
const PASSES = ['shadow', 'soft', 'scene', 'round', 'lines', 'in shadow', 'in soft', 'in scene', 'in round', 'in lines'];
const k = (n) => (n >= 1000 ? `${Math.round(n / 1000)}k` : `${Math.round(n)}`);
console.log(`${'draws / triangles'.padEnd(18)}${PASSES.map((p) => p.padStart(11)).join('')}${'all'.padStart(12)}${'our ms'.padStart(8)}`);
const spent = new Map();
for (const p of plan) {
  await page.evaluate((o) => window.go(o, 5), p); // under way
  const way = await page.evaluate(() => window.passes(24));
  await page.evaluate((o) => window.go(o, 6), p);
  const there = await page.evaluate(() => window.passes(24));
  if (profile) {
    await cdp.send('Profiler.enable');
    await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
    await cdp.send('Profiler.start');
  }
  const ms = await page.evaluate(() => { window.frames(60); return window.frames(120); });
  if (profile) {
    const { profile: got } = await cdp.send('Profiler.stop');
    const each = new Map(got.nodes.map((n) => [n.id, n]));
    got.samples.forEach((id, i) => { const { functionName: f, lineNumber: l } = each.get(id).callFrame; const key = `${f || '(nameless)'}:${l}`; spent.set(key, (spent.get(key) || 0) + got.timeDeltas[i] / 1000); });
  }
  for (const [when, sum] of [['', there], ['  at 5 s', way]]) {
    const all = Object.values(sum).reduce((a, b) => ({ calls: a.calls + b.calls, triangles: a.triangles + b.triangles }), { calls: 0, triangles: 0 });
    const cell = (o) => (o ? `${Math.round(o.calls)}/${k(o.triangles)}` : '·');
    console.log(`${(when || `${p.name}:${p.unit}`).padEnd(18)}${PASSES.map((q) => cell(sum[q]).padStart(11)).join('')}${cell(all).padStart(12)}${(when ? '' : ms.toFixed(2)).padStart(8)}`);
  }
}
if (profile) {
  const total = [...spent.values()].reduce((a, b) => a + b, 0);
  console.log('\nour own time goes to');
  [...spent].sort((a, b) => b[1] - a[1]).slice(0, 40).forEach(([f, ms]) => console.log(`${((100 * ms) / total).toFixed(1).padStart(6)}%  ${f}`));
}
await browser.close();
