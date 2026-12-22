/**
 * parse.js — GitBook markdown → an editor document.
 *
 * GitBook's markdown is CommonMark + GFM with two dialects layered on:
 * liquid tags ({% hint %}, {% tabs %}, {% embed %}…) and raw HTML
 * blocks (<details>, <figure>, <table data-view="cards">). This file
 * finds those container blocks itself, line by line, and hands the plain
 * markdown between them to remark. Every block keeps a note of the exact
 * source it came from, so serialize.js can write an untouched block back
 * byte-for-byte: opening a page and saving it changes nothing, and an
 * edit shows up in git as exactly the lines that were edited.
 */
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import { splitFrontmatter, parseFrontmatter } from './frontmatter.js';
import { parseFragment, hastToInline, hastToBlocks, hastText, mergeText } from './html.js';
import { canonString } from './canon.js';
import { cardColor, cardMark } from '../../../shared/cardTones.js';

const LIQUID_TAG = /\{%\s*(end)?([a-zA-Z][\w-]*)((?:\s+(?:[\w-]+\s*=\s*)?(?:"[^"]*"|'[^']*'|[^\s%"']+))*)\s*%\}/g;
const LIQUID_AT = /^\{%\s*(end)?([a-zA-Z][\w-]*)((?:\s+(?:[\w-]+\s*=\s*)?(?:"[^"]*"|'[^']*'|[^\s%"']+))*)\s*%\}/;

// Tags that always come with an {% endX %}.
const PAIRED = new Set(['hint', 'tabs', 'tab', 'content-ref', 'stepper', 'step', 'columns', 'column', 'code', 'swagger', 'openapi', 'if']);
// Tags whose end tag is optional (present when there is a caption).
const OPTIONAL_END = new Set(['embed', 'file']);
// Tags that never have one.
const SINGLE = new Set(['worldmap', 'pages', 'include', 'raw']);

export function liquidAttrs(str) {
  const out = {};
  const re = /([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m;
  while ((m = re.exec(str || ''))) out[m[1]] = decodeEntities(m[2] ?? m[3]);
  return out;
}

export function decodeEntities(s) {
  return String(s)
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function* liquidTags(text, from) {
  LIQUID_TAG.lastIndex = from;
  let m;
  while ((m = LIQUID_TAG.exec(text))) {
    yield { start: m.index, end: m.index + m[0].length, end_: !!m[1], name: m[2], attrs: m[3] };
  }
}

function findLiquidEnd(text, from, name) {
  let depth = 1;
  for (const t of liquidTags(text, from)) {
    if (t.name !== name) continue;
    if (t.end_) depth--;
    else depth++;
    if (depth === 0) return t;
  }
  return null;
}

function findHtmlEnd(text, from, tag) {
  const re = new RegExp(`<${tag}(?=[\\s>/])|</${tag}\\s*>`, 'gi');
  re.lastIndex = from;
  let depth = 1;
  let m;
  while ((m = re.exec(text))) {
    if (m[0].startsWith('</')) depth--;
    else depth++;
    if (depth === 0) return { start: m.index, end: m.index + m[0].length };
  }
  return null;
}

// ---------------------------------------------------------------------------

class Ctx {
  constructor(raw) {
    this.raw = raw;
    this.n = 0;
    this.prefix = Math.random().toString(36).slice(2, 7);
    this.sources = {};
  }
  bid() {
    return `${this.prefix}${(this.n++).toString(36)}`;
  }
}

/**
 * Parse a whole page.
 *
 * Returns {
 *   frontmatter: { inner, data } | null,
 *   title, titleAnchor,             // the leading "# Title", lifted out
 *   doc,                            // TipTap JSON, without the title
 *   sources,                        // bid → { src, json, after, next }
 *   lead, tail,                     // text before the first / after the last block
 * }
 */
export function parsePage(raw) {
  const text = String(raw ?? '').replace(/\r\n/g, '\n');
  const ctx = new Ctx(text);
  const { fm, bodyOffset } = splitFrontmatter(text);
  const items = parseBody(text, bodyOffset, text.length, ctx, true);

  let title = null;
  let titleAnchor = null;
  let titleItem = null;
  if (items[0] && items[0].json.type === 'heading' && items[0].json.attrs?.level === 1) {
    titleItem = items.shift();
    title = inlinePlain(titleItem.json.content || []).trim();
    titleAnchor = titleItem.json.attrs?.anchor || null;
  }

  const firstStart = items[0] ? items[0].start : text.length;
  const page = {
    frontmatter: fm != null ? { inner: fm, data: parseFrontmatter(fm) } : null,
    title,
    titleAnchor,
    titleSrc: titleItem ? text.slice(titleItem.start, titleItem.end) : null,
    hasTitle: !!titleItem,
    // text between the front matter and the title
    pre: titleItem ? text.slice(bodyOffset, titleItem.start) : null,
    // text between the title (or front matter) and the first block
    lead: text.slice(titleItem ? titleItem.end : bodyOffset, firstStart),
    // text after the last block
    tail: items.length ? text.slice(items[items.length - 1].end) : '',
    firstBid: items[0]?.json.attrs?.bid || null,
    lastBid: items.length ? items[items.length - 1].json.attrs?.bid || null : null,
    doc: { type: 'doc', content: items.length ? items.map((i) => i.json) : [{ type: 'paragraph' }] },
    sources: ctx.sources,
  };
  snapshot(page.doc, ctx);
  return page;
}

/** Fill in json snapshots for every block that carries a bid. */
function snapshot(node, ctx) {
  for (const child of node.content || []) snapshot(child, ctx);
  const bid = node.attrs?.bid;
  if (bid && ctx.sources[bid]) ctx.sources[bid].json = canonString(node);
}

/**
 * Parse text[from, to) into a list of blocks. `track`: record sources
 * (only where the container writes its children at column 0).
 */
function parseBody(text, from, to, ctx, track) {
  const items = [];
  let segStart = from;
  let pos = from;
  let fence = null;
  while (pos < to) {
    let le = text.indexOf('\n', pos);
    if (le === -1 || le > to) le = to;
    const line = text.slice(pos, le);
    if (fence) {
      if (new RegExp(`^ {0,3}${fence[0]}{${fence.length},}\\s*$`).test(line)) fence = null;
      pos = le + 1;
      continue;
    }
    const f = line.match(/^ {0,3}(`{3,}|~{3,})/);
    if (f) {
      fence = f[1];
      pos = le + 1;
      continue;
    }
    const c = matchContainer(text, pos, to, ctx);
    if (c) {
      items.push(...parseMarkdown(text, segStart, pos, ctx, track));
      if (c.json) items.push(track ? tracked(c.json, pos, c.end, ctx) : { json: c.json, start: pos, end: c.end });
      pos = c.end;
      segStart = pos;
      continue;
    }
    pos = le + 1;
  }
  items.push(...parseMarkdown(text, segStart, to, ctx, track));
  if (track) {
    for (let i = 0; i < items.length; i++) {
      const bid = items[i].json.attrs?.bid;
      if (!bid) continue;
      const next = items[i + 1];
      ctx.sources[bid].after = next ? text.slice(items[i].end, next.start) : null;
      ctx.sources[bid].next = next?.json.attrs?.bid || null;
    }
  }
  return items;
}

function tracked(json, start, end, ctx) {
  const bid = ctx.bid();
  json.attrs = { ...(json.attrs || {}), bid };
  ctx.sources[bid] = { src: ctx.raw.slice(start, end), json: null, after: null, next: null };
  return { json, start, end };
}

// ---------------------------------------------------------------------------
// Containers
// ---------------------------------------------------------------------------

function matchContainer(text, pos, to, ctx) {
  const ch = text[pos];
  if (ch === '{') {
    const m = text.slice(pos, Math.min(to, pos + 2000)).match(LIQUID_AT);
    if (!m) return null;
    return liquidContainer(text, pos, pos + m[0].length, !!m[1], m[2], liquidAttrs(m[3]), to, ctx);
  }
  if (ch === '<') {
    const head = text.slice(pos, pos + 12).toLowerCase();
    if (/^<details[\s>]/.test(head)) return detailsContainer(text, pos, to, ctx);
    if (/^<figure[\s>]/.test(head)) return htmlContainer(text, pos, to, 'figure', figureNode);
    if (/^<table[\s>]/.test(head)) return htmlContainer(text, pos, to, 'table', tableNode);
  }
  return null;
}

function lineEndAfter(text, end, to) {
  // Consume trailing spaces after a closing tag, but not the newline.
  let e = end;
  while (e < to && (text[e] === ' ' || text[e] === '\t')) e++;
  return e;
}

function liquidContainer(text, start, openEnd, isEnd, name, attrs, to, ctx) {
  const raw = (end) => ({ json: { type: 'liquidBlock', attrs: { source: text.slice(start, end) } }, end });
  if (isEnd) return raw(lineEndAfter(text, openEnd, to));

  if (SINGLE.has(name)) {
    const end = lineEndAfter(text, openEnd, to);
    if (name === 'worldmap') return { json: { type: 'worldmap', attrs: { city: attrs.city ?? null } }, end };
    if (name === 'pages') return { json: { type: 'pageList' }, end };
    return raw(end);
  }

  if (OPTIONAL_END.has(name)) {
    // The tag has a body only when the very next liquid tag closes it.
    const next = liquidTags(text, openEnd).next().value;
    let caption = '';
    let end = lineEndAfter(text, openEnd, to);
    if (next && next.end_ && next.name === name && next.end <= to) {
      caption = text.slice(openEnd, next.start).trim();
      end = lineEndAfter(text, next.end, to);
    }
    if (name === 'embed') return { json: { type: 'embed', attrs: { url: attrs.url || '', caption } }, end };
    return { json: { type: 'fileBlock', attrs: { src: attrs.src || '', caption } }, end };
  }

  const close = findLiquidEnd(text, openEnd, name);
  if (!close || close.end > to) return raw(lineEndAfter(text, openEnd, to));
  const end = lineEndAfter(text, close.end, to);
  const innerFrom = openEnd;
  const innerTo = close.start;

  switch (name) {
    case 'hint':
      return {
        json: { type: 'hint', attrs: { style: attrs.style || 'info' }, content: blocksOrEmpty(parseBody(text, innerFrom, innerTo, ctx, true)) },
        end,
      };
    case 'tabs':
    case 'stepper':
    case 'columns': {
      const childName = { tabs: 'tab', stepper: 'step', columns: 'column' }[name];
      const children = parseChildren(text, innerFrom, innerTo, childName, ctx);
      if (!children) return raw(end);
      if (name === 'columns' && children.length < 2) return raw(end);
      return { json: { type: name, content: children }, end };
    }
    case 'content-ref': {
      const inner = text.slice(innerFrom, innerTo).trim();
      const lm = inner.match(/^\[([^\]]*)\]\(([^)]*)\)$/);
      return { json: { type: 'contentRef', attrs: { url: attrs.url || '', label: lm ? lm[1] : inner } }, end };
    }
    case 'code': {
      const inner = text.slice(innerFrom, innerTo).trim();
      const cm = inner.match(/^(`{3,}|~{3,})([^\n]*)\n([\s\S]*?)\n?\1\s*$/);
      if (!cm) return raw(end);
      return {
        json: {
          type: 'codeBlock',
          attrs: {
            language: cm[2].trim() || null,
            title: attrs.title ?? null,
            lineNumbers: attrs.lineNumbers ?? null,
            wrap: attrs.overflow ?? null,
            fence: cm[1][0] === '~' ? cm[1] : null,
          },
          content: cm[3] ? [{ type: 'text', text: cm[3] }] : undefined,
        },
        end,
      };
    }
    default:
      return raw(end);
  }
}

/** {% tab title="…" %}…{% endtab %} sequences inside a tabs/stepper/columns body. */
function parseChildren(text, from, to, childName, ctx) {
  const out = [];
  let pos = from;
  for (;;) {
    let open = null;
    for (const t of liquidTags(text, pos)) {
      if (t.start >= to) break;
      if (!t.end_ && t.name === childName) {
        open = t;
        break;
      }
      if (text.slice(pos, t.start).trim()) return null; // stray content between children
    }
    if (!open) {
      if (text.slice(pos, to).trim()) return null;
      break;
    }
    if (text.slice(pos, open.start).trim()) return null;
    const close = findLiquidEnd(text, open.end, childName);
    if (!close || close.end > to) return null;
    const a = liquidAttrs(open.attrs);
    const node = { type: childName, content: blocksOrEmpty(parseBody(text, open.end, close.start, ctx, true)) };
    if (childName === 'tab') node.attrs = { title: a.title ?? '' };
    const item = tracked(node, open.start, close.end, ctx);
    out.push(item);
    pos = close.end;
  }
  for (let i = 0; i < out.length; i++) {
    const s = ctx.sources[out[i].json.attrs.bid];
    s.after = out[i + 1] ? text.slice(out[i].end, out[i + 1].start) : null;
    s.next = out[i + 1]?.json.attrs.bid || null;
  }
  return out.length ? out.map((o) => o.json) : null;
}

function detailsContainer(text, start, to, ctx) {
  const openEnd = text.indexOf('>', start) + 1;
  const close = findHtmlEnd(text, openEnd, 'details');
  if (!close || close.end > to) return null;
  const end = lineEndAfter(text, close.end, to);
  const open = /\sopen\b/i.test(text.slice(start, openEnd));
  let bodyFrom = openEnd;
  let summary = [];
  const sm = /^\s*<summary(?:\s[^>]*)?>([\s\S]*?)<\/summary>/i.exec(text.slice(openEnd, close.start));
  if (sm) {
    summary = hastToInline(parseFragment(sm[1]));
    bodyFrom = openEnd + sm[0].length;
  }
  const body = parseBody(text, bodyFrom, close.start, ctx, true);
  return {
    json: {
      type: 'details',
      attrs: { open },
      content: [
        summary.length ? { type: 'detailsSummary', content: summary } : { type: 'detailsSummary' },
        { type: 'detailsContent', content: blocksOrEmpty(body) },
      ],
    },
    end,
  };
}

function htmlContainer(text, start, to, tag, build) {
  const close = findHtmlEnd(text, start + 1 + tag.length, tag);
  if (!close || close.end > to) return null;
  const end = lineEndAfter(text, close.end, to);
  const html = text.slice(start, close.end);
  const json = build(html) || { type: 'htmlBlock', attrs: { html } };
  return { json, end };
}

function figureNode(html) {
  const nodes = parseFragment(html);
  const fig = nodes.find((n) => n.type === 'element' && n.tagName === 'figure');
  if (!fig) return null;
  const kids = (fig.children || []).filter((n) => !(n.type === 'text' && !n.value.trim()));
  const img = kids[0];
  if (!img || img.type !== 'element' || img.tagName !== 'img') return null;
  const cap = kids[1];
  if (kids.length > 2 || (cap && !(cap.type === 'element' && cap.tagName === 'figcaption'))) return null;
  const p = img.properties || {};
  const known = new Set(['src', 'alt', 'width']);
  if (Object.keys(p).some((k) => !known.has(k))) return null;
  const capInline = cap ? hastToInline(cap.children) : [];
  return {
    type: 'figure',
    attrs: {
      src: p.src || '',
      alt: p.alt || '',
      width: p.width != null ? String(p.width) : null,
      caption: inlinePlain(capInline),
    },
  };
}

function tableNode(html) {
  const open = html.match(/^<table([^>]*)>/i);
  if (!open || !/data-view="cards"/.test(open[1])) return null;
  const thead = html.match(/<thead>([\s\S]*?)<\/thead>/i);
  if (!thead) return null;
  const columns = [];
  const thRe = /<th([^>]*)>([\s\S]*?)<\/th>/gi;
  let m;
  while ((m = thRe.exec(thead[1]))) {
    const a = m[1];
    const kind = /data-card-target/.test(a) ? 'target' : /data-card-cover/.test(a) ? 'cover' : /data-hidden/.test(a) ? 'hidden' : 'text';
    columns.push({ kind, attrs: a, label: m[2] });
  }
  const tbody = html.match(/<tbody>([\s\S]*?)<\/tbody>/i);
  const tree = parseFragment(`<table>${tbody ? `<tbody>${tbody[1]}</tbody>` : ''}</table>`);
  const rows = [];
  const walk = (n) => {
    if (n.type === 'element' && n.tagName === 'tr') rows.push(n);
    else (n.children || []).forEach(walk);
  };
  tree.forEach(walk);
  const cards = [];
  for (const tr of rows) {
    const tds = (tr.children || []).filter((c) => c.type === 'element' && c.tagName === 'td');
    const attrs = { target: null, targetLabel: null, cover: null, coverLabel: null, color: cardColor(tr.properties?.dataColor), mark: cardMark(tr.properties?.dataMark) };
    const cells = [];
    for (let i = 0; i < columns.length; i++) {
      const td = tds[i];
      const col = columns[i];
      if (col.kind === 'target' || col.kind === 'cover') {
        const a = td && findEl(td, 'a');
        const href = a ? a.properties?.href || '' : null;
        const label = a ? hastText(a) : null;
        if (col.kind === 'target') Object.assign(attrs, { target: href, targetLabel: label });
        else Object.assign(attrs, { cover: href, coverLabel: label });
        continue;
      }
      if (col.kind === 'hidden') {
        if (td && hastText(td).trim()) return null; // data we don't model
        continue;
      }
      const blocks = td ? hastToBlocks(td.children) : [];
      cells.push({ type: 'cardCell', content: blocks.length ? blocks : [{ type: 'paragraph' }] });
    }
    if (tds.length > columns.length) return null;
    cards.push({ type: 'card', attrs, content: cells.length ? cells : [{ type: 'cardCell', content: [{ type: 'paragraph' }] }] });
  }
  if (!cards.length || !columns.some((c) => c.kind === 'text')) return null;
  return { type: 'cards', attrs: { tableAttrs: open[1], columns }, content: cards };
}

function findEl(n, tag) {
  if (n.type === 'element' && n.tagName === tag) return n;
  for (const c of n.children || []) {
    const hit = findEl(c, tag);
    if (hit) return hit;
  }
  return null;
}

function blocksOrEmpty(items) {
  const blocks = items.map((i) => (i.json ? i.json : i));
  return blocks.length ? blocks : [{ type: 'paragraph' }];
}

// ---------------------------------------------------------------------------
// Plain markdown
// ---------------------------------------------------------------------------

const processor = unified().use(remarkParse).use(remarkGfm);

function parseMarkdown(text, from, to, ctx, track) {
  const seg = text.slice(from, to);
  if (!seg.trim()) return [];
  const tree = processor.parse(seg);
  const items = [];
  for (const node of tree.children) {
    const start = from + node.position.start.offset;
    const end = from + node.position.end.offset;
    const src = text.slice(start, end);
    const json = blockFromMdast(node, src, seg);
    if (!json) continue;
    items.push(track ? tracked(json, start, end, ctx) : { json, start, end });
  }
  return items;
}

function blockFromMdast(node, src, seg = null) {
  switch (node.type) {
    case 'paragraph': {
      const button = buttonFrom(node);
      if (button) return button;
      const content = inlineFromMdast(node.children, [], seg);
      return content.length ? { type: 'paragraph', content } : { type: 'paragraph' };
    }
    case 'heading': {
      const { content, anchor } = headingInline(node.children, seg);
      return { type: 'heading', attrs: { level: node.depth, anchor }, ...(content.length ? { content } : {}) };
    }
    case 'thematicBreak':
      return { type: 'horizontalRule' };
    case 'blockquote':
      return { type: 'blockquote', content: blocksOrEmpty(childBlocks(node.children, seg)) };
    case 'list':
      return listFromMdast(node, seg);
    case 'code': {
      const fence = (src.match(/^ {0,3}(`{3,}|~{3,})/) || [])[1];
      const language = [node.lang, node.meta].filter(Boolean).join(' ') || null;
      if (!fence) return { type: 'htmlBlock', attrs: { html: src } }; // indented code: keep verbatim
      return {
        type: 'codeBlock',
        attrs: { language, fence: fence[0] === '~' ? fence : null },
        ...(node.value ? { content: [{ type: 'text', text: node.value }] } : {}),
      };
    }
    case 'table':
      return tableFromMdast(node, seg);
    case 'html':
      return { type: 'htmlBlock', attrs: { html: src } };
    default:
      // definitions, footnotes, anything exotic: keep the source verbatim
      return { type: 'htmlBlock', attrs: { html: src } };
  }
}

function childBlocks(children, seg) {
  return children.map((c) => blockFromMdast(c, seg && c.position ? seg.slice(c.position.start.offset, c.position.end.offset) : '', seg)).filter(Boolean);
}

function listFromMdast(node, seg) {
  const isTask = node.children.length > 0 && node.children.every((li) => li.checked === true || li.checked === false);
  const tight = !node.spread && !node.children.some((li) => li.spread);
  const items = node.children.map((li) => {
    let content = childBlocks(li.children, seg);
    if (!content.length || content[0].type !== 'paragraph') content = [{ type: 'paragraph' }, ...content];
    return isTask ? { type: 'taskItem', attrs: { checked: !!li.checked }, content } : { type: 'listItem', content };
  });
  if (isTask) return { type: 'taskList', attrs: { tight }, content: items };
  if (node.ordered) return { type: 'orderedList', attrs: { start: node.start ?? 1, tight }, content: items };
  return { type: 'bulletList', attrs: { tight }, content: items };
}

function tableFromMdast(node, seg) {
  const rows = node.children.map((row, ri) => ({
    type: 'tableRow',
    content: row.children.map((cell) => {
      const inline = inlineFromMdast(cell.children, [], seg);
      return {
        type: ri === 0 ? 'tableHeader' : 'tableCell',
        content: [inline.length ? { type: 'paragraph', content: inline } : { type: 'paragraph' }],
      };
    }),
  }));
  return { type: 'table', attrs: { align: node.align?.some(Boolean) ? node.align : null }, content: rows };
}

/** GitBook's button: a paragraph that is only <a … class="button …">label</a>. */
function buttonFrom(p) {
  const kids = p.children.filter((c) => !(c.type === 'text' && !c.value.trim()));
  if (kids.length < 2 || kids[0].type !== 'html') return null;
  const om = kids[0].value.match(/^<a\s+href="([^"]*)"\s+class="button\s+(primary|secondary)"\s*>$/);
  if (!om) return null;
  const last = kids[kids.length - 1];
  if (last.type !== 'html' || last.value !== '</a>') return null;
  const label = kids.slice(1, -1).map((k) => k.value || '').join('');
  return { type: 'button', attrs: { href: om[1], kind: om[2], label } };
}

const ANCHOR_OPEN = /^<a\s+href="#([^"]*)"\s+id="([^"]*)"\s*>$/;

function headingInline(children, seg) {
  // GitBook appends `<a href="#id" id="id"></a>` to pin a heading's anchor.
  const kids = [...children];
  let anchor = null;
  const n = kids.length;
  if (n >= 2 && kids[n - 1].type === 'html' && kids[n - 1].value === '</a>' && kids[n - 2].type === 'html') {
    const m = kids[n - 2].value.match(ANCHOR_OPEN);
    if (m) {
      anchor = m[2];
      kids.splice(n - 2, 2);
    }
  } else if (n >= 1 && kids[n - 1].type === 'html') {
    const m = kids[n - 1].value.match(/^<a\s+href="#([^"]*)"\s+id="([^"]*)"\s*><\/a>$/);
    if (m) {
      anchor = m[2];
      kids.splice(n - 1, 1);
    }
  }
  if (anchor != null) {
    const last = kids[kids.length - 1];
    if (last && last.type === 'text') {
      const trimmed = last.value.replace(/\s+$/, '');
      if (trimmed) kids[kids.length - 1] = { ...last, value: trimmed };
      else kids.pop();
    }
  }
  return { content: inlineFromMdast(kids, [], seg), anchor };
}

const HTML_MARKS = { strong: 'bold', b: 'bold', em: 'italic', i: 'italic', s: 'strike', del: 'strike', code: 'code' };

/** mdast phrasing content → editor inline nodes. */
export function inlineFromMdast(children, marks = [], seg = null) {
  const out = [];
  // Inline HTML tags arrive as separate open/close nodes; pair them up.
  // Tags without a partner in this run stay verbatim (htmlInline).
  const paired = pairInlineHtml(children);
  const htmlStack = [];
  const current = () => [...marks, ...htmlStack.filter((h) => h.mark).map((h) => h.mark)];
  for (const n of children) {
    switch (n.type) {
      case 'text':
        out.push(...textWithLiquid(n.value, current(), seg && n.position ? seg.slice(n.position.start.offset, n.position.end.offset) : null));
        break;
      case 'strong':
        out.push(...inlineFromMdast(n.children, addMark(current(), { type: 'bold' }), seg));
        break;
      case 'emphasis':
        out.push(...inlineFromMdast(n.children, addMark(current(), { type: 'italic' }), seg));
        break;
      case 'delete':
        out.push(...inlineFromMdast(n.children, addMark(current(), { type: 'strike' }), seg));
        break;
      case 'inlineCode':
        out.push(withMarks({ type: 'text', text: n.value }, addMark(current(), { type: 'code' })));
        break;
      case 'link':
        out.push(...inlineFromMdast(n.children, addMark(current(), { type: 'link', attrs: { href: n.url, title: n.title || null } }), seg));
        break;
      case 'image':
        out.push(withMarks({ type: 'image', attrs: { src: n.url, alt: n.alt || '', title: n.title || null } }, current()));
        break;
      case 'break':
        out.push(withMarks({ type: 'hardBreak' }, current()));
        break;
      case 'html': {
        const v = n.value;
        if (!paired.has(n)) {
          if (/^<br\s*\/?>$/i.test(v)) out.push(withMarks({ type: 'hardBreak' }, current()));
          else out.push(withMarks({ type: 'htmlInline', attrs: { html: v } }, current()));
          break;
        }
        const open = v.match(/^<(mark|strong|b|em|i|s|del|code)(\s[^>]*)?>$/i);
        const close = v.match(/^<\/(mark|strong|b|em|i|s|del|code|a)\s*>$/i);
        const aOpen = v.match(/^<a\s+href="([^"]*)"(?:\s+title="([^"]*)")?\s*>$/i);
        if (open) {
          const tag = open[1].toLowerCase();
          const mark =
            tag === 'mark'
              ? { type: 'gbColor', attrs: parseStyle(open[2]) }
              : { type: HTML_MARKS[tag] };
          htmlStack.push({ tag, mark, raw: v });
        } else if (aOpen) {
          htmlStack.push({ tag: 'a', mark: { type: 'link', attrs: { href: aOpen[1], title: aOpen[2] || null } }, raw: v });
        } else if (close && htmlStack.length && htmlStack[htmlStack.length - 1].tag === close[1].toLowerCase()) {
          htmlStack.pop();
        } else if (/^<br\s*\/?>$/i.test(v)) {
          out.push(withMarks({ type: 'hardBreak' }, current()));
        } else {
          out.push(withMarks({ type: 'htmlInline', attrs: { html: v } }, current()));
        }
        break;
      }
      default: {
        // footnote refs, link references…: keep their text
        const t = n.value || (n.children ? n.children.map((c) => c.value || '').join('') : '');
        if (t) out.push(withMarks({ type: 'text', text: t }, current()));
      }
    }
  }
  return mergeText(out);
}

const PAIR_OPEN = /^<(mark|strong|b|em|i|s|del|code)(\s[^>]*)?>$|^<(a)\s+href="[^"]*"(?:\s+title="[^"]*")?\s*>$/i;
const PAIR_CLOSE = /^<\/(mark|strong|b|em|i|s|del|code|a)\s*>$/i;

function pairInlineHtml(children) {
  const paired = new Set();
  const stack = [];
  for (const n of children) {
    if (n.type !== 'html') continue;
    const o = n.value.match(PAIR_OPEN);
    if (o) {
      stack.push({ tag: (o[1] || o[3]).toLowerCase(), n });
      continue;
    }
    const c = n.value.match(PAIR_CLOSE);
    if (c) {
      const tag = c[1].toLowerCase();
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].tag === tag) {
          paired.add(stack[i].n);
          paired.add(n);
          stack.length = i;
          break;
        }
      }
    }
  }
  return paired;
}

function parseStyle(attrStr) {
  const m = (attrStr || '').match(/style="([^"]*)"/);
  const out = { color: null, background: null };
  for (const part of (m ? m[1] : '').split(';')) {
    const [k, v] = part.split(':').map((x) => x && x.trim());
    if (k === 'color') out.color = v || null;
    if (k === 'background-color' || k === 'background') out.background = v || null;
  }
  return out;
}

function textWithLiquid(value, marks, rawSrc) {
  if (!value) return [];
  // Only a tag that is literally in the source is live; `{\\%` was escaped text.
  if (rawSrc == null || !rawSrc.includes('{%')) return [withMarks({ type: 'text', text: value }, marks)];
  const out = [];
  let last = 0;
  const re = /\{%[\s\S]*?%\}/g;
  let m;
  while ((m = re.exec(value))) {
    if (m.index > last) out.push(withMarks({ type: 'text', text: value.slice(last, m.index) }, marks));
    out.push(withMarks({ type: 'liquidInline', attrs: { source: m[0] } }, marks));
    last = m.index + m[0].length;
  }
  if (last < value.length) out.push(withMarks({ type: 'text', text: value.slice(last) }, marks));
  return out;
}

function withMarks(node, marks) {
  return marks.length ? { ...node, marks: marks.map((m) => (m.attrs ? { type: m.type, attrs: { ...m.attrs } } : { type: m.type })) } : node;
}

function addMark(marks, mark) {
  return [...marks.filter((m) => m.type !== mark.type), mark];
}

export function inlinePlain(nodes) {
  return (nodes || [])
    .map((n) => (n.type === 'text' ? n.text : n.type === 'hardBreak' ? '\n' : n.type === 'image' ? n.attrs?.alt || '' : ''))
    .join('');
}
