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
  ['units', 'like-ours'],
];
/** After the eight questions: what is yours. */
const YOURS = ['how-to-begin', 'to-decide'];

const named = [...HOMES.map(([, page]) => page), ...QUESTIONS.map((x) => x.slug), ...YOURS];
/** Every page, in the order one reads them. (A page nobody has given a home comes last, so that none is lost.) */
export const ORDER = [...named, ...Object.keys(PLACES).filter((slug) => !named.includes(slug))].filter((slug) => PLACES[slug]);

const at = (id) => STORY.findIndex((beat) => beat.id === id);
/** Where in the story a page is at home: `{ s }` a place of the story, `{ q }` one of the eight questions. */
export function homeOf(slug) {
  const q = QUESTIONS.findIndex((x) => x.slug === slug);
  if (q >= 0) return { q };
  const home = HOMES.find(([, page]) => page === slug);
  return { s: at(home ? home[0] : 'yours') };
}
/** The page under a place of the story. Some places share one: the desk, the notes and the one colleague are all the first look. */
const DOORS = { ...Object.fromEntries(HOMES), beside: 'we-debrief', desk: 'the-first-look', notes: 'the-first-look', peer: 'the-first-look', teach: 'how-to-begin', yours: 'how-to-begin' };
export function pageUnder({ s, q }) {
  const slug = s != null ? DOORS[STORY[s]?.id] : QUESTIONS[q]?.slug;
  return slug && PLACES[slug] ? slug : null;
}
/** The contents: the story's places that have pages at home, each with them; then the eight; then what is yours. */
export const CONTENTS = [
  ...HOMES.map(([id, page]) => ({ s: at(id), pages: [page] })),
  { s: at('fork'), pages: QUESTIONS.map((x) => x.slug) },
  { s: at('yours'), pages: ORDER.slice(HOMES.length + QUESTIONS.length) },
].map((part) => ({ ...part, pages: part.pages.filter((slug) => PLACES[slug]) }));

export const titleOf = (slug) => PLACES[slug]?.title;

/** What stands in the address while a page is open: /travelling?read=<slug>, or `contents`. */
export const READ = 'read';
export const CONTENTS_PAGE = 'contents';
export function readAt(search) {
  const slug = new URLSearchParams(search || '').get(READ);
  return slug && (slug === CONTENTS_PAGE || PLACES[slug]) ? slug : null;
}
