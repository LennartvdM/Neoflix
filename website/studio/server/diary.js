/**
 * diary.js (server) — keeps Site health's diary (core/diary.js) in Netlify
 * Blobs, one document for the site, so every editor reads and adds to the
 * same one. Reached through the gate (gate.js): GET /studio-api/diary
 * reads it, POST /studio-api/diary { findings } adds what the watch just
 * saw on the live site. Editors only, like the visitor numbers.
 *
 * Days are the server's Amsterdam days (visits.js, dayOf), not the
 * browser's, so two editors in different places write the same day. Two
 * Studios writing at once must not lose an entry: every write is
 * conditional on the version read and retried, as in visits.js.
 */
import { note, emptyDiary } from '../core/diary.js';
import { dayOf } from './visits.js';

const KEY = 'diary';

export function createDiary({ store, now = () => Date.now(), sleep = (ms) => new Promise((r) => setTimeout(r, ms)), random = Math.random }) {
  async function read() {
    const d = await store.get(KEY, { type: 'json' });
    return d && typeof d === 'object' ? d : emptyDiary();
  }

  /** Add what the watch found; → the diary as it now stands. */
  async function record(findings) {
    const day = dayOf(now());
    for (let attempt = 0; attempt < 12; attempt++) {
      const cur = await store.getWithMetadata(KEY, { type: 'json' });
      const { diary, changed } = note(cur?.data, findings, day);
      if (!changed) return cur?.data || diary;
      const res = cur ? await store.setJSON(KEY, diary, { onlyIfMatch: cur.etag }) : await store.setJSON(KEY, diary, { onlyIfNew: true });
      if (!res || res.modified !== false) return diary;
      await sleep(10 + random() * 30 * 1.5 ** attempt);
    }
    throw new Error('the diary was busy; try again');
  }

  return { read, record };
}
