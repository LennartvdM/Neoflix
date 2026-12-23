/** headings.js — the headings of a page in the Studio (core/headings.js reads them), for whoever links to one. */
import { useEffect, useState } from 'react';
import { headingsOf } from '../../core/headings.js';
import { docAbs } from '../config.js';
import { readText } from '../state/workspace.js';

/** [{ id, text }] of a page, as she has it now; null until it is read, or without a page. */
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
