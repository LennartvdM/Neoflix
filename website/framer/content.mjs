/**
 * content.mjs — the pages as data for Framer's CMS, out of the one home of their words (wider/content/): nothing is rewritten here.
 *
 * Two collections (what Framer's Basic plan has room for):
 *   Pages   one item a page: /questions/<slug>. Its answer, what isn't known, where it is from, its place in the film, the page before and the next.
 *   Parts   what a page has under its answer: each a name, its text as Framer's own rich text, its source, and the number of its drawing.
 * So on a page in Framer both are Framer's: its text styles, its layout, its lists. Only the film above and the drawings beside are code.
 */
import { readFileSync } from 'node:fs';
import { HELD as LATER, anchorOf, numbered, placeOf } from './engine/anchors.js';
import { homeOf, ORDER, placeAtHome } from './order.mjs';
import { SOURCES, STORY, UNITS, answerOf } from '../travelling/places.js';
import { SCENES, addressOf, storyAddress } from '../travelling/world.js';
import { CONTENTS } from '../travelling/site.js';
import { MORE } from '../wider/content/more.js';
import { LINKS, NAMES, PLACES, bare, cut, paragraphs } from '../wider/content/places.js';
import { SHEETS } from '../wider/content/sheets.js';
import { SHORT } from '../wider/content/in-short.js';
import { isSource, journalOf } from '../wider/content/sources.js';
import { figureAt } from '../wider/figures/where.js';

const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** A sheet has no address of its own here: it stands whole on its page. */
const sheetHome = (id) => Object.keys(PLACES).find((slug) => PLACES[slug].sheets?.includes(id));
/** The site from before (papers, their PDFs, the old toolbox) lives on at Netlify's own address, now that neoflix.care is this one. What would lead there fails the build (scripts/own-parts.mjs); who comes by an old address goes to its page here (moved.mjs). */
export const OLD = 'https://neoflixduplicate.netlify.app';
/** A paper's file is on Framer's servers, like the pictures; until it has gone up (on-framer.json) its link leads to the journal. */
const there = JSON.parse(readFileSync(new URL('./on-framer.json', import.meta.url), 'utf8'));
const fileOf = (to) => there[to.slice(1)]?.url || journalOf(to);
/** The film plays in the story's own interface; Framer's plain pages have no player (in full: a link in Framer can't hold `/?…`). build.mjs puts the same into the code. */
export const filmHere = (at) => `https://neoflix.care/?read=a-session&film=${Math.floor(at)}`;
export const address = (to) => {
  const [, second] = /^\/questions\/a-session\?film=(\d+)$/.exec(to) || [];
  if (second) return filmHere(second);
  if (to.startsWith('/papers/')) return fileOf(to);
  const [, sheet] = /^\/sheets\/([\w-]+)$/.exec(to) || [];
  if (sheet && sheetHome(sheet)) return `/questions/${sheetHome(sheet)}`;
  return /^\/questions(\/|$)/.test(to) || !to.startsWith('/') ? placeOf(to) : OLD + to;
};
const line = (text) => cut(text).map((bit) => (bit.to ? `<a href="${esc(address(bit.to))}">${esc(bit.words)}</a>` : esc(bit))).join('');
const prose = (text) => paragraphs(text).map((p) => `<p>${line(p)}</p>`).join('');
const sourceOf = (name) => {
  const to = LINKS[name] || SOURCES[name]?.to;
  const title = NAMES[name] || `${name}: ${SOURCES[name]?.title || 'the page'}`.replace(': the page', '');
  return to ? `<a href="${esc(address(to))}">${esc(title)}</a>` : esc(title);
};
const froms = (names) => [].concat(names || []).map(sourceOf).join('; ');
const clock = (at) => `${Math.floor(at / 60)}:${String(at % 60).padStart(2, '0')}`;

/** A part as rich text. A kind nobody has told about here stops the build. */
const KINDS = {
  table: ({ heads, rows }) => `<table><thead><tr>${heads.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${line(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`,
  steps: ({ steps }, start) => `<ol${start > 1 ? ` start="${start}"` : ''}>${steps.map(({ title, text }) => `<li><p><strong>${esc(title)}</strong>${text ? ` ${line(text)}` : ''}</p></li>`).join('')}</ol>`,
  list: ({ lines }) => `<ul>${lines.map((l) => `<li><p>${line(l)}</p></li>`).join('')}</ul>`,
  number: ({ figure, what }) => `<h3>${esc(figure)}</h3><p>${line(what)}</p>`,
  passage: ({ text, who }) => `<blockquote>${paragraphs(text).map((p, n, all) => `<p>“${esc(p)}${n === all.length - 1 ? '”' : ''}</p>`).join('')}</blockquote><p>${who ? `${esc(who)}. ` : ''}Word for word.</p>`,
  dialogue: ({ lines, at }) => `${lines.map(({ who, text }) => `<p><strong>${esc(who)}</strong> ${esc(text)}</p>`).join('')}<p>Word for word, from the film’s subtitles${at != null ? `, from ${clock(at)}` : ''}.</p>`,
  history: ({ text }) => prose(text),
  text: ({ text }) => prose(text),
  ...Object.fromEntries(Object.keys(LATER).map((kind) => [kind, null])), // not yet (build.mjs reports them as held)
};

/** With `mail: false` the parts that have the units' mail addresses stay out. (They are public: in the old toolbox, where the units invite one to write.) */
const HELD = /[\w.]+@[\w-]+\.\w+/;
export function content({ mail = true } = {}) {
  const [parts, held] = [[], []];
  const pages = ORDER.map((slug, n) => {
    const { title, text, open, from, sheets } = PLACES[slug];
    const home = homeOf(slug);
    let count = 0;
    const add = (part) => parts.push({ slug: numbered(slug, parts.filter((p) => p.page === slug).length), page: slug, order: parts.length, name: '', from: '', figure: -1, says: false, ...part });
    (MORE[slug] || []).forEach((part, at) => {
      if (!(part.kind in KINDS)) throw new Error(`content.mjs has no way to write a part of kind "${part.kind}" (${slug}, ${part.name})`);
      if (!KINDS[part.kind]) return void held.push(`${slug}: ${part.name || part.kind}`);
      count = part.kind === 'steps' ? (part.continues ? count : 0) : count;
      const body = `${part.gist ? `<p>${line(part.gist)}</p>` : ''}${KINDS[part.kind](part, count + 1)}`; // (where `says` is true the plain page leaves the body out, and engine/figure.jsx says the gist: at the next release it needs a place of its own there)
      if (part.kind === 'steps') count += part.steps.length;
      const foot = [part.note ? line(part.note) : '', part.from ? `From: ${froms(part.from)}.` : ''].filter(Boolean).join(' ');
      if (!mail && HELD.test(JSON.stringify(part))) return void held.push(`${slug}: ${part.name || part.kind}`);
      add({ name: part.name || '', kind: part.kind, body, from: foot, figure: figureAt(slug, part) ? at : -1, says: figureAt(slug, part)?.how === 'instead' });
      if (mail && part.name && MORE[slug].findIndex(({ name }) => name === part.name) === at && anchorOf(slug, { part: part.name }) !== parts.at(-1).slug) throw new Error(`the film would lead to the wrong part: ${slug}, ${part.name}`); // `says`: the drawing holds the words as well, so the text is not set under it once more
    });
    (sheets || []).forEach((id) => {
      const sheet = SHEETS[id];
      add({ name: sheet.title, kind: 'sheet', body: `<p>${esc(sheet.use)}</p>${sheet.parts.map((part) => `<h3>${esc(part.name)}</h3>${part.lines ? `<ul>${part.lines.map((l) => `<li><p>${esc(l)}</p></li>`).join('')}</ul>` : part.fill.map(([a, b]) => `<p><strong>${esc(a)}</strong> ${esc(b)}</p>`).join('')}`).join('')}`, from: esc(sheet.note || '') });
    });
    const place = home.q != null ? SCENES.questions[home.q] : SCENES.story[home.s];
    return {
      slug, title, order: n + 1,
      tag: slug === SHORT ? 'Contents' : isSource(slug) ? 'Where it comes from' : home.q != null ? 'Eight questions' : STORY[home.s].tag,
      summary: bare(paragraphs(text)[0]),
      answer: prose(text),
      unknown: open ? `<p>${line(open)}</p>` : '',
      sources: !from.length ? '' : `<ul>${from.map((name) => `<li><p>${sourceOf(name)}</p></li>`).join('')}</ul>`,
      // The four units side by side: a field each, so that in Framer they are four cards of its own.
      units: home.q != null ? UNITS.map((unit, u) => { const { h, b } = answerOf(home.q, u); return { name: unit.name, body: `<p><strong>${esc(h)}</strong> ${esc(b)}</p>` }; }) : null,
      chapter: isSource(slug) ? 'Where it comes from' : CONTENTS.find(({ pages: its }) => its.includes(slug))?.pages.length > 1 ? (home.q != null ? 'Eight questions' : 'Your unit') : 'The story',
      place, still: placeAtHome(home),
      film: `/${home.q != null ? addressOf(home.q, 0) : storyAddress(home.s)}`, // back into the film, where this page is at home
      previous: ORDER[n - 1] || '', previousTitle: PLACES[ORDER[n - 1]]?.title || '', next: ORDER[n + 1] || '', nextTitle: PLACES[ORDER[n + 1]]?.title || '',
    };
  });
  return { pages, parts, held };
}
