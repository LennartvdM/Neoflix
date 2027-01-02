/**
 * site.js — the whole site in the story's order (ONE-SITE.md). Node-safe, plain data.
 *
 * The owner, 2026-12-27: "I want the entire site to seamlessly flow out of this story, not as this journey. That's not
 * functional, but the same story". So every place of the story has a page under it: the same thing, said in full, as a page
 * one can read, find and print. The film stays above it. The pages follow each other as the story does, and end in what to use.
 *
 * What a page says is in `wider/content/places.js`; this file only says where in the story it belongs.
 */
import { PLACES } from '../wider/content/places.js';
import { SOURCE_HOMES } from '../wider/content/sources.js';
import { QUESTIONS, STORY } from './places.js';

/** The pages that have their home at a place of the story, in the story's order: [the place's id, the page]. */
const HOMES = [
  ['moment', 'we-debrief'],
  ['offer', 'being-recorded'],
  ['rounds', 'a-mistake'],
  ['film', 'does-it-work'],
  ['plan', 'what-it-costs'],
  ['together', 'a-session'],
  ['packet', 'two-units'],
  ['wider', 'elsewhere'],
  ['teach', 'other-uses'],
  ['units', 'like-ours'],
];
/** After the eight questions: what is yours. */
const YOURS = ['how-to-begin', 'to-keep-going', 'to-decide', 'about-neoflix', 'how-this-is-made'];

/** And last, what all of it rests on: the pages the sources lead to (wider/SOURCE-PAGES.md). They have a picture out of the story, and are no place in it. */
export const RESTS_ON = SOURCE_HOMES.map(([, page]) => page);

const named = [...HOMES.map(([, page]) => page), ...QUESTIONS.map((x) => x.slug), ...YOURS, ...RESTS_ON];
/** Every page, in the order one reads them. (A page nobody has given a home comes last, so that none is lost.) */
export const ORDER = [...named, ...Object.keys(PLACES).filter((slug) => !named.includes(slug))].filter((slug) => PLACES[slug]);

const at = (id) => STORY.findIndex((beat) => beat.id === id);
/** Where in the story a page is at home: `{ s }` a place of the story, `{ q }` one of the eight questions. */
export function homeOf(slug) {
  const q = QUESTIONS.findIndex((x) => x.slug === slug);
  if (q >= 0) return { q };
  const home = [...HOMES, ...SOURCE_HOMES].find(([, page]) => page === slug);
  return { s: at(home ? home[0] : 'yours') };
}
/** The page under a place of the story. Some places share one: the desk, the notes and the one colleague are all the first look. Then each has its own part of it (`PARTS`: its name in more.js), and the text goes there as one walks on. */
const DOORS = { ...Object.fromEntries(HOMES), beside: 'we-debrief', desk: 'the-first-look', notes: 'the-first-look', peer: 'the-first-look', yours: 'how-to-begin' };
export const PARTS = { beside: 'What people remember afterwards', plan: 'Finding a time', notes: 'Three more questions, and why', peer: 'Ruben looks back', wider: 'When it’s a conversation' };
export function pageUnder({ s, q }) {
  const slug = s != null ? DOORS[STORY[s]?.id] : QUESTIONS[q]?.slug;
  return slug && PLACES[slug] ? slug : null;
}
/** And where on that page, or null: at its beginning. */
export const partUnder = ({ s }) => PARTS[STORY[s]?.id] ?? null;
/** The contents: the story's places that have pages at home, each with them; then the eight; then what is yours. */
export const CONTENTS = [
  ...HOMES.map(([id, page]) => ({ s: at(id), pages: [page] })),
  { s: at('fork'), pages: QUESTIONS.map((x) => x.slug) },
  { s: at('yours'), pages: ORDER.slice(HOMES.length + QUESTIONS.length).filter((slug) => !RESTS_ON.includes(slug)) },
].map((part) => ({ ...part, pages: part.pages.filter((slug) => PLACES[slug]) }));

/** The marks in the strip of film beside a page: everywhere the story comes, in three rows' parts. A mark is a place: `{ s }`, `{ q }`, or at the last one a page (`slug`). */
export const MARKS = [
  STORY.slice(0, at('yours')).map((beat, s) => ({ s, tag: beat.tag, h: beat.h, fork: beat.id === 'fork' })),
  QUESTIONS.map((x, q) => ({ q, tag: x.short, h: x.question })),
  YOURS.filter((slug) => PLACES[slug]).map((slug) => ({ s: at('yours'), slug, tag: STORY[at('yours')].tag, h: PLACES[slug].title })),
];

export const titleOf = (slug) => PLACES[slug]?.title;

/**
 * A page's address is /questions/<slug>, and /questions for the contents: one address, whether one comes by the story or by a link.
 * Where the site's addresses are not there (the preview is one file) it is ?read=<slug>, or `contents`.
 */
export const READ = 'read';
export const CONTENTS_PAGE = 'contents';
const PAGES = /^\/questions(?:\/([\w-]*))?\/?$/;
const STORY_AT = /^\/travelling\/?$/;
const known = (slug) => (slug && (slug === CONTENTS_PAGE || PLACES[slug]) ? slug : null);
/** The page an address is of, if any. `where`: a location (pathname, search). */
export function readAt(where) {
  const { pathname = '', search = '' } = typeof where === 'string' ? { search: where } : where || {};
  const found = PAGES.exec(pathname);
  if (found) return found[1] ? known(found[1]) : CONTENTS_PAGE;
  return known(new URLSearchParams(search).get(READ));
}
const onSite = (pathname) => PAGES.test(pathname) || STORY_AT.test(pathname);
/** The address of a page, from where one is (`url`, changed in place): the site's own, or ?read= where there are none. */
export function toPage(url, slug) {
  url.hash = ''; // (at which part: the page says that itself, once one is there: `atPart`)
  if (!onSite(url.pathname)) return void url.searchParams.set(READ, slug);
  url.pathname = slug === CONTENTS_PAGE ? '/questions' : `/questions/${slug}`;
  url.search = '';
  return undefined;
}
/** And back to the story's own address (what place it is at, the story says itself: backs.js). */
export function toStory(url) {
  url.hash = '';
  url.searchParams.delete(READ);
  if (PAGES.test(url.pathname)) url.pathname = '/travelling';
}
export const pageAddress = (slug) => (slug === CONTENTS_PAGE ? '/questions' : `/questions/${slug}`);
/** What a link has in it. A click stays in the story; a link that is opened in a new tab, or sent to somebody, has to arrive at the same page and part. (In Framer the whole page is at ?read=: build.mjs.) */
export const linkTo = (slug) => pageAddress(slug);
export const sheetAddress = (slug, sheet) => `${linkTo(slug)}#sheet-${sheet}`;
export const BOARD = '/travelling/?look'; // (the pattern sheet, Board.jsx)
/**
 * A part of a page has an address of its own, to send to somebody: /questions/being-recorded#does-it-get-in-the-way. It is made from its name (more.js), so a new part has one by itself;
 * a sheet's is #sheet-<its name>. `sameAddress`: a name, or what somebody made of it, against a name.
 */
const plain = (name) => name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
export const partAddress = (slug, part) => `${linkTo(slug)}${part ? `#${plain(part)}` : ''}`;
/** What a part was called before 2027-01-02 (EXPLORATION.md, 515): an address somebody kept still arrives. */
const ONCE = new Map([
  ['Who comes, and how often', 'Who comes and how often'],
  ['Asking three times, as in Leiden', 'Asking three times'],
  ['How long, where, and for whom', 'Where it’s kept and for how long'],
  ['One command, two meanings', 'When one command had two meanings'],
  ['Half an hour, from beginning to end', 'How the half hour goes'],
  ['What helps, according to Leiden', 'What Leiden says helps'],
  ['Once in a while, together', 'Looking back together now and then'],
  ['One slide, made three times', 'The same slide made three times'],
  ['What they advise, and what worked for them', 'Their advice and what worked for them'],
  ['Starting, in short', 'How to start'],
  ['The third way: from parts', 'Built from parts'],
  ['The four units, in short', 'How the four units do it'],
].map(([was, is]) => [plain(was), plain(is)]));
export const sameAddress = (a, b) => (ONCE.get(plain(a)) ?? plain(a)) === (ONCE.get(plain(b)) ?? plain(b));
/** The part an address is of, as a page is opened at one (Page.jsx, `anchor`); null: its top. */
export function partAt({ hash = '' } = {}) {
  if (hash.length < 2) return null;
  let says = hash.slice(1);
  try { says = decodeURIComponent(says); } catch { /* (as it stands) */ }
  return /^(sheet-[\w-]+|part-\d+)$/.test(says) ? says : { part: says }; // (`part-3`: what “On this page” has in its links)
}
/** Reading on, the address goes along: the part one is at, or a sheet. No stop of its own, and only on the page it is of. */
export function atPart(slug, part, sheet) {
  try {
    const url = new URL(window.location.href);
    if (readAt(url) !== slug) return;
    url.hash = sheet ? `sheet-${sheet}` : part ? plain(part) : '';
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url);
  } catch { /* A sandboxed frame may refuse; the address is a convenience. */ }
}

/** Looking something up takes a whole question too (wider/find.js): five that show it, under the empty field on the contents, for whoever does not know
    yet what to type. Each has to find its page (scripts/travelling-pages.mjs). */
export const ASK = [
  ['Can parents refuse?', 'the-familys-say'],
  ['What if a mistake is on the recording?', 'a-mistake'],
  ['How long do we keep a recording?', 'kept-for'],
  ['Which camera do we need?', 'what-is-recorded'],
  ['Is there a fee?', 'about-neoflix'],
];
