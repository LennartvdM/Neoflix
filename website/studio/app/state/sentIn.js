/**
 * state/sentIn.js — what visitors sent in and nobody has dealt with
 * (server/contributions.js), for the sidebar's count and the page *Sent in*.
 *
 * One that is on the live site is done: its waiting copy is deleted, as the
 * privacy page promises. That happens here, the first time a Studio sees
 * it, because the server that keeps them never reads the repository.
 *
 * `news` is who asked to hear about theirs and hasn't yet: it is on the
 * site, or someone answered it (newsFor in shared/contributions.js). `asked`
 * is everyone who asked, each with the `item` it is about.
 */
import { createStore, useStore } from './store.js';
import { getBackend, ws } from './workspace.js';
import { newsFor, usedKinds } from '../../../shared/contributions.js';
import { getItems } from '../../core/jsfields.js';

const AGAIN = 5 * 60 * 1000;

/** status: idle | loading | ready | none (nothing is collected here) | error */
export const sentIn = createStore({ status: 'idle', waiting: [], asked: [], news: [], error: null });
export const useSentIn = (selector) => useStore(sentIn, selector);

/** What is on the live site, per kind; null when it can't be read. */
async function readLive() {
  const live = {};
  for (const kind of usedKinds().filter((k) => k.list)) {
    const file = await getBackend().readFile(ws.get().live, kind.file);
    const items = file && getItems(file.content, kind.list);
    if (!items) return null;
    live[kind.id] = items;
  }
  return live;
}

export async function refreshSentIn() {
  const backend = getBackend();
  if (!usedKinds().length || ws.get().user?.pages || typeof backend?.readSentIn !== 'function') return sentIn.set({ status: 'none' });
  if (sentIn.get().status === 'loading') return undefined;
  sentIn.set((s) => ({ status: s.status === 'ready' ? 'ready' : 'loading', error: null }));
  try {
    let { waiting, asked = [] } = await backend.readSentIn();
    const live = asked.length || waiting.some((x) => x.taken) ? await readLive().catch(() => null) : null;
    if (live) {
      const on = (x) => live[x.kind]?.some((y) => y?.id === x.id);
      const done = waiting.filter(on);
      for (const x of done) await backend.clearSentIn(x.id, 'live').catch(() => {});
      if (done.some((x) => x.tell)) ({ waiting, asked = [] } = await backend.readSentIn());
      waiting = waiting.filter((x) => !on(x));
      // Taken off the site again: there is nothing left to write about.
      for (const a of asked.filter((x) => live[x.kind] && !on(x))) await backend.clearSentIn(a.id, 'forget').catch(() => {});
    }
    const about = live ? asked.map((a) => ({ ...a, item: live[a.kind]?.find((y) => y?.id === a.id) })).filter((a) => a.item) : [];
    return sentIn.set({ status: 'ready', waiting, asked: about, news: live ? newsFor(asked, live) : [] });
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

/** An editor wrote to them about what is new. */
export async function markTold(one) {
  await getBackend().clearSentIn(one.id, 'told', [one.id, ...one.answers.map((x) => x.id)]);
  await refreshSentIn();
}

/** They don't want to hear any more: their address goes. */
export async function forget(id) {
  await getBackend().clearSentIn(id, 'forget');
  await refreshSentIn();
}

/** Turned down, or passed on: its last copy goes. */
export async function letGo(id) {
  await getBackend().clearSentIn(id, 'remove');
  sentIn.set((s) => ({ waiting: s.waiting.filter((x) => x.id !== id) }));
}
