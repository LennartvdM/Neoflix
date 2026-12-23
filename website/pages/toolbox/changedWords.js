/**
 * changedWords.js — showing a reader which passages of a page a change
 * request changed, in the copy of the site the host makes of it.
 *
 * That copy doesn't know what the live site says, so the link brings it
 * along: `?changed=1k2j3h.9x8y7z`, a short number for every passage that is
 * new or different (studio/core/readFirst.js writes it). The page works out
 * the same numbers and marks the passages that match. No words travel in the
 * address, and a passage that was edited again since simply isn't marked.
 *
 * Never on the live site itself: there the parameter does nothing.
 *
 * Works on a compiled page (scripts/lib/compile-docs.mjs), in the browser and
 * in Node. Plain JS: the tests read it.
 */
const PASSAGE = new Set(['paragraph', 'heading', 'tableCell']);

const OPENS = new Set(['details', 'tab']);

const wordsOf = (node) => (typeof node?.value === 'string' ? node.value.replace(/<[^>]+>/g, '') : (node?.children || []).map(wordsOf).join(''));
const wordsOfCard = (card) => String(card.body || '').replace(/<[^>]+>/g, ' ');

/** FNV-1a over the words with their spaces evened out, folded to 24 bits: a link has to stay short enough for a mail program. '' for a passage without words. */
export function numberFor(words) {
  const text = words.replace(/\s+/g, ' ').trim();
  if (!text) return '';
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return (((h >>> 24) ^ h) & 0xffffff).toString(36);
}

/** The number of every passage on a page, in reading order. */
export function numbersOf(node) {
  if (!node) return [];
  const own = PASSAGE.has(node.type) ? [numberFor(wordsOf(node))] : (node.cards || []).map((c) => numberFor(wordsOfCard(c)));
  return [...own.filter(Boolean), ...(PASSAGE.has(node.type) ? [] : (node.children || []).flatMap(numbersOf))];
}

/** The passages of `after` that `before` doesn't have. */
export function changedIn(before, after) {
  const had = new Set(numbersOf(before));
  return [...new Set(numbersOf(after))].filter((n) => !had.has(n));
}

/** The numbers in a link's `?changed=`, as a set; null without one. */
export function askedFor(search) {
  const asked = new URLSearchParams(search).get('changed');
  return asked ? new Set(asked.split('.').filter(Boolean)) : null;
}

/** The page's tree with `changed` on every passage in `numbers`, and what folds away around one open. What didn't change is the same object. */
export function markChanged(node, numbers) {
  if (!node) return node;
  if (PASSAGE.has(node.type)) return numbers.has(numberFor(wordsOf(node))) ? { ...node, changed: true } : node;
  if (node.cards) return { ...node, cards: node.cards.map((c) => (numbers.has(numberFor(wordsOfCard(c))) ? { ...c, changed: true } : c)) };
  if (!node.children) return node;
  const children = node.children.map((c) => markChanged(c, numbers));
  return children.some((c, i) => c !== node.children[i]) ? { ...node, children, ...(OPENS.has(node.type) && { open: true }) } : node;
}
