/**
 * searchIndex.js — search across the toolbox, in the browser.
 *
 * No server and no third party: the index is built from the compiled pages
 * the toolbox has already loaded (docsIndex.js), so a search costs nothing
 * on the network and tells nobody what was typed.
 *
 * A page is cut into sections at its H2/H3 headings; each section is one
 * entry, so a hit can link to the heading it was found under. Plain JS (no
 * React) so it can be tested from Node: studio/test/toolbox-search.test.mjs.
 */

/** Lower case, accents off: "Café" and "cafe" find each other. */
export const fold = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

const stripTags = (html) =>
  String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

const squash = (s) => String(s || '').replace(/\s+/g, ' ').trim();

/** Every word a reader can see in a node, whatever block it is. */
export function textOf(node) {
  if (!node || typeof node !== 'object') return '';
  switch (node.type) {
    case 'text':
    case 'inlineCode':
    case 'code':
      return node.value || '';
    case 'html':
      return stripTags(node.value);
    case 'cards':
      return (node.cards || []).map((c) => stripTags(c.body)).join(' ');
    case 'details':
      return `${stripTags(node.summary)} ${kidsText(node)}`;
    case 'tab':
      return `${node.title || ''} ${kidsText(node)}`;
    case 'figure':
      return `${stripTags(node.caption)} ${node.alt || ''}`;
    case 'file':
      return `${node.name || ''} ${node.caption || ''}`;
    case 'button':
      return node.label || '';
    case 'image':
      return node.alt || '';
    default:
      return kidsText(node);
  }
}
const kidsText = (node) => (node.children || []).map(textOf).join(' ');

/**
 * pages: [{ slug, title, description, trail, ast }] in navigation order
 * (`ast` may be missing: the entry is then the title and description only).
 */
export function buildIndex(pages) {
  const entries = [];
  pages.forEach((page, order) => {
    const base = { slug: page.slug, title: page.title || '', trail: page.trail || '', order };
    let current = { ...base, heading: '', id: '', text: squash(page.description) };
    const push = () => {
      current.text = squash(current.text);
      current._title = fold(current.title);
      current._heading = fold(current.heading);
      current._text = fold(current.text);
      entries.push(current);
    };
    for (const node of page.ast?.children || []) {
      if (node.type === 'heading' && node.depth >= 2 && node.depth <= 3 && node.id) {
        push();
        current = { ...base, heading: squash(textOf(node)), id: node.id, text: '' };
      } else {
        current.text += ` ${textOf(node)}`;
      }
    }
    push();
  });
  return entries;
}

const wordStart = (hay, token) => {
  let i = hay.indexOf(token);
  while (i !== -1) {
    if (i === 0 || !/[a-z0-9]/.test(hay[i - 1])) return true;
    i = hay.indexOf(token, i + 1);
  }
  return false;
};

/** The words of a query, folded; one-letter noise dropped unless it is all there is. */
export function tokensOf(query) {
  const all = fold(query).split(/[^a-z0-9]+/).filter(Boolean);
  const long = all.filter((t) => t.length > 1);
  return long.length ? long : all;
}

/**
 * Best section per page, best pages first. Every word of the query has to
 * be somewhere in the entry (its page title counts); where it is decides
 * the rank: page title, then heading, then text; a word's start beats its
 * middle.
 */
export function search(index, query, limit = 10) {
  const tokens = tokensOf(query);
  if (!tokens.length) return [];
  const best = new Map();
  for (const e of index) {
    let score = 0;
    let inSection = false;
    let ok = true;
    for (const t of tokens) {
      let s = 0;
      if (e._title.includes(t)) s = Math.max(s, wordStart(e._title, t) ? 12 : 8);
      if (e._heading.includes(t)) {
        s = Math.max(s, wordStart(e._heading, t) ? 7 : 5);
        inSection = true;
      }
      if (e._text.includes(t)) {
        s = Math.max(s, wordStart(e._text, t) ? 3 : 2);
        inSection = true;
      }
      if (!s) {
        ok = false;
        break;
      }
      score += s;
    }
    if (!ok) continue;
    // The whole phrase, as typed, is worth more than its words apart.
    const phrase = fold(query).trim();
    if (tokens.length > 1 && (e._title.includes(phrase) || e._heading.includes(phrase) || e._text.includes(phrase))) score += 6;
    // A title-only hit belongs to the page, not to whichever section came first.
    const hit = { entry: e, score: score + (inSection ? 0.5 : 0), inSection };
    const prev = best.get(e.slug);
    if (!prev || hit.score > prev.score) best.set(e.slug, hit);
  }
  return [...best.values()]
    .sort((a, b) => b.score - a.score || a.entry.order - b.entry.order)
    .slice(0, limit)
    .map(({ entry, score, inSection }) => ({
      slug: entry.slug,
      title: entry.title,
      trail: entry.trail,
      heading: inSection ? entry.heading : '',
      id: inSection ? entry.id : '',
      snippet: inSection ? snippetOf(entry, tokens) : squash(index.find((x) => x.slug === entry.slug)?.text).slice(0, 110),
      score,
    }));
}

/** ~110 characters of the entry's text around the first word found. */
function snippetOf(entry, tokens, width = 110) {
  const text = entry.text;
  if (!text) return '';
  let at = -1;
  for (const t of tokens) {
    const i = entry._text.indexOf(t);
    if (i !== -1 && (at === -1 || i < at)) at = i;
  }
  if (at === -1) return text.slice(0, width) + (text.length > width ? '…' : '');
  let start = Math.max(0, at - 36);
  if (start > 0) {
    const sp = text.indexOf(' ', start);
    if (sp !== -1 && sp < at) start = sp + 1;
  }
  let end = Math.min(text.length, start + width);
  if (end < text.length) {
    const sp = text.lastIndexOf(' ', end);
    if (sp > start + 40) end = sp;
  }
  return (start > 0 ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
}

/** Split `text` into [{ text, hit }] so the words searched for can be marked. */
export function highlight(text, query) {
  const tokens = tokensOf(query);
  if (!text || !tokens.length) return [{ text: text || '', hit: false }];
  const folded = fold(text);
  // Folding can only change a string's length where it held combining
  // marks; then positions no longer line up, and plain text is the honest answer.
  if (folded.length !== text.length) return [{ text, hit: false }];
  const marks = new Array(text.length).fill(false);
  for (const t of tokens) {
    let i = folded.indexOf(t);
    while (i !== -1) {
      for (let k = i; k < i + t.length; k++) marks[k] = true;
      i = folded.indexOf(t, i + t.length);
    }
  }
  const out = [];
  let from = 0;
  for (let i = 1; i <= text.length; i++) {
    if (i === text.length || marks[i] !== marks[from]) {
      out.push({ text: text.slice(from, i), hit: marks[from] });
      from = i;
    }
  }
  return out;
}
