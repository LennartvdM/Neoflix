/**
 * PagesField.jsx — choosing pages of the toolbox from its own tree
 * (Settings → People: which pages someone keeps). A page that fronts a folder
 * brings the pages in it along (core/grants.js); those show as chosen and
 * can't be taken out one by one.
 */
import React, { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSummary } from '../state/tree.js';
import { covers, isGrantable, tidyPages, MAX_PAGES } from '../../core/grants.js';
import { flatten } from '../../core/summary.js';
import { STUDIO, docAbs } from '../config.js';
import { Spinner } from './ui.jsx';

export default function PagesField({ value, onChange, disabled }) {
  const tree = useSummary();
  const [find, setFind] = useState('');
  const id = useId();
  const list = useMemo(() => {
    if (!tree) return null;
    const seen = new Set();
    return flatten(tree)
      .map((e) => ({ path: docAbs(e.node.path), title: e.node.title, depth: e.depth, above: e.parent?.title || '' }))
      .filter((p) => isGrantable(p.path) && !seen.has(p.path) && seen.add(p.path));
  }, [tree]);
  // Opens at what is chosen already, however far down the tree that is.
  const box = useRef(null);
  const ready = !!list;
  useLayoutEffect(() => {
    const on = box.current?.querySelector('input:checked')?.closest('li');
    if (on) box.current.scrollTop = on.offsetTop - box.current.offsetTop - 40;
  }, [ready]);
  if (!list) return <Spinner />;
  const q = find.trim().toLowerCase();
  const shown = q ? list.filter((p) => p.title.toLowerCase().includes(q)) : list;
  const chosen = list.filter((p) => covers(value, p.path)).length;
  const gone = value.filter((v) => !list.some((p) => p.path === v));
  const toggle = (path, on) => onChange(tidyPages(on ? [...value, path] : value.filter((v) => v !== path)));
  return (
    <div className="st-pick-pages">
      <input className="st-input" type="search" aria-label="Find a page" placeholder={`Find a page of ${STUDIO.spaceName}`} value={find} onChange={(e) => setFind(e.target.value)} />
      <ul ref={box}>
        {shown.map((p) => {
          const own = value.includes(p.path);
          const along = !own && covers(value, p.path);
          return (
            <li key={p.path} style={{ '--depth': q ? 0 : p.depth }}>
              <label htmlFor={`${id}-${p.path}`}>
                <input id={`${id}-${p.path}`} type="checkbox" checked={own || along} disabled={disabled || along || (!own && value.length >= MAX_PAGES)} onChange={(e) => toggle(p.path, e.target.checked)} />
                <span>
                  {p.title}
                  {q && p.above && <small>{p.above}</small>}
                </span>
              </label>
            </li>
          );
        })}
        {gone.map((path) => (
          <li key={path}>
            <label htmlFor={`${id}-${path}`}>
              <input id={`${id}-${path}`} type="checkbox" checked disabled={disabled} onChange={() => toggle(path, false)} />
              <span>
                {path.split('/').slice(-2).join('/')}
                <small>no longer on the site, or at another address</small>
              </span>
            </label>
          </li>
        ))}
        {!shown.length && !gone.length && <li className="st-muted">No page is called that.</li>}
      </ul>
      <p className="st-small st-muted" role="status">
        {chosen ? `${chosen} ${chosen === 1 ? 'page' : 'pages'} chosen.` : 'Choose at least one page.'}
      </p>
    </div>
  );
}
