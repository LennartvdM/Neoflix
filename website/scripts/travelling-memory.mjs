/**
 * travelling-memory.mjs — what the film holds on to, slide after slide, on a phone: what lies on the graphics card
 * (MB, counted from what is asked of it), how many things are gone through at every frame, and the page's own memory.
 *
 * The owner, 2026-12-26, on a Galaxy A25: "it slows down with every subsequent slide and eventually crashes around five
 * ish slides in". So: whatever is not on, nor next, must not cost anything any more. This walks the whole film as a visitor does (the
 * next one is built while they look), the window changes height now and then as a phone's does, and it fails (exit 1) over `MOST`.
 *
 *   node scripts/travelling-memory.mjs [--wide] [--short] [--wander]
 *
 * --wander: as somebody who looks round: every question at all four units, back to the fork between them, the story backwards, and all of that once more:
 * the second time round may not take more than the first. --wide: a desktop window. --short: only the first eight. Bytes, not milliseconds: there is no graphics card here.
 */
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const wide = process.argv.includes('--wide');
const STORY = ['moment', 'beside', 'offer', 'rounds', 'onfilm', 'desk', 'notes', 'peer', 'plan', 'together', 'packet', 'wider', 'teach', 'units', 'fork'];
const ASKED = ['recorded', 'firstlook', 'room', 'staff', 'family', 'kept', 'shown', 'changed', 'yours'];
const wander = process.argv.includes('--wander');
const round = [...STORY, ...ASKED.slice(0, 8).flatMap((n) => [`${n}:0`, `${n}:2`, `${n}:3`, `${n}:1`, 'fork!']), 'yours', ...STORY.slice(0, 14).reverse().map((n) => `${n}!`)];
const way = process.argv.includes('--short') ? STORY.slice(0, 8) : wander ? [...round, ...round] : [...STORY, ...ASKED];
/** MB on the card, all of it together (it was 3,000 after six slides; 100 to 250 since); and how many things in the world, whatever has been before. */
const MOST = { card: (wide ? 480 : 280) + (process.argv.includes('--wander') ? 40 : 0), things: 2600 };
const [W, H] = wide ? [1440, 900] : [384, 700];
const code = await build({
  stdin: {
    contents: `import { makeStage } from './travelling/film/stage.js';
      import { FILM } from './travelling/film/scenes/index.js';
      const canvas = document.createElement('canvas');
      const stage = makeStage(canvas, FILM, { shadows: ${wide ? 2048 : 1024} });
      window.stage = stage;
      const { info } = stage.renderer;
      const gl = stage.renderer.getContext();
      let [T, high] = [0, ${H}];
      const fit = () => stage.size(${W}, high, 2, ${wide} ? {} : { x: ${W} / 2, y: high * 0.27, tall: ${W} / 1.5 });
      fit();
      window.visit = (place, then, n) => {
        const [name, unit = 0] = place.replace('!', '').split(':'); const next = then?.replace('!', '').split(':')[0];
        stage.go(name, Number(unit), T, place.endsWith('!') ? 'end' : 'start');
        for (let i = 0; i < ${wander ? 40 : 150}; i++) { T += i < ${wander ? 25 : 130} ? 0.06 : 0.35; stage.draw(T); if (i === ${wander ? 30 : 130} && next) stage.prepare(next); if (i === ${wander ? 34 : 140} && n % 3 === 2) { high = high === ${H} ? ${H} - 56 : ${H}; fit(); } }
        let all = 0; stage.world().traverse(() => (all += 1));
        gl.finish();
        const t = performance.now(); for (let i = 0; i < 60; i++) stage.world().updateMatrixWorld(); 
        return { name: place, ...window.held(), things: all, walks: (performance.now() - t) / 60, geometries: info.memory.geometries, textures: info.memory.textures, programs: info.programs.length };
      };`,
    resolveDir: site,
    loader: 'js',
  },
  bundle: true, write: false, format: 'iife', define: { 'import.meta.env.BASE_URL': '"/"', 'import.meta.env': '{}' }, logLevel: 'silent',
});
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc', '--enable-precise-memory-info'] });
const page = await browser.newPage();
const wrong = [];
page.on('pageerror', (e) => wrong.push(e.message));
await page.addInitScript(() => {
  // What every picture and every list on the card takes, for as long as it is there.
  const [G, sizes, bound] = [WebGL2RenderingContext.prototype, new Map(), {}];
  const each = { 34842: 8, 34836: 16, 33326: 4, 33325: 2, 33327: 4, 33328: 8, 32856: 4, 35907: 4, 32849: 3, 35056: 4, 33190: 4, 36012: 4, 33189: 2, 36013: 8, 35898: 4, 33321: 1, 33323: 2, 6408: 4, 34041: 4, 6402: 4 };
  const hold = (o, part, bytes) => { if (!o) return; if (!sizes.has(o)) sizes.set(o, {}); sizes.get(o)[part] = bytes; };
  const on = (name, f) => { const was = G[name]; G[name] = function (...a) { const r = was.apply(this, a); f.call(this, a, r); return r; }; };
  const face = (t) => (t >= 34069 && t <= 34074 ? 34067 : t);
  for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) G[name] = () => {}; // (nobody looks: only what is held counts)
  let unit = 0;
  on('activeTexture', ([u]) => (unit = u));
  on('bindTexture', ([t, o]) => (bound[`${unit} ${t}`] = o));
  on('bindBuffer', ([t, o]) => (bound[`b${t}`] = o));
  on('bindVertexArray', () => delete bound.b34963);
  on('bindRenderbuffer', ([, o]) => (bound.r = o));
  on('texImage2D', (a) => { const [t, level, f] = a; const [w, h] = a.length > 6 ? [a[3], a[4]] : [a[5]?.videoWidth || a[5]?.width || 0, a[5]?.videoHeight || a[5]?.height || 0]; hold(bound[`${unit} ${face(t)}`], `${t} ${level}`, w * h * (each[f] ?? 4)); });
  on('texStorage2D', ([t, levels, f, w, h]) => hold(bound[`${unit} ${t}`], 'all', w * h * (each[f] ?? 4) * (levels > 1 ? 4 / 3 : 1)));
  on('renderbufferStorage', ([, f, w, h]) => hold(bound.r, 'all', w * h * (each[f] ?? 4)));
  on('renderbufferStorageMultisample', ([, n, f, w, h]) => hold(bound.r, 'all', Math.max(n, 1) * w * h * (each[f] ?? 4)));
  on('bufferData', ([t, d]) => hold(bound[`b${t}`], 'list', typeof d === 'number' ? d : (d?.byteLength ?? 0)));
  for (const name of ['deleteTexture', 'deleteRenderbuffer', 'deleteBuffer']) on(name, ([o]) => sizes.delete(o));
  window.held = () => {
    const sum = { pictures: 0, lists: 0 };
    sizes.forEach((parts) => Object.entries(parts).forEach(([k, v]) => (sum[k === 'list' ? 'lists' : 'pictures'] += v / 1e6)));
    window.gc?.();
    return { ...sum, heap: performance.memory.usedJSHeapSize / 1e6 };
  };
  window.largest = (n) => [...sizes].map(([o, p]) => [o.constructor.name, Object.values(p).reduce((a, b) => a + b, 0) / 1e6]).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${k.replace('WebGL', '')} ${v.toFixed(1)}`);
});
await page.goto('data:text/html,<meta charset=utf-8>');
await page.addScriptTag({ content: code.outputFiles[0].text });
const cols = ['pictures', 'lists', 'heap', 'things', 'walks', 'geometries', 'textures', 'programs'];
console.log(`${'slide'.padEnd(11)}${cols.map((c) => c.padStart(11)).join('')}`);
const rows = [];
for (const [n, name] of way.entries()) {
  const r = await page.evaluate(([a, b, c]) => window.visit(a, b, c), [name, way[n + 1], n]);
  rows.push(r);
  if (!wander || n % 9 === 0 || n === way.length - 1) console.log(`${name.padEnd(11)}${cols.map((c) => (['pictures', 'lists', 'heap', 'walks'].includes(c) ? r[c].toFixed(c === 'walks' ? 2 : 0) : String(r[c])).padStart(11)).join('')}`);
}
console.log('largest on the card (MB):', (await page.evaluate(() => window.largest(14))).join(', '));
await browser.close();
const card = Math.max(...rows.map((r) => r.pictures + r.lists));
if (wander) {
  const most = (part, k) => Math.max(...part.map((r) => r[k]));
  const [one, two] = [rows.slice(0, round.length), rows.slice(round.length)];
  for (const k of ['pictures', 'lists', 'heap', 'geometries', 'textures', 'programs']) if (most(two, k) > most(one, k) * 1.06 + 2) wrong.push(`${k}: ${most(one, k).toFixed(0)} the first time round, ${most(two, k).toFixed(0)} the second`);
}
const things = Math.max(...rows.map((r) => r.things));
if (card > MOST.card) wrong.push(`${card.toFixed(0)} MB on the card, ${MOST.card} at most`);
if (things > MOST.things) wrong.push(`${things} things gone through at every frame, ${MOST.things} at most`);
console.log(`[travelling-memory] ${rows.length} slides, at most ${card.toFixed(0)} MB on the card and ${things} things: ${wrong.length ? `\n${wrong.slice(0, 5).join('\n')}` : 'all good'}`);
process.exit(wrong.length ? 1 : 0);
