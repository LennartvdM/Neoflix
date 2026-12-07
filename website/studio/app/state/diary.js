/**
 * state/diary.js — Site health's diary (core/diary.js) in the Studio.
 *
 * On the live Studio the diary is kept by the server (server/diary.js), so
 * every editor reads and adds to the same one. A Studio with no server (a
 * local copy) keeps its own in this browser instead, and says so.
 *
 * It is written from the watch (state/watch.js calls noteFromWatch after
 * each look), but only when the watch looked at the live version with
 * nothing unsaved: the diary is about the site visitors get, and what the
 * watch says about a draft is not that. A look that changed nothing is not
 * sent again the same day.
 */
import { createStore, useStore } from './store.js';
import { ws, getBackend } from './workspace.js';
import { note, emptyDiary, forDiary } from '../../core/diary.js';
import { dayOf } from '../../server/visits.js';

const LOCAL_KEY = 'neoflix-studio-diary';

export const diaryStore = createStore({ status: 'idle', diary: null, where: null, error: null });
export const useDiary = (sel) => useStore(diaryStore, sel);

const hasServer = (b) => b && typeof b.readDiary === 'function';

function readLocal() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || 'null') || emptyDiary();
  } catch {
    return emptyDiary();
  }
}
function writeLocal(d) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(d));
  } catch {
    /* private window: it lasts as long as the tab */
  }
}

let local = false; // the server isn't there: keep it in this browser

/** Read the diary (again). */
export async function loadDiary() {
  const backend = getBackend();
  if (local || !hasServer(backend)) {
    local = true;
    diaryStore.set({ status: 'ready', diary: readLocal(), where: 'browser', error: null });
    return;
  }
  diaryStore.set((s) => ({ status: s.diary ? 'refreshing' : 'loading', error: null }));
  try {
    diaryStore.set({ status: 'ready', diary: await backend.readDiary(), where: 'shared', error: null });
  } catch (e) {
    if (e?.code === 'not-found') {
      local = true;
      return loadDiary();
    }
    diaryStore.set({ status: 'error', error: e?.message || String(e), where: e?.code === 'auth' ? 'denied' : null });
  }
}

/** Is the watch looking at what visitors get? */
export function looksAtLive(s = ws.get()) {
  return s.phase === 'ready' && !!s.live && s.branch === s.live && Object.keys(s.drafts || {}).length === 0;
}

let lastSent = null;

/** The watch has looked: write down what it found, if it looked at the live site. */
export async function noteFromWatch(findings) {
  if (!looksAtLive()) return;
  const day = dayOf(Date.now());
  const kept = forDiary(findings);
  const key = `${day}|${JSON.stringify(kept)}`;
  if (key === lastSent) return;
  lastSent = key;
  const backend = getBackend();
  if (!local && hasServer(backend)) {
    try {
      diaryStore.set({ status: 'ready', diary: await backend.noteDiary(kept), where: 'shared', error: null });
      return;
    } catch (e) {
      if (e?.code !== 'not-found') {
        lastSent = null; // try again next look
        return;
      }
      local = true;
    }
  }
  const { diary, changed } = note(readLocal(), kept, day);
  if (changed) writeLocal(diary);
  diaryStore.set({ status: 'ready', diary, where: 'browser', error: null });
}
