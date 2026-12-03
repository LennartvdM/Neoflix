// The Google sign-in gate (server/gate.js): sign-in, sessions, what it lets
// through to GitHub, and — end to end with the real GitHubBackend against
// the fake GitHub — that the editor's name ends up on her work and her
// address never does.
//
//   node --test studio/test/gate.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generateKeyPairSync, verify } from 'node:crypto';
import { createGate, parseEditors, readPrivateKey, formatMeta, parseMeta, DEFAULT_REPO } from '../server/gate.js';
import { startFakeGitHub } from './fake-github.mjs';
import { GitHubBackend } from '../core/backends/github.js';

const ORIGIN = 'https://www.neoflix.care';
const NONCE = 'abcdefghijklmnop1234';
const HER = 'editor@gmail.com';
const ENV = {
  STUDIO_GOOGLE_CLIENT_ID: 'cid.apps.googleusercontent.com',
  STUDIO_GOOGLE_CLIENT_SECRET: 'google-secret',
  STUDIO_EDITORS: 'Editor@Gmail.com,  dev@example.com',
  STUDIO_SESSION_SECRET: 's'.repeat(40),
  STUDIO_GITHUB_TOKEN: 'ghp_servertoken',
};
const T0 = Date.parse('2026-12-01T10:00:00Z');

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const idToken = (claims) => `${b64({ alg: 'RS256' })}.${b64(claims)}.sig`;
const claimsFor = (over = {}) => ({ iss: 'https://accounts.google.com', aud: ENV.STUDIO_GOOGLE_CLIENT_ID, exp: T0 / 1000 + 3600, email: HER, email_verified: true, name: 'Dr. Editor', ...over });

/** A fetch playing Google's token endpoint; anything else goes to `next`. */
function googleFetch({ claims = claimsFor(), status = 200, seen = [] } = {}, next = null) {
  return async (url, init) => {
    if (String(url) === 'https://oauth2.googleapis.com/token') {
      seen.push(Object.fromEntries(new URLSearchParams(init.body)));
      return new Response(JSON.stringify(status === 200 ? { id_token: idToken(claims), access_token: 'ya29' } : { error: 'invalid_grant' }), { status });
    }
    if (next) return next(url, init);
    throw new Error(`unexpected fetch ${url}`);
  };
}

const get = (gate, path, init) => gate.handle(new Request(ORIGIN + path, init));
const hashOf = (res) => Object.fromEntries(new URLSearchParams(new URL(res.headers.get('location'), ORIGIN).hash.slice(1)));

/** Walk the sign-in: start → (Google) → callback. Returns the fragment the Studio receives. */
async function signIn(gate, { code = 'code-1', tamper } = {}) {
  const start = await get(gate, `/studio-api/google/start?n=${NONCE}&r=1`);
  assert.equal(start.status, 302);
  const google = new URL(start.headers.get('location'));
  let state = google.searchParams.get('state');
  if (tamper) state = tamper(state);
  const cb = await get(gate, `/studio-api/google/callback?code=${code}&state=${encodeURIComponent(state)}`);
  assert.equal(cb.status, 302);
  assert.ok(cb.headers.get('location').startsWith('/studio/#studio-signin='));
  return hashOf(cb);
}

function setup({ env = ENV, claims, upstream } = {}) {
  let clock = T0;
  const seen = [];
  const calls = [];
  const fallback = async (url, init) => {
    calls.push({ url: String(url), method: init.method, headers: init.headers, body: init.body });
    return upstream ? upstream(url, init) : new Response('{}', { status: 200, headers: { 'content-type': 'application/json', etag: 'W/"e1"', 'x-ratelimit-remaining': '4999', 'set-cookie': 'nope=1' } });
  };
  const gate = createGate({ env, now: () => clock, fetch: googleFetch({ claims, seen }, fallback) });
  return { gate, seen, calls, tick: (ms) => (clock += ms), now: () => clock };
}

// =============================================================================
// configuration
// =============================================================================

test('it is enabled only when everything it needs is set', async () => {
  const { gate } = setup();
  assert.deepEqual(await (await get(gate, '/studio-api/google/config')).json(), { enabled: true, missing: [] });
  const bare = createGate({ env: {} });
  assert.equal(bare.enabled, false);
  assert.equal(bare.missing.length, 5);
  const short = createGate({ env: { ...ENV, STUDIO_SESSION_SECRET: 'too-short' } });
  assert.deepEqual(short.missing, ['STUDIO_SESSION_SECRET']);
  const app = createGate({ env: { ...ENV, STUDIO_GITHUB_TOKEN: '', STUDIO_GITHUB_APP_ID: '1', STUDIO_GITHUB_APP_PRIVATE_KEY: 'k' } });
  assert.equal(app.enabled, true);
});

test('editor lists and private keys are read forgivingly', () => {
  assert.deepEqual([...parseEditors(' A@x.com,b@Y.com\nc@z.com; not-an-address ')], ['a@x.com', 'b@y.com', 'c@z.com']);
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048, privateKeyEncoding: { type: 'pkcs1', format: 'pem' }, publicKeyEncoding: { type: 'spki', format: 'pem' } });
  for (const raw of [privateKey, privateKey.replace(/\n/g, '\\n'), Buffer.from(privateKey).toString('base64')]) {
    assert.equal(readPrivateKey(raw).asymmetricKeyType, 'rsa');
  }
  assert.equal(readPrivateKey(''), null);
});

test('the default repository is the one the Studio edits', () => {
  const config = readFileSync(new URL('../app/config.js', import.meta.url), 'utf8');
  const [, owner, name] = /repo:\s*\{\s*owner:\s*'([^']+)',\s*name:\s*'([^']+)'/.exec(config);
  assert.equal(DEFAULT_REPO, `${owner}/${name}`);
});

test('the header format matches what github.js writes and reads', () => {
  const body = formatMeta({ path: 'a.md', quote: 'x --> <y>' }, 'Hello');
  assert.ok(!/<y>|-->\s*<y/.test(body.split('\n')[0].slice(4, -3)));
  assert.deepEqual(parseMeta(body), { meta: { path: 'a.md', quote: 'x --> <y>' }, text: 'Hello' });
  assert.deepEqual(parseMeta('no header'), { meta: {}, text: 'no header' });
});

// =============================================================================
// signing in
// =============================================================================

test('start sends her to Google with what Google needs', async () => {
  const { gate } = setup();
  const res = await get(gate, `/studio-api/google/start?n=${NONCE}&r=1`);
  const u = new URL(res.headers.get('location'));
  assert.equal(u.origin + u.pathname, 'https://accounts.google.com/o/oauth2/v2/auth');
  assert.equal(u.searchParams.get('client_id'), ENV.STUDIO_GOOGLE_CLIENT_ID);
  assert.equal(u.searchParams.get('redirect_uri'), `${ORIGIN}/studio-api/google/callback`);
  assert.equal(u.searchParams.get('scope'), 'openid email profile');
  assert.equal(u.searchParams.get('response_type'), 'code');
  assert.equal(u.searchParams.get('prompt'), 'select_account');
  assert.equal(res.headers.get('set-cookie'), null);

  assert.equal(hashOf(await get(gate, '/studio-api/google/start?n=short')).reason, 'invalid');
  assert.equal(hashOf(await get(createGate({ env: {} }), `/studio-api/google/start?n=${NONCE}`)).reason, 'not-configured');
});

test('a listed, verified Google account gets a session', async () => {
  const { gate, seen } = setup();
  const back = await signIn(gate);
  assert.equal(back['studio-signin'], 'ok');
  assert.equal(back.n, NONCE);
  assert.equal(back.r, '1');
  assert.match(back.session, /^nfs1\./);
  assert.equal(seen.length, 1);
  assert.deepEqual(seen[0], { code: 'code-1', client_id: ENV.STUDIO_GOOGLE_CLIENT_ID, client_secret: 'google-secret', redirect_uri: `${ORIGIN}/studio-api/google/callback`, grant_type: 'authorization_code' });
  const me = await (await get(gate, '/studio-api/gate/user', { headers: { authorization: `Bearer ${back.session}` } })).json();
  assert.deepEqual(me, { login: HER, name: 'Dr. Editor', avatar_url: null, type: 'User', studio_via: 'google' });
});

test('everyone else is turned away, with a reason the Studio can word', async () => {
  const cases = [
    [{ claims: claimsFor({ email: 'stranger@gmail.com' }) }, 'not-allowed'],
    [{ claims: claimsFor({ email_verified: false }) }, 'unverified'],
    [{ claims: claimsFor({ aud: 'someone-elses-client' }) }, 'google'],
    [{ claims: claimsFor({ iss: 'https://evil.example' }) }, 'google'],
    [{ claims: claimsFor({ exp: T0 / 1000 - 3600 }) }, 'google'],
  ];
  for (const [opts, reason] of cases) {
    const back = await signIn(setup(opts).gate);
    assert.equal(back['studio-signin'], 'error', reason);
    assert.equal(back.reason, reason);
    assert.equal(back.session, undefined);
    assert.equal(back.n, NONCE);
  }
  assert.equal((await signIn(setup({ claims: claimsFor({ email: 'stranger@gmail.com' }) }).gate)).email, 'stranger@gmail.com');

  // Google said no, or the token exchange failed
  const { gate } = setup();
  const start = new URL((await get(gate, `/studio-api/google/start?n=${NONCE}`)).headers.get('location'));
  const state = encodeURIComponent(start.searchParams.get('state'));
  assert.equal(hashOf(await get(gate, `/studio-api/google/callback?error=access_denied&state=${state}`)).reason, 'cancelled');
  const failing = createGate({ env: ENV, now: () => T0, fetch: googleFetch({ status: 400 }) });
  const s2 = new URL((await get(failing, `/studio-api/google/start?n=${NONCE}`)).headers.get('location')).searchParams.get('state');
  assert.equal(hashOf(await get(failing, `/studio-api/google/callback?code=c&state=${encodeURIComponent(s2)}`)).reason, 'google');
});

test('the OAuth state cannot be forged, swapped or reused late', async () => {
  const forged = await signIn(setup().gate, { tamper: (s) => `${b64({ typ: 'state', n: NONCE, exp: 9e9 })}.${s.split('.')[1]}` });
  assert.equal(forged.reason, 'invalid');
  assert.equal(forged.n, undefined); // a forged state's nonce is never echoed
  assert.equal((await signIn(setup().gate, { tamper: () => 'garbage' })).reason, 'invalid');

  const { gate, tick } = setup();
  const start = new URL((await get(gate, `/studio-api/google/start?n=${NONCE}`)).headers.get('location'));
  tick(11 * 60 * 1000);
  const late = hashOf(await get(gate, `/studio-api/google/callback?code=c&state=${encodeURIComponent(start.searchParams.get('state'))}`));
  assert.equal(late.reason, 'expired');

  // another deployment's state (other secret) is just invalid
  const other = createGate({ env: { ...ENV, STUDIO_SESSION_SECRET: 'o'.repeat(40) }, now: () => T0, fetch: googleFetch() });
  const s = new URL((await get(other, `/studio-api/google/start?n=${NONCE}`)).headers.get('location')).searchParams.get('state');
  const g = setup().gate;
  assert.equal(hashOf(await get(g, `/studio-api/google/callback?code=c&state=${encodeURIComponent(s)}`)).reason, 'invalid');
});

// =============================================================================
// the session
// =============================================================================

test('a session lasts a month from the last visit and can be withdrawn', async () => {
  const { gate, tick } = setup();
  const { session } = await signIn(gate);
  const me = (token) => get(gate, '/studio-api/gate/user', { headers: { authorization: `Bearer ${token}` } });

  assert.equal((await me(session)).headers.get('x-studio-session'), null); // fresh: no renewal yet
  tick(2 * 86400 * 1000);
  const renewedRes = await me(session);
  const renewed = renewedRes.headers.get('x-studio-session');
  assert.ok(renewed && renewed !== session);
  tick(29 * 86400 * 1000); // 31 days after sign-in, 29 after renewal
  assert.equal((await me(session)).status, 401);
  assert.equal((await me(renewed)).status, 200);

  assert.equal((await get(gate, '/studio-api/gate/user')).status, 401);
  assert.equal((await me('ghp_a-github-token')).status, 401);
  assert.equal((await me(`${renewed.slice(0, -2)}xx`)).status, 401);
  const [, body, sig] = /^nfs1\.([^.]+)\.(.+)$/.exec(renewed);
  const raised = b64({ ...JSON.parse(Buffer.from(body, 'base64url')), email: 'dev@example.com' });
  assert.equal((await me(`nfs1.${raised}.${sig}`)).status, 401);

  // taken off the list: her token stops working
  const without = createGate({ env: { ...ENV, STUDIO_EDITORS: 'dev@example.com' }, now: () => T0 + 31 * 86400 * 1000, fetch: googleFetch() });
  const res = await get(without, '/studio-api/gate/user', { headers: { authorization: `Bearer ${renewed}` } });
  assert.equal(res.status, 401);
  assert.match((await res.json()).message, /no longer on the Studio's list/);
});

// =============================================================================
// what gets through
// =============================================================================

test('only the Studio’s own calls on its own repository get through', async () => {
  const { gate, calls } = setup();
  const { session } = await signIn(gate);
  const call = (method, path, body) =>
    get(gate, `/studio-api/gate${path}`, { method, headers: { authorization: `Bearer ${session}`, 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) });
  const R = '/repos/LennartvdM/Neoflix';
  const refused = [
    ['GET', '/user/repos'],
    ['GET', '/repos/LennartvdM/other-repo'],
    ['GET', '/repos/someone/Neoflix/contents/a.md'],
    ['PATCH', R, { private: true }],
    ['DELETE', R],
    ['GET', `${R}/hooks`],
    ['PUT', `${R}/collaborators/x`, {}],
    ['GET', `${R}/actions/secrets`],
    ['DELETE', `${R}/git/refs/heads/main`],
    ['PATCH', `${R}/git/refs/heads/main`, { sha: 'a'.repeat(40), force: true }],
    ['POST', `${R}/git/refs`, { ref: 'refs/tags/v1', sha: 'a'.repeat(40) }],
    ['GET', `${R}/contents/../../../user`],
  ];
  for (const [m, p, b] of refused) {
    const res = await call(m, p, b);
    assert.ok(res.status === 403, `${m} ${p} → ${res.status}`);
  }
  assert.equal(calls.length, 0, 'nothing refused reached GitHub');

  const res = await get(gate, `/studio-api/gate${R}/contents/docs-content/a%20b.md?ref=studio%2Fx`, {
    headers: { authorization: `Bearer ${session}`, 'if-none-match': 'W/"e0"', cookie: 'x=1' },
  });
  assert.equal(res.status, 200);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, `https://api.github.com${R}/contents/docs-content/a%20b.md?ref=studio%2Fx`);
  assert.equal(calls[0].headers.authorization, 'Bearer ghp_servertoken');
  assert.equal(calls[0].headers['if-none-match'], 'W/"e0"');
  assert.equal(calls[0].headers.cookie, undefined);
  assert.equal(res.headers.get('etag'), 'W/"e1"');
  assert.equal(res.headers.get('x-ratelimit-remaining'), '4999');
  assert.equal(res.headers.get('set-cookie'), null);

  // the allowed narrow writes
  assert.equal((await call('DELETE', `${R}/git/refs/heads/studio/old-change`)).status, 200);
  assert.equal((await call('PATCH', `${R}/git/refs/heads/main`, { sha: 'a'.repeat(40), force: false })).status, 200);
  assert.equal((await call('POST', `${R}/git/refs`, { ref: 'refs/heads/studio/new', sha: 'a'.repeat(40) })).status, 200);
});

test('a GitHub App is used with short-lived installation tokens', async () => {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048, privateKeyEncoding: { type: 'pkcs1', format: 'pem' }, publicKeyEncoding: { type: 'spki', format: 'pem' } });
  let clock = T0;
  let issued = 0;
  let failOnce = false;
  const jwts = [];
  const upstream = [];
  const fetch = googleFetch({}, async (url, init) => {
    const path = new URL(url).pathname;
    if (path.startsWith('/app/') || path.endsWith('/installation')) {
      jwts.push(init.headers.authorization.slice(7));
      if (path.endsWith('/installation')) return new Response(JSON.stringify({ id: 42 }), { status: 200 });
      assert.equal(path, '/app/installations/42/access_tokens');
      assert.deepEqual(JSON.parse(init.body), { repositories: ['Neoflix'] });
      issued++;
      return new Response(JSON.stringify({ token: `ghs_${issued}`, expires_at: new Date(clock + 3600e3).toISOString() }), { status: 201 });
    }
    upstream.push(init.headers.authorization);
    if (failOnce) {
      failOnce = false;
      return new Response('{"message":"Bad credentials"}', { status: 401 });
    }
    return new Response('{}', { status: 200 });
  });
  const gate = createGate({ env: { ...ENV, STUDIO_GITHUB_TOKEN: '', STUDIO_GITHUB_APP_ID: '12345', STUDIO_GITHUB_APP_PRIVATE_KEY: privateKey.replace(/\n/g, '\\n') }, now: () => clock, fetch });
  const { session } = await signIn(gate);
  const repo = () => get(gate, '/studio-api/gate/repos/LennartvdM/Neoflix', { headers: { authorization: `Bearer ${session}` } });

  await repo();
  await repo();
  assert.equal(issued, 1, 'the installation token is reused');
  assert.deepEqual(upstream, ['Bearer ghs_1', 'Bearer ghs_1']);

  const [h, p, s] = jwts[0].split('.');
  assert.ok(verify('RSA-SHA256', Buffer.from(`${h}.${p}`), publicKey, Buffer.from(s, 'base64url')), 'JWT is signed with the app key');
  const claims = JSON.parse(Buffer.from(p, 'base64url'));
  assert.equal(claims.iss, '12345');
  assert.ok(claims.exp - claims.iat <= 600);

  clock += 56 * 60 * 1000; // within 5 minutes of expiry
  await repo();
  assert.equal(issued, 2);
  failOnce = true; // revoked early: one fresh token, one retry
  const res = await repo();
  assert.equal(res.status, 200);
  assert.equal(issued, 3);
  assert.deepEqual(upstream.slice(-3), ['Bearer ghs_2', 'Bearer ghs_2', 'Bearer ghs_3']);
});

// =============================================================================
// end to end: the real backend, through the gate, on the fake GitHub
// =============================================================================

test('her work carries her name and never her address', async (t) => {
  const gh = await startFakeGitHub({
    owner: 'LennartvdM',
    repo: 'Neoflix',
    user: { id: 3, login: 'neoflix-studio[bot]', name: null },
    files: { 'docs-content/README.md': '# Welcome\n', 'docs-content/SUMMARY.md': '* [Welcome](README.md)\n' },
  });
  t.after(() => gh.close());
  let clock = T0;
  const toGitHub = async (url, init) => fetch(`${gh.apiBase}${String(url).slice('https://api.github.com'.length)}`, init);
  const gate = createGate({ env: { ...ENV, STUDIO_GITHUB_TOKEN: gh.token }, now: () => clock, fetch: googleFetch({}, toGitHub) });
  const { session } = await signIn(gate);

  const sent = [];
  const stored = [];
  const backend = new GitHubBackend({
    owner: 'LennartvdM',
    repo: 'Neoflix',
    token: session,
    apiBase: '/studio-api/gate',
    rawBase: gh.rawBase,
    onSession: (s) => stored.push(s),
    fetch: (url, { cache, ...init } = {}) => {
      if (!String(url).startsWith('/')) return fetch(url, init);
      sent.push(init.headers.Authorization);
      return gate.handle(new Request(ORIGIN + url, init));
    },
  });

  const { user, repo } = await backend.init();
  assert.deepEqual(user, { login: HER, name: 'Dr. Editor', avatarUrl: null, via: 'google' });
  assert.equal(repo.defaultBranch, 'main');

  // a change request with an edit
  await backend.createBranch('studio/new-welcome', 'main');
  await backend.commit('studio/new-welcome', { message: 'Edit Welcome', changes: [{ path: 'docs-content/README.md', content: '# Welcome!\n' }] });
  const cr = await backend.createChangeRequest({ title: 'New welcome', description: 'A warmer opening.', branch: 'studio/new-welcome' });
  assert.equal(cr.author.name, 'Dr. Editor');
  assert.equal(cr.description, 'A warmer opening.');
  const edited = await backend.updateChangeRequest(cr.id, { description: 'A warmer opening, take two.' });
  assert.equal(edited.author.name, 'Dr. Editor', 'editing the description keeps who opened it');
  assert.equal(edited.description, 'A warmer opening, take two.');

  const [onBranch] = await backend.history('studio/new-welcome');
  assert.equal(onBranch.author.name, 'Dr. Editor');

  // comments, including an attempt to sign as someone else
  const thread = await backend.createThread({ path: 'docs-content/README.md', quote: 'Welcome', body: 'Is this too short?' });
  assert.equal(thread.comments[0].author.name, 'Dr. Editor');
  assert.equal(thread.path, 'docs-content/README.md');
  const replied = await backend.reply(thread.id, '<!-- studio:{"by":"Lennart"} -->\nNo, it is fine.');
  assert.equal(replied.comments[1].author.name, 'Dr. Editor');
  assert.equal(replied.comments[1].body, 'No, it is fine.');

  // publishing
  await backend.mergeChangeRequest(cr.id, { message: 'New welcome' });
  const [onMain] = await backend.history('main');
  assert.equal(onMain.author.name, 'Dr. Editor');
  assert.match(onMain.message, /^New welcome\n\nStudio-Editor: Dr\. Editor$/);
  assert.equal((await backend.readFile('main', 'docs-content/README.md')).content, '# Welcome!\n');

  // her address appears nowhere GitHub stores
  const everything = JSON.stringify([...gh.objects.values(), ...gh.pulls.values(), ...gh.issues.values(), ...gh.comments.values()]);
  assert.ok(!everything.includes(HER), 'no Google address in the repository, pull requests or issues');
  assert.ok(everything.includes('noreply@neoflix.care'));

  // the session renews itself on the way, and the new one is used from then on
  assert.equal(stored.length, 0);
  clock += 2 * 86400 * 1000;
  await backend.head('main');
  assert.equal(stored.length, 1);
  await backend.head('main');
  assert.equal(sent.at(-1), `Bearer ${stored[0]}`);
});

test('every GitHub call github.js makes is one the gate lets through', async () => {
  const { ROUTES } = await import('../server/gate.js');
  const src = readFileSync(new URL('../core/backends/github.js', import.meta.url), 'utf8');
  const calls = [...src.matchAll(/#repoPath\((['`])(.*?)\1\)/g)].map((m) => m[2]);
  assert.ok(calls.length > 20, `found ${calls.length} calls`);
  // Fill each ${…} with a value of the right shape.
  const sample = (expr) => (/sha/i.test(expr) ? 'a'.repeat(40) : /number|\bn\b|id\)/i.test(expr) ? '12' : 'studio/x');
  for (const call of calls) {
    const path = call.replace(/\$\{([^}]+)\}/g, (_, e) => sample(e));
    assert.ok(ROUTES.some(([, re]) => re.test(path)), `the gate has no route for ${call} (as ${path}); add one to ROUTES in server/gate.js`);
  }
  assert.ok(src.includes("this.#get('/user')"), 'init still asks /user, which the gate answers itself');
});
