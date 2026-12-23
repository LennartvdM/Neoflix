import React, { createContext, useCallback, useContext, useEffect, useId, useMemo, useState } from 'react';
import { Printer, RotateCcw } from 'lucide-react';
import { followMoves, tasksIn } from './checklistKeys.js';
import { MOVED_PAGES } from '../movedPages.js';
import { say } from '../../../shared/say.js';

/**
 * Checklists a reader can use. GitBook shows a task list as a picture of
 * checkboxes; a toolbox is read while doing, so here they tick.
 *
 * What is ticked is kept in this browser only (localStorage), per page,
 * and never leaves it: nothing is sent anywhere, so it is not tracking and
 * needs no consent (CLAUDE.md rule 8 stands). A box is remembered by its
 * text, not its position, so editing or reordering the page doesn't move
 * anyone's ticks onto the wrong line; a reworded item simply starts
 * unticked.
 */
const STORE_KEY = 'neoflix-toolbox-ticks';
const Ctx = createContext(null);

function readStore() {
  try {
    const v = JSON.parse(window.localStorage.getItem(STORE_KEY) || '{}');
    return v && typeof v === 'object' && !Array.isArray(v) ? followMoves(v, MOVED_PAGES) : {};
  } catch {
    return {};
  }
}

function writeStore(pageKey, ticked) {
  try {
    const all = readStore();
    if (ticked) all[pageKey] = ticked;
    else delete all[pageKey];
    if (Object.keys(all).length) window.localStorage.setItem(STORE_KEY, JSON.stringify(all));
    else window.localStorage.removeItem(STORE_KEY);
  } catch {
    /* storage blocked or full: the boxes still work until the page is left */
  }
}

/**
 * How far this reader is through a page's checklist — for something that
 * mentions the page without drawing it (a thumbnail's footer). Null for a
 * page without one.
 */
export function tickCount(pageKey, ast) {
  const tasks = [...tasksIn(ast).values()];
  if (!tasks.length) return null;
  const saved = readStore()[pageKey];
  const ticked = Array.isArray(saved) ? new Set(saved) : new Set(tasks.filter((t) => t.initial).map((t) => t.key));
  return { done: tasks.filter((t) => ticked.has(t.key)).length, total: tasks.length };
}

/**
 * Wrap a page's body. `pageKey` names the page (its slug); `persist` false
 * keeps the ticks for this view only (the Studio's preview).
 */
export function ChecklistProvider({ pageKey, ast, persist = true, children }) {
  const tasks = useMemo(() => tasksIn(ast), [ast]);
  const initial = useMemo(() => new Set([...tasks.values()].filter((t) => t.initial).map((t) => t.key)), [tasks]);
  const [ticked, setTicked] = useState(initial);

  // A new page, or the same page arriving: what this reader left ticked.
  useEffect(() => {
    const saved = persist ? readStore()[pageKey] : null;
    const known = new Set([...tasks.values()].map((t) => t.key));
    setTicked(Array.isArray(saved) ? new Set(saved.filter((k) => known.has(k))) : initial);
  }, [pageKey, tasks, initial, persist]);

  const save = useCallback(
    (next) => {
      setTicked(next);
      if (!persist) return;
      const same = next.size === initial.size && [...next].every((k) => initial.has(k));
      writeStore(pageKey, same ? null : [...next]);
    },
    [pageKey, initial, persist],
  );
  const toggle = useCallback(
    (key) => {
      const next = new Set(ticked);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      save(next);
    },
    [ticked, save],
  );
  const reset = useCallback(() => save(new Set(initial)), [save, initial]);

  const value = useMemo(() => ({ tasks, ticked, toggle, reset, total: tasks.size, done: [...tasks.values()].filter((t) => ticked.has(t.key)).length }), [tasks, ticked, toggle, reset]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** One task: a real checkbox, labelled by its own content. */
export function TaskItem({ node, children }) {
  const ctx = useContext(Ctx);
  const id = useId();
  const task = ctx?.tasks.get(node);
  const on = task ? ctx.ticked.has(task.key) : node.checked === true;
  const flip = () => task && ctx.toggle(task.key);
  // The words tick the box too — unless the click was on a link inside them.
  const onText = (e) => {
    if (e.target.closest('a, button, input, summary')) return;
    if (window.getSelection?.()?.toString()) return; // she was selecting text
    flip();
  };
  return (
    <li className="docs-task" data-done={on || undefined}>
      <input type="checkbox" className="docs-task-box" checked={on} onChange={flip} disabled={!task} aria-labelledby={id} />
      <div id={id} className="docs-task-text" onClick={onText}>
        {children}
      </div>
    </li>
  );
}

/** How far along, start over, print. Shown once per page that has tasks. */
export function ChecklistBar({ print = true }) {
  const ctx = useContext(Ctx);
  if (!ctx || !ctx.total) return null;
  const { done, total } = ctx;
  return (
    <div className="docs-checklist-bar" role="group" aria-label={say('Checklist')}>
      <span className="docs-checklist-meter" aria-hidden="true">
        <span style={{ width: `${Math.round((done / total) * 100)}%` }} />
      </span>
      <span className="docs-checklist-count" aria-live="polite">
        {say('{done} of {total} ticked', { done, total })}
      </span>
      {print && <span className="docs-checklist-note">{say('Kept on this device only')}</span>}
      {done > 0 && (
        <button type="button" onClick={ctx.reset}>
          <RotateCcw size={13} aria-hidden="true" /> {say('Start over')}
        </button>
      )}
      {print && (
        <button type="button" onClick={() => window.print()}>
          <Printer size={13} aria-hidden="true" /> {say('Print')}
        </button>
      )}
    </div>
  );
}
