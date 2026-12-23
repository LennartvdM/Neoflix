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

const wordsOf = (node) => (typeof node?.value === 'string' ? (node.type === 'html' ? '' : node.value) : (node?.children || []).map(wordsOf).join(''));
const wordsOfCard = (card) => String(card.body || '').replace(/<[^>]+>/g, ' ');

/** FNV-1a over the words with their spaces evened out, folded to 24 bits: a link has to stay short enough for a mail program. '' for a passage without words. */
export function numberFor(words) {
  const text = words.replace(/\s+/g, ' ').trim();
  if (!text) return '';
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return (((h >>> 24) ^ h) & 0xffffff).toString(36);
}

/**
 * Every passage on a page, in reading order: [{ node, words, id, cell }]. `id`:
 * its number, and for the second passage with the same words `-2`: "5 mg" can stand in ten cells
 * and be new in one. `cell`: { table, row, col }.
 */
export function passagesOf(tree) {
  const out = [];
  const met = new Map();
  let tables = 0;
  const add = (node, words, cell) => {
    const number = numberFor(words);
    const nth = (met.get(number) || 0) + 1;
    met.set(number, nth);
    out.push({ node, words, id: number && (nth > 1 ? `${number}-${nth}` : number), cell });
  };
  const walk = (node) => {
    if (!node) return;
    if (PASSAGE.has(node.type)) add(node, wordsOf(node));
    else if (node.type === 'table') {
      const table = tables++;
      (node.children || []).forEach((r, row) => (r.children || []).forEach((c, col) => add(c, wordsOf(c), { table, row, col })));
    } else if (node.cards) node.cards.forEach((c) => add(c, wordsOfCard(c)));
    else (node.children || []).forEach(walk);
  };
  walk(tree);
  return out;
}

/** The numbers in a link's `?changed=`, as a set; null without one. */
export function askedFor(search) {
  const asked = new URLSearchParams(search).get('changed');
  return asked ? new Set(asked.split('.').filter(Boolean)) : null;
}

/** The page's tree with `changed` on every passage in `numbers`, and what folds away around one open. What didn't change is the same object. */
export function markChanged(tree, numbers) {
  const chosen = new Set(passagesOf(tree).filter((p) => numbers.has(p.id)).map((p) => p.node));
  const mark = (node) => {
    if (chosen.has(node)) return { ...node, changed: true };
    if (node?.cards) return { ...node, cards: node.cards.map(mark) };
    if (!node?.children || PASSAGE.has(node.type)) return node;
    const children = node.children.map(mark);
    return children.some((c, i) => c !== node.children[i]) ? { ...node, children, ...(OPENS.has(node.type) && { open: true }) } : node;
  };
  return mark(tree);
}
