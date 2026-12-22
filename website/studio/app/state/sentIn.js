/**
 * state/sentIn.js — what visitors sent in and nobody has dealt with
 * (server/contributions.js), for the sidebar's count and the page *Sent in*.
 *
 * One that is on the live site is done: its waiting copy is deleted, as the
 * privacy page promises. That happens here, the first time a Studio sees
 * it, because the server that keeps them never reads the repository.
 */
import { createStore, useStore } from './store.js';
import { getBackend, ws } from './workspace.js';
import { usedKinds } from '../../../shared/contributions.js';
import { getItems } from '../../core/jsfields.js';

const AGAIN = 5 * 60 * 1000;

/** status: idle | loading | ready | none (nothing is collected here) | error */
export const sentIn = createStore({ status: 'idle', waiting: [], error: null });
export const useSentIn = (selector) => useStore(sentIn, selector);

async function liveIds() {
  const ids = new Set();
  for (const kind of usedKinds()) {
    const file = await getBackend().readFile(ws.get().live, kind.file);
    for (const item of getItems(file?.content || '', kind.list) || []) if (item?.id) ids.add(item.id);
  }
  return ids;
}

export async function refreshSentIn() {
  const backend = getBackend();
  if (!usedKinds().length || ws.get().user?.pages || typeof backend?.readSentIn !== 'function') return sentIn.set({ status: 'none' });
  if (sentIn.get().status === 'loading') return undefined;
  sentIn.set((s) => ({ status: s.status === 'ready' ? 'ready' : 'loading', error: null }));
  try {
    let waiting = await backend.readSentIn();
    if (waiting.some((x) => x.taken)) {
      const live = await liveIds().catch(() => new Set());
      for (const x of waiting.filter((y) => live.has(y.id))) await backend.clearSentIn(x.id, 'remove').catch(() => {});
      waiting = waiting.filter((x) => !live.has(x.id));
    }
    return sentIn.set({ status: 'ready', waiting });
  } catch (e) {
    return sentIn.set(e?.code === 'not-found' ? { status: 'none' } : { status: 'error', error: e?.message || String(e) });
  }
}

let started = false;
export function startSentIn() {
  if (started || !usedKinds().length) return;
  started = true;
  refreshSentIn();
  setInterval(() => document.visibilityState === 'visible' && refreshSentIn(), AGAIN);
}

/** It is in the change she is working on: say so to the others. */
export async function markTaken(id, by) {
  sentIn.set((s) => ({ waiting: s.waiting.map((x) => (x.id === id ? { ...x, taken: { by, on: null } } : x)) }));
  await getBackend().clearSentIn(id, 'take');
}

/** Turned down: its last copy goes. */
export async function turnDown(id) {
  await getBackend().clearSentIn(id, 'remove');
  sentIn.set((s) => ({ waiting: s.waiting.filter((x) => x.id !== id) }));
}
