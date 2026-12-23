/**
 * readFirst.js — asking someone without the Studio to read a change before
 * it is on the site: which pages it is about, and the message with a link to
 * each in the preview. A doctor who has to agree to a text needs that page,
 * not a homepage and a hint.
 */
import { say, sayCount } from '../../shared/say.js';
import { compilePage } from '../../scripts/lib/compile-docs.mjs';
import { passagesOf } from '../../pages/toolbox/changedWords.js';
import { docDiff, pageAddress } from './changeSummary.js';
import { likeness, pairs, placeCells, same } from './passages.js';
import { SITE_FILES } from './sitePages.js';
import { goodbye } from './writeBack.js';

const DOCS = 'docs-content/';
const MOST = 8;
/** Longer than this, and a mail program may cut the message off, or not open at all. */
export const MAIL_TAKES = 1900;
const HEADINGS = 4;
const PASSAGES = 24; // more than this, and most of the page is new

const titleOf = (text, path) => /^#\s+(.+?)\s*$/m.exec(text || '')?.[1].replace(/[*_`]/g, '') || path.split('/').pop().replace(/\.md$/, '');

const treeOf = (text, path) => compilePage(text, path.slice(DOCS.length), { assetMap: new Map(), pageSlugs: new Set(), usedAssets: new Set(), assetUrl: (name) => name });

const LIKE = 0.35; // less, and it isn't the same sentence in other words
const long = (words) => words.split(/\s+/).length > 3;

/** What isn't a passage and can change all the same: a picture, a box's kind, a tab's title, code, a button. */
function otherThings(ast) {
  const out = [];
  const lists = [];
  const walk = (node) => {
    if (!node || ['paragraph', 'heading', 'tableCell'].includes(node.type)) return;
    const own = Object.entries(node).filter(([k, v]) => !['type', 'children', 'cards', 'open', 'id'].includes(k) && v != null && v !== '' && (v !== false || k === 'checked'));
    const said = JSON.stringify([node.type, own]);
    if (node.type === 'list') lists.push(said);
    else if (own.length && node.type !== 'table') out.push(said);
    (node.children || []).forEach(walk);
  };
  walk(ast);
  return { things: out.join(), lists };
}

/**
 * What the reader sees of it. `marks`: the end of the page's address (changedWords.js), or ''.
 * `less`: something went, without other words for it in its place. `more`: something changed that
 * gets no mark. `much`: too much changed to mark. The message says all of these: whoever
 * agrees to a dose must not think that the yellow is all there is.
 */
function marksFor(f) {
  if (f.before == null) return { marks: '', less: false, more: false, much: false };
  const [was, now] = [treeOf(f.before, f.path), treeOf(f.after, f.path)];
  const [before, after] = [was, now].map(({ ast }) =>
    passagesOf(ast)
      .map((p) => ({ key: p.words.replace(/\s+/g, ' ').trim(), kind: p.node.type || 'card', cell: p.cell, id: p.id, whole: JSON.stringify(p.node, (k, v) => (k === 'id' ? undefined : v)) }))
      .filter((p) => p.key || p.cell),
  );
  placeCells(before, after);
  const numbers = [];
  const often = (list) => list.reduce((m, p) => m.set(p.key, (m.get(p.key) || 0) + 1), new Map());
  const [had, has] = [often(before), often(after)];
  let less = false;
  const mark = (p) => p.id && numbers.push(p.id);
  let [i, j] = [0, 0];
  for (const [a, b] of [...same(before.map((p) => p.at), after.map((p) => p.at)), [before.length, after.length]]) {
    const [gone, came] = [before.slice(i, a), after.slice(j, b)];
    came.forEach(mark);
    const other = new Map(pairs(gone, came));
    if (gone.some((p, k) => p.key && (has.get(p.key) || 0) < had.get(p.key) && (!other.has(k) || (long(p.key) && likeness(p.key, came[other.get(k)].key) < LIKE)))) less = true;
    if (b < after.length && before[a].whole !== after[b].whole) {
      mark(after[b]);
      if (!after[b].key) less = true;
    }
    [i, j] = [a + 1, b + 1];
  }
  const [x, y] = [was, now].map(({ ast }) => otherThings(ast));
  const more = x.things !== y.things || (x.lists.length === y.lists.length && x.lists.join() !== y.lists.join()) || was.title !== now.title || (was.frontmatter?.description || '') !== (now.frontmatter?.description || '');
  const much = numbers.length > PASSAGES;
  return { marks: numbers.length && !much ? `?changed=${numbers.join('.')}` : '', less, more: more && !much, much };
}

/** Is there a page to read for this file? `f` as compare() gives it. */
export const isReadable = (f) => f.status !== 'removed' && ((f.path.startsWith(DOCS) && f.path.endsWith('.md') && f.path !== `${DOCS}SUMMARY.md`) || !!SITE_FILES[f.path]?.page.live);

/** The pages to read: files with { path, before, after } → [{ title, at, isNew, under, marks, less, more, much }], one for each address. */
export function pagesToRead(files) {
  const out = new Map();
  for (const f of files) {
    if (f.after == null || !isReadable(f)) continue;
    const site = SITE_FILES[f.path];
    if (site) {
      if (!out.has(site.page.live)) out.set(site.page.live, { title: site.page.name, at: site.page.live, isNew: false, under: [], marks: '', less: false });
      continue;
    }
    const stays = new Set([...f.after.matchAll(/^#{2,4}\s+(.+?)\s*$/gm)].map((m) => m[1].replace(/<[^>]+>/g, '').replace(/[*_`]/g, '').trim()));
    const under = f.before == null ? [] : docDiff(f.before, f.after).sections.filter((h) => stays.has(h));
    out.set(pageAddress(f.path), { title: titleOf(f.after, f.path), at: pageAddress(f.path), isNew: f.before == null, under: under.length > HEADINGS ? [] : under, ...marksFor(f) });
  }
  return [...out.values()];
}

/** The message: { subject, body }, in the site's language. `preview`: where the copy of the site with the change in it stands. */
export function readFirst(pages, { preview, site, from }) {
  const root = preview.replace(/\/+$/, '');
  const block = (p) => [
    p.isNew ? say('“{title}”, a new page', p) : `“${p.title}”`,
    p.under.length > 0 && say('Changed under: {headings}', { headings: p.under.map((h) => `“${h}”`).join(', ') }),
    [p.marks && say('What changed is marked in yellow.'), p.much && say('Much of this page has changed.'), p.less && say('Something was taken out.'), p.more && say('Something changed that has no mark, such as a picture, a box or a title.')].filter(Boolean).join(' '),
    root + p.at + p.marks,
  ].filter(Boolean).join('\n');
  const subject = say('Would you read this before it goes on {site}?', { site });
  const more = pages.length - MOST;
  return {
    subject,
    body: [
      say('Hello,'),
      `${subject} ${say('Visitors don’t see it yet: the link opens a copy of the site with the change in it.')}`,
      ...(pages.length ? pages.slice(0, MOST).map(block) : [root]),
      more > 0 && sayCount(more, 'And one more page.', 'And {n} more pages.'),
      say('Is it right like this? If not, tell me what should be different.'),
      goodbye(from),
    ].filter(Boolean).join('\n\n'),
  };
}
