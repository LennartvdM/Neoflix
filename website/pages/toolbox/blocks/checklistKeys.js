/**
 * checklistKeys.js — which lines of a page are tasks, and what each is
 * remembered by. Plain JS (no React) so it can be tested from Node:
 * studio/test/checklist-keys.test.mjs.
 *
 * A task is remembered by a hash of its own words, not by its position, so
 * reordering a page or adding a line above doesn't move a reader's ticks
 * onto the wrong line. Two tasks with the same words get `.1`, `.2`… in
 * document order. A reworded task is a new task and starts unticked.
 */
const textOf = (node) => (node.type === 'text' || node.type === 'inlineCode' ? node.value || '' : (node.children || []).map(textOf).join(''));

function hash(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

/** Every task item in the page, in order: Map of AST node → { key, initial }. */
export function tasksIn(ast) {
  const out = new Map();
  const seen = new Map();
  const walk = (n) => {
    if (!n || typeof n !== 'object') return;
    if (n.type === 'listItem' && n.checked != null) {
      // Its own words, without those of a list nested inside it.
      const own = (n.children || []).filter((c) => c.type !== 'list').map(textOf).join(' ').replace(/\s+/g, ' ').trim();
      const h = hash(own);
      const nth = seen.get(h) || 0;
      seen.set(h, nth + 1);
      out.set(n, { key: nth ? `${h}.${nth}` : h, initial: n.checked === true });
    }
    (n.children || []).forEach(walk);
  };
  walk(ast);
  return out;
}

/**
 * Ticks are filed under the page's address, and pages move
 * (movedPages.js). Someone halfway through a checklist must find it as
 * they left it, so ticks filed under an old address are read as the
 * page's own; the next tick writes them back under the new one.
 * `all` is the whole store ({ [address]: keys }), `moved` the table.
 */
export function followMoves(all, moved) {
  let out = all;
  for (const key of Object.keys(all)) {
    const now = moved[key];
    if (now == null) continue;
    if (out === all) out = { ...all };
    if (!(now in out)) out[now] = all[key];
    delete out[key];
  }
  return out;
}
