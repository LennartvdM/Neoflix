// The site's visitor numbers (server/visits.js): what a beacon may count,
// that concurrent beacons lose nothing, what the Studio reads back, and
// (through gate.js) that only editors can read it.
//
//   node --test studio/test/visits.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createVisits, readBeacon, cleanPath, cleanHost, dayOf, OTHER, KEEP_DAYS } from '../server/visits.js';
import { createGate } from '../server/gate.js';

const ORIGIN = 'https://www.neoflix.care';
const T0 = Date.parse('2026-12-06T12:00:00Z');
const DAY = 86400000;
const BROWSER = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15';

/** Netlify Blobs, as far as visits.js uses it — with conditional writes, and a pause so writes interleave. */
function fakeStore({ pause = 0 } = {}) {
  const data = new Map(); // key → { value, etag }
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
    async list({ prefix = '' } = {}) {
      return { blobs: [...data.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key, etag: data.get(key).etag })), directories: [] };
    },
    async delete(key) {
      data.delete(key);
    },
  };
}

const beacon = (body, headers = {}) =>
  new Request(`${ORIGIN}/api/visit`, {
    method: 'POST',
    headers: { 'content-type': 'text/plain', 'sec-fetch-site': 'same-origin', origin: ORIGIN, 'user-agent': BROWSER, ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

function setup({ pause = 0, clock = T0 } = {}) {
  const store = fakeStore({ pause });
  let now = clock;
  const visits = createVisits({ store, now: () => now, sleep: (ms) => new Promise((r) => setTimeout(r, ms / 10)) });
  const today = () => store.data.get(`day/${dayOf(now)}`)?.value;
  return { store, visits, today, tick: (ms) => (now += ms) };
}

// =============================================================================
// what a beacon may count
// =============================================================================

test('a page view counts; the first page of a visit also counts the visit, its source, device and country', async () => {
  const { visits, today } = setup();
  assert.equal((await visits.record(beacon({ p: '/publications', a: 1, r: 'www.Google.com', d: 'phone' }), { country: 'NL' })).status, 204);
  await visits.record(beacon({ p: '/publications/narrative-review/', d: 'phone' }), { country: 'NL' });
  await visits.record(beacon({ p: '/', a: 1, d: 'laptop' }), { country: 'BE' });
  const d = today();
  assert.equal(d.views, 3);
  assert.equal(d.visits, 2);
  assert.deepEqual(d.pages, { '/publications': 1, '/publications/narrative-review': 1, '/': 1 });
  assert.deepEqual(d.sources, { 'google.com': 1, '': 1 });
  assert.deepEqual(d.devices, { phone: 1, laptop: 1 });
  assert.deepEqual(d.countries, { NL: 1, BE: 1 });
});

test('downloads and links out are counted by file and by host; links to the site itself are not', async () => {
  const { visits, today } = setup();
  await visits.record(beacon({ t: 'download', f: 'narrative-review.pdf' }));
  await visits.record(beacon({ t: 'download', f: '../secret.pdf' }));
  await visits.record(beacon({ t: 'out', h: 'doi.org' }));
  await visits.record(beacon({ t: 'out', h: 'www.neoflix.care' }));
  const d = today();
  assert.deepEqual(d.downloads, { 'narrative-review.pdf': 1 });
  assert.deepEqual(d.outbound, { 'doi.org': 1 });
  assert.equal(d.views, 0);
});

test('nothing is counted from other sites, robots, junk, or the Studio', async () => {
  const { visits, store } = setup();
  const ignored = [
    beacon({ p: '/' }, { 'sec-fetch-site': 'cross-site' }),
    beacon({ p: '/' }, { 'sec-fetch-site': '', origin: 'https://evil.example' }),
    beacon({ p: '/' }, { 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' }),
    beacon({ p: '/' }, { 'user-agent': 'Mozilla/5.0 HeadlessChrome/120.0' }),
    beacon('not json'),
    beacon({ p: '/'.padEnd(2000, 'x') }),
    beacon({ p: 'https://elsewhere.example/' }),
    beacon({ p: '/studio/' }),
    beacon({ p: '/api/visit' }),
    beacon({ p: '/<script>' }),
    beacon({ t: 'something-else', p: '/' }),
  ];
  for (const req of ignored) assert.equal((await visits.record(req)).status, 204);
  assert.equal(store.data.size, 0);
  assert.equal((await visits.record(new Request(`${ORIGIN}/api/visit`))).status, 405);
});

test('a beacon is read narrowly', () => {
  assert.equal(cleanPath('/Toolbox/In-Action/?q=1#x'), '/toolbox/in-action');
  assert.equal(cleanPath('/'), '/');
  assert.equal(cleanPath('/a//b'), null);
  assert.equal(cleanPath('/a/../b'), null);
  assert.equal(cleanHost('WWW.Example.org'), 'example.org');
  assert.equal(cleanHost('localhost'), null);
  assert.equal(cleanHost('a b.com'), null);
  // A visit's details are only taken from the visit's first page; an unknown device is left out.
  assert.deepEqual(readBeacon({ p: '/', d: 'fridge', r: 'x.com' }, { country: 'NL' }), { views: 1, visits: 0, pages: '/', devices: null, countries: null, sources: null });
  // Arriving from the site itself (a reload, a second tab) counts as no source.
  assert.equal(readBeacon({ p: '/', a: 1, r: 'neoflix.care' }, { siteHost: 'neoflix.care' }).sources, '');
  assert.equal(readBeacon({ p: '/', a: 1 }, { country: 'nl' }).countries, null);
});

test('beacons arriving at once lose no counts', async () => {
  const { visits, today } = setup({ pause: 4 });
  await Promise.all(Array.from({ length: 40 }, (_, i) => visits.record(beacon({ p: `/p${i % 4}`, a: i % 2, d: 'laptop' }))));
  const d = today();
  assert.equal(d.views, 40);
  assert.equal(d.visits, 20);
  assert.equal(Object.values(d.pages).reduce((a, b) => a + b, 0), 40);
});

test('a day holds a bounded number of names; the rest are counted together', async () => {
  const { visits, today } = setup();
  for (let i = 0; i < 305; i++) await visits.record(beacon({ p: `/made-up-${i}` }));
  const pages = today().pages;
  assert.equal(Object.keys(pages).length, 301);
  assert.equal(pages[OTHER], 5);
});

// =============================================================================
// what the Studio reads
// =============================================================================

test('the report covers each day asked for, newest last, with the tables summed', async () => {
  const { visits, tick } = setup({ clock: T0 - 2 * DAY });
  await visits.record(beacon({ p: '/', a: 1, d: 'phone', r: 'google.com' }), { country: 'NL' });
  tick(2 * DAY);
  await visits.record(beacon({ p: '/', a: 1, d: 'laptop' }), { country: 'NL' });
  await visits.record(beacon({ p: '/toolbox' }));
  await visits.record(beacon({ t: 'download', f: 'narrative-review.pdf' }));
  const r = await visits.report({ days: 7 });
  assert.equal(r.days.length, 7);
  assert.equal(r.to, dayOf(T0));
  assert.deepEqual(
    r.days.map((d) => d.views),
    [0, 0, 0, 0, 1, 0, 2]
  );
  assert.equal(r.views, 3);
  assert.equal(r.visits, 2);
  assert.deepEqual(r.countries, { NL: 2 });
  assert.deepEqual(r.devices, { phone: 1, laptop: 1 });
  assert.deepEqual(r.pages, { '/': 2, '/toolbox': 1 });
  assert.deepEqual(r.downloads, { 'narrative-review.pdf': 1 });
  // Counting began on the first of those days: the four before weren't measured.
  assert.equal(r.since, dayOf(T0 - 2 * DAY));
  assert.deepEqual(
    r.days.map((d) => d.measured),
    [false, false, false, false, true, true, true]
  );
  assert.equal(r.measuredDays, 3);
  assert.equal((await visits.report({ days: 'lots' })).days.length, 30);
  assert.equal((await visits.report({ days: 9999 })).days.length, 366);
});

test('days past keeping are forgotten', async () => {
  const { visits, store, tick } = setup({ clock: T0 - (KEEP_DAYS + 3) * DAY });
  await visits.record(beacon({ p: '/' }));
  tick((KEEP_DAYS + 3) * DAY);
  await visits.record(beacon({ p: '/' }));
  const dayKeys = () => [...store.data.keys()].filter((k) => k.startsWith('day/'));
  // The first visit of a day puts them away, so it doesn't wait for someone to open the Studio.
  assert.deepEqual(dayKeys(), [`day/${dayOf(T0)}`]);
  // When counting began is kept: a quiet day after it is a measured zero.
  assert.equal(store.data.get('since').value.day, dayOf(T0 - (KEEP_DAYS + 3) * DAY));
  assert.ok((await visits.report({ days: 30 })).days.every((d) => d.measured));
});

/** A site visited once a day, from `first` until today; `days` before today. */
async function daily(days) {
  const t = setup({ clock: T0 - days * DAY });
  for (let i = 0; i <= days; i++) {
    await t.visits.record(beacon({ p: i % 2 ? '/a' : '/b', a: 1, r: 'google.com', d: 'phone' }), { country: 'NL' });
    if (i < days) t.tick(DAY);
  }
  return t;
}

test('a year can still be asked for when its days are long gone', async () => {
  const { visits, store } = await daily(1000); // since 11 March 2024
  assert.ok(store.data.size < KEEP_DAYS + 10, 'the days themselves are gone');
  const y = await visits.yearReport(2025);
  assert.deepEqual([y.from, y.to, y.dayCount, y.measuredDays, y.visits, y.views], ['2025-01-01', '2025-12-31', 365, 365, 365, 365]);
  assert.equal(y.months.length, 12);
  assert.deepEqual(y.months[1], { month: '2025-02', views: 28, visits: 28, of: 28, measured: 28 });
  assert.deepEqual([y.pages['/a'] + y.pages['/b'], y.sources, y.devices, y.countries], [365, { 'google.com': 365 }, { phone: 365 }, { NL: 365 }]);
  // The first year is counted from the day it began, this one until today.
  const first = await visits.yearReport(2024);
  assert.deepEqual([first.since, first.visits, first.measuredDays, first.months[0].measured, first.months[2].measured], ['2024-03-11', 296, 296, 0, 21]);
  const now = await visits.yearReport(2026);
  assert.deepEqual([now.to, now.months.length, now.visits], ['2026-12-06', 12, 340]);
  assert.equal(first.visits + y.visits + now.visits, 1001);
  assert.equal((await visits.yearReport(2027)).visits, 0);
});

test('a day is added to its year once, whatever goes wrong halfway', async () => {
  const { visits, store, tick } = setup({ clock: T0 - 500 * DAY });
  for (let i = 0; i < 5; i++) {
    await visits.record(beacon({ p: '/', a: 1 }));
    tick(DAY);
  }
  const year = Number(dayOf(T0 - 500 * DAY).slice(0, 4));
  tick(495 * DAY);
  // Deleting fails: the days are in both places, and are counted once.
  const del = store.delete;
  store.delete = async () => Promise.reject(new Error('down'));
  await assert.rejects(visits.prune());
  assert.equal((await visits.yearReport(year)).visits, 5);
  store.delete = del;
  // Two at the same time.
  await Promise.all([visits.prune(), visits.prune()]);
  assert.equal([...store.data.keys()].filter((k) => k.startsWith('day/')).length, 0);
  assert.equal((await visits.yearReport(year)).visits, 5);
  // The year can't be written: nothing is deleted.
  tick(-450 * DAY);
  await visits.record(beacon({ p: '/', a: 1 }));
  tick(450 * DAY);
  const set = store.setJSON;
  store.setJSON = async (k, ...r) => (k.startsWith('year/') ? { modified: false } : set.call(store, k, ...r));
  assert.equal(await visits.prune(), 0);
  assert.equal([...store.data.keys()].filter((k) => k.startsWith('day/')).length, 1);
});

test('before anything is counted, no day is measured; days counted before `since` was kept still are', async () => {
  const { visits, store } = setup();
  const r = await visits.report({ days: 7 });
  assert.equal(r.since, null);
  assert.equal(r.measuredDays, 0);
  assert.ok(r.days.every((d) => d.measured === false && d.visits === 0));
  // A day written by an older version of the counter, which didn't keep `since`.
  await store.setJSON(`day/${dayOf(T0 - 3 * DAY)}`, { v: 1, views: 4, visits: 2, pages: {}, sources: {}, devices: {}, countries: {}, downloads: {}, outbound: {} });
  await visits.record(beacon({ p: '/' }));
  const again = await visits.report({ days: 7 });
  assert.equal(again.since, dayOf(T0 - 3 * DAY));
  assert.deepEqual(
    again.days.map((d) => d.measured),
    [false, false, false, true, true, true, true]
  );
});

// =============================================================================
// who can read them (gate.js)
// =============================================================================

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const VERIFIER = 'v'.repeat(43);
const CHALLENGE = createHash('sha256').update(VERIFIER).digest('base64url');
const ENV = {
  STUDIO_GOOGLE_CLIENT_ID: 'cid.apps.googleusercontent.com',
  STUDIO_GOOGLE_CLIENT_SECRET: 'google-secret',
  STUDIO_EDITORS: 'editor@gmail.com',
  STUDIO_SESSION_SECRET: 's'.repeat(40),
  STUDIO_GITHUB_TOKEN: 'ghp_servertoken',
};

function gateWith({ repoPermissions = { push: true } } = {}) {
  const { visits } = setup();
  const asked = [];
  const fetch = async (url, init) => {
    url = String(url);
    if (url === 'https://oauth2.googleapis.com/token') {
      const claims = { iss: 'https://accounts.google.com', aud: ENV.STUDIO_GOOGLE_CLIENT_ID, exp: T0 / 1000 + 3600, email: 'editor@gmail.com', email_verified: true, name: 'Ada Editor' };
      return new Response(JSON.stringify({ id_token: `${b64({ alg: 'RS256' })}.${b64(claims)}.sig`, access_token: 'ya29' }));
    }
    if (url === 'https://api.github.com/repos/LennartvdM/Neoflix') {
      asked.push(init.headers.authorization);
      return init.headers.authorization === 'Bearer ghp_owner' ? new Response(JSON.stringify({ permissions: repoPermissions })) : new Response('{"message":"Bad credentials"}', { status: 401 });
    }
    throw new Error(`unexpected fetch ${url}`);
  };
  const gate = createGate({ env: ENV, now: () => T0, fetch, visits: () => visits });
  return { gate, visits, asked };
}
const ask = (gate, path, init) => gate.handle(new Request(ORIGIN + path, init));

async function session(gate) {
  const start = await ask(gate, `/studio-api/google/start?c=${CHALLENGE}&r=1`);
  const state = new URL(start.headers.get('location')).searchParams.get('state');
  const cb = await ask(gate, `/studio-api/google/callback?code=c&state=${encodeURIComponent(state)}`);
  const back = Object.fromEntries(new URLSearchParams(new URL(cb.headers.get('location'), ORIGIN).hash.slice(1)));
  const res = await ask(gate, '/studio-api/google/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ handoff: back.handoff, verifier: VERIFIER }) });
  return (await res.json()).session;
}

test('editors signed in with Google can read the numbers', async () => {
  const { gate, visits } = gateWith();
  await visits.record(beacon({ p: '/', a: 1 }));
  const res = await ask(gate, '/studio-api/visits?days=7', { headers: { authorization: `Bearer ${await session(gate)}` } });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  const r = await res.json();
  assert.equal(r.days.length, 7);
  assert.equal(r.views, 1);
});

test('people signed in with GitHub can read them if they can push to the repository, and only then', async () => {
  const { gate, asked } = gateWith();
  assert.equal((await ask(gate, '/studio-api/visits', { headers: { authorization: 'Bearer ghp_owner' } })).status, 200);
  assert.equal((await ask(gate, '/studio-api/visits', { headers: { authorization: 'Bearer ghp_owner' } })).status, 200);
  assert.equal(asked.length, 1, 'GitHub’s answer is remembered for a while');
  assert.equal((await ask(gate, '/studio-api/visits', { headers: { authorization: 'Bearer ghp_stranger' } })).status, 401);
  const reader = gateWith({ repoPermissions: { pull: true, push: false } });
  assert.equal((await ask(reader.gate, '/studio-api/visits', { headers: { authorization: 'Bearer ghp_owner' } })).status, 403, 'signed in, but not allowed: no sign-in prompt');
});

test('nobody else can', async () => {
  const { gate } = gateWith();
  assert.equal((await ask(gate, '/studio-api/visits')).status, 401);
  assert.equal((await ask(gate, '/studio-api/visits', { headers: { authorization: 'Bearer nfs1.forged.token' } })).status, 401);
  const none = createGate({ env: ENV, now: () => T0, fetch: async () => new Response(JSON.stringify({ permissions: { push: true } })) });
  assert.equal((await ask(none, '/studio-api/visits', { headers: { authorization: 'Bearer ghp_owner' } })).status, 503);
});
