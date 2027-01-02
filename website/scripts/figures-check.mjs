/**
 * figures-check.mjs — the figures on the pages (wider/figures/where.js): each stands at a part that exists, and what it is drawn after still stands on that
 * page, word for word (`holds`). A figure says nothing of its own: if a number changes in wider/content/, this is where one hears that a figure has to follow.
 * And no warm colours in it, and no black. In build.sh.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { MORE } from '../wider/content/more.js';
import { PLACES } from '../wider/content/places.js';
import { SHEETS } from '../wider/content/sheets.js';
import { SHORTLY } from '../wider/content/in-short.js';
import { TOOLS } from '../wider/content/tools.js';
import { ALT } from '../wider/figures/alt.js';
import { MARKED, WHERE, keyOf } from '../wider/figures/where.js';
import { REAL } from '../travelling/film/palette.js';

const wrong = [];
let count = 0;
const here = new URL('../wider/figures/', import.meta.url);
const all = ['all.jsx', 'aside.jsx'].map((f) => readFileSync(new URL(f, here), 'utf8').split(/export (?:default|const SCENES =)/)[1]).join();
const strings = (x) => (typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : []);
for (const [slug, at] of Object.entries(WHERE)) {
  if (!PLACES[slug]) { wrong.push(`${slug}: no such page`); continue; }
  const bare = (text) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'); // (a link in it doesn't change what it says)
  const says = strings([MORE[slug], PLACES[slug]]).map(bare);
  for (const [key, it] of Object.entries(at)) {
    count += 1;
    const no = (what) => wrong.push(`${slug}, “${key}” (${it.figure}): ${what}`);
    if (key !== 'top' && !(MORE[slug] || []).some((part) => keyOf(part) === key)) no('there is no such part any more: the figure has nowhere to stand');
    if (!new RegExp(`['\\s{]${it.figure}['\\s:,]`).test(all)) no('there is no such figure in all.jsx');
    if (key !== 'top' && !['before', 'after', 'beside', 'instead'].includes(it.how)) no(`how does it stand there: ${it.how}?`);
    if (it.how === 'instead' && !it.whole && !it.words) no('nothing says what the words under it are called');
    for (const words of it.holds || []) if (!says.some((text) => text.includes(bare(words)))) no(`the page no longer says “${words}”, and the figure is drawn after it`);
  }
}
for (const [sheet, n] of Object.entries(MARKED)) if (SHEETS[sheet]?.parts.length !== n) wrong.push(`the sheet ${sheet} has ${SHEETS[sheet]?.parts.length ?? 'no'} parts, and marks for ${n} (where.js, MARKED; glance.jsx, MARKS)`);
{
  const drawn = [...readFileSync(new URL('moments.jsx', here), 'utf8').matchAll(/^  (?:'([^']+)'|(\w+)): \(/gm)].map(([, a, b]) => a || b);
  for (const { name } of TOOLS) if (!drawn.includes(name)) wrong.push(`moments.jsx has no picture for the list “${name}” (content/tools.js)`);
}
{ // a drawing that is on no page any more goes; `mark` and `glance` come through Figure.jsx
  const used = readFileSync(new URL('where.js', here), 'utf8');
  for (const [, a, b] of all.matchAll(/(?:^|[{,\s])(?:'([\w-]+)'|(\w+)): [A-Z]\w+(?=,| \})/g)) if (!used.includes(`'${a || b}'`)) wrong.push(`${a || b}: drawn, and on no page (all.jsx or aside.jsx)`);
}
// What a walk says (`tells` in more.js, read by Walk.jsx): its links lead somewhere, its words that point are written whole, and no two stops have one name.
for (const [slug, more] of Object.entries(MORE)) for (const part of more) {
  if (!part.tells) continue;
  const no = (what) => wrong.push(`${slug}, “${part.name}”, tells: ${what}`);
  if (new Set(part.tells.map((stop) => stop.at)).size !== part.tells.length) no('two stops have the same name');
  for (const { at, text } of part.tells) {
    if (/[{}]/.test(text.replace(/\{[\w-]+: [^}]+\}/g, ''))) no(`“${at}” has a brace that isn't {name: words}`);
    for (const [, kind, id] of text.matchAll(/\]\(\/(questions|sheets)\/([\w-]+)\)/g)) if (!(kind === 'questions' ? PLACES : SHEETS)[id]) no(`“${at}” leads to /${kind}/${id}, which isn't there`);
  }
}
/** Everything all.jsx gives has to be imported there, once: if one name is missing, not a single figure comes, on any page, and nobody hears of it (it happened in a merge). */
{
  const [before, after] = readFileSync(new URL('all.jsx', here), 'utf8').split('export default');
  const got = [...before.matchAll(/import \{([^}]+)\}/g)].flatMap(([, names]) => names.split(',').map((n) => n.trim().split(' as ').pop()));
  for (const [, name] of after.matchAll(/:\s*(\w+)/g)) if (!got.includes(name)) wrong.push(`all.jsx: ${name} is not imported, and then no figure comes at all`);
  for (const name of new Set(got)) if (got.filter((n) => n === name).length > 1) wrong.push(`all.jsx: ${name} is imported twice`);
}
/** A footage colour that isn't in the film's palette stops every figure on the page, and nobody hears of it either. (Only names written out: `real('floor')`.) */
for (const file of readdirSync(here).filter((f) => f.endsWith('.jsx'))) for (const [, name] of readFileSync(new URL(file, here), 'utf8').matchAll(/\b(?:real|edge)\('(\w+)'/g)) if (!REAL[name]) wrong.push(`${file}: there is no footage colour “${name}” (travelling/film/palette.js)`);
/**
 * For whoever can't see it (the owner, 2026-12-29). A drawing has a name (`role="img"` with an `aria-label`), or it is hidden on purpose (`aria-hidden`), because the words beside it say the same. Never neither: then a
 * screen reader says "image", or reads loose letters out of it. (An <svg x=…> lies in another one, and goes with that.) And a scene beside a text always has its sentence, in alt.js or in the drawing.
 */
const sources = Object.fromEntries(readdirSync(here).filter((f) => f.endsWith('.jsx')).map((f) => [f, readFileSync(new URL(f, here), 'utf8')]));
for (const [file, text] of Object.entries(sources)) for (const [tag] of text.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/<svg\b(?! x=)(?:[^>{]|\{(?:[^{}]|\{[^{}]*\})*\})*>/g)) {
  const [hidden, named] = [/aria-hidden/.test(tag), /role="img"/.test(tag) && /aria-label/.test(tag)];
  if (hidden === named) wrong.push(`${file}: ${tag.slice(0, 90)} … ${hidden ? 'is hidden and has a name as well' : 'has no aria-label (with role="img"), and isn’t hidden (aria-hidden) either'}`);
}
{
  const used = new Set(Object.values(WHERE).flatMap((at) => Object.values(at)).map((it) => it.figure));
  const names = Object.fromEntries([...all.matchAll(/(?:'([\w-]+)'|(\w+)):\s*(\w+)/g)].map(([, a, b, component]) => [a || b, component]));
  for (const figure of new Set(Object.values(WHERE).flatMap((at) => Object.values(at)).filter((it) => it.how === 'beside').map((it) => it.figure))) {
    const own = Object.values(sources).some((text) => new RegExp(`export (?:const|function) ${names[figure]}\\b(?:(?!\\nexport )[\\s\\S])*?(?:role="img"|<Marks [^>]*name=)`).test(text));
    if (own === !!ALT[figure]) wrong.push(`${figure}: ${own ? 'says itself what is in it, and so does alt.js' : 'nothing says what is in this scene (wider/figures/alt.js)'}`);
  }
  for (const figure of Object.keys(ALT)) if (!used.has(figure) && !['glance', 'moment', 'doodles', 'stray'].includes(figure)) wrong.push(`alt.js: ${figure} stands on no page`); // (those two come through Figure.jsx)
  // A scrollytell says at every stop what is in its picture then; and a small picture that differs by where it stands has its words there.
  for (const [slug, at] of Object.entries(WHERE)) for (const [key, { figure }] of Object.entries(at)) {
    const part = (MORE[slug] || []).find((it) => keyOf(it) === key);
    if (!part?.tells || !new RegExp(`export const ${names[figure]} = [^\n]*<Walk `).test(Object.values(sources).join('\n'))) continue;
    if (ALT[figure]?.length !== part.tells.length) wrong.push(`${figure}: ${part.tells.length} stops, and words for the picture at ${ALT[figure]?.length ?? 0} of them (alt.js)`);
  }
  const drawn = readFileSync(new URL('doodles.jsx', here), 'utf8');
  for (const name of ['top', ...SHORTLY.map((group) => group.name)]) if (!ALT.doodles[name] || !new RegExp(`^  (?:'${name}'|${name}): \\(<>`, 'm').test(drawn)) wrong.push(`the contents: nothing in the margin of “${name}”, or no words for it (doodles.jsx, alt.js)`);
  for (const { name } of TOOLS) if (!ALT.moment[name]) wrong.push(`alt.js: nothing says what is in the picture of the list “${name}” (moment)`);
  for (const [figure, it] of Object.entries(ALT)) for (const text of [it].flatMap((x) => (typeof x === 'string' ? [x] : Object.values(x).flat()))) if (!/[.!?]$/.test(text)) wrong.push(`alt.js, ${figure}: not a whole sentence: “${text}”`);
}
/** A figure's name is its class (`nfg-<name>`, Figure.jsx). A part inside another figure with that name takes its colours along to it: that gave the one who keeps count a blue face, for three rounds. */
{
  const names = new Set(Object.values(WHERE).flatMap((at) => Object.values(at)).map((it) => it.figure));
  const of = Object.fromEntries([...all.matchAll(/(?:'([\w-]+)'|(\w+)):\s*(\w+)/g)].map(([, a, b, component]) => [a || b, component])); // (in its own drawing it may)
  for (const [file, text] of Object.entries(sources)) for (const [, said] of text.matchAll(/className=\{?["'`]([^"'`]+)["'`]/g)) for (const one of said.split(/\s+/)) if (one.startsWith('nfg-') && names.has(one.slice(4)) && !new RegExp(`export (?:const|function) ${of[one.slice(4)]}\\b`).test(text)) wrong.push(`${file}: a part of a drawing is called “${one}”, and that is a figure's own name`);
}
/** Red well over blue, or nearly black. */
for (const file of readdirSync(here).filter((f) => /\.(css|jsx?)$/.test(f))) {
  for (const [hex] of readFileSync(new URL(file, here), 'utf8').matchAll(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi)) {
    const [r, g, b] = (hex.length === 4 ? [...hex.slice(1)].map((c) => c + c) : hex.slice(1).match(/../g)).map((c) => parseInt(c, 16));
    if (r > b + 6) wrong.push(`${file}: ${hex} is a warm colour`);
    if (Math.max(r, g, b) < 40) wrong.push(`${file}: ${hex} is as good as black`);
  }
}
if (wrong.length) { console.error(`[figures]\n  ${wrong.join('\n  ')}`); process.exit(1); }
console.log(`[figures] ${count} on the pages: each has its place, and its words are still there`);
