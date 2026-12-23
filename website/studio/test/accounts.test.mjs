// Who may sign in to the Studio: the admins in STUDIO_EDITORS, and the
// moderators they invite (server/accounts.js, through gate.js). What
// matters most here is what a moderator, or someone who has taken over an
// admin's Google account, can NOT do.
//
//   node --test studio/test/accounts.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createGate } from '../server/gate.js';
import { createAccounts, MAX_MODERATORS, INVITES_PER_DAY } from '../server/accounts.js';

const ORIGIN = 'https://www.neoflix.care';
const VERIFIER = 'v'.repeat(43);
const CHALLENGE = createHash('sha256').update(VERIFIER).digest('base64url');
const ADMIN = 'veerle@example.com';
const OWNER = 'owner@example.com';
const ENV = {
  STUDIO_GOOGLE_CLIENT_ID: 'cid.apps.googleusercontent.com',
  STUDIO_GOOGLE_CLIENT_SECRET: 'google-secret',
  STUDIO_EDITORS: `Veerle <${ADMIN}>, ${OWNER}`,
  STUDIO_SESSION_SECRET: 's'.repeat(40),
  STUDIO_GITHUB_TOKEN: 'ghp_servertoken',
};
const T0 = Date.parse('2026-12-07T10:00:00Z');
const MIN = 60 * 1000;

function fakeStore() {
  const data = new Map();
  let n = 0;
  return {
    data,
    async get(key) {
      const e = data.get(key);
      return e ? structuredClone(e.value) : null;
    },
    async getWithMetadata(key) {
      const e = data.get(key);
      return e ? { data: structuredClone(e.value), etag: e.etag, metadata: {} } : null;
    },
    async setJSON(key, value, { onlyIfMatch, onlyIfNew } = {}) {
      const e = data.get(key);
      if (onlyIfNew && e) return { modified: false };
      if (onlyIfMatch && e?.etag !== onlyIfMatch) return { modified: false };
      data.set(key, { value: structuredClone(value), etag: `"${++n}"` });
      return { modified: true };
    },
  };
}

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');

function setup({ env = ENV } = {}) {
  let clock = T0;
  let googleSays = ADMIN; // whose Google account the next sign-in is
  const store = fakeStore();
  const fetch = async (url, init) => {
    url = String(url);
    // What the gate asks before a branch moves: nothing differs, and it is the Studio's own.
    const asked = init?.method === 'GET' && /^https:\/\/api\.github\.com\/repos\/LennartvdM\/Neoflix(\/(git\/trees|git\/ref|compare|pulls)\/.*)?$/.test(url);
    if (asked) return Response.json({ default_branch: 'main', tree: [], object: { sha: SHA }, merge_base_commit: { sha: SHA }, head: { ref: 'studio/x', sha: SHA, repo: { full_name: 'LennartvdM/Neoflix' } }, base: { ref: 'main' } });
    if (url === 'https://oauth2.googleapis.com/token') {
      const claims = { iss: 'https://accounts.google.com', aud: ENV.STUDIO_GOOGLE_CLIENT_ID, exp: clock / 1000 + 3600, email: googleSays, email_verified: true, name: 'Someone' };
      return new Response(JSON.stringify({ id_token: `${b64({ alg: 'RS256' })}.${b64(claims)}.sig`, access_token: 'ya29' }));
    }
    const owner = init?.headers?.authorization === 'Bearer ghp_owner';
    if (url === 'https://api.github.com/repos/LennartvdM/Neoflix' && !init?.headers?.authorization?.includes('servertoken')) {
      return owner ? new Response(JSON.stringify({ permissions: { push: true } })) : new Response('{}', { status: 401 });
    }
    if (url === 'https://api.github.com/user' && owner) return new Response(JSON.stringify({ login: 'the-owner' }));
    // the gate's own GitHub work
    return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } });
  };
  const gate = createGate({ env, now: () => clock, fetch, accounts: () => createAccounts({ store, now: () => clock }) });
  const ask = (path, init) => gate.handle(new Request(ORIGIN + path, init));
  async function signIn(email) {
    googleSays = email;
    const start = await ask(`/studio-api/google/start?c=${CHALLENGE}&r=1`);
    const state = new URL(start.headers.get('location')).searchParams.get('state');
    const cb = await ask(`/studio-api/google/callback?code=c&state=${encodeURIComponent(state)}`);
    const back = Object.fromEntries(new URLSearchParams(new URL(cb.headers.get('location'), ORIGIN).hash.slice(1)));
    if (!back.handoff) return { refused: back.reason };
    const res = await ask('/studio-api/google/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ handoff: back.handoff, verifier: VERIFIER }) });
    return (await res.json()).session;
  }
  const as = (token) => ({ authorization: `Bearer ${token}` });
  const accounts = (token, method = 'GET', body) => ask('/studio-api/accounts', { method, headers: { ...as(token), ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const me = async (token) => ask('/studio-api/gate/user', { headers: as(token) });
  return { gate, store, ask, signIn, accounts, me, tick: (ms) => (clock += ms) };
}

test('an admin invites a moderator, who can then sign in and edit, and is told apart', async () => {
  const t = setup();
  assert.deepEqual(await t.signIn('new@example.com'), { refused: 'not-allowed' }, 'not before being invited');
  const admin = await t.signIn(ADMIN);
  const res = await t.accounts(admin, 'POST', { email: ' New@Example.com ', name: 'Dr. Nieuw Lid' });
  assert.equal(res.status, 200);
  const list = await res.json();
  assert.deepEqual(
    list.moderators.map((m) => [m.email, m.name, m.by]),
    [['new@example.com', 'Nieuw Lid', ADMIN]]
  );
  assert.equal(list.log[0].what, 'invited');
  assert.deepEqual(
    list.admins.map((a) => a.email),
    [ADMIN, OWNER]
  );

  const mod = await t.signIn('new@example.com');
  assert.equal(typeof mod, 'string');
  const u = await (await t.me(mod)).json();
  assert.equal(u.studio_role, 'moderator');
  assert.equal(u.name, 'Nieuw Lid', 'the name she was invited with');
  assert.equal((await (await t.me(admin)).json()).studio_role, 'admin');
  assert.equal((await t.ask('/studio-api/gate/repos/LennartvdM/Neoflix', { headers: { authorization: `Bearer ${mod}` } })).status, 200, 'and does the Studio’s work');
});

test('a moderator can never invite, remove or even see the accounts', async () => {
  const t = setup();
  const admin = await t.signIn(ADMIN);
  await t.accounts(admin, 'POST', { email: 'mod@example.com' });
  const mod = await t.signIn('mod@example.com');
  for (const [method, body] of [
    ['GET'],
    ['POST', { email: 'friend@example.com' }],
    ['DELETE', { email: 'mod@example.com' }],
    ['POST', { email: OWNER }],
  ]) {
    const res = await t.accounts(mod, method, body);
    assert.equal(res.status, 403, `${method} refused`);
    assert.equal((await res.json()).reason, 'not-admin');
  }
  assert.deepEqual(Object.keys((await createAccounts({ store: t.store }).read()).moderators), ['mod@example.com']);
});

test('inviting needs a fresh Google sign-in, so a stolen session alone lets nobody in', async () => {
  const t = setup();
  const admin = await t.signIn(ADMIN);
  t.tick(16 * MIN);
  const res = await t.accounts(admin, 'POST', { email: 'x@example.com' });
  assert.equal(res.status, 403);
  assert.equal((await res.json()).reason, 'fresh-sign-in');
  assert.equal((await t.accounts(admin)).status, 200, 'she can still look');
  t.tick(2 * 86400 * 1000); // a renewed session keeps the sign-in's own time
  const renewed = (await t.me(admin)).headers.get('x-studio-session');
  assert.ok(renewed);
  assert.equal((await (await t.accounts(renewed, 'POST', { email: 'x@example.com' })).json()).reason, 'fresh-sign-in');
  const again = await t.signIn(ADMIN);
  assert.equal((await t.accounts(again, 'POST', { email: 'x@example.com' })).status, 200);
});

test('a removed moderator is out at once, and the log keeps both', async () => {
  const t = setup();
  const admin = await t.signIn(ADMIN);
  await t.accounts(admin, 'POST', { email: 'mod@example.com' });
  const mod = await t.signIn('mod@example.com');
  assert.equal((await t.me(mod)).status, 200);
  const res = await t.accounts(admin, 'DELETE', { email: 'mod@example.com' });
  assert.equal(res.status, 200);
  const list = await res.json();
  assert.deepEqual(list.moderators, []);
  assert.deepEqual(
    list.log.map((e) => e.what),
    ['removed', 'invited']
  );
  assert.equal((await t.me(mod)).status, 401, 'their session no longer works');
  assert.deepEqual(await t.signIn('mod@example.com'), { refused: 'not-allowed' });
});

test('admins are set in Netlify only: nobody can add, remove or demote one from here', async () => {
  const t = setup();
  const admin = await t.signIn(ADMIN);
  assert.equal((await (await t.accounts(admin, 'POST', { email: OWNER })).json()).reason, 'admin');
  assert.equal((await (await t.accounts(admin, 'DELETE', { email: OWNER })).json()).reason, 'admin');
  assert.equal((await t.accounts(admin, 'POST', { email: 'not an address' })).status, 400);
  // whatever the body says, an invitation makes a moderator
  await t.accounts(admin, 'POST', { email: 'sly@example.com', role: 'admin', admin: true });
  const sly = await t.signIn('sly@example.com');
  assert.equal((await (await t.me(sly)).json()).studio_role, 'moderator');
  assert.equal((await t.accounts(sly, 'POST', { email: 'another@example.com' })).status, 403);
});

test('invitations are capped per admin per day and in all', async () => {
  const t = setup();
  let admin = await t.signIn(ADMIN);
  for (let i = 0; i < INVITES_PER_DAY; i++) assert.equal((await t.accounts(admin, 'POST', { email: `a${i}@example.com` })).status, 200);
  const over = await t.accounts(admin, 'POST', { email: 'one-more@example.com' });
  assert.equal(over.status, 409);
  assert.equal((await over.json()).reason, 'limit');
  const owner = await t.signIn(OWNER);
  assert.equal((await t.accounts(owner, 'POST', { email: 'owners-pick@example.com' })).status, 200, 'the cap is per admin');

  const accounts = createAccounts({ store: t.store, now: () => T0 });
  for (let i = 0; (await accounts.read()) && Object.keys((await accounts.read()).moderators).length < MAX_MODERATORS; i++) {
    await accounts.invite({ email: `fill${i}@example.com`, by: `filler${i}` });
  }
  t.tick(86400 * 1000);
  admin = await t.signIn(ADMIN);
  assert.equal((await (await t.accounts(admin, 'POST', { email: 'late@example.com' })).json()).reason, 'full');
});

test('STUDIO_INVITES=off locks every moderator out and stops invitations; admins carry on', async () => {
  const on = setup();
  const admin = await on.signIn(ADMIN);
  await on.accounts(admin, 'POST', { email: 'mod@example.com' });
  const mod = await on.signIn('mod@example.com');

  const off = setup({ env: { ...ENV, STUDIO_INVITES: 'off' } });
  for (const [k, v] of on.store.data) off.store.data.set(k, v);
  assert.equal((await off.me(mod)).status, 401);
  const admin2 = await off.signIn(ADMIN);
  assert.equal((await off.me(admin2)).status, 200);
  assert.equal((await (await off.accounts(admin2, 'POST', { email: 'new@example.com' })).json()).reason, 'invites-off');
  assert.equal((await off.accounts(admin2, 'DELETE', { email: 'mod@example.com' })).status, 200, 'removing still works');
});

test('the owner signed in with GitHub manages accounts too; strangers get nothing', async () => {
  const t = setup();
  const res = await t.accounts('ghp_owner', 'POST', { email: 'via-github@example.com' });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).moderators[0].by, '@the-owner on GitHub');
  assert.equal((await t.accounts('ghp_stranger')).status, 401);
  assert.equal((await t.ask('/studio-api/accounts')).status, 401);
  assert.equal((await t.accounts('nfs1.forged.token')).status, 401);
});

const REPO = '/studio-api/gate/repos/LennartvdM/Neoflix';
const SHA = 'a'.repeat(40);

test('a moderator whose work an admin puts live can do everything but change the live site', async () => {
  const t = setup();
  const admin = await t.signIn(ADMIN);
  await t.accounts(admin, 'POST', { email: 'mod@example.com', publishes: false });
  const mod = await t.signIn('mod@example.com');
  assert.equal((await (await t.me(mod)).json()).studio_publishes, false);
  const call = async (token, method, path, body = {}) => (await t.ask(REPO + path, { method, headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify(body) })).status;

  const live = [
    ['PUT', '/pulls/7/merge', { merge_method: 'squash' }],
    ['PATCH', '/git/refs/heads/main', { sha: SHA }],
    ['PATCH', '/git/refs/heads/studio/../main', { sha: SHA }],
    ['PATCH', '/git/refs/heads/studio/%2e%2e/main', { sha: SHA }],
    ['PATCH', '/git/refs/heads/studio%2fx', { sha: SHA }],
    ['POST', '/merges', { base: 'main', head: 'studio/x' }],
    ['POST', '/git/refs', { ref: 'refs/heads/main', sha: SHA }],
  ];
  for (const [method, path, body] of live) assert.equal(await call(mod, method, path, body), 403, `${method} ${path}`);
  const own = [
    ['POST', '/git/refs', { ref: 'refs/heads/studio/x', sha: SHA }],
    ['PATCH', '/git/refs/heads/studio/x', { sha: SHA }],
    ['POST', '/pulls', { head: 'studio/x', base: 'main', title: 'x' }],
    ['PATCH', '/pulls/7', { title: 'y' }],
    ['POST', '/merges', { base: 'studio/x', head: 'main' }],
  ];
  for (const [method, path, body] of own) assert.equal(await call(mod, method, path, body), 200, `${method} ${path}`);
  assert.equal(await call(admin, 'PUT', '/pulls/7/merge', {}), 200, 'an admin merges');
});

test('who publishes is an admin’s to change: taking it back at once, giving it after a fresh sign-in', async () => {
  const t = setup();
  const admin = await t.signIn(ADMIN);
  await t.accounts(admin, 'POST', { email: 'mod@example.com' });
  const mod = await t.signIn('mod@example.com');
  assert.equal((await (await t.me(mod)).json()).studio_publishes, true, 'as every moderator before this could');
  assert.equal((await t.accounts(mod, 'PATCH', { email: 'mod@example.com', publishes: true })).status, 403);

  t.tick(20 * MIN);
  const back = await (await t.accounts(admin, 'PATCH', { email: 'mod@example.com', publishes: false })).json();
  assert.equal(back.moderators[0].publishes, false);
  assert.equal((await (await t.me(mod)).json()).studio_publishes, false, 'in the session that was already open');
  assert.equal((await (await t.accounts(admin, 'PATCH', { email: 'mod@example.com', publishes: true })).json()).reason, 'fresh-sign-in');
  const again = await t.signIn(ADMIN);
  const given = await (await t.accounts(again, 'PATCH', { email: 'mod@example.com', publishes: true })).json();
  assert.equal(given.moderators[0].publishes, undefined);
  assert.deepEqual(given.log.map((e) => e.what), ['may-publish', 'asks-first', 'invited']);

  assert.equal((await t.accounts(again, 'PATCH', { email: OWNER, publishes: false })).status, 409, 'an admin always can');
  assert.equal((await t.accounts(again, 'PATCH', { email: 'nobody@example.com', publishes: false })).status, 409);
  assert.equal((await t.accounts(again, 'PATCH', { email: 'mod@example.com' })).status, 400);
});
