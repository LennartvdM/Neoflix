/**
 * travelling-look.mjs — look.css out of the list everything in the look is named in (travelling/look.js); and are the names used, and only names there are?
 *
 *   node scripts/travelling-look.mjs            write it
 *   node scripts/travelling-look.mjs --check    in build.sh: fails when it is another than the list says, or on a colour by a name that isn't there
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOOK, colours, lookCss, oklch } from '../travelling/look.js';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const file = resolve(site, 'travelling/look.css');
if (!process.argv.includes('--check')) writeFileSync(file, lookCss());
const wrong = [];
if (readFileSync(file, 'utf8') !== lookCss()) wrong.push('look.css is not what look.js says: node scripts/travelling-look.mjs');
const uses = {};
let plain = 0;
for (const dir of ['travelling', 'travelling/peek', 'wider/figures']) {
  for (const name of readdirSync(resolve(site, dir)).filter((f) => /\.(jsx|js|css)$/.test(f) && !/^look\./.test(f))) {
    const text = readFileSync(resolve(site, dir, name), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const [, colour] of text.matchAll(/var\(--c-([\w-]+)/g)) {
      uses[colour] = (uses[colour] ?? 0) + 1;
      if (!(colour in colours())) wrong.push(`${dir}/${name}: there is no colour called ${colour}`);
    }
    if (/@container[^{]*px/.test(text)) wrong.push(`${dir}/${name}: a frame is measured in letters (px / 17 em), not in px: ${text.match(/@container[^{]*px[^{]*/)[0].trim()}`);
    if (dir === 'wider/figures') plain += (text.match(/#[0-9a-f]{6}\b/gi) ?? []).length;
  }
}
// (Cold, and nothing as good as black: the owner's rule, for what one begins with. But for `odd`, which is to look out of place: the owner's too, 2026-12-31.)
for (const [name, hex] of Object.entries(colours())) {
  const [r, , b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  if ((r > b + 6 && name !== 'odd') || oklch(hex)[0] < 0.15) wrong.push(`${name}: ${hex} is warm, or black`);
}
if (wrong.length) { console.error(`[look]\n  ${[...new Set(wrong)].join('\n  ')}`); process.exit(1); }
const all = Object.values(uses).reduce((a, b) => a + b, 0);
console.log(`[look] ${LOOK.length} things to choose, ${Object.keys(colours()).length} colours by name, said ${all} times; ${plain} colours in the drawings have no name`);
