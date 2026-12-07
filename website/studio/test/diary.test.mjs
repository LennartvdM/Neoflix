// Site health's diary: the bookkeeping (core/diary.js), keeping it in
// Netlify Blobs without losing an entry (server/diary.js), and (through
// gate.js) that only editors can read or add to it.
//
//   node --test studio/test/diary.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { note, forDiary, emptyDiary, shiftDay, daysBetween, KEEP_DAYS } from '../core/diary.js';
import { createDiary } from '../server/diary.js';
import { dayOf } from '../server/visits.js';
import { createGate } from '../server/gate.js';

const D1 = '2026-12-01';
const D2 = '2026-12-02';
const D3 = '2026-12-03';
const D4 = '2026-12-04';

const f = (id, level, n = 1, title = id) => ({ id, level, title, items: Array.from({ length: n }, (_, i) => ({ i })) });
/** Note a run of looks, each [day, findings]. */
const run = (...looks) => looks.reduce((d, [day, fs]) => note(d, fs, day).diary, emptyDiary());
const whats = (p) => p.events.map((e) => `${e.day.slice(-2)}:${e.what}`);

// =============================================================================
// the bookkeeping
// =============================================================================

test('a problem is spotted, kept while it lasts, and marked fixed the day it is gone', () => {
  const d = run([D1, [f('alt', 'soon', 3)]], [D2, [f('alt', 'soon', 3)]], [D3, []]);
  assert.equal(d.first, D1);
  assert.equal(d.checked, D3);
  const p = d.problems.alt;
  assert.equal(p.since, D1);
  assert.equal(p.fixed, D3);
  assert.deepEqual(whats(p), ['01:spotted', '03:fixed']);
});

test('worse and better are noted with where they came from; within a day they fold into one', () => {
  const d = run([D1, [f('links', 'later', 2)]], [D2, [f('links', 'later', 5)]], [D2, [f('links', 'now', 5)]], [D3, [f('links', 'now', 1)]]);
  const p = d.problems.links;
  assert.deepEqual(whats(p), ['01:spotted', '02:worse', '03:better']);
  assert.deepEqual(p.events[1].from, { level: 'later', n: 2 }, 'the day’s change is measured from where the day began');
  assert.equal(p.events[1].level, 'now');
  assert.deepEqual(p.events[2].from, { level: 'now', n: 5 });

  const backAgain = run([D1, [f('x', 'soon', 2)]], [D2, [f('x', 'soon', 4)]], [D2, [f('x', 'soon', 2)]]);
  assert.deepEqual(whats(backAgain.problems.x), ['01:spotted'], 'worse and back again the same day leaves nothing');

  const sameDay = run([D1, [f('y', 'soon', 2)]], [D1, [f('y', 'now', 3)]]);
  assert.deepEqual(whats(sameDay.problems.y), ['01:spotted']);
  assert.equal(sameDay.problems.y.events[0].level, 'now', 'spotted today and changed today: spotted like this');
});

test('a fixed problem that returns is noted as back, and open again from that day', () => {
  const d = run([D1, [f('a', 'now')]], [D2, []], [D4, [f('a', 'soon')]]);
  const p = d.problems.a;
  assert.equal(p.fixed, null);
  assert.equal(p.since, D4);
  assert.deepEqual(whats(p), ['01:spotted', '02:fixed', '04:back']);
});

test('only problems are kept: not what is fine, not old drafts, nothing malformed', () => {
  const kept = forDiary([f('ok', 'good'), f('old-drafts', 'later', 3), f('real', 'soon', 2), null, { id: '', level: 'now' }, { id: 'odd', level: 'urgent' }, { id: 'n', level: 'now', n: 7 }]);
  assert.deepEqual(
    kept.map((k) => [k.id, k.n]),
    [
      ['real', 2],
      ['n', 7],
    ]
  );
  assert.equal(forDiary([{ id: 'long', level: 'now', title: 'x'.repeat(500) }])[0].title.length, 160);
});

test('a look that changes nothing says so, so it need not be written', () => {
  const once = note(emptyDiary(), [f('a', 'soon')], D1);
  assert.equal(once.changed, true);
  assert.equal(note(once.diary, [f('a', 'soon')], D1).changed, false);
  assert.equal(note(once.diary, [f('a', 'soon')], D2).changed, true, 'a new day is noted as checked');
  assert.equal(note(once.diary, [f('a', 'now')], D1).changed, true);
});

test('it stays bounded: long-fixed problems are forgotten and a problem keeps its first and latest events', () => {
  const old = run([D1, [f('gone', 'soon')]], [D2, []]);
  const later = shiftDay(D2, KEEP_DAYS + 1);
  assert.equal(note(old, [], shiftDay(D2, KEEP_DAYS)).diary.problems.gone?.fixed, D2);
  assert.equal(note(old, [], later).diary.problems.gone, undefined);

  let d = emptyDiary();
  for (let i = 0; i < 100; i++) d = note(d, [f('flaky', 'soon', (i % 2) + 1)], shiftDay(D1, i)).diary;
  const p = d.problems.flaky;
  assert.equal(p.events.length, 40);
  assert.equal(p.events[0].what, 'spotted');
  assert.equal(p.events.at(-1).day, shiftDay(D1, 99));
});

test('days count across months', () => {
  assert.equal(shiftDay('2026-12-30', 3), '2027-01-02');
  assert.equal(daysBetween('2026-11-28', '2026-12-03'), 5);
});

// =============================================================================
// kept for everyone (server/diary.js)
// =============================================================================

function fakeStore({ pause = 0 } = {}) {
  const data = new Map();
  let n = 0;
  const wait = () => (pause ? new Promise((r) => setTimeout(r, Math.random() * pause)) : null);
  return {
    data,
    async get(key) {
      await wait();
      const e = data.get(key);
      return e ? structuredClone(e.value) : null;
    },
    async getWithMetadata(key) {
      await wait();
      const e = data.get(key);
      return e ? { data: structuredClone(e.value), etag: e.etag, metadata: {} } : null;
    },
    async setJSON(key, value, { onlyIfMatch, onlyIfNew } = {}) {
      await wait();
      const e = data.get(key);
      if (onlyIfNew && e) return { modified: false };
      if (onlyIfMatch && e?.etag !== onlyIfMatch) return { modified: false };
      const etag = `"${++n}"`;
      data.set(key, { value: structuredClone(value), etag });
      return { modified: true, etag };
    },
  };
}

const T0 = Date.parse('2026-12-06T12:00:00Z');

test('the server keeps one diary, on Amsterdam days, and an empty one reads as empty', async () => {
  const store = fakeStore();
  let now = T0;
  const diary = createDiary({ store, now: () => now });
  assert.deepEqual(await diary.read(), emptyDiary());
  await diary.record([f('alt', 'soon', 2)]);
  now = Date.parse('2026-12-06T23:30:00Z'); // already the 7th in Amsterdam
  const d = await diary.record([]);
  assert.equal(d.problems.alt.fixed, dayOf(now));
  assert.equal(d.problems.alt.fixed, '2026-12-07');
  assert.deepEqual(await diary.read(), d);
});

test('two Studios writing at once lose nothing', async () => {
  const store = fakeStore({ pause: 4 });
  const diary = createDiary({ store, now: () => T0, sleep: (ms) => new Promise((r) => setTimeout(r, ms / 10)) });
  await Promise.all([diary.record([f('a', 'soon')]), diary.record([f('a', 'soon'), f('b', 'now')]), diary.record([f('a', 'soon'), f('b', 'now'), f('c', 'later')])]);
  const d = await diary.read();
  // Whatever order they landed in, every problem any of them saw is in it.
  assert.deepEqual(Object.keys(d.problems).sort(), ['a', 'b', 'c']);
});

// =============================================================================
// who can read and write it (gate.js)
// =============================================================================

const ORIGIN = 'https://www.neoflix.care';
const ENV = {
  STUDIO_GOOGLE_CLIENT_ID: 'cid.apps.googleusercontent.com',
  STUDIO_GOOGLE_CLIENT_SECRET: 'google-secret',
  STUDIO_EDITORS: 'editor@gmail.com',
  STUDIO_SESSION_SECRET: 's'.repeat(40),
  STUDIO_GITHUB_TOKEN: 'ghp_servertoken',
};

function gateWith({ push = true, withDiary = true } = {}) {
  const store = fakeStore();
  const fetch = async (url, init) => {
    if (String(url) === 'https://api.github.com/repos/LennartvdM/Neoflix') {
      return init.headers.authorization === 'Bearer ghp_owner' ? new Response(JSON.stringify({ permissions: { pull: true, push } })) : new Response('{"message":"Bad credentials"}', { status: 401 });
    }
    throw new Error(`unexpected fetch ${url}`);
  };
  const diary = withDiary ? () => createDiary({ store, now: () => T0 }) : undefined;
  return { gate: createGate({ env: ENV, now: () => T0, fetch, diary }), store };
}
const ask = (gate, init = {}) => gate.handle(new Request(`${ORIGIN}/studio-api/diary`, init));
const owner = { authorization: 'Bearer ghp_owner' };
const post = (body, headers = owner) => ({ method: 'POST', headers: { ...headers, 'content-type': 'application/json' }, body: typeof body === 'string' ? body : JSON.stringify(body) });

test('editors can read the diary and add to it', async () => {
  const { gate } = gateWith();
  const added = await ask(gate, post({ findings: [f('alt', 'soon', 2)] }));
  assert.equal(added.status, 200);
  assert.equal(added.headers.get('cache-control'), 'no-store');
  assert.equal((await added.json()).problems.alt.n, 2);
  const read = await ask(gate, { headers: owner });
  assert.equal(read.status, 200);
  assert.deepEqual(Object.keys((await read.json()).problems), ['alt']);
});

test('nobody else can, and a malformed note is refused', async () => {
  const { gate, store } = gateWith();
  assert.equal((await ask(gate)).status, 401);
  assert.equal((await ask(gate, post({ findings: [] }, {}))).status, 401);
  assert.equal((await ask(gate, { headers: { authorization: 'Bearer ghp_stranger' } })).status, 401);
  assert.equal((await ask(gateWith({ push: false }).gate, { headers: owner })).status, 403);
  assert.equal((await ask(gate, post('not json'))).status, 400);
  assert.equal((await ask(gate, post({ findings: 'all of them' }))).status, 400);
  assert.equal((await ask(gate, post({ findings: [], pad: 'x'.repeat(300000) }))).status, 413);
  assert.equal(store.data.size, 0, 'nothing was written');
  assert.equal((await ask(gateWith({ withDiary: false }).gate, { headers: owner })).status, 503);
});
