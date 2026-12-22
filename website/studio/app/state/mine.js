/**
 * state/mine.js — for someone who keeps certain pages (core/grants.js): which
 * those are, in the tree's order and under its titles. The gate decides what
 * they may change; this is so the Studio only shows what will work.
 */
import { useMemo } from 'react';
import { useWs } from './workspace.js';
import { useSummary } from './tree.js';
import { usePagesIndex } from './pages.js';
import { covers } from '../../core/grants.js';
import { flatten } from '../../core/summary.js';
import { docAbs, docRel } from '../config.js';

/** The pages someone was given, or null for whoever may change the whole site. */
export const useGranted = () => useWs((s) => s.user?.pages || null);

/** [{ rel, title, depth }] of the pages these grants reach, or null while the tree is read. */
export function useCovered(granted) {
  const tree = useSummary();
  const index = usePagesIndex((s) => s.pages);
  return useMemo(() => {
    if (!tree || !granted) return null;
    const list = flatten(tree).filter((e) => covers(granted, docAbs(e.node.path)));
    const least = Math.min(...list.map((e) => e.depth));
    const out = list.map((e) => ({ rel: e.node.path, title: e.node.title, depth: e.depth - least }));
    // A page that exists and that the tree doesn't list is still theirs.
    const listed = new Set(out.map((p) => docAbs(p.rel)));
    for (const path of Object.keys(index)) if (!listed.has(path) && covers(granted, path)) out.push({ rel: docRel(path), title: index[path].title || docRel(path), depth: 0 });
    return out;
  }, [tree, granted, index]);
}

export const useMyPages = () => useCovered(useGranted());
