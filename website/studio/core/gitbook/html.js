/**
 * html.js — the HTML corners of GitBook markdown, in both directions.
 *
 * GitBook writes some blocks as raw HTML inside the markdown: card
 * tables (<table data-view="cards">), figures, expandable summaries.
 * Their cells hold small rich-text fragments (<p>, <strong>,
 * <mark style="color:…">, <a>). This turns those fragments into editor
 * nodes and back, in the exact shape GitBook writes them.
 *
 * DOM-free (hast-util-from-html is pure JS), so it runs in the tests too.
 */
import { fromHtml } from 'hast-util-from-html';

export function parseFragment(html) {
  return fromHtml(String(html || ''), { fragment: true }).children;
}

export function escapeHtml(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function escapeAttr(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

/** "color:red;background-color:yellow;" → { color, background } */
export function parseMarkStyle(style) {
  const out = { color: null, background: null };
  for (const part of String(style || '').split(';')) {
    const [k, v] = part.split(':').map((x) => x && x.trim());
    if (!k || !v) continue;
    if (k === 'color') out.color = v;
    else if (k === 'background-color' || k === 'background') out.background = v;
  }
  return out;
}

export function markStyle({ color, background }) {
  let s = '';
  if (color) s += `color:${color};`;
  if (background) s += `background-color:${background};`;
  return s;
}

const MARK_TAGS = {
  strong: 'bold', b: 'bold',
  em: 'italic', i: 'italic',
  s: 'strike', del: 'strike', strike: 'strike',
  code: 'code',
};

function props(el) {
  return el.properties || {};
}

function attrString(el) {
  // Re-serialise an element's attributes as GitBook would write them.
  const p = props(el);
  return Object.entries(p)
    .map(([k, v]) => {
      const name = k.replace(/^data([A-Z])/, (_, c) => `data-${c.toLowerCase()}`).replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
      const attrName = name === 'class-name' ? 'class' : name;
      if (v === true || v === '') return attrName;
      const val = Array.isArray(v) ? v.join(' ') : v;
      return `${attrName}="${escapeAttr(val)}"`;
    })
    .join(' ');
}

export function hastText(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value;
  return (node.children || []).map(hastText).join('');
}

/** Inline hast → editor inline nodes. */
export function hastToInline(nodes, marks = []) {
  const out = [];
  for (const n of nodes || []) {
    if (n.type === 'text') {
      if (n.value) out.push(textNode(n.value, marks));
      continue;
    }
    if (n.type !== 'element') continue;
    const tag = n.tagName;
    if (tag === 'br') {
      out.push({ type: 'hardBreak' });
      continue;
    }
    if (tag === 'img') {
      const p = props(n);
      out.push(withMarks({ type: 'image', attrs: { src: p.src || '', alt: p.alt || '', title: p.title || null } }, marks));
      continue;
    }
    if (MARK_TAGS[tag]) {
      out.push(...hastToInline(n.children, addMark(marks, { type: MARK_TAGS[tag] })));
      continue;
    }
    if (tag === 'mark') {
      const st = parseMarkStyle(props(n).style);
      out.push(...hastToInline(n.children, addMark(marks, { type: 'gbColor', attrs: st })));
      continue;
    }
    if (tag === 'a') {
      const p = props(n);
      out.push(...hastToInline(n.children, addMark(marks, { type: 'link', attrs: { href: p.href || '', title: p.title || null } })));
      continue;
    }
    if (tag === 'p' || tag === 'span' || tag === 'div') {
      // Nested block-ish wrappers inside inline context: flatten.
      out.push(...hastToInline(n.children, marks));
      continue;
    }
    // Anything else survives verbatim.
    out.push(withMarks({ type: 'htmlInline', attrs: { html: hastToHtmlRaw(n) } }, marks));
  }
  return mergeText(out);
}

/** Block-level hast (a table cell, a figcaption…) → editor blocks. */
export function hastToBlocks(nodes) {
  const blocks = [];
  let pending = [];
  const flush = () => {
    const inline = hastToInline(pending);
    pending = [];
    if (inline.length) blocks.push({ type: 'paragraph', content: inline });
  };
  for (const n of nodes || []) {
    if (n.type === 'element' && n.tagName === 'p') {
      flush();
      const inline = hastToInline(n.children);
      blocks.push(inline.length ? { type: 'paragraph', content: inline } : { type: 'paragraph' });
    } else if (n.type === 'element' && /^h[1-6]$/.test(n.tagName)) {
      flush();
      blocks.push({ type: 'heading', attrs: { level: Number(n.tagName[1]) }, content: hastToInline(n.children) });
    } else if (n.type === 'element' && (n.tagName === 'ul' || n.tagName === 'ol')) {
      flush();
      const items = (n.children || []).filter((c) => c.type === 'element' && c.tagName === 'li');
      blocks.push({
        type: n.tagName === 'ul' ? 'bulletList' : 'orderedList',
        content: items.map((li) => {
          const inner = hastToBlocks(li.children);
          return { type: 'listItem', content: inner.length ? inner : [{ type: 'paragraph' }] };
        }),
      });
    } else if (n.type === 'text' && !n.value.trim() && !pending.length) {
      // whitespace between blocks
    } else {
      pending.push(n);
    }
  }
  flush();
  return blocks;
}

/** Re-serialise an arbitrary hast element verbatim-ish. */
export function hastToHtmlRaw(n) {
  if (n.type === 'text') return escapeHtml(n.value);
  if (n.type !== 'element') return '';
  const attrs = attrString(n);
  const open = `<${n.tagName}${attrs ? ` ${attrs}` : ''}>`;
  const VOID = new Set(['br', 'img', 'hr', 'input', 'meta', 'link', 'source', 'col', 'wbr']);
  if (VOID.has(n.tagName)) return open;
  return `${open}${(n.children || []).map(hastToHtmlRaw).join('')}</${n.tagName}>`;
}

function textNode(text, marks) {
  return withMarks({ type: 'text', text }, marks);
}

function withMarks(node, marks) {
  return marks.length ? { ...node, marks: marks.map((m) => ({ ...m })) } : node;
}

function addMark(marks, mark) {
  return [...marks.filter((m) => m.type !== mark.type), mark];
}

export function mergeText(nodes) {
  const out = [];
  for (const n of nodes) {
    const prev = out[out.length - 1];
    if (prev && prev.type === 'text' && n.type === 'text' && sameMarks(prev.marks, n.marks)) {
      prev.text += n.text;
    } else out.push(n);
  }
  return out;
}

export function sameMarks(a = [], b = []) {
  if ((a || []).length !== (b || []).length) return false;
  const key = (m) => `${m.type}:${JSON.stringify(m.attrs || {})}`;
  const sa = (a || []).map(key).sort();
  const sb = (b || []).map(key).sort();
  return sa.every((k, i) => k === sb[i]);
}

// ---------------------------------------------------------------------------
// editor → HTML (GitBook's shapes)
// ---------------------------------------------------------------------------

// Outermost first. GitBook writes <mark style><strong>x</strong></mark>.
const HTML_MARK_ORDER = ['gbColor', 'link', 'bold', 'italic', 'strike', 'code'];

function openTag(m) {
  switch (m.type) {
    case 'gbColor': return `<mark style="${escapeAttr(markStyle(m.attrs || {}))}">`;
    case 'link': return `<a href="${escapeAttr(m.attrs?.href || '')}"${m.attrs?.title ? ` title="${escapeAttr(m.attrs.title)}"` : ''}>`;
    case 'bold': return '<strong>';
    case 'italic': return '<em>';
    case 'strike': return '<s>';
    case 'code': return '<code>';
    default: return '';
  }
}

function closeTag(m) {
  return { gbColor: '</mark>', link: '</a>', bold: '</strong>', italic: '</em>', strike: '</s>', code: '</code>' }[m.type] || '';
}

const markKey = (m) => `${m.type}:${JSON.stringify(m.attrs || {})}`;

export function inlineToHtml(nodes = []) {
  let out = '';
  let stack = [];
  const sorted = (marks) =>
    [...(marks || [])].sort((a, b) => HTML_MARK_ORDER.indexOf(a.type) - HTML_MARK_ORDER.indexOf(b.type));
  for (const n of nodes) {
    const marks = sorted(n.marks);
    // keep the longest common prefix of the open stack
    let keep = 0;
    while (keep < stack.length && keep < marks.length && markKey(stack[keep]) === markKey(marks[keep])) keep++;
    for (let i = stack.length - 1; i >= keep; i--) out += closeTag(stack[i]);
    stack = stack.slice(0, keep);
    for (let i = keep; i < marks.length; i++) {
      out += openTag(marks[i]);
      stack.push(marks[i]);
    }
    if (n.type === 'text') out += escapeHtml(n.text);
    else if (n.type === 'hardBreak') out += '<br>';
    else if (n.type === 'image') out += `<img src="${escapeAttr(n.attrs?.src)}" alt="${escapeAttr(n.attrs?.alt)}">`;
    else if (n.type === 'htmlInline') out += n.attrs?.html || '';
    else if (n.type === 'liquidInline') out += n.attrs?.source || '';
  }
  for (let i = stack.length - 1; i >= 0; i--) out += closeTag(stack[i]);
  return out;
}

/** Blocks → HTML. `bare`: a lone paragraph is written without <p> (GitBook cells). */
export function blocksToHtml(blocks = [], { bare = true } = {}) {
  const empty = (b) => b.type === 'paragraph' && !(b.content || []).length;
  if (!blocks.length || blocks.every(empty)) return '';
  if (bare && blocks.length === 1 && blocks[0].type === 'paragraph') return inlineToHtml(blocks[0].content);
  return blocks.map(blockToHtml).join('');
}

function blockToHtml(b) {
  switch (b.type) {
    case 'paragraph':
      return `<p>${inlineToHtml(b.content)}</p>`;
    case 'heading':
      return `<h${b.attrs?.level || 2}>${inlineToHtml(b.content)}</h${b.attrs?.level || 2}>`;
    case 'bulletList':
    case 'orderedList': {
      const tag = b.type === 'bulletList' ? 'ul' : 'ol';
      return `<${tag}>${(b.content || []).map((li) => `<li>${blocksToHtml(li.content, { bare: true })}</li>`).join('')}</${tag}>`;
    }
    default:
      return '';
  }
}
