/**
 * cardTones.js — what a toolbox card may be given beyond GitBook's cards:
 * a colour from a short palette, and a mark that says what the colour
 * means, so the meaning never rests on colour alone (a reader who can't
 * tell red from green, a black-and-white print).
 *
 * In the markdown it is two attributes on the card's row:
 *
 *   <tr data-color="green" data-mark="check">
 *
 * One list, three readers: the build (scripts/lib/compile-docs.mjs), the
 * Studio (studio/core/gitbook, studio/editor/schema.js) and the page
 * (pages/toolbox/blocks/Cards.jsx; the colours themselves are the --tone-*
 * variables in pages/toolbox/docs.css). Node-safe: no imports.
 */
export const CARD_COLORS = ['green', 'red', 'orange', 'yellow', 'blue', 'purple'];
export const CARD_MARKS = ['check', 'cross', 'warning', 'info'];

/** The pairs an editor reaches for most: a meaning, its colour and its mark. */
export const CARD_MEANINGS = [
  { id: 'do', label: 'Do', color: 'green', mark: 'check' },
  { id: 'dont', label: 'Don’t', color: 'red', mark: 'cross' },
  { id: 'careful', label: 'Careful', color: 'orange', mark: 'warning' },
  { id: 'note', label: 'Note', color: 'blue', mark: 'info' },
];

export const cardColor = (v) => (CARD_COLORS.includes(v) ? v : null);
export const cardMark = (v) => (CARD_MARKS.includes(v) ? v : null);
