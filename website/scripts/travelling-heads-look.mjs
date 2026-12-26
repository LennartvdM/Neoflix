/**
 * travelling-heads-look.mjs — pictures of what travelling-heads.mjs found: a row for each, just before it, at its worst, just after it, close by.
 *
 *   node scripts/travelling-heads.mjs --json found.json …
 *   node scripts/travelling-heads-look.mjs found.json out.png [words in the line, a regular expression] [--n 8] [--skip 0] [--off 0.5] [--near 1]
 *
 * After a repair: the same found.json once more, and it is the same second.
 */
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

const { chromium } = createRequire(import.meta.url)('playwright');
const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name, other) => { const i = args.indexOf(`--${name}`); return i < 0 ? other : Number(args.splice(i, 2)[1]); };
const [n, skip, off, near] = [opt('n', 8), opt('skip', 0), opt('off', 0.5), opt('near', 1)];
const [from, out, words = '.'] = args;
const seen = new Set();
const rows = JSON.parse(readFileSync(from)).filter((r) => new RegExp(words).test(`${r.scene} ${r.id}`) && !seen.has(r.id) && seen.add(r.id)).slice(skip, skip + n);
const [W, H] = [420, 300];
const { outputFiles } = await build({
  stdin: {
    contents: `import { Vector3 } from 'three';
      import { makeStage } from './travelling/film/stage.js';
      import { headcam } from './travelling/film/headcam.js';
      import { FILM } from './travelling/film/scenes/index.js';
      import { STAGE, shapeStage } from './travelling/world.js';
      import { arrange } from './travelling/captions.js';
      window.shoot = (row, off, near) => {
        shapeStage(1408, 876);
        const canvas = document.createElement('canvas'); const stage = makeStage(canvas, FILM, { shadows: 512 });
        const plan = row.strip.split(' --at ')[0].split(' ').map((s) => { const [what, at] = s.replace('!', '').split('@'); const [name, unit = 0] = what.split(':'); return { name, unit: Number(unit), at: Number(at), end: s.endsWith('!') ? 'end' : 'start' }; });
        const times = [row.at - off, row.at, row.at + off]; const first = Math.max(plan[0].at, times[0] - 1.2);
        const all = [...plan.map((p) => p.at), ...Array.from({ length: 6 }, (_, i) => first + ((times[0] - first) * i) / 6), ...times].filter((t) => t >= plan[0].at).sort((a, b) => a - b);
        stage.size(STAGE.w, STAGE.h, 1, arrange(plan[0].name, plan[0].unit).film);
        const sheet = document.createElement('canvas'); sheet.width = ${W * 3}; sheet.height = ${H}; const c = sheet.getContext('2d'); let next = 0; const v = new Vector3();
        for (const t of all) {
          while (next < plan.length && plan[next].at <= t) { const p = plan[next]; stage.look(arrange(p.name, p.unit).film); stage.go(p.name, p.unit, t, p.end); next += 1; }
          const i = times.indexOf(t); stage.draw(t); if (i < 0) continue;
          const filmed = row.id.startsWith('filmed'); let at = stage.where(...row.where);
          if (filmed) { v.set(...row.where).project(headcam(stage.world()).camera); at = stage.renderer.covered ? { x: ((v.x + 1) / 2) * STAGE.w, y: ((1 - v.y) / 2) * STAGE.h } : { x: STAGE.w / 2, y: STAGE.h / 2 }; }
          const k = filmed && !stage.renderer.covered ? 3 : 1 / near; const [w, h] = [${W} * k, ${H} * k]; const [x, y] = [Math.max(0, Math.min(STAGE.w - w, at.x - w / 2)), Math.max(0, Math.min(STAGE.h - h, at.y - h / 2))];
          c.fillStyle = '#e3ebf6'; c.fillRect(i * ${W}, 0, ${W}, ${H}); c.drawImage(canvas, x, y, w, h, i * ${W}, 0, ${W}, ${H});
        }
        c.fillStyle = '#33375a'; c.font = '12px sans-serif'; c.fillText(Math.round(row.score) + '  ' + row.scene + '  ' + row.id + '   ' + row.strip, 6, 14);
        const url = sheet.toDataURL('image/jpeg', 0.9); stage.dispose(); return url;
      };`,
    resolveDir: site,
  },
  bundle: true, write: false, format: 'iife', target: 'es2022', define: { 'import.meta.env.BASE_URL': '"/"' },
});
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pictures = []; const todo = rows.map((r, i) => [r, i]);
await Promise.all([1, 2, 3].map(async () => {
  while (todo.length) {
    const [row, i] = todo.shift(); const page = await browser.newPage(); page.on('pageerror', (e) => console.log('ERR', e.message));
    await page.setContent('<body></body>'); await page.addScriptTag({ content: outputFiles[0].text });
    pictures[i] = await page.evaluate(([r, o, k]) => window.shoot(r, o, k), [row, off, near]); await page.close();
  }
}));
const page = await browser.newPage({ viewport: { width: W * 3, height: H * rows.length } });
await page.setContent(`<body style="margin:0">${pictures.map((p) => `<img src="${p}" style="display:block">`).join('')}</body>`);
await page.screenshot({ path: out });
await browser.close();
console.log(out, rows.length, 'rows');
