/**
 * wider-stills.mjs — draws moments of the wider site's acts (wider/film/) as pictures, see-through behind.
 *
 *   node scripts/wider-stills.mjs <dir> gloves1 gloves1@0 stacks@2.5 …    (no `@`: the moment that tells it best) [--size 900x640] [--from comic]
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const { chromium } = createRequire(import.meta.url)('playwright');
const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const i = args.indexOf('--size');
const [w, h] = (i < 0 ? '900x640' : args.splice(i, 2)[1]).split('x').map(Number);
const f = args.indexOf('--from');
const from = f < 0 ? 'changed' : args.splice(f, 2)[1]; // whose acts: wider/film/<from>.js
const [dir, ...wants] = args;
mkdirSync(dir, { recursive: true });
const { outputFiles } = await build({
  stdin: { contents: `import { small } from './wider/film/small.js'; import * as acts from './wider/film/${from}.js';
    const c = document.createElement('canvas'); const s = small(c, acts); s.size(${w}, ${h}, 1);
    window.shoot = (name, t) => { s.draw(name, t === 'still' ? s.act(name).still : Number(t)); return c.toDataURL('image/webp', 0.86); };`, resolveDir: site },
  bundle: true, write: false, format: 'iife', target: 'es2022', define: { 'import.meta.env.BASE_URL': '"/"' },
});
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
const wrong = [];
page.on('pageerror', (e) => wrong.push(e.message));
await page.setContent('<body></body>');
await page.addScriptTag({ content: outputFiles[0].text });
for (const want of wants) {
  const [name, t = 'still'] = want.split('@');
  const url = await page.evaluate(([n, s]) => window.shoot(n, s), [name, t]);
  writeFileSync(resolve(dir, `${name}-${t}.webp`), Buffer.from(url.split(',')[1], 'base64'));
}
await browser.close();
if (wrong.length) { console.error(wrong.join('\n')); process.exit(1); }
console.log(`${wants.length} pictures in ${dir}`);
