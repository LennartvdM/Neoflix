// Someone who keeps certain pages of the toolbox (core/grants.js): what the
// gate lets them do, whatever a browser sends. The fake GitHub is real enough
// to have branches, merges and change requests.
//
//   node --test studio/test/grants.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { covers, folderOf, isGrantable, mayTouch, tidyPages, widens } from '../core/grants.js';
import { createGate } from '../server/gate.js';
import { createAccounts } from '../server/accounts.js';
import { wentTo } from '../server/movedGrants.js';
import { startFakeGitHub } from './fake-github.mjs';
import { REPO, SITE_URL } from '../../site.config.js';

const D = 'docs-content/';
const PAGE = `${D}centres/lumc/README.md`;
const BELOW = `${D}centres/lumc/our-room.md`;
const OTHER = `${D}centres/other.md`;
const PIC = `${D}.gitbook/assets/shared.png`;

test('which pages can be given, and what comes along with one', () => {
  for (const p of [PAGE, OTHER, `${D}README.md`]) assert.equal(isGrantable(p), true, p);
  for (const p of [`${D}SUMMARY.md`, `${D}../build.md`, `${D}.gitbook/x.md`, PIC, 'website/pages/home/content.js', `${D}a//b.md`, '', null, 7]) assert.equal(isGrantable(p), false, String(p));
  assert.equal(folderOf(PAGE), `${D}centres/lumc/`);
  assert.equal(folderOf(`${D}README.md`), null, 'the front page isn’t the whole toolbox');
  assert.equal(covers([PAGE], BELOW), true);
  assert.equal(covers([PAGE], OTHER), false);
  assert.equal(covers([`${D}README.md`], OTHER), false);
  assert.equal(covers([`${D}centres/README.md`], `${D}SUMMARY.md`), false);
  assert.equal(covers(null, 'anything'), true);
  assert.deepEqual(tidyPages([BELOW, PAGE, PAGE, OTHER]), [PAGE, OTHER]);
  assert.equal(widens([PAGE], [BELOW]), false);
  assert.equal(widens([BELOW], [PAGE]), true);
  assert.equal(widens([PAGE], null), true);
  assert.equal(widens(null, [PAGE]), false);
});

test('a page may be changed, not added or taken away; a picture added, not replaced', () => {
  const both = { was: true, is: true };
  assert.equal(mayTouch([PAGE], PAGE, both), true);
  assert.equal(mayTouch([PAGE], PAGE, { was: true, is: false }), false);
  assert.equal(mayTouch([PAGE], `${D}centres/lumc/new.md`, { was: false, is: true }), false);
  assert.equal(mayTouch([PAGE], `${D}SUMMARY.md`, both), false);
  assert.equal(mayTouch([PAGE], PIC, both), false);
  assert.equal(mayTouch([PAGE], `${D}.gitbook/assets/mine.png`, { was: false, is: true }), true);
  assert.equal(mayTouch(null, 'x', { was: true, is: false }), true);
});

// --- through the gate -------------------------------------------------------

const ORIGIN = SITE_URL;
const VERIFIER = 'v'.repeat(43);
const T0 = Date.parse('2026-12-07T10:00:00Z');
const R = `/repos/${REPO.owner}/${REPO.name}`;
const ADMIN = 'ada@example.com';
const KEEPER = 'kim@example.com';
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');

async function setup(t) {
  const HOME = 'website/pages/home/content.js';
  const gh = await startFakeGitHub({
    owner: REPO.owner, repo: REPO.name,
    files: { [PAGE]: '# LUMC\n', [BELOW]: '# Our room\n', [OTHER]: '# Other\n', [PIC]: 'picture', [`${D}SUMMARY.md`]: '# Table of contents\n', [HOME]: "export let TAGLINE = 'Old';\n", 'build.sh': 'true\n' },
  });
  t.after(() => gh.close());
  let doc = null;
  let clock = T0;
  let says = ADMIN;
  const store = { get: async () => doc && structuredClone(doc), getWithMetadata: async () => doc && { data: structuredClone(doc), etag: '"1"' }, setJSON: async (_k, v) => ((doc = structuredClone(v)), { modified: true }) };
  const env = { STUDIO_GOOGLE_CLIENT_ID: 'cid', STUDIO_GOOGLE_CLIENT_SECRET: 'x', STUDIO_EDITORS: `Ada <${ADMIN}>`, STUDIO_SESSION_SECRET: 's'.repeat(40), STUDIO_GITHUB_TOKEN: gh.token };
  const gate = createGate({
    env, now: () => clock, accounts: () => createAccounts({ store, now: () => clock }),
    visits: () => ({ report: async () => ({}), prune: async () => {} }), diary: () => ({ read: async () => ({}), record: async () => ({}) }), contributions: () => ({ list: async () => [], asked: async () => [] }),
    fetch: async (url, init) => {
      if (String(url).includes('oauth2.googleapis.com')) return Response.json({ id_token: `${b64({})}.${b64({ iss: 'https://accounts.google.com', aud: 'cid', exp: clock / 1000 + 3600, email: says, email_verified: true, name: 'Someone' })}.s` });
      return fetch(String(url).replace('https://api.github.com', gh.apiBase), init);
    },
  });
  const ask = (path, init) => gate.handle(new Request(ORIGIN + path, init));
  const signIn = async (email) => {
    says = email;
    const st = await ask(`/studio-api/google/start?c=${createHash('sha256').update(VERIFIER).digest('base64url')}&r=1`);
    const cb = await ask(`/studio-api/google/callback?code=c&state=${encodeURIComponent(new URL(st.headers.get('location')).searchParams.get('state'))}`);
    const { handoff } = Object.fromEntries(new URLSearchParams(new URL(cb.headers.get('location'), ORIGIN).hash.slice(1)));
    return (await (await ask('/studio-api/google/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ handoff, verifier: VERIFIER }) })).json()).session;
  };
  const call = async (token, method, path, body) => {
    const res = await ask(path.startsWith('/studio-api/') ? path : `/studio-api/gate${R}${path}`, { method, headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    return { status: res.status, ...(res.status === 204 ? {} : await res.json()) };
  };
  const accounts = (token, method, body) => call(token, method, '/studio-api/accounts', body);
  /** A commit GitHub has, made by whatever means. A null text takes the file away. */
  const commit = (files, parent = gh.head('main')) => {
    const flat = gh.flatten(gh.objects.get(parent).tree);
    for (const [p, text] of Object.entries(files)) text === null ? flat.delete(p) : flat.set(p, { sha: gh.putBlob(Buffer.from(text)), mode: '100644' });
    return gh.putCommit({ tree: gh.buildTree(flat), parents: [parent], message: 'x', author: { name: 'x' } });
  };
  return { gh, call, accounts, signIn, commit, HOME, later: (ms) => (clock += ms) };
}

test('someone who keeps a page can change that page and nothing else, by any route', async (t) => {
  const { gh, call, accounts, signIn, commit, HOME } = await setup(t);
  const ada = await signIn(ADMIN);
  assert.equal((await accounts(ada, 'POST', { email: KEEPER, pages: [PAGE, BELOW], publishes: true })).status, 200);
  const kim = await signIn(KEEPER);
  const me = await call(kim, 'GET', '/studio-api/gate/user');
  assert.deepEqual([me.studio_role, me.studio_publishes, me.studio_pages], ['moderator', false, [PAGE]]);

  // Theirs: the page, the page below it, a new picture.
  const mine = commit({ [PAGE]: '# LUMC\n\nNew.\n', [BELOW]: '# Our room\n\nNew.\n', [`${D}.gitbook/assets/mine.png`]: 'mine' });
  assert.equal((await call(kim, 'POST', '/git/refs', { ref: 'refs/heads/studio/kim', sha: mine })).status, 201);
  const pr = await call(kim, 'POST', '/pulls', { head: 'studio/kim', base: 'main', title: 'Our page', body: '' });
  assert.equal(pr.status, 201);
  assert.equal((await call(kim, 'PATCH', `/pulls/${pr.number}`, { title: 'Our own page' })).status, 200);
  // Their own picture they may take back, since it was never on the site.
  assert.equal((await call(kim, 'PATCH', '/git/refs/heads/studio/kim', { sha: commit({ [`${D}.gitbook/assets/mine.png`]: null }, mine) })).status, 200);

  // Not theirs, on a branch of their own or as a step on it.
  const no = { [OTHER]: '# x\n', [`${D}SUMMARY.md`]: '# x\n', [HOME]: "export let TAGLINE = 'x';\n", [`${D}centres/lumc/new.md`]: '# x\n', [PIC]: 'another', 'build.sh': 'false\n' };
  for (const [p, text] of [...Object.entries(no), [PAGE, null], [PIC, null]]) {
    const why = `${text === null ? 'without' : 'with'} ${p}`;
    assert.equal((await call(kim, 'POST', '/git/refs', { ref: 'refs/heads/studio/x', sha: commit({ [p]: text }) })).status, 403, `started ${why}`);
    assert.equal((await call(kim, 'PATCH', '/git/refs/heads/studio/kim', { sha: commit({ [p]: text }, gh.head('studio/kim')) })).status, 403, `moved ${why}`);
  }
  assert.equal((await call(kim, 'PUT', `/pulls/${pr.number}/merge`, {})).status, 403, 'an admin puts it live');
  assert.equal((await call(kim, 'PATCH', '/git/refs/heads/main', { sha: mine })).status, 403);

  // Live moves on: bringing it in isn't their change.
  gh.commitFiles('main', { [OTHER]: '# Other, newer\n', 'build.sh': 'newer\n' });
  assert.equal((await call(kim, 'POST', '/merges', { base: 'studio/kim', head: 'main' })).status, 201);
  assert.equal((await call(kim, 'PATCH', '/git/refs/heads/studio/kim', { sha: commit({ [PAGE]: '# LUMC\n\nNewer.\n' }, gh.head('studio/kim')) })).status, 200);
  assert.equal((await call(ada, 'PUT', `/pulls/${pr.number}/merge`, { merge_method: 'squash' })).status, 200);
  assert.equal((await call(kim, 'DELETE', '/git/refs/heads/studio/kim')).status, 204, 'their own branch, once it is live');
});

test('somebody else’s change request isn’t theirs to add to, rename, close or delete', async (t) => {
  const { gh, call, accounts, signIn, commit, HOME } = await setup(t);
  const ada = await signIn(ADMIN);
  await accounts(ada, 'POST', { email: KEEPER, pages: [PAGE] });
  const kim = await signIn(KEEPER);
  await call(ada, 'POST', '/git/refs', { ref: 'refs/heads/studio/ada', sha: commit({ [HOME]: "export let TAGLINE = 'Ada';\n" }) });
  const pr = await call(ada, 'POST', '/pulls', { head: 'studio/ada', base: 'main', title: 'Home', body: '' });
  const at = gh.head('studio/ada');
  assert.equal((await call(kim, 'PATCH', '/git/refs/heads/studio/ada', { sha: commit({ [PAGE]: '# Mine\n' }, at) })).status, 403);
  assert.equal((await call(kim, 'PATCH', `/pulls/${pr.number}`, { state: 'closed' })).status, 403);
  assert.equal((await call(kim, 'PATCH', `/issues/${pr.number}`, { state: 'closed' })).status, 403, 'an issue to GitHub too');
  assert.equal((await call(kim, 'POST', '/merges', { base: 'studio/ada', head: 'main' })).status, 403);
  assert.equal((await call(kim, 'POST', '/pulls', { head: 'studio/ada', base: 'main', title: 'x', body: '' })).status, 403);
  assert.equal((await call(kim, 'DELETE', '/git/refs/heads/studio/ada')).status, 403);
  assert.equal(gh.head('studio/ada'), at);
  // A comment is a different matter: they may start and settle one.
  const note = await call(kim, 'POST', '/issues', { title: 'A question', body: 'Hi' });
  assert.equal(note.status, 201);
  assert.equal((await call(kim, 'PATCH', `/issues/${note.number}`, { state: 'closed' })).status, 200);
  // What visitors sent in, the numbers and the diary are for those who keep the whole site.
  for (const p of ['contributions', 'visits', 'diary']) {
    assert.equal((await call(kim, 'GET', `/studio-api/${p}`)).status, 403, p);
    assert.equal((await call(ada, 'GET', `/studio-api/${p}`)).status, 200, p);
  }
});

test('an admin chooses the pages: less at once, more after a fresh sign-in, and never publishing', async (t) => {
  const { call, accounts, signIn, commit, later } = await setup(t);
  const ada = await signIn(ADMIN);
  for (const pages of [[], ['docs-content/SUMMARY.md'], ['website/site.config.js'], 'all', Array(21).fill(PAGE)]) assert.equal((await accounts(ada, 'POST', { email: KEEPER, pages })).status, 400, JSON.stringify(pages).slice(0, 60));
  await accounts(ada, 'POST', { email: KEEPER, name: 'Kim' });
  const kim = await signIn(KEEPER);
  later(20 * 60 * 1000);
  const less = await accounts(ada, 'PATCH', { email: KEEPER, pages: [PAGE] });
  assert.equal(less.status, 200, 'taking away never waits');
  assert.deepEqual([less.moderators[0].pages, less.moderators[0].publishes], [[PAGE], false]);
  assert.equal((await call(kim, 'POST', '/git/refs', { ref: 'refs/heads/studio/k', sha: commit({ [OTHER]: '# x\n' }) })).status, 403, 'at once, in a Studio that was open');
  assert.equal((await accounts(ada, 'PATCH', { email: KEEPER, pages: [PAGE, OTHER] })).reason, 'fresh-sign-in');
  assert.equal((await accounts(ada, 'PATCH', { email: KEEPER, pages: null })).reason, 'fresh-sign-in');
  const again = await signIn(ADMIN);
  assert.equal((await accounts(again, 'PATCH', { email: KEEPER, publishes: true })).reason, 'pages');
  const all = await accounts(again, 'PATCH', { email: KEEPER, pages: null });
  assert.deepEqual([all.moderators[0].pages, all.moderators[0].publishes], [undefined, false], 'the whole site, and still an admin who publishes');
  assert.deepEqual(all.log.map((e) => e.what), ['whole-site', 'pages', 'invited']);
  assert.equal((await accounts(kim, 'PATCH', { email: KEEPER, pages: null })).status, 403);
});

// --- a page that gets another address ---------------------------------------

const TABLE = 'website/pages/toolbox/movedPages.js';
const rows = (o) => `export const MOVED_PAGES = ${JSON.stringify(o, null, 2)};\n`;

test('where a page went: the same page, in one stroke, or nowhere', () => {
  const set = (...rel) => new Set(rel.map((r) => D + r));
  const went = (path, was, is, moved) => wentTo(D + path, { was: set(...was), is: set(...is), moved });
  assert.equal(went('a/x.md', ['a/x.md'], ['b/y.md'], { 'a/x': 'b/y' }), `${D}b/y.md`);
  assert.equal(went('a/README.md', ['a/README.md', 'a/x.md'], ['b/README.md', 'b/x.md'], { a: 'b', 'a/x': 'b/x' }), `${D}b/README.md`);
  assert.equal(went('a/x.md', ['a/x.md'], ['b/y.md'], { 'a/x': 'c/z', 'b/y': 'c/z' }), `${D}b/y.md`, 'it has moved again since');
  assert.equal(went('a/x.md', ['a/README.md', 'a/x.md'], ['a/README.md'], { 'a/x': 'a' }), null, 'deleted');
  assert.equal(went('a/x.md', ['a/x.md'], ['a/README.md'], { 'a/x': 'a' }), null, 'a page doesn’t become a chapter');
  assert.equal(went('a/b/README.md', ['a/README.md', 'a/b/README.md'], ['c/README.md'], { a: 'c', 'a/b': 'c' }), null, 'two that end in one: not told apart');
  assert.equal(went('a/x.md', ['a/x.md'], ['b/y.md'], {}), null, 'no row');
});

test('a page that gets another address stays theirs; a deleted one leads nowhere', async (t) => {
  const { gh, call, accounts, signIn, commit, later } = await setup(t);
  gh.commitFiles('main', { [TABLE]: rows({}) });
  const ada = await signIn(ADMIN);
  await accounts(ada, 'POST', { email: KEEPER, pages: [BELOW] });
  const kim = await signIn(KEEPER);
  const pages = async () => (later(120_000), (await call(kim, 'GET', '/studio-api/gate/user')).studio_pages);
  const go = (files, table) => gh.commitFiles('main', { ...files, [TABLE]: rows(table) });

  // Moved, and moved again before anyone looked.
  const first = `${D}centres/leiden/our-room.md`;
  const second = `${D}rooms/leiden.md`;
  go({ [BELOW]: null, [first]: '# Our room\n' }, { 'centres/lumc/our-room': 'centres/leiden/our-room' });
  go({ [first]: null, [second]: '# The room in Leiden, all new\n' }, { 'centres/lumc/our-room': 'rooms/leiden', 'centres/leiden/our-room': 'rooms/leiden' });
  assert.deepEqual(await pages(), [second]);
  assert.equal((await call(kim, 'POST', '/git/refs', { ref: 'refs/heads/studio/kim', sha: commit({ [second]: '# Our words\n' }) })).status, 201, 'and theirs to change');
  assert.equal((await call(kim, 'POST', '/git/refs', { ref: 'refs/heads/studio/kim2', sha: commit({ [PAGE]: '# Not ours\n' }) })).status, 403, 'nothing else came along');
  const seen = await accounts(ada, 'GET');
  assert.deepEqual([seen.log[0].what, seen.log[0].by, seen.log[0].pages], ['page-moved', null, [second]]);

  // The admin's own list follows too, without them coming by.
  const third = `${D}rooms/the-room.md`;
  go({ [second]: null, [third]: '# The room\n' }, { 'centres/lumc/our-room': 'rooms/the-room', 'centres/leiden/our-room': 'rooms/the-room', 'rooms/leiden': 'rooms/the-room' });
  assert.deepEqual((await accounts(ada, 'GET')).moderators[0].pages, [third]);

  // Deleted: its address leads to the chapter, and the chapter isn't theirs.
  go({ [third]: null }, { 'centres/lumc/our-room': 'centres/lumc', 'centres/leiden/our-room': 'centres/lumc', 'rooms/leiden': 'centres/lumc', 'rooms/the-room': 'centres/lumc' });
  assert.deepEqual(await pages(), [third]);
  assert.equal((await call(kim, 'POST', '/git/refs', { ref: 'refs/heads/studio/kim3', sha: commit({ [PAGE]: '# Not ours\n' }) })).status, 403);
});
