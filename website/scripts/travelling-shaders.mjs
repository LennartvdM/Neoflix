/**
 * travelling-shaders.mjs — which shader programs the film makes, and when: a phone stands still for as long as it takes to
 * make one, so none should be made while something moves. Walks the film as a visitor does (the next one is prepared while they look).
 *
 *   node scripts/travelling-shaders.mjs [--why] [--wide]
 *
 * `prepared`: made by `prepare`, while nothing moves. `late`: made while a slide is on, or on the way to it. --why: in what the late ones
 * differ from the nearest one there was already. It fails over `MOST`.
 */
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const wide = process.argv.includes('--wide');
const why = process.argv.includes('--why');
const way = ['moment', 'beside', 'offer', 'rounds', 'onfilm', 'desk', 'notes', 'peer', 'plan', 'together', 'packet', 'wider', 'teach', 'units', 'fork', 'recorded', 'firstlook', 'room', 'staff', 'family', 'kept', 'shown', 'changed', 'yours'];
const code = await build({
  stdin: {
    contents: `import { makeStage } from './travelling/film/stage.js';
      import { FILM } from './travelling/film/scenes/index.js';
      const stage = makeStage(document.createElement('canvas'), FILM, { shadows: ${wide ? 2048 : 1024} });
      stage.size(${wide ? '1440, 900, 1' : '384, 700, 1, { x: 192, y: 189, tall: 256 }'}); stage.thrift(${!wide});
      const { info } = stage.renderer;
      let T = 0; const seen = new Set(); const keys = [];
      const fresh = (at) => info.programs.filter((p) => !seen.has(p.id) && seen.add(p.id)).map((p) => {
        const parts = p.cacheKey.split(','); let best = null;
        for (const k of keys) if (k.length === parts.length) { const d = k.map((v, i) => (v !== parts[i] ? i + ':' + v.slice(0, 24) + '>' + parts[i].slice(0, 24) : null)).filter(Boolean); if (!best || d.length < best.length) best = d; }
        keys.push(parts);
        return { name: p.name || p.type, at, best: best && best.join(' | ') };
      });
      window.visit = (name, next, first) => {
        const late = [];
        stage.go(name, 0, T, 'start');
        if (first) { stage.draw(T); stage.warms(); }
        const opens = first ? fresh('opens') : [];
        const from = T;
        while (T < from + 16) { T += 0.05; stage.draw(T); late.push(...fresh(+(T - from).toFixed(1))); }
        if (next) stage.prepare(next);
        return { name, opens: opens.length, prepared: fresh('prepared').length, late, there: info.programs.length };
      };`,
    resolveDir: site,
    loader: 'js',
  },
  bundle: true, write: false, format: 'iife', define: { 'import.meta.env.BASE_URL': '"/"', 'import.meta.env': '{}' }, logLevel: 'silent',
});
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error(e.message));
await page.addInitScript(() => { for (const n of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'blitFramebuffer', 'clear']) WebGL2RenderingContext.prototype[n] = () => {}; });
await page.goto('data:text/html,<meta charset=utf-8>');
await page.addScriptTag({ content: code.outputFiles[0].text });
console.log('slide        opens  late  (at second)                        prepares the next   there are');
let [late, all] = [0, 0];
for (const [n, name] of way.entries()) {
  const r = await page.evaluate(([a, b, c]) => window.visit(a, b, c), [name, way[n + 1], !n]);
  late += r.late.length;
  all += r.opens + r.late.length + r.prepared;
  const at = {};
  r.late.forEach((o) => (at[o.at] = (at[o.at] || 0) + 1));
  console.log(`${name.padEnd(12)}${String(r.opens).padStart(5)} ${String(r.late.length).padStart(5)}  ${Object.entries(at).map(([k, v]) => `${k}${v > 1 ? `×${v}` : ''}`).join(' ').slice(0, 40).padEnd(40)}${String(r.prepared).padStart(8)}${String(r.there).padStart(14)}`);
  if (why) r.late.forEach((o) => console.log(`      ${o.at} ${o.name}: ${o.best || 'the first of its kind'}`.slice(0, 260)));
}
await browser.close();
/** It was 236 and 49 until a lamp nobody saw was taken out of the recording (2026-12-26); 109 and 15 since two more went out in the questions. */
const MOST = { all: 121, late: 19 }; // (121 since 2027-01-02: at the fork things are cut off at the ceiling too, three planes where the corridor has two)
const good = wide || (all <= MOST.all && late <= MOST.late);
console.log(`[travelling-shaders] ${all} made, ${late} of them while something moves${good ? ': all good' : `; ${MOST.all} and ${MOST.late} at most`}`);
process.exit(good ? 0 : 1);
