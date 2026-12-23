/**
 * replace.js — one word or phrase changed on every page: where it stands,
 * and the page with the chosen places changed.
 *
 * Only in what a visitor reads. An address, a file name, code and the marks
 * around the text are blanked before anything is looked for, at the same
 * length, so a place in the blanked text is that place in the source. The
 * page's description, in its header, is looked at apart. Pure: the view is
 * app/views/Replace.jsx, and it saves nothing by itself.
 */
import { getField, joinPath, setFields } from './jsfields.js';
import { splitFrontmatter, parseFrontmatter, writeFrontmatter } from './gitbook/frontmatter.js';
import { isWords, MACHINE } from './siteCopy.js';

const blank = (m) => '\0'.repeat(m.length);
/** Of a tag, the attributes a visitor reads stay. */
const blankTag = (tag) => tag.replace(/(?<![\w-])((?:title|alt|caption)=")([^"]*)(")|[^]/g, (m, a, words, b) => (a ? blank(a) + words + blank(b) : '\0'));

function readable(text) {
  return text
    .replace(/^( {0,3})(`{3,}|~{3,})[^]*?(?:^ {0,3}\2[`~]*[ \t]*$|$(?![^]))/gm, blank)
    .replace(/<!--[^]*?-->/g, blank)
    .replace(/(`+)(?!`)[^]*?[^`]\1(?!`)/g, (m) => (/\n\s*\n/.test(m) ? m : blank(m)))
    .replace(/\{%\s*content-ref\b[^]*?\{%\s*endcontent-ref\s*%\}/g, blank)
    .replace(/\{%[^]*?%\}/g, blankTag)
    .replace(/\]\((?:<[^>\n]*>|[^()\s]|\([^()\s]*\))*(?:\s+"[^"\n]*")?\)/g, blank)
    .replace(/<(?:https?:|mailto:)[^>\s]*>/g, blank)
    .replace(/<[/a-zA-Z][^>]*>/g, blankTag)
    .replace(/(?:https?:\/\/|www\.)[^\s<>"')\]]+|[^\s@<>()[\]]+@[^\s@<>()[\]]+\.\w+/g, blank)
    .replace(/&(?:#x?)?\w+;|\{#[^}\s]*\}/g, blank);
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** What is looked for. A capital in it has to be there; without one, any will do. `inside`: also within a longer word. */
function pattern(find, inside) {
  const words = find.trim().split(/\s+/).map((w) => escape(w).replace(/['’]/g, "['’]"));
  const body = words.join('(?:[^\\S\\n]+\\n?[^\\S\\n]*|\\n[^\\S\\n]*)');
  return new RegExp(inside ? body : `(?<![\\p{L}\\p{N}])${body}(?![\\p{L}\\p{N}])`, find === find.toLowerCase() ? 'giu' : 'gu');
}

/** `to`, with the capitals `was` had where the find had none: "Providers" at the start of a sentence, "PROVIDERS". */
function inCase(was, find, to) {
  if (find !== find.toLowerCase()) return to;
  if (was.length > 1 && was === was.toUpperCase() && was !== was.toLowerCase()) return to.toUpperCase();
  return was[0] !== was[0].toLowerCase() ? to[0].toUpperCase() + to.slice(1) : to;
}

/** Why `to` can't be put in a page as it is, or null. Signs that mean something in the source would change more than words. */
export function wrongIn(to) {
  if (/[<>[\]{}|*_`\\"#~]/.test(to)) return 'Use words only, without signs such as * [ ] < > or straight quotes.';
  if (/https?:|www\.|\n/.test(to)) return 'Use words only, not an address.';
  return null;
}

function hits(text, seen, { find, to = '', inside = false }) {
  if (!find.trim()) return [];
  const already = to ? to.toLowerCase().indexOf(find.trim().toLowerCase()) : -1;
  const out = [];
  for (const m of seen.matchAll(pattern(find.trim(), inside))) {
    // "video" → "video review" leaves the "video review" that is there alone.
    if (already >= 0 && to.length > find.trim().length && text.slice(m.index - already, m.index - already + to.length).toLowerCase() === to.toLowerCase()) continue;
    const now = to ? inCase(m[0], find.trim(), to) : '';
    // "a provider" → "a assistant": which of the two it should be is for whoever reads it.
    const article = /(?<![\p{L}\p{N}])(an?)\s+$/iu.exec(text.slice(Math.max(0, m.index - 6), m.index))?.[1];
    const vowel = (w) => /^[aeiou]/i.test(w);
    out.push({ at: m.index, was: text.slice(m.index, m.index + m[0].length), now, ...(now && article && vowel(now) !== vowel(m[0]) && vowel(now) !== (article.length > 1) ? { article } : {}) });
  }
  return out;
}

const AROUND = 60;
/** The words around a place, as they read: { before, after }. */
function around(seen, at, length) {
  const clean = (s) => s.replace(/\0+(?=[\s.,;:!?)]|$)/g, '').replace(/\0+/g, ' ').replace(/(^|\n)[ \t]*(?:#{1,6}|[-*+>]|\d+\.)[ \t]+(?:\[[ x]\] )?/g, '$1').replace(/[*_|\\[\]]/g, '').replace(/\s+/g, ' ');
  const from = seen.lastIndexOf('\n\n', at) + 1;
  const to = seen.indexOf('\n\n', at + length);
  const before = clean(seen.slice(Math.max(from, at - 200), at)).replace(/^ /, '');
  const after = clean(seen.slice(at + length, Math.min(to < 0 ? seen.length : to, at + length + 200))).replace(/ $/, '');
  return {
    before: before.length > AROUND ? `…${before.slice(-AROUND).replace(/^\S*\s/, '')}` : before,
    after: after.length > AROUND ? `${after.slice(0, AROUND).replace(/\s\S*$/, '')}…` : after,
  };
}

/**
 * Where it stands on a page: [{ key, where, was, now, before, after }], in
 * order. `where`: 'title', 'heading', 'description' or 'text'.
 */
export function placesIn(raw, query) {
  const { fm, body } = splitFrontmatter(raw);
  const out = [];
  const about = parseFrontmatter(fm).description;
  if (typeof about === 'string') for (const h of hits(about, about, query)) out.push({ key: `d${h.at}`, where: 'description', ...h, ...around(about, h.at, h.was.length) });
  const seen = readable(body);
  const title = /^\s*# /.exec(seen)?.[0].length ?? -1;
  for (const h of hits(body, seen, query)) {
    const line = seen.slice(seen.lastIndexOf('\n', h.at - 1) + 1, h.at);
    const where = title > 0 && h.at >= title && !seen.slice(title, h.at).includes('\n') ? 'title' : /^ {0,3}#{1,6} /.test(line) ? 'heading' : 'text';
    out.push({ key: `t${h.at}`, where, ...h, ...around(seen, h.at, h.was.length) });
  }
  return out;
}

const put = (text, places) => [...places].sort((a, b) => b.at - a.at).reduce((t, p) => t.slice(0, p.at) + p.now + t.slice(p.at + p.was.length), text);

/** The page with the places whose key is in `keys` changed. */
export function changePage(raw, query, keys) {
  const chosen = placesIn(raw, query).filter((p) => keys.has(p.key));
  const { fm, body, fmBlock = '' } = splitFrontmatter(raw);
  const inHeader = chosen.filter((p) => p.where === 'description');
  const data = parseFrontmatter(fm);
  const head = inHeader.length ? writeFrontmatter(fm, { ...data, description: put(data.description, inHeader) }) : fmBlock;
  return head + put(body, chosen.filter((p) => p.where !== 'description'));
}

// --- the words of the site's other pages ------------------------------------

/** Every text in the values `names` of a content module: [{ path, text }]. `joined`: also those with a name of the code in them, `${…}`. */
export function textsOf(source, names, { joined = false } = {}) {
  const out = [];
  const walk = (v, path) => {
    if (isWords(v)) {
      if (joined || !v.includes('${')) out.push({ path, text: v }); // put together by code
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, joinPath(path, i)));
    else if (v && typeof v === 'object' && !v.$ref && !v.$call && !v.$source) for (const [k, x] of Object.entries(v)) if (!MACHINE.test(k)) walk(x, joinPath(path, k));
  };
  for (const name of names) walk(getField(source, name), name);
  return out;
}

/** The same for a content module. A sentence that stands there twice, for laptops and for phones, is one place with `times`. */
export function placesInWords(source, names, query) {
  const rows = new Map();
  for (const { path, text } of textsOf(source, names)) {
    const seen = readable(text);
    for (const h of hits(text, seen, query)) {
      const key = `${h.at}:${text}`;
      const row = rows.get(key) || { key, where: 'text', ...h, ...around(seen, h.at, h.was.length), times: 0, paths: [] };
      row.times++;
      row.paths.push(path);
      rows.set(key, row);
    }
  }
  return [...rows.values()];
}

export function changeWords(source, names, query, keys) {
  const edits = {};
  for (const { path, text } of textsOf(source, names)) {
    const chosen = hits(text, readable(text), query).filter((h) => keys.has(`${h.at}:${text}`));
    if (chosen.length) edits[path] = put(text, chosen);
  }
  return Object.keys(edits).length ? setFields(source, edits) : source;
}
