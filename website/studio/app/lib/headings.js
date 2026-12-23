/**
 * headings.js — the headings of a page as a link can go to them. Read by the
 * site's own compiler, so an id here is the id on the site.
 */
import { useEffect, useState } from 'react';
import { compilePage } from '../../../scripts/lib/compile-docs.mjs';
import { docAbs } from '../config.js';
import { readText } from '../state/workspace.js';

const textOf = (node) => (node.type === 'html' ? '' : node.value ?? (node.children || []).map(textOf).join(''));

/** [{ id, text }] in the order of the page; of two with the same words a link finds the first. */
export function headingsOf(raw, rel) {
  const found = new Map();
  const walk = (node) => {
    if (node.type === 'heading' && node.id && !found.has(node.id)) found.set(node.id, textOf(node).replace(/\s+/g, ' ').trim());
    (node.children || []).forEach(walk);
  };
  walk(compilePage(String(raw ?? ''), rel, { assetMap: new Map(), pageSlugs: new Set(), usedAssets: new Set(), assetUrl: (name) => name }).ast);
  return [...found].map(([id, text]) => ({ id, text }));
}

/** The same for a page in the Studio, as she has it now; null until it is read, or without a page. */
export function useHeadings(rel) {
  const [got, setGot] = useState({ rel: null, list: null });
  useEffect(() => {
    if (!rel) return undefined;
    let live = true;
    readText(docAbs(rel))
      .then((raw) => live && setGot({ rel, list: raw == null ? null : headingsOf(raw, rel) }))
      .catch(() => {}); // unreadable for now: the link says nothing about its heading
    return () => { live = false; };
  }, [rel]);
  return got.rel === rel ? got.list : null;
}

/** What stands after the # of a link. */
export function hashOf(href) {
  const h = String(href || '').replace(/>$/, '').split('#')[1] || '';
  try {
    return decodeURIComponent(h);
  } catch {
    return h; // a stray %
  }
}
