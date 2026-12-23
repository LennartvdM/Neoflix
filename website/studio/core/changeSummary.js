/**
 * changeSummary.js — what a change request changes, in words, worked out
 * from the files alone (no language model): a title and a short list a
 * reviewer can read on GitHub without opening the diff.
 *
 * Each changed file is put in a category by its path, and each category
 * has its own way of reading a before/after pair:
 *
 *   toolbox page    docs-content/**.md — its title, new / deleted /
 *                   edited, how many words came and went, under which
 *                   headings, and links or images added or taken out
 *   contents        docs-content/SUMMARY.md — pages added, removed,
 *                   renamed or moved in the table of contents
 *   site words      the content modules the Studio edits (rule 13 in
 *                   CLAUDE.md): each named value is read with jsfields on
 *                   both sides and compared, so a change is named for what
 *                   it is ("Publications: the order of the papers"), with
 *                   short texts shown before → after
 *   files           images, PDFs and other uploads: added, replaced, removed
 *
 * Pure (no DOM, no Node APIs): the Studio runs it in the browser, the
 * tests in Node.
 *
 * The summary rides in the pull request's body after the editor's own
 * description, behind a marker (`<!-- studio-summary:{…} -->`), so the
 * Studio can show and edit her words alone and write the summary again
 * after every save: `joinSummary` / `splitSummary`.
 */
import { getField } from './jsfields.js';
import { parseSummary, flatten } from './summary.js';
import { SITE_PAGES } from '../../site.pages.js';
import { SITE_FILES, areaOf, pageNameAt, pageOfFile } from './sitePages.js';
import { readWhose, WHOSE_FILE } from './whose.js';
import { isOwnPage, pathOf } from '../../pages/toolbox/address.js';
import { newsOf } from '../../pages/toolbox/news.js';
import { checkedOn } from '../../pages/toolbox/checked.js';
import { parseFrontmatter, splitFrontmatter, writeFrontmatter } from './gitbook/frontmatter.js';
import { aOne, describedAt, itemTitle } from './describedPage.js';
import { ADDRESS_FILES, MOVED, readMoved, relink, slugOf } from './addresses.js';
import { relinkHeadings, renamedHeadings } from './headings.js';

const DOCS = 'docs-content/';
const CONTENTS = 'docs-content/SUMMARY.md';
// ADDRESS_FILES are written when a page moves or goes (CLAUDE.md rule 14); that itself is the news.
const MAX_LINES = 40;

// =============================================================================
// the pull request's body
// =============================================================================

const MARK_RE = /\n*<!--\s*studio-summary:(.*?)\s*-->[ \t]*\n?/;

/** Her description and the summary, as one body. `title` is the title the summary gave. */
export function joinSummary(description, summary, title) {
  const text = String(description || '').trimEnd();
  if (!summary) return text;
  const meta = JSON.stringify({ title: title || '' }).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
  return `${text}${text ? '\n\n' : ''}<!-- studio-summary:${meta} -->\n${summary}`;
}

/** A body → { description (hers), summary, title (the one the summary gave, if any) }. */
export function splitSummary(body) {
  const s = String(body || '');
  const m = MARK_RE.exec(s);
  if (!m) return { description: s, summary: '', title: '' };
  let title = '';
  try {
    title = String(JSON.parse(m[1]).title || '');
  } catch {
    /* a marker someone typed by hand: no title */
  }
  return { description: s.slice(0, m.index), summary: s.slice(m.index + m[0].length).trim(), title };
}

// =============================================================================
// the summary
// =============================================================================

/**
 * files: [{ path, before, after, binary? }] — `before`/`after` the text on
 * each side (null where the file doesn't exist; for a binary, any truthy
 * value for "exists"). → { title, summary (markdown), groups }.
 * `siteUrl` makes the pages into links.
 */
export function summarize(files, { siteUrl = '' } = {}) {
  const groups = new Map(); // area → { link, lines: [] , headline: [] }
  const group = (area, link) => {
    if (!groups.has(area)) groups.set(area, { area, link, lines: [], heads: [] });
    const g = groups.get(area);
    if (link && !g.link) g.link = link;
    return g;
  };
  const url = (p) => (siteUrl ? `${siteUrl.replace(/\/$/, '')}${p}` : '');

  const list = (files || []).filter((f) => f && typeof f.path === 'string' && (f.before != null || f.after != null));
  const pages = list.filter((f) => f.path.startsWith(DOCS) && f.path.endsWith('.md') && f.path !== CONTENTS && !f.binary);
  const contents = list.find((f) => f.path === CONTENTS);
  const site = list.filter((f) => SITE_FILES[f.path] && !f.binary);
  const redirects = list.filter((f) => ADDRESS_FILES.includes(f.path));
  const other = list.filter((f) => !pages.includes(f) && f !== contents && !site.includes(f) && !redirects.includes(f));

  const relOf = (path) => path.slice(DOCS.length);
  const movedTo = new Map(); // relative path → where that page is now

  // ── toolbox pages ──
  if (pages.length) {
    const areas = [group('Toolbox', url('/toolbox')), group('Pages')].map((g) => ({ g, follow: [], checked: [], did: { add: [], delete: [], edit: [], move: [], check: [] } }));
    const areaFor = (f) => areas[isOwnPage(relOf(f.path)) ? 1 : 0];
    // A page that went from one address to another: by the rename GitHub
    // reported, by the redirect the move left, or a deleted and an added
    // page with the same title.
    const moves = new Map(); // added f → old path
    for (const f of pages) if (f.previousPath) moves.set(f, f.previousPath);
    const gone = pages.filter((f) => f.after == null);
    let table = {};
    try {
      table = readMoved(redirects.find((f) => f.path === MOVED)?.after || '');
    } catch {
      /* not readable: titles will do */
    }
    for (const f of pages.filter((x) => x.before == null && !x.previousPath)) {
      const twin = gone.find((o) => !o.matched && table[slugOf(relOf(o.path))] === slugOf(relOf(f.path))) || gone.find((o) => !o.matched && pageTitle(o.before, o.path) === pageTitle(f.after, f.path));
      if (twin) {
        twin.matched = true;
        moves.set(f, twin.path);
        f.movedFrom = twin;
      }
    }
    for (const [f, from] of moves) movedTo.set(relOf(from), relOf(f.path));
    // Headings that got other words, on whichever page: the links to them went along.
    const renames = new Map(pages.filter((f) => f.before != null && f.after != null).map((f) => [relOf(f.path), renamedHeadings(f.before, f.after, relOf(f.path))]).filter(([, m]) => m.size));
    for (const f of pages) {
      if (f.matched) continue; // shown as its move
      const { g, did, follow, checked } = areaFor(f);
      if (movedTo.size && f.before != null && f.after != null && !moves.has(f) && relink(f.before, relOf(f.path), relOf(f.path), movedTo) === f.after) {
        follow.push(pageTitle(f.after, f.path)); // only the links to a moved page changed
        continue;
      }
      if (renames.size && f.before != null && f.after != null && !renames.has(relOf(f.path)) && relinkHeadings(f.before, relOf(f.path), renames).text === f.after) {
        follow.push(pageTitle(f.after, f.path)); // only the links to a renamed heading
        continue;
      }
      const name = pageTitle(f.after ?? f.before, f.path);
      const link = url(pageAddress(f.path));
      const named = link ? `[${name}](${link})` : name;
      const from = moves.get(f);
      const before = f.movedFrom ? f.movedFrom.before : f.before;
      if (from) {
        const d = before != null && f.after != null ? docDiff(before, f.after) : null;
        const edits = d && (d.added || d.removed) ? `; +${d.added} / −${d.removed} words` : '';
        g.lines.push(`Moved ${named} from ${pageAddress(from)}${edits}`);
        did.move.push(name);
      } else if (before == null) {
        g.lines.push(`New page ${named} (${words(f.after)} words)`);
        did.add.push(name);
      } else if (f.after == null) {
        g.lines.push(`Deleted page “${name}”`);
        did.delete.push(name);
      } else {
        const d = docDiff(noDays(before), noDays(f.after));
        const [news, hadNews] = [f.after, before].map((t) => newsOf(headerOf(t)));
        const was = pageTitle(before, f.path);
        const [day, dayWas] = [f.after, before].map((t) => checkedOn(headerOf(t)));
        if (day && day !== dayWas && noDays(before) === noDays(f.after) && news?.text === hadNews?.text) {
          checked.push(named); // read, and nothing had to change
          did.check.push(name);
          continue;
        }
        const bits = [];
        if (was !== name) bits.push(`renamed from “${was}”`);
        if (day !== dayWas) bits.push(day ? 'checked: the rest is still right' : 'no longer marked as checked');
        if (news?.text !== hadNews?.text) bits.push(news ? `what’s new: “${news.text}”` : 'its news taken off');
        const [bar, wasInBar] = [f.after, before].map((t) => isOwnPage(relOf(f.path)) && headerOf(t).menu === true);
        if (bar !== wasInBar) bits.push(bar ? 'shown in the bar at the top' : 'taken out of the bar at the top');
        if (d.added || d.removed) bits.push(`+${d.added} / −${d.removed} words`);
        if (d.sections.length) bits.push(`${d.sections.length === 1 ? 'under' : 'in'} ${d.sections.slice(0, 3).map((x) => `“${x}”`).join(', ')}${d.sections.length > 3 ? ` and ${d.sections.length - 3} more` : ''}`);
        for (const [what, n] of Object.entries(d.things)) if (n) bits.push(`${Math.abs(n)} ${Math.abs(n) === 1 ? what.replace(/s$/, '') : what} ${n > 0 ? 'added' : 'removed'}`);
        if (!bits.length) bits.push('formatting only');
        g.lines.push(`Edited ${named}: ${bits.join('; ')}`);
        did.edit.push(name);
      }
    }
    for (const { g, follow, checked, did } of areas) {
      if (checked.length) g.lines.push(`Checked, and still right: ${checked.join(', ')}`);
      if (follow.length) g.lines.push(`Links follow in ${follow.length > 4 ? `${follow.length} pages` : follow.map((n) => `“${n}”`).join(', ')}`);
      for (const [verb, names] of Object.entries(did)) {
        if (names.length === 1) g.heads.push(`${verb} “${names[0]}”`);
        else if (names.length > 1) g.heads.push(`${verb} ${names.length} pages`);
      }
    }
  }

  // ── the table of contents ──
  if (contents) {
    const g = group('Toolbox', url('/toolbox'));
    const lines = contentsDiff(contents.before, contents.after, movedTo, (path) => !isOwnPage(path));
    // Of the site's own pages the rest is told above: a new one, a name, one that went.
    const ownLines = contentsDiff(contents.before, contents.after, movedTo, isOwnPage).filter((l) => /^(moved|reordered)/.test(l));
    if (ownLines.length) {
      const own = group('Pages');
      own.lines.push(...ownLines.map((l) => `${l.charAt(0).toUpperCase()}${l.slice(1)}`));
      own.heads.push('reorder the pages');
    }
    g.lines.push(...lines.map((l) => `Contents: ${l}`));
    // A page that came or went is in the contents too; that is no reordering.
    const comeOrGone = pages.filter((f) => f.before == null || f.after == null).map((f) => pageTitle(f.after ?? f.before, f.path));
    // …nor is a new name, which the page's own line has told.
    if (lines.some((l) => !(pages.length && l.startsWith('renamed ')) && !comeOrGone.some((t) => l.startsWith(`added “${t}”`) || l.startsWith(`removed “${t}”`)))) g.heads.push('reorder contents');
  }

  // ── the redirect tables a page move writes: part of the move, not a headline ──
  if (redirects.length) {
    const rows = (t) => (t || '').match(/^\s*['"][^'"\n]+['"]\s*:/gm)?.length || 0;
    const n = redirects.reduce((sum, f) => sum + Math.max(0, rows(f.after) - rows(f.before)), 0);
    const onlyOwn = pages.length && pages.every((f) => isOwnPage(relOf(f.path)));
    (onlyOwn ? group('Pages') : group('Toolbox', url('/toolbox'))).lines.push(n ? `Old addresses keep working (${n} redirect${n === 1 ? '' : 's'} added)` : 'Old addresses keep working');
  }

  // ── the site's own words ──
  for (const f of site) {
    const spec = SITE_FILES[f.path];
    let words = false;
    for (const name of spec.names) {
      const a = read(f.before, name);
      const b = read(f.after, name);
      if (same(a, b)) continue;
      words = true; // even when another file's line tells it
      for (const change of diffValue(a, b, [name])) {
        const line = (spec.page.edit ? sayDescribed(spec) : SAY[f.path] || sayPlainly(spec))(change, { a, b, before: f.before, after: f.after });
        if (!line) continue;
        const g = group(line.area, line.link ? url(line.link) : '');
        g.lines.push(line.line);
        if (line.head) g.heads.push(line.head);
        if (line.noun && line.head) g.nouns = { ...g.nouns, [line.head]: line.noun };
      }
    }
    // Changed, but not in a value it knows by name (a comment, the code).
    if (!words) group('Site', '').lines.push(`Edited ${f.path.replace(/^website\//, '')} (outside the words the Studio edits)`);
  }

  // ── files ──
  const [papersWere, papersAre] = ['before', 'after'].map((k) => site.reduce((all, f) => read(f[k], 'publicationRecords') || all, {}));
  const newPapers = new Set(Object.keys(papersAre).filter((id) => !(id in papersWere) && papersAre[id]?.pdf).map((id) => papersAre[id].pdf.split('/').pop()));
  for (const f of other) {
    if (f.path === WHOSE_FILE) {
      const [was, is] = [readWhose(f.before), readWhose(f.after)];
      const names = Object.keys(is).filter((k) => JSON.stringify(is[k]) !== JSON.stringify(was[k]));
      if (!names.length) continue;
      const g = group('Files', '');
      g.lines.push(`Wrote down whose ${names.length === 1 ? `${names[0]} is` : `${names.length} files are`}, and whether people in ${names.length === 1 ? 'it' : 'them'} agreed`);
      g.heads.push(`whose ${names.length === 1 ? 'a file is' : 'files are'}`);
      continue;
    }
    const name = f.path.split('/').pop();
    const paper = /^website\/public\/papers\//.test(f.path);
    const page = !paper && pageOfFile(f.path); // a picture of one of the site's pages
    const g = group(page ? areaOf(page) : paper ? 'Publications' : f.path.startsWith(DOCS) || /\.(png|jpe?g|gif|webp|svg|avif)$/i.test(name) ? 'Files' : 'Site', page?.live ? url(page.live) : paper ? url('/publications') : '');
    const verb = f.before == null ? 'Added' : f.after == null ? 'Removed' : f.binary ? 'Replaced' : 'Edited';
    // A new paper's own PDF is told with the paper.
    if (paper && f.before == null && newPapers.has(name)) continue;
    g.lines.push(`${verb} ${paper ? 'the PDF ' : page ? 'the picture ' : ''}${name}`);
    g.heads.push(`${verb.toLowerCase()} ${paper ? 'a PDF' : page ? 'a picture' : name}`);
  }

  // ── put together ──
  const all = [...groups.values()].filter((g) => g.lines.length);
  const order = [...SITE_PAGES.filter((p) => p.live).map(areaOf), 'Pages', 'Toolbox', 'Search & sharing', 'Files', 'Site'];
  all.sort((x, y) => (order.indexOf(x.area) + 99) % 99 - (order.indexOf(y.area) + 99) % 99);
  let budget = MAX_LINES;
  const out = [];
  for (const g of all) {
    out.push(`**${g.area}**${g.link ? ` — ${g.link}` : ''}`);
    const shown = g.lines.slice(0, Math.max(1, budget));
    budget -= shown.length;
    out.push(...shown.map((l) => `- ${l}`));
    if (shown.length < g.lines.length) out.push(`- …and ${g.lines.length - shown.length} more`);
    out.push('');
  }
  const summary = out.length ? `${out.join('\n').trim()}\n\n_Summary written by the Studio from the changed files._` : '';
  return { title: titleFor(all), summary, groups: all };
}

/** "Publications: reorder the page; Toolbox: edit “Consent”" — short enough for a title. */
function titleFor(groups) {
  const NOUN = { Homepage: 'texts', Publications: 'parts', Toolbox: 'pages', Pages: 'pages', 'Search & sharing': 'pages', Files: 'files', Site: 'files' };
  const parts = groups.map((g) => {
    let heads = [...new Set(g.heads)];
    if (!heads.length) return `${g.area}: edit`;
    if (heads.length > 2) {
      // Many: one phrase per verb ("edit 5 sections, reorder the sections").
      const byVerb = new Map();
      for (const h of heads) {
        const verb = h.split(' ')[0];
        byVerb.set(verb, [...(byVerb.get(verb) || []), h]);
      }
      heads = [...byVerb].map(([verb, hs]) => {
        if (hs.length === 1) return hs[0];
        const nouns = [...new Set(hs.map((h) => g.nouns?.[h] || NOUN[g.area] || 'things'))];
        // Of different kinds: two are named, more are counted.
        if (nouns.length > 1 && hs.length === 2) return `${hs[0]} and ${hs[1].slice(verb.length + 1)}`;
        return `${verb} ${hs.length} ${nouns.length > 1 ? 'things' : nouns[0]}`;
      });
    }
    return `${g.area}: ${heads.join(', ')}`;
  });
  if (!parts.length) return 'Studio edits';
  let title = parts.join('; ');
  if (title.length > 90 && parts.length > 1) title = `${parts[0]}; and ${groups.length - 1} more area${groups.length > 2 ? 's' : ''}`;
  if (title.length > 90) title = `${title.slice(0, 87).trimEnd()}…`;
  return title.charAt(0).toUpperCase() + title.slice(1);
}

// =============================================================================
// toolbox pages
// =============================================================================

function pageTitle(text, path) {
  const h = String(text || '').match(/^#\s+(.+?)\s*$/m)?.[1];
  return h || path.split('/').pop().replace(/\.md$/, '').replace(/[-_]+/g, ' ');
}

/** docs-content/a/b/README.md → /toolbox/a/b; docs-content/README.md → /toolbox; docs-content/pages/a.md → /a. */
export const pageAddress = (path) => pathOf(slugOf(path.slice(DOCS.length)));

/** The words a reader reads: no front matter, no title line, no link targets, tags or {% %} blocks. */
const prose = (t) =>
  stripFront(t)
    .replace(/^#\s.*$/m, '')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\{%[^%]*%\}/g, ' ');
const WORD = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu;
const words = (t) => (prose(t).match(WORD) || []).length;
const wordList = (t) => prose(t).toLowerCase().match(WORD) || [];

/** Words added and removed (as multisets), the headings whose text changed, and links/images/hints added or removed. */
export function docDiff(before, after) {
  const count = (list) => list.reduce((m, w) => m.set(w, (m.get(w) || 0) + 1), new Map());
  const a = count(wordList(before));
  const b = count(wordList(after));
  let added = 0;
  let removed = 0;
  for (const [w, n] of b) added += Math.max(0, n - (a.get(w) || 0));
  for (const [w, n] of a) removed += Math.max(0, n - (b.get(w) || 0));

  // Which sections: a section is the text under a heading; compare them by heading.
  const sa = sectionsOf(before);
  const sb = sectionsOf(after);
  const sections = [];
  for (const [h, body] of sb) if (sa.get(h) !== body) sections.push(h);
  for (const h of sa.keys()) if (!sb.has(h)) sections.push(h);
  const tally = (t, re) => (String(t || '').match(re) || []).length;
  const things = {
    links: tally(after, /(?<!!)\[[^\]]*\]\([^)]+\)/g) - tally(before, /(?<!!)\[[^\]]*\]\([^)]+\)/g),
    images: tally(after, /!\[[^\]]*\]\([^)]+\)|<img\b/g) - tally(before, /!\[[^\]]*\]\([^)]+\)|<img\b/g),
    hints: tally(after, /\{%\s*hint\b/g) - tally(before, /\{%\s*hint\b/g),
  };
  // The top section (before the first ## heading) is named after the page.
  return { added, removed, sections: sections.filter((s) => s !== ''), things };
}

const headerOf = (t) => parseFrontmatter(splitFrontmatter(t).fm);
/** The page without its line of news and the day it was checked, which are said in full. */
function noDays(t) {
  const { fm, body } = splitFrontmatter(t);
  return fm == null ? String(t ?? '') : `${writeFrontmatter(fm, { ...parseFrontmatter(fm), news: null, newsOn: null, checked: null })}${body}`;
}

const stripFront = (t) => String(t || '').replace(/^---\n[\s\S]*?\n---\n/, '');

function sectionsOf(text) {
  const out = new Map();
  let head = '';
  let buf = [];
  const flush = () => out.set(head, (out.get(head) || '') + buf.join('\n').trim());
  for (const line of stripFront(text).split('\n')) {
    const m = /^#{2,4}\s+(.+?)\s*$/.exec(line);
    if (m) {
      flush();
      head = m[1].replace(/<[^>]+>/g, '').replace(/[*_`]/g, '').trim();
      buf = [];
    } else if (!/^#\s/.test(line)) buf.push(line);
  }
  flush();
  return out;
}

/** The table of contents before → after, as sentences. `movedTo`: pages whose file moved, which are the same pages. */
export function contentsDiff(before, after, movedTo = new Map(), which = () => true) {
  const entries = (src) => {
    try {
      return flatten(parseSummary(String(src || ''))).filter((e) => e.node.path && which(e.node.path)).map((e) => ({ path: e.node.path, title: e.node.title, parent: e.parent?.path || '', index: e.index }));
    } catch {
      return [];
    }
  };
  const now = (path) => movedTo.get(path) || path;
  const a = entries(before).map((e) => ({ ...e, path: now(e.path), parent: now(e.parent) }));
  const b = entries(after);
  const byA = new Map(a.map((e) => [e.path, e]));
  const byB = new Map(b.map((e) => [e.path, e]));
  const titleOf = (path, list) => list.get(path)?.title || path;
  const out = [];
  for (const e of b) if (!byA.has(e.path)) out.push(`added “${e.title}”${e.parent ? ` under “${titleOf(e.parent, byB)}”` : ''}`);
  for (const e of a) if (!byB.has(e.path)) out.push(`removed “${e.title}”`);
  for (const e of b) {
    const was = byA.get(e.path);
    if (!was) continue;
    if (was.title !== e.title) out.push(`renamed “${was.title}” to “${e.title}”`);
    if (was.parent !== e.parent) out.push(`moved “${e.title}” ${e.parent ? `under “${titleOf(e.parent, byB)}”` : 'to the top level'}`);
  }
  // Same parents, different order among siblings.
  const siblings = (list) => {
    const m = new Map();
    for (const e of list) m.set(e.parent, [...(m.get(e.parent) || []), e.path]);
    return m;
  };
  const sa = siblings(a);
  for (const [parent, kids] of siblings(b)) {
    const was = (sa.get(parent) || []).filter((p) => kids.includes(p));
    const kept = kids.filter((p) => was.includes(p));
    if (was.join() !== kept.join()) out.push(`reordered the pages ${parent ? `under “${titleOf(parent, byB)}”` : 'at the top level'}`);
  }
  return out;
}

// =============================================================================
// the site's words
// =============================================================================

function read(src, name) {
  if (src == null) return undefined;
  try {
    return getField(String(src), name);
  } catch {
    return undefined;
  }
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const isObj = (v) => v != null && typeof v === 'object' && !Array.isArray(v);
const keyed = (list) => Array.isArray(list) && list.length > 0 && list.every((v) => isObj(v) && (typeof v.id === 'string' || typeof v.id === 'number'));

/**
 * Where two values differ, as [{ path: [...], kind: 'changed'|'added'|'removed'|'order', a, b }].
 * Arrays of objects with an id are matched by id (path step `{id}`), and a
 * change of order among them is one 'order' entry; arrays of strings that
 * hold the same strings in another order are one 'order' entry too.
 */
export function diffValue(a, b, path = []) {
  if (same(a, b)) return [];
  // The first of a list that was empty, or the last of one, is one item too.
  const none = (v) => Array.isArray(v) && !v.length;
  if ((keyed(a) && (keyed(b) || none(b))) || (none(a) && keyed(b))) {
    const out = [];
    const ida = a.map((v) => String(v.id));
    const idb = b.map((v) => String(v.id));
    for (const v of b) {
      const w = a.find((x) => String(x.id) === String(v.id));
      if (!w) out.push({ path: [...path, { id: String(v.id) }], kind: 'added', b: v });
      else out.push(...diffValue(w, v, [...path, { id: String(v.id) }]));
    }
    for (const w of a) if (!idb.includes(String(w.id))) out.push({ path: [...path, { id: String(w.id) }], kind: 'removed', a: w });
    const keptA = ida.filter((id) => idb.includes(id));
    const keptB = idb.filter((id) => ida.includes(id));
    if (keptA.join('\u0000') !== keptB.join('\u0000')) out.push({ path, kind: 'order', a: ida, b: idb });
    return out;
  }
  if (Array.isArray(a) && Array.isArray(b) && a.every((v) => typeof v === 'string') && b.every((v) => typeof v === 'string') && a.length === b.length && [...a].sort().join('\u0000') === [...b].sort().join('\u0000')) {
    return [{ path, kind: 'order', a, b }];
  }
  if (isObj(a) && isObj(b) && !isMarker(a) && !isMarker(b)) {
    const out = [];
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (!(k in a)) out.push({ path: [...path, k], kind: 'added', b: b[k] });
      else if (!(k in b)) out.push({ path: [...path, k], kind: 'removed', a: a[k] });
      else out.push(...diffValue(a[k], b[k], [...path, k]));
    }
    return out;
  }
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) {
    return a.flatMap((v, i) => diffValue(v, b[i], [...path, i]));
  }
  return [{ path, kind: a === undefined ? 'added' : b === undefined ? 'removed' : 'changed', a, b }];
}

const isMarker = (v) => isObj(v) && ('$call' in v || '$ref' in v || '$source' in v);

/** A value for a sentence: a short text quoted, a long one counted, anything else as "changed". */
function shown(v) {
  if (typeof v === 'string') {
    const t = v.replace(/\s+/g, ' ').trim();
    return t.length <= 90 ? `“${t}”` : null;
  }
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (v === null) return 'nothing';
  if (Array.isArray(v) && v.length <= 6 && v.every((x) => typeof x === 'string' && x.length <= 40)) return v.join(', ');
  if (isObj(v) && v.$call === 'assetUrl') return String(v.args?.[0] || '').split('/').pop();
  return null;
}

/** "changed from “a” to “b”" / "rewritten (+12 / −3 words)" / "changed". */
function how(change) {
  const { kind, a, b } = change;
  if (kind === 'added') return shown(b) ? `added: ${shown(b)}` : 'added';
  if (kind === 'removed') return shown(a) ? `removed (was ${shown(a)})` : 'removed';
  if (a === '' && shown(b)) return `added: ${shown(b)}`;
  if (b === '' && shown(a)) return `removed (was ${shown(a)})`;
  const sa = shown(a);
  const sb = shown(b);
  if (sa && sb) return `${sa} → ${sb}`;
  if (typeof a === 'string' && typeof b === 'string') {
    const d = docDiff(a, b);
    return `rewritten (+${d.added} / −${d.removed} words)`;
  }
  return 'changed';
}

const step = (s) => (typeof s === 'object' ? s.id : s);
const humanKey = (k) =>
  ({
    lede: 'the sentence under the heading',
    note: 'the sentence under the heading',
    heading: 'the heading',
    title: 'the title',
    content: 'the text',
    description: 'the description',
    video: 'the video',
    videoAfterParagraph: 'where the video sits',
    header: 'the chapter heading',
    headlines: 'the headlines',
    mainVideos: 'the videos',
    pdf: 'the PDF',
  })[k] || String(k).replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();

/** The section id → its title, from either side of the file. */
function titleById(ctx, listName, id) {
  for (const v of [ctx.b, ctx.a]) {
    const s = Array.isArray(v) ? v.find((x) => String(x?.id) === String(id)) : null;
    if (s?.title) return s.title;
  }
  void listName;
  return id;
}

/**
 * How a change in each of the site's own files reads. A file without an
 * entry is worded from its page's description (sayDescribed), or, without
 * one of those, plainly.
 */
const SAY = {
  'website/pages/home/content.js': (c) => c.path[0] === 'FOOTER' ? ({
    area: 'Homepage', link: '/', head: 'edit the footer',
    line: `The footer, ${{ line: 'the sentence under the name', since: 'the first year', maker: 'who made the site', supportedBy: 'the words before the supporter', supporter: 'the supporter', supporterLink: 'the link to the supporter' }[c.path[1]] || humanKey(c.path[1])}: ${how(c)}`,
  }) : ({ area: 'Homepage', link: '/', line: `The tagline: ${how(c)}`, head: 'edit the tagline' }),
  'website/pages/home/intro/RecordReflectRefine.jsx': (c) => ({ area: 'Homepage', link: '/', line: `The opening words (Record · Reflect · Refine): ${how(c)}`, head: 'edit the opening words' }),
  'website/pages/home/story/story.data.js': (c) => {
    const story = step(c.path[1]);
    const part = c.path[2];
    const what = part === 'headlines' ? `a headline` : part ? humanKey(part) : 'the story';
    return { area: 'Homepage', link: '/', line: `The “${story}” story, ${what} (laptop): ${how(c)}`, head: `edit the “${story}” story` };
  },
  'website/pages/home/HomePhone.jsx': (c) => ({ area: 'Homepage', link: '/', line: c.kind === 'order' ? 'The phone panels: reordered' : `A phone panel${c.path[1] != null ? ` (“${step(c.path[1])}”)` : ''}: ${how(c)}`, head: 'edit the phone panels' }),
  'website/pages/publications/content.js': (c, ctx) => {
    const area = 'Publications';
    const link = '/publications';
    const name = c.path[0];
    const PART = { heading: 'Page heading', preface: 'Preface', papers: 'The papers' };
    if (name === 'PUBLICATIONS_PARTS') return { area, link, line: `The order of the page: ${(c.b || []).map((p) => PART[p] || p).join(', ')} (was ${(c.a || []).map((p) => PART[p] || p).join(', ')})`, head: 'reorder the page' };
    if (name === 'PUBLICATIONS_INTRO') return { area, link, line: `Page heading, ${humanKey(c.path[1])}: ${how(c)}`, head: 'edit the page heading' };
    if (name === 'PUBLICATIONS_PAPERS') return { area, link, line: `Above the papers, ${humanKey(c.path[1])}: ${how(c)}`, head: 'edit the heading above the papers' };
    if (c.kind === 'order') return null; // the papers' order is publicationOrder's (records.js)
    const title = titleById(ctx, 'baseSections', step(c.path[1]));
    // A paper that comes or goes is told by its record (records.js); here, only what was written about it.
    if (c.path.length === 2 && step(c.path[1]) !== 'preface') {
      const n = String(c.b?.content || '').split(/\s+/).filter(Boolean).length;
      return n ? { area, link, line: `“${title}”, the summary: ${n} words` } : null;
    }
    if (c.path.length === 2) return { area, link, line: `Section “${title}” ${c.kind}`, head: `${c.kind === 'added' ? 'add' : 'remove'} “${title}”` };
    const what = c.path[2] === 'content' ? (step(c.path[1]) === 'preface' ? 'the text' : 'the summary') : humanKey(c.path[2]);
    return { area, link, line: `“${title}”, ${what}: ${how(c)}`, head: `edit “${title}”` };
  },
  'website/pages/publications/records.js': (c, ctx) => {
    const area = 'Publications';
    const link = '/publications';
    if (c.path[0] === 'publicationSlugs') return null; // told with the paper
    if (c.path[0] === 'publicationOrder') {
      // One that came or went is told below; the order is news only when the others changed places.
      const [was, now] = [c.a || [], c.b || []];
      const stay = (list, other) => list.filter((x) => other.includes(x)).join();
      if (stay(was, now) === stay(now, was)) return null;
      const records = read(ctx.after, 'publicationRecords') || {};
      return { area, link, line: `The order (and numbering) of the papers: ${(c.b || []).map((x, i) => `${i + 1}. ${paperName(records[x], x)}`).join('; ')}`, head: 'reorder the papers' };
    }
    const id = paperName((isObj(ctx.b) && ctx.b[step(c.path[1])]) || (isObj(ctx.a) && ctx.a[step(c.path[1])]), step(c.path[1]));
    const slug = c.path.length === 2 && c.kind === 'added' && read(ctx.after, 'publicationSlugs')?.[step(c.path[1])];
    if (c.path.length === 2) return { area, link, line: `Paper “${id}” ${c.kind}${slug ? `, at ${link}/${slug}` : ''}${c.b?.pdf ? ', with its PDF' : ''}`, head: `${c.kind === 'added' ? 'add' : 'remove'} a paper` };
    const field = humanKey(c.path[2]);
    const short = ['abstract', 'authors', 'keywords'].includes(c.path[2]) ? (c.kind === 'changed' && typeof c.a === 'string' ? how(c) : 'changed') : how(c);
    return { area, link, line: `Citation details of “${id}”, ${field}: ${short}`, head: `edit the details of “${id}”` };
  },
  'website/shared/routeMeta.js': (c) => {
    if (c.path[0] === 'OG_IMAGE_ALT') return { area: 'Search & sharing', line: `The shared image’s description: ${how(c)}`, head: 'edit the image description' };
    const route = pageNameAt(step(c.path[1]));
    return { area: 'Search & sharing', line: `${route}, ${c.path[2] ? humanKey(c.path[2]) : 'its entry'}: ${how(c)}`, head: `edit ${route}` };
  },
};

/** A choice is kept as an id; said, it is the name of what was chosen (or what stands for none). */
function chosenByName(change, field, { before, after }) {
  if (field?.type !== 'choice') return change;
  if (field.options) return { ...change, kind: 'changed', a: field.options[change.a] || change.a, b: field.options[change.b] || change.b };
  const items = [after, before].flatMap((src) => read(src, field.from) || []);
  const name = (id) => (id ? items.find((x) => x?.id === id)?.[field.name] || id : field.none);
  return { ...change, kind: 'changed', a: name(change.a), b: name(change.b) };
}

/** For a page described in site.pages.js (`edit`): the names its editor shows. */
const sayDescribed = (spec) => (change, ctx) => {
  const at = describedAt(spec.page, change.path);
  const c = chosenByName(change, at?.field, ctx);
  if (!at) return sayPlainly(spec)(c);
  const { block, id, field } = at;
  if (field?.type === 'switch') {
    if (c.path.join('.') === field.since) return null; // the day comes with the switch itself
    const did = c.b ? 'switched on' : 'switched off';
    if (block.list) {
      const item = itemTitle(block, [ctx.b, ctx.a].flatMap((v) => (Array.isArray(v) ? v : [])).find((x) => String(x?.id) === String(id)));
      return { area: areaOf(spec.page), link: spec.page.live || undefined, noun: block.label.toLowerCase(), line: `“${item}”, ${field.label.charAt(0).toLowerCase()}${field.label.slice(1)}: ${did}`, head: `edit “${item}”` };
    }
    return { area: areaOf(spec.page), line: `${field.label}: ${did}`, head: `${did.replace('ed ', ' ')} “${field.label}”` };
  }
  const here = { area: areaOf(spec.page), link: spec.page.live || undefined };
  const last = c.path[c.path.length - 1];
  // "Short text" → "the short text"; "LinkedIn page" keeps its capital.
  const label = field?.label && (/^[A-Z][a-z]*(\s|$)/.test(field.label) ? field.label.charAt(0).toLowerCase() + field.label.slice(1) : field.label);
  // …and "Under the headline" is said as it stands.
  const the = label && (/^(above|after|at|before|below|beside|for|in|on|to|under|with)\b/.test(label) ? `“${field.label}”` : `the ${label}`);
  const what = field?.after === last ? 'where the video sits' : field?.alt && (field.alt === last || field.alt === c.path.join('.')) ? `the description of ${the || 'the picture'}` : the || humanKey(last);
  if (!block.list) return { ...here, line: `${block.label}, ${what}: ${c.kind === 'order' ? 'reordered' : how(c)}`, head: `edit “${block.label}”` };
  const named = (x) => itemTitle(block, [ctx.b, ctx.a].map((v) => (Array.isArray(v) ? v.find((y) => String(y?.id) === String(x)) : null)).find((y) => y?.[block.title]));
  const many = { ...here, noun: block.label.toLowerCase() };
  if (c.path.length === 1 && c.kind === 'order') return { ...many, line: `The order of the ${many.noun}: ${c.b.map(named).join(', ')}`, head: `reorder the ${many.noun}` };
  if (id === undefined) return { ...many, line: `${block.label}: ${how(c)}`, head: `edit the ${many.noun}` };
  if (c.path.length === 2) return { ...many, line: `${block.one.charAt(0).toUpperCase()}${block.one.slice(1)} “${named(id)}” ${c.kind}`, head: `${c.kind === 'added' ? 'add' : 'remove'} ${aOne(block.one)}` };
  return { ...many, line: `“${named(id)}”, ${field?.of ? `${field.of}, ` : ''}${what}: ${c.kind === 'order' ? 'reordered' : how(c)}`, head: `edit “${named(id)}”` };
};

/** For a file without words of its own above: its page, its label, what changed. */
const sayPlainly = ({ page, label }) => (c) => ({
  area: page.name,
  link: page.live || undefined,
  line: `${label}${typeof c.path[c.path.length - 1] === 'string' && c.path.length > 1 ? `, ${humanKey(c.path[c.path.length - 1])}` : ''}: ${c.kind === 'order' ? 'reordered' : how(c)}`,
  head: `edit “${label}”`,
});

/** A paper by the first words of its title ("Video recording emergency care…"), else its id. */
function paperName(record, id) {
  const t = typeof record?.title === 'string' ? record.title.split(/[;:.]/)[0].trim() : '';
  if (!t) return id;
  const w = t.split(/\s+/);
  return w.length > 6 ? `${w.slice(0, 6).join(' ')}…` : t;
}

/** What differs in one site file, value by value: [{ label, a, b }]. */
export function valueChanges(path, before, after) {
  const spec = SITE_FILES[path];
  const out = [];
  for (const name of spec?.names || []) {
    const a = read(before, name);
    const b = read(after, name);
    for (const found of diffValue(a, b, [name])) {
      const change = spec.page.edit ? chosenByName(found, describedAt(spec.page, found.path)?.field, { before, after }) : found;
      const line = (spec.page.edit ? sayDescribed(spec) : SAY[path] || sayPlainly(spec))(change, { a, b, before, after })?.line;
      const said = how(change);
      if (line) out.push({ label: line.endsWith(said) ? line.slice(0, -said.length).replace(/:\s*$/, '') : spec.label, a: change.a, b: change.b });
    }
  }
  return out;
}

/** The site files a summary can read value by value. */
export const SUMMARISED_SITE_FILES = Object.keys(SITE_FILES);
