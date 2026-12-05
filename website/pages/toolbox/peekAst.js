/**
 * peekAst — the first blocks of a compiled page, made safe to draw a
 * second time: what PeekSheet.jsx renders small when the mouse rests on a
 * page in a navigation.
 *
 * Three things differ from the page itself, all because nobody reads or
 * uses a thumbnail:
 *   - only the first blocks are kept (more than a screen of any page,
 *     since a clicked thumbnail grows to the size of the page);
 *   - headings lose their ids, so a second copy of a page in the document
 *     never answers to the first one's #anchors or its table of contents;
 *   - the world map is marked `still`: its frame is drawn and the map is
 *     never loaded (blocks/WorldMapEmbed.jsx) — mounting it would fetch
 *     half a megabyte of Framer code for a picture two inches wide.
 *
 * The page's own tree is never changed: nodes that need a change are
 * copied, the rest are shared. Plain JS (no JSX), so the tests can read it.
 */

export const PEEK_BLOCKS = 14;

const cache = new WeakMap();

function quiet(node) {
  if (!node || typeof node !== 'object') return node;
  if (node.type === 'worldmap') return { ...node, still: true };
  let out = node;
  if (node.type === 'heading' && node.id != null) out = { ...node, id: undefined };
  if (Array.isArray(node.children)) {
    const kids = node.children.map(quiet);
    if (kids.some((k, i) => k !== node.children[i])) out = { ...out, children: kids };
  }
  return out;
}

export function peekAst(ast) {
  if (!ast) return null;
  let out = cache.get(ast);
  if (!out) {
    out = quiet({ ...ast, children: (ast.children || []).slice(0, PEEK_BLOCKS) });
    cache.set(ast, out);
  }
  return out;
}

const textOf = (node, sep = '') => (node.type === 'text' || node.type === 'inlineCode' ? node.value || '' : (node.children || []).map((c) => textOf(c, sep)).join(sep));
const outlines = new WeakMap();

/**
 * What stands under a thumbnail (PeekFoot.jsx): the page's sections — its
 * headings of the highest rank it uses, the ones "On this page" lists
 * first — and how many words it has. Of the WHOLE page, not the part the
 * thumbnail draws.
 */
export function pageOutline(ast) {
  if (!ast) return { sections: [], words: 0 };
  let out = outlines.get(ast);
  if (!out) {
    const heads = [];
    const walk = (n) => {
      if (!n || typeof n !== 'object') return;
      if (n.type === 'heading') {
        const title = textOf(n).replace(/\s+/g, ' ').replace(/[:：]\s*$/, '').trim(); // "Options:" is a heading; in a list of them the colon is noise
        if (title) heads.push({ depth: n.depth, title });
        return;
      }
      (n.children || []).forEach(walk);
    };
    walk(ast);
    const top = Math.min(...heads.map((h) => h.depth));
    const words = textOf(ast, ' ').split(/\s+/).filter(Boolean).length;
    out = { sections: heads.filter((h) => h.depth === top).map((h) => h.title), words };
    outlines.set(ast, out);
  }
  return out;
}
