/**
 * serialize.js — an editor document → GitBook markdown.
 *
 * Two modes, chosen per block:
 *   - untouched: the block's original source, byte-for-byte (see the
 *     `sources` map parse.js returns). Saving a page nobody edited is a
 *     no-op; editing one sentence changes one line in git.
 *   - edited (or new): written fresh in the shape GitBook itself writes —
 *     `*` bullets, `***` rules, {% hint %} tags, <figure> images,
 *     <table data-view="cards"> — so the files stay GitBook-compatible
 *     and could be synced back into GitBook if that is ever wanted.
 */
import { canonString } from './canon.js';
import { escapeAttr, escapeHtml, inlineToHtml, blocksToHtml } from './html.js';
import { writeFrontmatter, parseFrontmatter } from './frontmatter.js';
import { cardColor, cardMark } from '../../../shared/cardTones.js';

/**
 * page:    what parsePage returned (may be null for a brand-new page)
 * current: { doc, title, titleAnchor, frontmatter (data object) }
 */
export function serializePage(page, current) {
  const sources = page?.sources || {};
  const ctx = { sources };
  let out = '';

  // Front matter
  const before = page?.frontmatter?.data || {};
  const data = current.frontmatter ?? before;
  if (page?.frontmatter && JSON.stringify(data) === JSON.stringify(parseFrontmatter(page.frontmatter.inner))) {
    out += `---\n${page.frontmatter.inner}---\n`;
  } else {
    out += writeFrontmatter(page?.frontmatter?.inner || '', data);
  }
  const hasFm = out.length > 0;

  // Title
  const blocks = (current.doc?.content || []).filter(Boolean);
  const titleSame =
    page?.hasTitle && current.title === page.title && (current.titleAnchor ?? null) === (page.titleAnchor ?? null);
  if (current.title != null && current.title !== '') {
    if (hasFm) out += page?.pre != null && titleSame ? page.pre : '\n';
    out += titleSame ? page.titleSrc : heading(1, escapeInlineText(current.title.replace(/\n/g, ' ')), current.titleAnchor);
  }

  // Blocks
  const meaningful = blocks.filter((b, i) => !(i === blocks.length - 1 && isEmptyParagraph(b) && blocks.length > 1));
  if (!meaningful.length || (meaningful.length === 1 && isEmptyParagraph(meaningful[0]))) {
    return `${out}\n`;
  }
  const first = meaningful[0];
  const firstReused = reusable(first, ctx);
  if (current.title) {
    out += titleSame && firstReused && first.attrs.bid === page.firstBid ? page.lead : '\n\n';
  } else if (hasFm) {
    out += firstReused && first.attrs.bid === page?.firstBid && page.lead != null ? page.lead : '\n';
  }
  out += serializeBlocks(meaningful, ctx);

  const last = meaningful[meaningful.length - 1];
  if (reusable(last, ctx) && last.attrs.bid === page?.lastBid) out += page.tail;
  else out += '\n';
  return out;
}

function isEmptyParagraph(b) {
  return b.type === 'paragraph' && !(b.content || []).length;
}

function reusable(node, ctx) {
  const bid = node?.attrs?.bid;
  const s = bid && ctx.sources[bid];
  return !!(s && s.json != null && canonString(node) === s.json);
}

// Two lists of the same kind side by side are ONE list to markdown, and a
// loose one, so its items spread apart on the site. That happens as soon
// as the paragraph between two lists is deleted. CommonMark starts a new
// list when the marker changes, so the second one gets the other marker:
// `-` after `*`, `1)` after `1.`. (A task list is a bullet list to markdown.)
const KIND = { bulletList: 'ul', taskList: 'ul', orderedList: 'ol' };
const DEFAULT_MARKER = { ul: '*', ol: '.' };
const OTHER_MARKER = { '*': '-', '-': '*', '+': '*', '.': ')', ')': '.' };
function markerOf(src) {
  const m = /^[ \t]*(?:([*+-])|\d{1,9}([.)]))/.exec(src || '');
  return m ? m[1] || m[2] : null;
}
/** The marker `node` must use after `prev` (null: its usual one), and whether `src` can stay. */
function listMarker(prev, node, prevMarker, src) {
  const kind = KIND[node.type];
  if (!kind || !prev || KIND[prev.type] !== kind) return { marker: null, keep: true };
  const own = src ? markerOf(src) : DEFAULT_MARKER[kind];
  if (own !== prevMarker) return { marker: null, keep: true };
  return { marker: OTHER_MARKER[prevMarker] || DEFAULT_MARKER[kind], keep: false };
}

/** Blocks at column 0 (doc, hint, tab, details…), reusing sources. */
export function serializeBlocks(nodes, ctx) {
  let out = '';
  let prevReused = false;
  let prevMarker = null;
  let seen = null; // the last block markdown can see (an empty paragraph it can't)
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    let reused = reusable(node, ctx);
    const { marker, keep } = listMarker(seen, node, prevMarker, reused && ctx.sources[node.attrs.bid].src);
    if (!keep) reused = false;
    if (i > 0) {
      const prev = nodes[i - 1];
      const ps = prev.attrs?.bid && ctx.sources[prev.attrs.bid];
      out += prevReused && reused && ps.next === node.attrs.bid && ps.after != null ? ps.after : '\n\n';
    }
    const text = reused ? ctx.sources[node.attrs.bid].src : serializeBlock(node, ctx, marker);
    out += text;
    prevReused = reused;
    if (isEmptyParagraph(node)) continue;
    seen = node;
    prevMarker = KIND[node.type] ? markerOf(text) : null;
  }
  return out;
}

/** Blocks written fresh (inside list items and quotes), keeping neighbouring lists apart. */
function freshBlocks(kids) {
  let prevMarker = null;
  let seen = null;
  return kids.map((b) => {
    const text = serializeBlock(b, fresh, listMarker(seen, b, prevMarker, null).marker);
    if (!isEmptyParagraph(b)) {
      seen = b;
      prevMarker = KIND[b.type] ? markerOf(text) : null;
    }
    return text;
  });
}

const fresh = { sources: {} };

export function serializeBlock(node, ctx = fresh, marker = null) {
  const a = node.attrs || {};
  const kids = node.content || [];
  switch (node.type) {
    case 'paragraph':
      return escapeLineStarts(inline(trailingBreaks(kids)));
    case 'heading':
      // A markdown heading is one line: a line break in it becomes a space
      // (written as-is it would be `\` + newline, and the site would print
      // the backslash).
      return heading(a.level || 1, inline(kids.map((k) => (k.type === 'hardBreak' ? { type: 'text', text: ' ' } : k))).replace(/\n/g, ' ').trim(), a.anchor);
    case 'horizontalRule':
      return '***';
    case 'blockquote': {
      const body = freshBlocks(kids).join('\n\n');
      return body
        .split('\n')
        .map((l) => (l ? `> ${l}` : '>'))
        .join('\n');
    }
    case 'bulletList':
    case 'orderedList':
    case 'taskList':
      return list(node, marker);
    case 'codeBlock':
      return codeBlock(node);
    case 'table':
      return gfmTable(node);
    case 'hint':
      return `{% hint style="${a.style || 'info'}" %}\n${serializeBlocks(kids, ctx)}\n{% endhint %}`;
    case 'tabs':
      return `{% tabs %}\n${children(kids, ctx)}\n{% endtabs %}`;
    case 'tab':
      return `{% tab title="${escapeAttr(a.title ?? '')}" %}\n${serializeBlocks(kids, ctx)}\n{% endtab %}`;
    case 'stepper':
      return `{% stepper %}\n${children(kids, ctx)}\n{% endstepper %}`;
    case 'step':
      return `{% step %}\n${serializeBlocks(kids, ctx)}\n{% endstep %}`;
    case 'columns':
      return `{% columns %}\n${children(kids, ctx)}\n{% endcolumns %}`;
    case 'column':
      return `{% column %}\n${serializeBlocks(kids, ctx)}\n{% endcolumn %}`;
    case 'embed':
      return a.caption ? `{% embed url="${a.url}" %}\n${a.caption}\n{% endembed %}` : `{% embed url="${a.url}" %}`;
    case 'fileBlock':
      return a.caption ? `{% file src="${a.src}" %}\n${a.caption}\n{% endfile %}` : `{% file src="${a.src}" %}`;
    case 'figure': {
      const width = a.width ? ` width="${escapeAttr(a.width)}"` : '';
      const cap = a.caption ? `<p>${escapeHtml(a.caption)}</p>` : '';
      return `<figure><img src="${escapeAttr(a.src)}" alt="${escapeAttr(a.alt)}"${width}><figcaption>${cap}</figcaption></figure>`;
    }
    case 'worldmap':
      return a.city ? `{% worldmap city="${a.city}" %}` : '{% worldmap %}';
    case 'pageList':
      return '{% pages %}';
    case 'contentRef':
      return `{% content-ref url="${a.url}" %}\n[${a.label || a.url}](${linkDest(a.url)})\n{% endcontent-ref %}`;
    case 'button':
      return `<a href="${escapeAttr(a.href)}" class="button ${a.kind || 'primary'}">${escapeHtml(a.label)}</a>`;
    case 'details': {
      const summary = kids.find((k) => k.type === 'detailsSummary');
      const body = kids.find((k) => k.type === 'detailsContent');
      const inner = serializeBlocks((body?.content || []).filter((b) => !isEmptyParagraph(b)), ctx);
      return `<details${a.open ? ' open' : ''}>\n\n<summary>${inlineToHtml(summary?.content || [])}</summary>\n\n${inner}${inner ? '\n\n' : ''}</details>`;
    }
    case 'cards':
      return cardsTable(node);
    case 'htmlBlock':
      return a.html || '';
    case 'liquidBlock':
      return a.source || '';
    default:
      return '';
  }
}

// A line break at the very end of a paragraph breaks before nothing:
// markdown has no way to say it (`text\` at the end of a block is a
// literal backslash), so it's dropped, with any spaces after it.
function trailingBreaks(kids) {
  let end = kids.length;
  while (end > 0 && (kids[end - 1].type === 'hardBreak' || (kids[end - 1].type === 'text' && !kids[end - 1].text.trim()))) end--;
  return end === kids.length || !kids.slice(end).some((k) => k.type === 'hardBreak') ? kids : kids.slice(0, end);
}

function children(kids, ctx) {
  // tabs/steps/columns: siblings, separated the way they were, or by a blank line
  return serializeBlocks(kids, ctx);
}

function heading(level, text, anchor) {
  const a = anchor ? ` <a href="#${escapeAttr(anchor)}" id="${escapeAttr(anchor)}"></a>` : '';
  return `${'#'.repeat(level)} ${text}${a}`;
}

function list(node, char) {
  const a = node.attrs || {};
  const tight = a.tight !== false;
  const start = a.start ?? 1;
  const ch = char || DEFAULT_MARKER[KIND[node.type]];
  return (node.content || [])
    .map((item, i) => {
      let marker = `${ch} `;
      if (node.type === 'orderedList') marker = `${start + i}${ch} `;
      if (node.type === 'taskList') marker = `${ch} [${item.attrs?.checked ? 'x' : ' '}] `;
      const indent = node.type === 'orderedList' ? marker.length : 2;
      // markdown has no empty paragraphs; one leading an item would leave a
      // bare `*` line, which can't interrupt a paragraph above it
      const content = (item.content || []).filter((b, k, all) => !isEmptyParagraph(b) || all.every(isEmptyParagraph) && k === 0);
      let body = freshBlocks(content).join(tight ? '\n' : '\n\n');
      // a checklist item is only one when a paragraph follows `[ ]`
      if (node.type === 'taskList' && content[0] && content[0].type !== 'paragraph') body = `\n${body}`;
      return body
        .split('\n')
        // Some empty items need an encoded space (GitBook writes the same):
        // a checklist item, or GFM reads a bullet saying "[ ]"; and a list's
        // first item, which can't interrupt the paragraph above it empty.
        .map((l, j) => (j === 0 ? (!l.trim() && (node.type === 'taskList' || i === 0) ? `${marker}&#x20;` : `${marker}${l}`.trimEnd() || marker.trimEnd()) : l ? `${' '.repeat(indent)}${l}` : ''))
        .join('\n');
    })
    .join(tight ? '\n' : '\n\n');
}

function codeBlock(node) {
  const a = node.attrs || {};
  const text = (node.content || []).map((t) => t.text || '').join('');
  let fence = a.fence || '```';
  const longest = Math.max(0, ...(text.match(new RegExp(`${fence[0] === '~' ? '~' : '`'}+`, 'g')) || []).map((s) => s.length));
  if (longest >= fence.length) fence = fence[0].repeat(longest + 1);
  const body = `${fence}${a.language || ''}\n${text}\n${fence}`;
  const opts = [];
  if (a.title) opts.push(`title="${escapeAttr(a.title)}"`);
  if (a.lineNumbers) opts.push(`lineNumbers="${a.lineNumbers}"`);
  if (a.wrap) opts.push(`overflow="${a.wrap}"`);
  return opts.length ? `{% code ${opts.join(' ')} %}\n${body}\n{% endcode %}` : body;
}

function gfmTable(node) {
  const rows = node.content || [];
  if (!rows.length) return '';
  const cols = Math.max(...rows.map((r) => (r.content || []).length));
  const align = node.attrs?.align || [];
  const cell = (c) =>
    (c?.content || [])
      .map((p) => inline(p.content || [], { table: true }))
      .join('<br>')
      .replace(/\n/g, '<br>');
  const line = (r) => `| ${Array.from({ length: cols }, (_, i) => cell(r.content?.[i])).join(' | ')} |`;
  const sep = `| ${Array.from({ length: cols }, (_, i) => {
    const al = align[i];
    return al === 'center' ? ':-:' : al === 'right' ? '--:' : al === 'left' ? ':--' : '---';
  }).join(' | ')} |`;
  return [line(rows[0]), sep, ...rows.slice(1).map(line)].join('\n');
}

const DEFAULT_CARD_COLUMNS = [
  { kind: 'text', attrs: '', label: '' },
  { kind: 'target', attrs: ' data-hidden data-card-target data-type="content-ref"', label: '' },
  { kind: 'cover', attrs: ' data-hidden data-card-cover data-type="files"', label: '' },
];

function cardsTable(node) {
  const a = node.attrs || {};
  const textCols = Math.max(1, ...(node.content || []).map((c) => (c.content || []).length));
  let columns = a.columns && a.columns.length ? a.columns : DEFAULT_CARD_COLUMNS;
  // Grow the header if a card gained cells the header doesn't describe.
  const have = columns.filter((c) => c.kind === 'text').length;
  if (textCols > have) {
    const extra = Array.from({ length: textCols - have }, () => ({ kind: 'text', attrs: '', label: '' }));
    const firstHidden = columns.findIndex((c) => c.kind !== 'text');
    columns = firstHidden === -1 ? [...columns, ...extra] : [...columns.slice(0, firstHidden), ...extra, ...columns.slice(firstHidden)];
  }
  // A card that links somewhere needs a target column.
  const needsTarget = (node.content || []).some((c) => c.attrs?.target);
  if (needsTarget && !columns.some((c) => c.kind === 'target')) columns = [...columns, DEFAULT_CARD_COLUMNS[1]];
  const needsCover = (node.content || []).some((c) => c.attrs?.cover);
  if (needsCover && !columns.some((c) => c.kind === 'cover')) columns = [...columns, DEFAULT_CARD_COLUMNS[2]];

  const tableAttrs = a.tableAttrs != null && a.tableAttrs !== '' ? a.tableAttrs : ' data-view="cards"';
  const head = columns.map((c) => `<th${c.attrs || ''}>${c.label || ''}</th>`).join('');
  const rows = (node.content || [])
    .map((card) => {
      const ca = card.attrs || {};
      let ti = 0;
      const tds = columns.map((col) => {
        if (col.kind === 'target') {
          return ca.target ? `<td><a href="${escapeAttr(ca.target)}">${escapeHtml(ca.targetLabel || basename(ca.target))}</a></td>` : '<td></td>';
        }
        if (col.kind === 'cover') {
          return ca.cover ? `<td><a href="${escapeAttr(ca.cover)}">${escapeHtml(ca.coverLabel || basename(ca.cover))}</a></td>` : '<td></td>';
        }
        if (col.kind === 'hidden') return '<td></td>';
        const cell = (card.content || [])[ti++];
        return `<td>${cell ? blocksToHtml(cell.content || []) : ''}</td>`;
      });
      // Colour and mark: the Studio's addition to GitBook's cards (shared/cardTones.js).
      const tone = `${cardColor(ca.color) ? ` data-color="${ca.color}"` : ''}${cardMark(ca.mark) ? ` data-mark="${ca.mark}"` : ''}`;
      return `<tr${tone}>${tds.join('')}</tr>`;
    })
    .join('');
  return `<table${tableAttrs}><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>`;
}

function basename(p) {
  const s = String(p || '').replace(/\/+$/, '');
  return s.slice(s.lastIndexOf('/') + 1) || s;
}

// ---------------------------------------------------------------------------
// Inline
// ---------------------------------------------------------------------------

const RANK = { gbColor: 0, link: 1, bold: 2, italic: 3, strike: 4, code: 5 };

// An explicit link goes outside coloured text: [<mark>…</mark>](url).
// A bare URL or e-mail address (an autolink — text equal to its target)
// sits inside it, the way GitBook writes <mark>name@example.org</mark>.
function outerLink(m, node) {
  if (m.type !== 'link') return 0;
  const href = String(m.attrs?.href || '');
  const text = node?.type === 'text' ? node.text : '';
  const auto = text && (href === text || href === `mailto:${text}` || href === `http://${text}` || href === `https://${text}`);
  return auto ? 0 : 1;
}
const mk = (m) => `${m.type}:${JSON.stringify(m.attrs || {})}`;

function linkDest(href) {
  const h = String(href ?? '');
  // <…> holds spaces and parentheses; inside it, `<`, `>` and `\` take a backslash
  if (/[\s<>()\\]/.test(h)) return `<${h.replace(/[\\<>]/g, '\\$&')}>`;
  return h;
}

/** Inline nodes → markdown. */
export function inline(nodes, opts = {}) {
  let out = '';
  let active = [];
  const runs = []; // where each `**`/`_`/`~~` went, for flank()
  const has = (marks, m) => (marks || []).some((x) => mk(x) === mk(m));
  const DELIMS = new Set(['bold', 'italic', 'strike']);

  // Bold on nothing but a space can't be written (the space moves outside
  // the `**`, leaving `****`) and can't be seen: such a space keeps only
  // the formatting its neighbours share.
  nodes = nodes.map((n, i) => {
    if (n.type !== 'text' || !/^\s+$/.test(n.text) || !n.marks?.some((m) => DELIMS.has(m.type))) return n;
    const shared = (m) => has(nodes[i - 1]?.marks, m) && has(nodes[i + 1]?.marks, m);
    return { ...n, marks: n.marks.filter((m) => !DELIMS.has(m.type) || shared(m)) };
  });

  const extent = (i, m) => {
    let n = 0;
    for (let j = i; j < nodes.length && has(nodes[j].marks, m); j++) n++;
    return n;
  };

  const openMark = (m, i) => {
    switch (m.type) {
      case 'bold': return '**';
      case 'italic': return italicDelim(i);
      case 'strike': return '~~';
      case 'code': return '`';
      case 'link': return '[';
      case 'gbColor': return `<mark style="${escapeAttr(styleOf(m.attrs))}">`;
      default: return '';
    }
  };
  const closeMark = (m) => {
    switch (m.type) {
      case 'bold': return '**';
      case 'italic': return m._delim || '_';
      case 'strike': return '~~';
      case 'code': return '`';
      case 'link': return `](${linkDest(m.attrs?.href)}${m.attrs?.title ? ` "${m.attrs.title.replace(/"/g, '\\"')}"` : ''})`;
      case 'gbColor': return '</mark>';
      default: return '';
    }
  };

  function italicDelim(i) {
    // `_` can't open/close inside a word; use `*` when a letter touches it.
    const before = out.slice(-1);
    let endIdx = i;
    while (endIdx + 1 < nodes.length && has(nodes[endIdx + 1].marks, { type: 'italic' })) endIdx++;
    const next = nodes[endIdx + 1];
    const after = next && next.type === 'text' ? next.text[0] : '';
    const wordy = (c) => !!c && !isWs(c) && !isPunct(c);
    return wordy(before) || wordy(after) ? '*' : '_';
  }


  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const marks = [...(node.marks || [])].sort((a, b) => RANK[a.type] - RANK[b.type]);

    let keep = 0;
    while (keep < active.length && has(marks, active[keep])) keep++;
    const toOpen = marks.filter((m) => !active.slice(0, keep).some((x) => mk(x) === mk(m)));
    const codeAt = active.slice(0, keep).findIndex((m) => m.type === 'code');
    if (codeAt !== -1 && toOpen.length) keep = codeAt;

    let text = node.type === 'text' ? node.text : null;
    const closing = active.slice(keep).reverse();
    if (closing.length) out = closeAll(out, closing);
    active = active.slice(0, keep);

    const opening = marks
      .filter((m) => !active.some((x) => mk(x) === mk(m)))
      // Links go outermost (GitBook writes [<mark>…</mark>](url), and the
      // order decides whose colour wins), code innermost, otherwise the
      // longest-running mark opens first so it closes least often.
      .sort(
        (a, b) =>
          outerLink(b, node) - outerLink(a, node) ||
          (a.type === 'code') - (b.type === 'code') ||
          extent(i, b) - extent(i, a) ||
          RANK[a.type] - RANK[b.type],
      );
    // leading whitespace can't follow an opening `**`: it goes just before
    // the first one (still inside a colour or link that opens outside it)
    let lead = text != null && opening.some((m) => DELIMS.has(m.type)) ? text.match(/^[ \t]+/) : null;
    if (lead) text = text.slice(lead[0].length);
    for (const m of opening) {
      if (lead && DELIMS.has(m.type)) {
        out += lead[0];
        lead = null;
      }
      const d = openMark(m, i);
      const copy = { ...m, _delim: d, _at: out.length };
      if (DELIMS.has(m.type)) runs.push({ at: out.length, len: d.length, open: true });
      out += d;
      active.push(copy);
    }

    const inCode = active.some((m) => m.type === 'code');
    switch (node.type) {
      case 'text':
        out += inCode ? (opts.table ? text.replace(/\|/g, '\\|') : text) : escapeText(text, opts);
        break;
      case 'hardBreak':
        out += opts.table ? '<br>' : '\\\n';
        break;
      case 'image':
        out += `![${escapeText(node.attrs?.alt || '', opts)}](${linkDest(node.attrs?.src)}${node.attrs?.title ? ` "${node.attrs.title}"` : ''})`;
        break;
      case 'htmlInline':
        out += node.attrs?.html || '';
        break;
      case 'liquidInline':
        out += node.attrs?.source || '';
        break;
      default:
        break;
    }
  }
  if (active.length) out = closeAll(out, [...active].reverse());
  return flank(out, runs);

  // Closes marks innermost first. Trailing whitespace can't precede a
  // closing `**`: it goes just after the last one (still inside a colour
  // or link that closes outside it).
  function closeAll(s, marks) {
    const last = marks.map((m) => DELIMS.has(m.type)).lastIndexOf(true);
    const ws = last === -1 ? null : s.match(/[ \t]+$/);
    if (ws) s = s.slice(0, -ws[0].length);
    marks.forEach((m, k) => {
      if (DELIMS.has(m.type)) runs.push({ at: s.length, len: closeMark(m).length, open: false });
      if (m.type === 'code') s = codeSpan(s, m._at);
      else s += closeMark(m);
      if (ws && k === last) s += ws[0];
    });
    return s;
  }
}

// Rewrites the code span opened at `at` (a lone backtick so far) once its
// text is known: the fence must be longer than any run of backticks inside,
// and CommonMark strips one space from each end when both ends have one,
// so text that starts or ends with a space or backtick gets padded.
function codeSpan(out, at) {
  const text = out.slice(at + 1);
  let n = 1;
  while (new RegExp(`(^|[^\`])\`{${n}}(?!\`)`).test(text)) n++;
  const fence = '`'.repeat(n);
  const pad = /^`|`$/.test(text) || (/^ /.test(text) && / $/.test(text) && /[^ ]/.test(text)) ? ' ' : '';
  return `${out.slice(0, at)}${fence}${pad}${text}${pad}${fence}`;
}

// `**`, `_` and `~~` only open or close where CommonMark's flanking rules
// allow: with a letter outside and punctuation inside (`refused**)**`,
// `**eye-**tracking`) the parser reads literal asterisks and the bold is
// gone. Writing that outside letter as a character reference
// (`refuse&#x64;**)**`) makes it punctuation to the parser and the same
// letter to every reader — the site, GitBook and the Studio all decode it.
// It's the fix mdast-util-to-markdown uses. `\p{P}|\p{S}` is micromark's
// own definition of punctuation, applied the way micromark applies it: per
// UTF-16 unit, so an emoji (two units) counts as a letter.
const isWs = (c) => c === '' || /^\s$/u.test(c);
const isPunct = (c) => c.length === 1 && /^[\p{P}\p{S}]$/u.test(c);
function charBefore(s, i) {
  if (i <= 0) return '';
  const lo = s.charCodeAt(i - 1);
  return lo >= 0xdc00 && lo <= 0xdfff && i >= 2 ? s.slice(i - 2, i) : s[i - 1];
}
const charAt = (s, i) => (i < s.length ? String.fromCodePoint(s.codePointAt(i)) : '');
function escaped(s, i) {
  let n = 0;
  while (i - 1 - n >= 0 && s[i - 1 - n] === '\\') n++;
  return n % 2 === 1;
}

function flank(s, runs) {
  for (let pass = 0; pass < 4; pass++) {
    let changed = false;
    for (let r = runs.length - 1; r >= 0; r--) {
      const { at, len, open } = runs[r];
      const ch = s[at];
      // the parser sees the whole run of this character, not our token
      let a = at;
      let b = at + len;
      while (a > 0 && s[a - 1] === ch && !escaped(s, a - 1)) a--;
      while (b < s.length && s[b] === ch) b++;
      const before = charBefore(s, a);
      const after = charAt(s, b);
      const left = !isWs(after) && (!isPunct(after) || isWs(before) || isPunct(before));
      const right = !isWs(before) && (!isPunct(before) || isWs(after) || isPunct(after));
      const ok = ch === '_' ? (open ? left && (!right || isPunct(before)) : right && (!left || isPunct(after))) : open ? left : right;
      if (ok) continue;
      const c = open ? before : after;
      if (isWs(c) || isPunct(c)) continue; // not something a reference fixes
      const pos = open ? a - c.length : b;
      const ref = `&#x${c.codePointAt(0).toString(16).toUpperCase()};`;
      s = s.slice(0, pos) + ref + s.slice(pos + c.length);
      for (const x of runs) if (x.at > pos) x.at += ref.length - c.length;
      changed = true;
    }
    if (!changed) break;
  }
  return s;
}

function styleOf(attrs = {}) {
  let s = '';
  if (attrs.color) s += `color:${attrs.color};`;
  if (attrs.background) s += `background-color:${attrs.background};`;
  return s;
}

export function escapeInlineText(s) {
  return escapeText(s, {});
}

function escapeText(s, opts) {
  let t = String(s)
    .replace(/\\/g, '\\\\')
    .replace(/([*`[\]~])/g, '\\$1')
    .replace(/(?<![\p{L}\p{N}])_|_(?![\p{L}\p{N}])/gu, '\\_')
    .replace(/<(?=[A-Za-z/!?])/g, '\\<')
    .replace(/&(?=#?\w+;)/g, '\\&')
    .replace(/\{%/g, '{\\%');
  if (opts.table) t = t.replace(/\|/g, '\\|');
  return t;
}

/** A paragraph mustn't start a line with something that reads as another block. */
function escapeLineStarts(text) {
  return text
    .split('\n')
    .map((line, i, all) => {
      if (i > 0 && all[i - 1].endsWith('\\') === false && line === '') return line;
      // Trailing spaces are invisible at best and a hard break at worst.
      // Leading spaces mean nothing in a paragraph, but 1–3 of them would
      // slip a `#` or `>` past the checks below, and in a list item they
      // move the item's content column (its nested list would fall out).
      let l = line.replace(/^[ \t]+/, '').replace(/[ \t]+$/, '');
      if (/^(#{1,6})(\s|$)/.test(l)) l = `\\${l}`;
      else if (/^>/.test(l)) l = `\\${l}`;
      else if (/^[-+](\s|$)/.test(l)) l = `\\${l}`;
      else if (/^(\d+)([.)])(\s|$)/.test(l)) l = l.replace(/^(\d+)([.)])/, '$1\\$2');
      else if (/^(=+|-+)\s*$/.test(l)) l = `\\${l}`;
      else if (/^(`{3,}|~{3,})/.test(l)) l = `\\${l}`;
      return l;
    })
    .join('\n');
}
