/**
 * canon.js — a canonical form for editor JSON, for "did this change?".
 *
 * The parser writes sparse JSON; TipTap's getJSON() writes every
 * attribute with its default, orders marks by schema rank and merges
 * adjacent text. Comparing the two raw would call every block edited.
 * canon() strips what doesn't carry meaning — source ids, attributes at
 * their default, mark order — so equal content compares equal.
 */
import { getSchema } from '@tiptap/core';
import { baseExtensions, attrDefaults } from '../../editor/schema.js';

let DEFAULTS = null;
function defaults() {
  if (!DEFAULTS) DEFAULTS = attrDefaults(getSchema(baseExtensions));
  return DEFAULTS;
}

function cleanAttrs(attrs, defs = {}) {
  if (!attrs) return null;
  const out = {};
  for (const k of Object.keys(attrs).sort()) {
    if (k === 'bid') continue;
    const v = attrs[k];
    if (v == null) continue;
    if (k in defs && JSON.stringify(defs[k]) === JSON.stringify(v)) continue;
    out[k] = v;
  }
  return Object.keys(out).length ? out : null;
}

function markKey(m) {
  return `${m.type}:${JSON.stringify(m.attrs || {})}`;
}

export function canon(node) {
  const d = defaults();
  const out = { type: node.type };
  const attrs = cleanAttrs(node.attrs, d[node.type]);
  if (attrs) out.attrs = attrs;
  if (node.text != null) out.text = node.text;
  if (node.marks && node.marks.length) {
    out.marks = node.marks
      .map((m) => {
        const a = cleanAttrs(m.attrs, d[`mark:${m.type}`]);
        return a ? { type: m.type, attrs: a } : { type: m.type };
      })
      .sort((a, b) => (markKey(a) < markKey(b) ? -1 : 1));
  }
  if (node.content && node.content.length) {
    const kids = [];
    for (const c of node.content.map(canon)) {
      const prev = kids[kids.length - 1];
      if (prev && prev.type === 'text' && c.type === 'text' && JSON.stringify(prev.marks || []) === JSON.stringify(c.marks || [])) {
        prev.text += c.text;
      } else if (!(c.type === 'text' && !c.text)) kids.push(c);
    }
    if (kids.length) out.content = kids;
  }
  return out;
}

export function canonString(node) {
  return JSON.stringify(canon(node));
}
