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
