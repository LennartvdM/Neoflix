/** Where a part of a page is in Framer: the slug of its item in the collection Parts, so /questions/<page>#<this>. content.mjs gives the items these slugs and the film asks for them by a part's name. */
import { MORE } from '../../wider/content/more.js';
import { PLACES } from '../../wider/content/places.js';

/** Kinds of parts that aren't in Framer yet, with why. */
export const HELD = { clip: 'the videos themselves have to be taken along first' };
export const numbered = (page, n) => `${page}-${String(n + 1).padStart(2, '0')}`;
const shown = (page) => (MORE[page] || []).filter(({ kind }) => !HELD[kind]);
/** `to`: { part: its name }, 'sheet-<id>', 'part-<n>' (as Page.jsx counts), or nothing. */
export function anchorOf(page, to) {
  const its = shown(page);
  const [, sheet] = /^sheet-(.+)$/.exec(to) || [];
  const [, nr] = /^part-(\d+)$/.exec(to) || [];
  const n = sheet ? its.length + (PLACES[page]?.sheets || []).indexOf(sheet) : nr ? its.indexOf(MORE[page]?.[nr]) : to?.part ? its.findIndex(({ name }) => name === to.part) : -1;
  return n < 0 || (sheet && n < its.length) ? null : numbered(page, n);
}
/** An address in a text, as it is here: the site writes a part by its name (/questions/<page>#<the part's name>). A part that isn't here leaves the page. */
export function placeOf(to) {
  const [, sheet] = /^\/sheets\/([\w-]+)$/.exec(to) || [];
  if (sheet) { const on = Object.keys(PLACES).find((slug) => PLACES[slug].sheets?.includes(sheet)); return on ? `/questions/${on}#${anchorOf(on, `sheet-${sheet}`)}` : '/questions/like-ours'; }
  const [, page, name] = /^\/questions\/([\w-]+)#(.+)$/.exec(to) || [];
  if (!page) return to;
  let part = name;
  try { part = decodeURIComponent(name); } catch { /* (it is written out) */ }
  const at = new RegExp(`^${page}-\\d+$`).test(part) ? part : anchorOf(page, { part }) || anchorOf(page, part);
  return `/questions/${page}${at ? `#${at}` : ''}`;
}
