// Is what was published on the site yet? core/goneLive.js, and what the
// Studio asks GitHub for it.
//
//   node --test studio/test/gone-live.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LATE_AFTER, readVersion, whereIsIt } from '../core/goneLive.js';
import { GitHubBackend } from '../core/backends/github.js';
import { startFakeGitHub } from './fake-github.mjs';

const A = 'a'.repeat(40);
const B = 'b'.repeat(40);
const at = '2026-05-01T10:00:00Z';
const now = Date.parse(at);
const version = { commit: A, builtAt: at };
const newest = { sha: B, date: at, message: 'Words' };

test('what the site says of itself, and what is no answer', () => {
  assert.deepEqual(readVersion(JSON.stringify({ commit: A, builtAt: at, context: 'production' })), version);
  assert.deepEqual(readVersion(JSON.stringify({ commit: A, builtAt: at, context: null })), version);
  for (const t of ['<!doctype html>', '', 'null', '{}', JSON.stringify({ commit: null }), JSON.stringify({ commit: A, context: 'deploy-preview' })]) assert.equal(readVersion(t), null, t);
});

test('live, on its way, late, failed; and silence when it can’t be told', () => {
  const state = (more) => whereIsIt({ version, newest, now, ...more })?.state ?? null;
  assert.equal(state({ newest: { ...newest, sha: A } }), 'live');
  assert.equal(state({}), 'building');
  assert.equal(state({ now: now + LATE_AFTER }), 'late');
  assert.equal(state({ failed: { url: 'https://x' } }), 'failed');
  assert.equal(state({ newest: { ...newest, sha: A }, failed: { url: 'x' } }), 'live', 'it is there: a failed check doesn’t matter');
  assert.equal(state({ version: null }), null);
  assert.equal(state({ newest: { ...newest, message: 'Notes [skip ci]' }, now: now + LATE_AFTER }), null);
});

test('GitHub is asked for the newest version and for its failed build', async (t) => {
  const gh = await startFakeGitHub({ files: { 'a.md': 'x' } });
  t.after(() => gh.close());
  const backend = new GitHubBackend({ owner: gh.owner, repo: gh.repo, token: gh.token, apiBase: gh.apiBase, rawBase: gh.rawBase });
  await backend.init();
  const v = await backend.newestVersion('main');
  assert.equal(v.sha, await backend.head('main'));
  assert.ok(Date.parse(v.date));
  assert.equal(await backend.failedBuild(v.sha), null);
  gh.checkRuns.set(v.sha, [
    { name: 'spelling', conclusion: 'failure', details_url: 'https://x/other' },
    { name: 'build', conclusion: 'failure', details_url: 'https://x/build' },
  ]);
  assert.deepEqual(await backend.failedBuild(v.sha), { url: 'https://x/build' });
});
