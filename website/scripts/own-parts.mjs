/**
 * own-parts.mjs — nobody who reads here is sent to the site from before (wider/SOURCE-PAGES.md). In build.sh: it takes the pages as they go to Framer (framer/content.mjs), where a link that has no page
 * of its own turns into one to the old address, and everything the film and the pages name as a source. What still leads there has to be in `WAITING`, and that list only gets shorter: a link to
 * an old page that isn't in it fails the build, and so does an old page in it that nothing leads to any more. `--list` says from where.
 */
import { LINKS, NAMES, PLACES } from '../wider/content/places.js';
import { MORE } from '../wider/content/more.js';
import { SHEETS } from '../wider/content/sheets.js';
import { SOURCES, STORY, UNITS } from '../travelling/places.js';
import { OLD, content } from '../framer/content.mjs';

/** Old pages that have no page here yet. (None, since 2027-01-02. A new source of that kind gets its part on the advice page: `ADVISED` in wider/content/sources.js.) */
const WAITING = [];

const list = process.argv.includes('--list');
const from = {}; // the old page: where it is led to from
const old = (to, where) => { (from[to] ||= []).push(where); };
const links = (html, where) => { for (const [, to] of (html || '').matchAll(/href="([^"]+)"/g)) { const path = to.startsWith(OLD) ? to.slice(OLD.length) : to; if (path !== to || /^\/(?!questions|sheets|\?)/.test(to)) old(path, where); } };
const { pages, parts } = content();
for (const x of pages) for (const html of [x.answer, x.unknown, x.sources, ...(x.units || []).map((unit) => unit.body)]) links(html, x.slug);
for (const x of parts) { links(x.body, `${x.page} · ${x.name || x.kind}`); links(x.from, `${x.page} · ${x.name || x.kind}`); }
const count = Object.values(from).flat().length;
// And what is named only in the film, or nowhere (then it can go from its list).
const ours = (to) => !to || /^\/(questions|sheets|travelling)\b|^https?:/.test(to);
const names = (what, all) => Object.entries(all).filter(([, to]) => !ours(to)).forEach(([name, to]) => { from[to] ||= [`${what}: ${name}`]; });
names('a source', { ...Object.fromEntries(Object.entries(SOURCES).map(([name, x]) => [name, x.to])), ...LINKS });
names('the film', Object.fromEntries([...STORY.map((x) => [x.id, x.leads?.to]), ...UNITS.map((x) => [x.name, x.page])]));

const wordsOf = (x) => (typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(wordsOf) : []);
const wrong = [
  ...Object.entries(from).filter(([to]) => !WAITING.includes(to)).map(([to, where]) => `${to} is the site from before: give it a page here (${where.slice(0, 4).join('; ')})`),
  ...WAITING.filter((to) => !from[to]).map((to) => `nothing leads to ${to} any more: take it from the list in scripts/own-parts.mjs`),
  // (Nor is anybody told about it: to a reader there is one site.)
  ...wordsOf([PLACES, MORE, SHEETS, NAMES]).filter((text) => /old (neoflix )?(toolbox|site)/i.test(text)).map((text) => `“${text.slice(0, 90)}…” speaks of the old site`),
];
if (list) for (const [to, where] of Object.entries(from).sort((a, b) => b[1].length - a[1].length)) console.log(`${to}, ${where.length}\n${where.map((w) => `    ${w}`).join('\n')}`);
if (wrong.length) { console.error(`[own-parts] ✗\n  ${wrong.join('\n  ')}`); process.exit(1); }
console.log(`[own-parts] ${count ? `${count} links still lead to ${WAITING.length} pages of the site from before, all of them known; no new ones` : 'nothing leads to the site from before'} (${Object.keys(PLACES).length} pages, ${Object.values(MORE).flat().length} parts)`);
