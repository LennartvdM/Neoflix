/**
 * own-parts.mjs — where the new pages still lean on the old site (wider/OWN-PARTS.md): every source that leads to /toolbox, /neoflix or /publications, and the parts
 * that rest on nothing else. `--list` names them all. In build.sh, where it fails when the words of a page themselves send somebody to the old toolbox:
 * what there is to do or to find is on these pages; only a source may still lead there, and those become fewer.
 */
import { LINKS, NAMES, PLACES, cut } from '../wider/content/places.js';
import { MORE } from '../wider/content/more.js';
import { SHEETS } from '../wider/content/sheets.js';
import { SOURCES } from '../travelling/places.js';

const list = process.argv.includes('--list');
const to = (name) => LINKS[name] || SOURCES[name]?.to || '';
const old = (name) => /^\/(toolbox|neoflix)\b/.test(to(name));
const wrong = [];
const wordsOf = (x) => (typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(wordsOf) : []);
for (const [where, x] of [...Object.entries(PLACES), ...Object.entries(MORE).map(([slug, all]) => [slug, all]), ...Object.entries(SHEETS).map(([id, s]) => [`the sheet ${id}`, s.parts])]) {
  for (const text of wordsOf(x)) for (const bit of cut(text)) if (/^\/(toolbox|neoflix)\b/.test(bit.to || '')) wrong.push(`${where}: “${bit.words}” leads to ${bit.to}`);
}
const uses = {};
const only = [];
let parts = 0;
const count = (where, names) => (names || []).filter(old).forEach((n) => (uses[n] ||= []).push(where));
for (const [slug, x] of Object.entries(PLACES)) count(slug, x.from);
for (const [slug, all] of Object.entries(MORE)) {
  for (const x of all) {
    parts += 1;
    count(`${slug} · ${x.name || x.figure || x.who}`, x.from);
    if (x.from?.every(old)) only.push(`${slug} · ${x.name || x.figure || x.who} (${x.from.join(', ')})`);
  }
}
if (list) {
  for (const [name, where] of Object.entries(uses).sort((a, b) => b[1].length - a[1].length)) console.log(`${name} (${NAMES[name]}), ${where.length}\n${where.map((w) => `    ${w}`).join('\n')}`);
  console.log(`\nOn nothing else:\n${only.map((w) => `    ${w}`).join('\n')}`);
}
if (wrong.length) { console.error(`[own-parts] ✗ the words of a page lead to the old site:\n  ${wrong.join('\n  ')}`); process.exit(1); }
console.log(`[own-parts] no words lead to the old site; ${Object.values(uses).flat().length} sources still do, and ${only.length} of ${parts} parts rest on nothing else`);
