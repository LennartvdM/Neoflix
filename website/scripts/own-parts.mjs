/**
 * own-parts.mjs — nobody who reads here is sent to the site from before (wider/SOURCE-PAGES.md). In build.sh: it takes the pages as they go to Framer (framer/content.mjs), where a link that has no page
 * of its own turns into one to the old address, and everything the film and the pages name as a source. What still leads there has to be in `WAITING`, and that list only gets shorter: a link to
 * an old page that isn't in it fails the build, and so does an old page in it that nothing leads to any more. `--list` says from where.
 */
import { LINKS, NAMES, PLACES } from '../wider/content/places.js';
import { MORE } from '../wider/content/more.js';
import { SOURCES, STORY, UNITS } from '../travelling/places.js';
import { OLD, content } from '../framer/content.mjs';

const P = '/publications';
const F = '/toolbox/level-1-fundamentals/';
const A = '/toolbox/level-2-in-action/';
const G = '/toolbox/level-3-growth/';
/** Old pages that have no page here yet. */
const WAITING = [
  P, ...['narrative-review', 'providers-perspective', 'record-reflect-refine', 'driving-research', 'international-collaboration'].map((x) => `${P}/${x}`),
  ...['1.1-beyond-the-procedure', '1.2-use-cases', '1.3-history-of-videorecording-in-healthcare', '1.4-unburdening-the-process'].map((x) => `${F}1.-preproduction/${x}`),
  ...['2.1-pioneer-team', '2.2-gaining-team-buy-in', '2.3-tips-and-tricks'].map((x) => `${F}2.-planning-your-initiative/${x}`),
  ...['3.2-simple', '3.3-small'].map((x) => `${F}3.-safe-simple-and-small/${x}`),
  ...['5.1-obtain-consent', '5.3-privacy-considerations'].map((x) => `${A}5.-preparation-and-consent/${x}`),
  `${A}6.-recording-equipment`, `${A}7.-creating-footage/7.2-clear-audio`, ...['8.1-positioning', '8.2-settings', '8.3-during-recording'].map((x) => `${A}8.-recording-during-the-intervention/${x}`),
  `${A}9.-after-the-intervention`, `${A}9.-after-the-intervention/9.2-simple-video-editing`, `${A}10.-previewing`, `${A}10.-previewing/10.1-questions-to-ask-during-previewing`,
  ...['11.1-getting-the-most-out-of-your-neoflix-session', '11.3-tasks-of-the-chair'].map((x) => `${A}11.-lets-neoflix/${x}`),
  `${A}13.1-the-neoflix-approach`, ...['13.1-protocol-or-equipment-adjustment', '13.2-input-for-research', '13.3-learning-from-variety-or-best-practices', '13.4-development-of-training-programs-or-educational-material'].map((x) => `${A}13.1-the-neoflix-approach/${x}`),
  `${A}14.-education-and-training`, `${A}15.-recordings-for-research`, `${A}16.-tool-for-implementing-new-practices`, `${G}17.-continuous-improvement`, `${G}18.-expanding-your-video-program`,
];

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

const wrong = [
  ...Object.entries(from).filter(([to]) => !WAITING.includes(to)).map(([to, where]) => `${to} is the site from before: give it a page here (${where.slice(0, 4).join('; ')})`),
  ...WAITING.filter((to) => !from[to]).map((to) => `nothing leads to ${to} any more: take it from the list in scripts/own-parts.mjs`),
  ...Object.entries(NAMES).filter(([name, title]) => /old toolbox/i.test(title) && ours(LINKS[name] || SOURCES[name]?.to)).map(([name, title]) => `“${title}” (${name}) is on this site now, and is still called old`),
];
if (list) for (const [to, where] of Object.entries(from).sort((a, b) => b[1].length - a[1].length)) console.log(`${to}, ${where.length}\n${where.map((w) => `    ${w}`).join('\n')}`);
if (wrong.length) { console.error(`[own-parts] ✗\n  ${wrong.join('\n  ')}`); process.exit(1); }
console.log(`[own-parts] ${count ? `${count} links still lead to ${WAITING.length} pages of the site from before, all of them known; no new ones` : 'nothing leads to the site from before'} (${Object.keys(PLACES).length} pages, ${Object.values(MORE).flat().length} parts)`);
