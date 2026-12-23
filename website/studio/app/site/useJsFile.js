/**
 * useJsFile.js — edit values inside one of the site's JavaScript content
 * modules (story.data.js, content.js, records.js, routeMeta.js …).
 *
 * The file's text goes through the workspace like any other file (drafts,
 * saves, change requests); values are read and written with jsfields, which
 * only ever replaces the edited value's own characters. A field edit
 * therefore shows up in review as exactly the words someone changed.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getField, setField, setFields, getItems, removeItem, insertItem, moveItem } from '../../core/jsfields.js';
import { readVersion, writeText, useWs, onBeforeSave } from '../state/workspace.js';
import { toast } from '../components/toast.js';
import { waitFor } from '../lib/steady.js';

const WRITE_DELAY = 250;

export function useJsFile(path) {
  const rev = useWs((s) => s.rev);
  const branch = useWs((s) => s.branch);
  const draftText = useWs((s) => s.drafts[path]?.content ?? null);
  const [state, setState] = useState({ status: 'loading', text: null, error: null });
  const textRef = useRef(null);
  const lastWritten = useRef(null);
  const timer = useRef(null);
  const since = useRef(0); // when the first letter not handed over yet was typed
  const pending = useRef(null);
  const handed = useRef(null); // the text last handed over
  const keeping = useRef(0); // texts handed over that aren't kept yet
  const missed = useRef(false); // someone else's text came in while she typed
  const [again, lookAgain] = useState(0);
  // which branch and file version the text belongs to (see DocPage)
  const version = useRef({ branch: undefined, baseSha: undefined });

  const flush = useCallback(() => {
    clearTimeout(timer.current);
    if (pending.current == null) return null;
    const next = pending.current;
    pending.current = null;
    since.current = 0;
    handed.current = next;
    keeping.current++;
    return writeText(path, next, version.current)
      .catch((e) => toast(e.message, { tone: 'error' }))
      .finally(() => {
        keeping.current--;
        if (!missed.current || keeping.current || pending.current != null) return;
        missed.current = false;
        lookAgain((n) => n + 1);
      });
  }, [path]);

  // (Re)load when the version changes or the draft goes away (discard,
  // save, switching change request). Our own writes come back as the
  // draft; recognise them and keep the text the user is typing into.
  useEffect(() => {
    let alive = true;
    readVersion(path)
      .then(({ text: t, baseSha }) => {
        if (!alive) return;
        // Someone else saved this file while she types: her letters go first, as an
        // edit of the text she had, or they would undo what the other wrote.
        if ((pending.current != null || keeping.current) && ![pending.current, handed.current, lastWritten.current].includes(t)) {
          missed.current = true;
          return;
        }
        version.current = { branch, baseSha };
        if (t != null && (t === lastWritten.current || t === pending.current)) return;
        // Handed over while they typed on: theirs is newer already.
        if (t != null && pending.current != null && t === handed.current) return;
        textRef.current = t;
        lastWritten.current = null;
        setState(t == null ? { status: 'missing', text: null, error: null } : { status: 'ready', text: t, error: null });
      })
      .catch((e) => alive && setState({ status: 'error', text: null, error: e.message }));
    return () => {
      alive = false;
    };
  }, [path, rev, branch, draftText, again]);

  useEffect(() => flush, [flush]);
  useEffect(() => onBeforeSave(flush), [flush]);

  const commit = useCallback(
    (fn) => {
      const cur = textRef.current;
      if (cur == null) return false;
      let next;
      try {
        next = fn(cur);
      } catch (e) {
        toast(e.code === 'unprintable' ? 'That character can’t be stored here.' : `Couldn’t apply that change: ${e.message}`, { tone: 'error' });
        return false;
      }
      if (next === cur) return true;
      textRef.current = next;
      lastWritten.current = next;
      pending.current = next;
      setState((s) => ({ ...s, text: next }));
      clearTimeout(timer.current);
      since.current ||= Date.now();
      timer.current = setTimeout(flush, waitFor(WRITE_DELAY, since.current));
      return true;
    },
    [flush],
  );

  const api = useMemo(() => {
    const text = state.text;
    const safe = (fn, fallback) => {
      if (text == null) return fallback;
      try {
        return fn();
      } catch {
        return fallback;
      }
    };
    return {
      path,
      status: state.status,
      error: state.error,
      text,
      get: (p) => safe(() => getField(text, p), undefined),
      items: (p) => safe(() => getItems(text, p), []) || [],
      set: (p, value) => commit((src) => setField(src, p, value)),
      setMany: (edits) => commit((src) => setFields(src, edits)),
      remove: (p, i) => commit((src) => removeItem(src, p, i)),
      insert: (p, i, value) => commit((src) => insertItem(src, p, i, value)),
      move: (p, from, to) => commit((src) => moveItem(src, p, from, to)),
      update: (fn) => commit(fn),
      latest: () => textRef.current, // what the next edit builds on, drawn or not
    };
  }, [state, path, commit]);

  return api;
}
