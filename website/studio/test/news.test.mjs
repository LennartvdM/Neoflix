// A newer Studio: who may ask (gate.js), what gets through of a list that
// comes from another repository (server/news.js), and what counts as new
// (core/news.js).
//
//   node --test studio/test/news.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGate } from '../server/gate.js';
import { cleanNews, sourceOf } from '../server/news.js';
import { updatePage, whatIsNew } from '../core/news.js';

const ours = JSON.parse(readFileSync(new URL('../news.json', import.meta.url), 'utf8'));
const NEWER = [{ id: 'later', on: '2027-01-05', what: 'Something later.' }, ...ours];
const reply = (body, status = 200) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });

function site({ record = { from: 'https://github.com/maker/studio' }, list = NEWER, push = true, elsewhere = 200 } = {}) {
  const asked = [];
  let clock = Date.parse('2027-01-06T10:00:00Z');
  const gate = createGate({
    env: { STUDIO_REPO: 'someone/site', STUDIO_GITHUB_TOKEN: 'ghs_server' },
    now: () => clock,
    fetch: async (url, init) => {
      const p = new URL(url).pathname;
      const auth = init?.headers?.authorization;
      asked.push([p, auth]);
      if (p === '/repos/someone/site/contents/website/shared-code.json') return record ? reply(record) : reply({}, 404);
      if (p === '/repos/maker/studio/contents/website/studio/news.json') return auth && elsewhere !== 200 ? reply({}, elsewhere) : reply(list);
      if (p === '/repos/someone/site') return reply({ permissions: { push } });
      return reply({ login: 'ada' });
    },
  });
  const read = async (token = 'ghp_ada') => {
    const res = await gate.handle(new Request('https://example.org/studio-api/news', { headers: token ? { authorization: `Bearer ${token}` } : {} }));
    return [res.status, await res.json()];
  };
  return { read, asked, later: (ms) => (clock += ms) };
}

test('an admin hears what the newest Studio brings', async () => {
  const [status, { news }] = await site().read();
  assert.equal(status, 200);
  assert.deepEqual(whatIsNew(news, ours).map((e) => e.id), ['later']);
  assert.deepEqual(whatIsNew(ours, ours), []);
});

test('a site without a record takes no updates, and nobody else is asked', async () => {
  const s = site({ record: null });
  assert.deepEqual(await s.read(), [200, { news: null }]);
  assert.ok(!s.asked.some(([p]) => p.includes('/maker/')));
});

test('only an admin may ask', async () => {
  assert.equal((await site().read(null))[0], 401);
  assert.equal((await site({ push: false }).read())[0], 403);
});

test('a credential kept to this site’s repository is no obstacle', async () => {
  for (const status of [403, 404]) {
    const s = site({ elsewhere: status });
    assert.equal((await s.read())[1].news.length, NEWER.length);
    assert.equal(s.asked.at(-1)[1], undefined);
  }
});

test('it is asked once an hour, and a failure isn’t kept', async () => {
  const s = site();
  await s.read();
  await s.read();
  const times = () => s.asked.filter(([p]) => p.includes('/maker/')).length;
  assert.equal(times(), 1);
  s.later(61 * 60 * 1000);
  await s.read();
  assert.equal(times(), 2);
  const bad = site({ list: 'not a list' });
  assert.equal((await bad.read())[0], 502);
  await bad.read();
  assert.equal(bad.asked.filter(([p]) => p.includes('/maker/')).length, 2);
});

test('updates come from a repository at GitHub, and from nowhere else', () => {
  assert.equal(sourceOf('https://github.com/maker/studio'), 'maker/studio');
  assert.equal(sourceOf('https://github.com/maker/studio.git'), 'maker/studio');
  for (const no of [null, '', '/srv/code', 'https://evil.example/maker/studio', 'https://github.com/maker/studio/../../user', 'https://github.com/maker/..', 'https://github.com/maker', 'http://github.com/maker/studio']) assert.equal(sourceOf(no), null, String(no));
});

test('what comes from elsewhere is cut down to short plain text', () => {
  const good = { id: 'a', on: '2027-01-01', what: '  Two\nlines ' };
  assert.deepEqual(cleanNews([good, null, { ...good, id: 'A b' }, { ...good, on: 'soon' }, { ...good, what: {} }, { ...good, what: ' ' }]), [{ id: 'a', on: '2027-01-01', what: 'Two lines' }]);
  assert.equal(cleanNews([{ ...good, what: 'x'.repeat(999), more: 1 }])[0].what.length, 300);
  assert.equal(cleanNews(Array(500).fill(good)).length, 50);
  assert.equal(cleanNews({ a: 1 }), null);
});

test('our own list is in order: newest first, every id once, nothing cut off', () => {
  assert.deepEqual(cleanNews(ours), ours);
  assert.equal(new Set(ours.map((e) => e.id)).size, ours.length);
  assert.deepEqual([...ours].sort((a, b) => b.on.localeCompare(a.on)), ours);
});

test('the way to the button', () => {
  assert.equal(updatePage({ owner: 'someone', name: 'site' }), 'https://github.com/someone/site/actions/workflows/update.yml');
  const button = new URL('../../../starter/.github/workflows/update.yml', import.meta.url);
  const own = new URL('../../../.github/workflows/update.yml', import.meta.url);
  assert.match([button, own].map((f) => { try { return readFileSync(f, 'utf8'); } catch { return ''; } }).join(''), /workflow_dispatch/);
});
