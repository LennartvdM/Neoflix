/**
 * goneLive.js — keeps an eye on the way from "published" to "on the site"
 * (core/goneLive.js says what it means). Looks once when the Studio opens and
 * after every publish; while something is on its way it looks again every 15
 * seconds, and once it is late every two minutes. Says so when it has arrived.
 */
import { readVersion, whereIsIt } from '../../core/goneLive.js';
import { createStore, useStore } from '../state/store.js';
import { getBackend, ws } from '../state/workspace.js';
import { toast } from '../components/toast.js';
import { STUDIO } from '../config.js';

const goneLive = createStore({ at: null }); // null: nothing to say
export const useGoneLive = () => useStore(goneLive, (s) => s.at);

let timer = null;
let mineAt = null; // { sha, date }: what she published here, to tell her when it is there
let run = 0;

async function look(mine) {
  const backend = getBackend();
  if (typeof backend?.newestVersion !== 'function') return null; // on this computer it is live at once
  const res = await fetch('/studio/version.json', { cache: 'no-store' });
  const version = res.ok ? readVersion(await res.text()) : null;
  if (!version) return null;
  const newest = await backend.newestVersion(ws.get().live);
  // Her own is timed from her click: a computer whose clock is off would call it late at once.
  if (mine) mineAt = { sha: newest.sha, date: new Date().toISOString() };
  if (mineAt?.sha === newest.sha) newest.date = mineAt.date;
  const failed = newest.sha === version.commit ? null : await backend.failedBuild(newest.sha).catch(() => null);
  return whereIsIt({ version, newest, failed });
}

/** Look now, and go on looking while there is something to wait for. `mine`: she has just published. */
export async function watchGoneLive({ mine = false } = {}) {
  const me = ++run;
  clearTimeout(timer);
  let at;
  try {
    at = await look(mine);
  } catch {
    at = goneLive.get().at; // no connection for a moment: what was known still holds
  }
  if (me !== run) return at;
  goneLive.set({ at });
  if (!at || at.state === 'live') {
    if (at && mineAt) toast(`It’s on the site now. Visitors to ${STUDIO.siteHost} see your change.`, { tone: 'success', timeout: 8000 });
    mineAt = null;
    return at;
  }
  timer = setTimeout(() => watchGoneLive(), at.state === 'building' ? 15_000 : 120_000);
  return at;
}
