/**
 * state/watch.js — keeps the watch (lib/watch.js) current while she works.
 *
 * Runs in the background: a few seconds after the Studio opens, and again
 * after edits settle. The work itself (reading every page, the checks, the
 * rules) lives in lib/watchRun.js, loaded only when it first runs, so the
 * Studio's first screen carries none of it.
 *
 * What she has seen and what she has set aside is remembered in this
 * browser only (localStorage): `seen` holds each finding's signature when
 * she last saw it, so a finding is new again when it gets worse (more
 * pages, a higher level); `snoozed` holds until-when and in what shape; `last` the findings
 * she saw last time, `introduced` whether she has read how it works, so the watch can say what has been fixed since.
 */
import { createStore, useStore } from './store.js';
import { ws, getBackend } from './workspace.js';
import { noteFromWatch } from './diary.js';
import { isStaleChunk } from '../lib/staleChunk.js';

const KEY = 'neoflix-studio-watch';
const SNOOZE_DAYS = 30;
const TRAFFIC_FOR = 10 * 60 * 1000; // visitor numbers are re-read at most this often
const SETTLE = 4000; // after an edit, wait this long before looking again

function loadMemo() {
  try {
    const m = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { seen: m.seen || {}, snoozed: m.snoozed || {}, last: m.last || null, introduced: !!m.introduced };
  } catch {
    return { seen: {}, snoozed: {}, last: null, introduced: false };
  }
}
function saveMemo(memo) {
  try {
    localStorage.setItem(KEY, JSON.stringify(memo));
  } catch {
    /* private window: the watch still works, it just forgets */
  }
}

export const watch = createStore({ status: 'idle', findings: [], scope: null, at: null, error: null, memo: loadMemo() });
export const useWatch = (sel) => useStore(watch, sel);

const URGENT = new Set(['now', 'soon']);
// Set aside until a date, and only in the shape she set aside: if it changes (more pages, a higher level) it is back.
export const isSnoozed = (f, memo = watch.get().memo) => {
  const s = memo.snoozed[f.id];
  return !!s && s.until > Date.now() && s.sig === f.sig;
};
export const isNew = (f, memo = watch.get().memo) => memo.seen[f.id] !== f.sig;
/** Findings worth a badge: urgent, not set aside, not seen in this shape. */
export const unseenUrgent = (s = watch.get()) => s.findings.filter((f) => URGENT.has(f.level) && !isSnoozed(f, s.memo) && isNew(f, s.memo)).length;

/** She has looked: remember what she saw, for "new" and "fixed since". */
export function markSeen() {
  const { findings, memo } = watch.get();
  if (!findings.length && watch.get().status !== 'ready') return;
  const seen = { ...memo.seen };
  for (const f of findings) seen[f.id] = f.sig;
  const last = Object.fromEntries(findings.filter((f) => f.level !== 'good').map((f) => [f.id, f.title]));
  const next = { ...memo, seen, last };
  saveMemo(next);
  watch.set({ memo: next });
}

/** She has read (or closed) the explanation of how the watch works. */
export function setIntroduced(on = true) {
  const next = { ...watch.get().memo, introduced: on };
  saveMemo(next);
  watch.set({ memo: next });
}

export function snooze(f, on = true) {
  const { memo } = watch.get();
  const snoozed = { ...memo.snoozed };
  if (on) snoozed[f.id] = { until: Date.now() + SNOOZE_DAYS * 86400000, sig: f.sig };
  else delete snoozed[f.id];
  // Forget set-asides that have run out.
  for (const [k, v] of Object.entries(snoozed)) if (!(v?.until > Date.now())) delete snoozed[k];
  const next = { ...memo, snoozed };
  saveMemo(next);
  watch.set({ memo: next });
}

// --- running -----------------------------------------------------------------

let running = null;
let traffic = { at: 0, value: undefined };

async function visitorNumbers(force) {
  const backend = getBackend();
  if (!backend || typeof backend.visitorNumbers !== 'function') return null;
  if (!force && traffic.value !== undefined && Date.now() - traffic.at < TRAFFIC_FOR) return traffic.value;
  try {
    const [week, wide] = await Promise.all([backend.visitorNumbers(7), backend.visitorNumbers(42)]);
    traffic = { at: Date.now(), value: { week, wide } };
  } catch {
    traffic = { at: Date.now(), value: null }; // not here (local), or not hers to see
  }
  return traffic.value;
}

/** Look again. `force` also re-reads the visitor numbers. */
export function refreshWatch({ force = false } = {}) {
  if (running) return running;
  watch.set((s) => ({ status: s.findings.length ? 'refreshing' : 'running', error: null }));
  running = (async () => {
    try {
      const [{ gatherAndRun }, t] = await Promise.all([import('../lib/watchRun.js'), visitorNumbers(force)]);
      const { findings, scope } = await gatherAndRun({ traffic: t });
      watch.set({ status: 'ready', findings, scope, at: Date.now() });
      // Site health's diary keeps what it saw on the live site (state/diary.js).
      noteFromWatch(findings).catch(() => {});
    } catch (e) {
      // A deploy replaced the Studio's files. Looking on its own, it waits for
      // the next time she opens something, which brings the tab up to date.
      const stale = isStaleChunk(e);
      if (stale && !force) watch.set((s) => ({ status: s.at ? 'ready' : 'idle' }));
      else watch.set({ status: 'error', error: stale ? 'The Studio was updated while this tab was open. Reload it, and look again.' : e?.message || String(e) });
    } finally {
      running = null;
    }
  })();
  return running;
}

let started = false;
/** Keep watching from now on (the Sidebar calls this once she is in). */
export function startWatch() {
  if (started || ws.get().user?.pages) return; // the whole site isn't theirs to look after
  started = true;
  let timer = null;
  const later = (ms) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (document.visibilityState === 'hidden') return later(ms);
      const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1));
      idle(() => refreshWatch());
    }, ms);
  };
  later(6000);
  let prev = ws.get();
  ws.subscribe(() => {
    const s = ws.get();
    if (s.drafts !== prev.drafts || s.head !== prev.head || s.branch !== prev.branch || s.crs !== prev.crs) later(SETTLE);
    prev = s;
  });
}
