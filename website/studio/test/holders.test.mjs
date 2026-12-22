// "Who holds what": what the server says (server/holders.js through
// gate.js), to whom, and what it never says; and how the page words it
// (core/holders.js), where a statement must never pass for a check.
//
//   node --test studio/test/holders.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, generateKeyPairSync } from 'node:crypto';
import { createGate } from '../server/gate.js';
import { createAccounts } from '../server/accounts.js';
import { readExpiry } from '../server/holders.js';
import { describeHolders, describeSettings, statement } from '../core/holders.js';
import * as holders from '../../holders.config.js';
import { readFileSync } from 'node:fs';

const ORIGIN = 'https://example.org';
const VERIFIER = 'v'.repeat(43);
const CHALLENGE = createHash('sha256').update(VERIFIER).digest('base64url');
const ADMIN = 'admin@example.com';
const T0 = Date.parse('2026-12-07T10:00:00Z');
const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048, privateKeyEncoding: { type: 'pkcs1', format: 'pem' }, publicKeyEncoding: { type: 'spki', format: 'pem' } });
const BASE = {
  STUDIO_GOOGLE_CLIENT_ID: '998877-abc.apps.googleusercontent.com',
  STUDIO_GOOGLE_CLIENT_SECRET: 'google-secret',
  STUDIO_EDITORS: `Ada <${ADMIN}>, second@example.com`,
  STUDIO_SESSION_SECRET: 'session-secret-'.repeat(3),
  STUDIO_REPO: 'someone/site',
  SITE_ID: 'netlify-site-id',
};
const TOKEN = { ...BASE, STUDIO_GITHUB_TOKEN: 'github_pat_server' };
const APP = { ...BASE, STUDIO_GITHUB_APP_ID: '424242', STUDIO_GITHUB_APP_PRIVATE_KEY: privateKey };
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const reply = (o, status = 200, headers = {}) => new Response(JSON.stringify(o), { status, headers });

function setup(env, { repoStatus = 200, fullName = 'someone/site' } = {}) {
  let email = ADMIN;
  const asked = [];
  const doc = { v: 1, moderators: { 'mod@example.com': { name: 'Mod', by: ADMIN, at: '2026-12-01T00:00:00Z' } }, log: [] };
  const store = { get: async () => doc };
  const fetch = async (url, init) => {
    const u = new URL(url);
    if (u.hostname === 'oauth2.googleapis.com') return reply({ id_token: `x.${b64({ iss: 'https://accounts.google.com', aud: env.STUDIO_GOOGLE_CLIENT_ID, exp: T0 / 1000 + 3600, email, email_verified: true, name: 'A' })}.s` });
    const auth = init.headers.authorization;
    asked.push([u.pathname, auth]);
    if (u.pathname === '/app') return reply({ id: 424242, client_id: 'Iv1.app-client', slug: 'the-app', owner: { login: 'app-owner', type: 'Organization', email: 'org@example.com' } });
    if (u.pathname.endsWith('/installation')) return reply({ id: 7 });
    if (u.pathname.endsWith('/access_tokens')) return reply({ token: 'ghs_install', expires_at: '2026-12-07T11:00:00Z' });
    if (u.pathname === '/user') return reply({ login: 'token-owner', type: 'User', email: 'person@example.com' });
    if (auth === 'Bearer ghp_reader') return reply({ permissions: { push: false } });
    return reply({ full_name: fullName, private: false, permissions: { push: true }, owner: { login: fullName.split('/')[0], type: 'User' } }, repoStatus, { 'github-authentication-token-expiration': '2027-01-02 09:30:00 UTC' });
  };
  const gate = createGate({ env, now: () => T0, fetch, accounts: () => createAccounts({ store }) });
  const ask = (path, init) => gate.handle(new Request(ORIGIN + path, init));
  const signIn = async (who) => {
    email = who;
    const state = new URL((await ask(`/studio-api/google/start?c=${CHALLENGE}`)).headers.get('location')).searchParams.get('state');
    const back = new URLSearchParams(new URL((await ask(`/studio-api/google/callback?code=c&state=${encodeURIComponent(state)}`)).headers.get('location'), ORIGIN).hash.slice(1));
    return (await (await ask('/studio-api/google/session', { method: 'POST', body: JSON.stringify({ handoff: back.get('handoff'), verifier: VERIFIER }) })).json()).session;
  };
  const read = (token, method = 'GET') => ask('/studio-api/holders', { method, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { signIn, read, asked };
}

test('only admins get an answer', async () => {
  const t = setup(TOKEN);
  assert.equal((await t.read()).status, 401);
  assert.equal((await t.read('nfs1.forged.token')).status, 401);
  assert.equal((await t.read('ghp_reader')).status, 403, 'a GitHub token that can’t push');
  const mod = await t.signIn('mod@example.com');
  const no = await t.read(mod);
  assert.equal(no.status, 403);
  assert.equal((await no.json()).repository, undefined);
  const admin = await t.signIn(ADMIN);
  assert.equal((await t.read(admin)).status, 200);
  assert.equal((await t.read(admin, 'POST')).status, 404, 'it can only be read');
  assert.equal((await t.read('ghp_pusher')).status, 200, 'a GitHub sign-in that can push counts as an admin');
});

test('with a token it says whose, and when it ends', async () => {
  const t = setup(TOKEN);
  const d = await (await t.read(await t.signIn(ADMIN))).json();
  assert.deepEqual(d.repository, { ok: true, name: 'someone/site', owner: { login: 'someone', type: 'person' }, private: false });
  assert.deepEqual(d.credential, { kind: 'token', owner: { login: 'token-owner', type: 'person' }, expires: '2027-01-02T09:30:00.000Z' });
  assert.equal(d.settings.STUDIO_GITHUB_TOKEN, 'set');
  assert.equal(d.settings.STUDIO_GITHUB_APP_ID, 'missing');
  assert.equal(d.onNetlify, true);
  assert.deepEqual([d.admins, d.moderators], [2, 1]);
});

test('with a GitHub App it says whose, and no end date', async () => {
  const t = setup(APP);
  const d = await (await t.read(await t.signIn(ADMIN))).json();
  assert.deepEqual(d.credential, { kind: 'app', owner: { login: 'app-owner', type: 'organization' }, expires: null });
});

test('the answer holds no secret, id or address', async () => {
  for (const env of [TOKEN, APP]) {
    const t = setup(env);
    const text = await (await t.read(await t.signIn(ADMIN))).text();
    assert.doesNotMatch(text, /@/, 'nobody’s address');
    for (const [k, v] of Object.entries(env)) if (k !== 'STUDIO_REPO') assert.ok(!text.includes(v), `${k} is not in it`);
    for (const s of ['ghs_install', 'Iv1.app-client', 'BEGIN', '998877', 'Ada', 'netlify-site-id']) assert.ok(!text.includes(s), s);
  }
});

test('without a credential of its own it asks as the admin, and GitHub failing leaves the rest standing', async () => {
  const bare = setup({ STUDIO_REPO: 'someone/site' });
  const d = await (await bare.read('ghp_pusher')).json();
  assert.equal(d.credential.kind, null);
  assert.equal(d.repository.name, 'someone/site');
  assert.ok(bare.asked.every(([, auth]) => auth === 'Bearer ghp_pusher'));

  const t = setup(TOKEN, { repoStatus: 404 });
  const lost = await (await t.read(await t.signIn(ADMIN))).json();
  assert.deepEqual(lost.repository, { ok: false, status: 404 });
  assert.equal(lost.admins, 2);
});

test('GitHub’s end date is read in every form it comes in', () => {
  assert.equal(readExpiry('2027-03-01 09:30:00 UTC'), '2027-03-01T09:30:00.000Z');
  assert.equal(readExpiry('2027-03-01 09:30:00 +0200'), '2027-03-01T07:30:00.000Z');
  assert.equal(readExpiry(null), null);
  assert.equal(readExpiry('soon'), null);
});

// --- the wording ---------------------------------------------------------------

const FACTS = {
  configured: 'someone/site',
  repository: { ok: true, name: 'someone/site', owner: { login: 'someone', type: 'person' }, private: false },
  credential: { kind: 'token', owner: { login: 'someone', type: 'person' }, expires: '2026-12-17T10:00:00Z' },
  settings: { STUDIO_GOOGLE_CLIENT_ID: 'set', STUDIO_GOOGLE_CLIENT_SECRET: 'set', STUDIO_GITHUB_APP_ID: 'missing', STUDIO_GITHUB_APP_PRIVATE_KEY: 'missing', STUDIO_GITHUB_TOKEN: 'set' },
  onNetlify: true,
  admins: 1,
  moderators: 0,
};
const by = (o) => Object.fromEntries(describeHolders({ now: T0, ...o }).map((i) => [i.id, i]));
const text = (i, how) => i.says.filter((s) => !how || s.how === how).map((s) => s.text).join(' ');

test('nothing written down, nothing guessed', () => {
  for (const facts of [null, FACTS]) {
    for (const i of Object.values(by({ facts }))) {
      assert.equal(i.state, 'unknown', i.id);
      assert.ok(i.says.some((s) => s.how === 'unknown'), i.id);
    }
  }
  const all = by({ facts: null });
  assert.ok(Object.values(all).every((i) => i.says.every((s) => s.how !== 'checked')), 'no server, no checks');
});

test('a statement is shown as written down, with its date, and never as checked', () => {
  const stated = { domain: { holder: 'owner', on: '2026-11-30' }, hosting: { holder: 'other', on: '2026-11-30' } };
  const i = by({ facts: FACTS, stated });
  assert.equal(i.domain.state, 'owner');
  assert.match(text(i.domain, 'stated'), /owner holds.*30 November 2026/);
  assert.equal(text(i.domain, 'checked'), '');
  assert.equal(i.hosting.state, 'other');
  assert.equal(i.admins.state, 'other', 'whoever holds the hosting decides who the admins are');
  assert.equal(statement({ holder: 'owner' }), null, 'without a date it doesn’t count');
  assert.equal(statement({ holder: 'me', on: '2026-11-30' }), null);
});

test('the repository is the owner’s only if the checked account is the one written down', () => {
  assert.equal(by({ facts: FACTS, ownerGithub: 'Someone' }).repository.state, 'owner');
  const other = by({ facts: FACTS, ownerGithub: 'the-hospital' });
  assert.equal(other.repository.state, 'other');
  assert.equal(other.credential.state, 'other');
  const moved = by({ facts: { ...FACTS, repository: { ...FACTS.repository, name: 'the-hospital/site', owner: { login: 'the-hospital', type: 'organization' } } }, ownerGithub: 'the-hospital' }).repository;
  assert.equal(moved.state, 'owner');
  assert.ok(moved.says.some((s) => s.alert && /someone\/site, its old address/.test(s.text)));
  const lost = by({ facts: { ...FACTS, repository: { ok: false, status: 404 } }, ownerGithub: 'someone' }).repository;
  assert.equal(lost.state, 'unknown');
});

test('a token near its end is an alert; no end date is said to be unknown', () => {
  const c = by({ facts: FACTS }).credential;
  assert.ok(c.says.some((s) => s.alert && /17 December 2026, in 10 days/.test(s.text)));
  const none = by({ facts: { ...FACTS, credential: { ...FACTS.credential, expires: null } } }).credential;
  assert.match(text(none, 'unknown'), /no end date/);
  const app = by({ facts: { ...FACTS, credential: { kind: 'app', owner: { login: 'someone', type: 'person' }, expires: null } } }).credential;
  assert.match(text(app, 'checked'), /a GitHub App of the GitHub account someone, which has no end date/);
  assert.match(text(by({ facts: { ...FACTS, credential: { ...FACTS.credential, expires: '2026-12-01T00:00:00Z' } } }).credential), /stopped working/);
});

test('settings: the App and the token are each other’s alternative', () => {
  assert.deepEqual(describeSettings(FACTS.settings).map((s) => s.name), ['STUDIO_GOOGLE_CLIENT_ID', 'STUDIO_GOOGLE_CLIENT_SECRET', 'STUDIO_GITHUB_TOKEN']);
  const app = describeSettings({ ...FACTS.settings, STUDIO_GITHUB_TOKEN: 'missing', STUDIO_GITHUB_APP_PRIVATE_KEY: 'unusable' });
  assert.deepEqual(app.map((s) => s.state), ['set', 'set', 'missing', 'unusable']);
});

test('holders.config.js is plain, public data', () => {
  const raw = readFileSync(new URL('../../holders.config.js', import.meta.url), 'utf8');
  assert.doesNotMatch(raw, /^\s*import\b|import\.meta/m);
  assert.doesNotMatch(raw, /\S@\S/, 'no address: the repository is public');
  assert.deepEqual(Object.keys(holders.STATED), ['domain', 'hosting', 'google', 'updates']);
  for (const [k, s] of Object.entries(holders.STATED)) assert.ok(s === null || (statement(s) && Object.keys(s).length === 2), `${k}: null or { holder, on }`);
  assert.ok(holders.OWNER_GITHUB === null || /^[A-Za-z0-9-]{1,39}$/.test(holders.OWNER_GITHUB));
});
