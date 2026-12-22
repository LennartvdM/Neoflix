// The guide at the door (app/components/Setup.jsx): what the server says
// about each step of setting up sign-in (server/setup.js through gate.js),
// what it never says, and the words and links that go with it.
//
//   node --test studio/test/setup.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { createGate } from '../server/gate.js';
import { APP_MAY } from '../server/setup.js';
import { appForm, newSecret, returnAddresses, sayState } from '../core/setupSteps.js';

const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048, privateKeyEncoding: { type: 'pkcs1', format: 'pem' }, publicKeyEncoding: { type: 'spki', format: 'pem' } });
const ALL = {
  STUDIO_GOOGLE_CLIENT_ID: '998877-abc.apps.googleusercontent.com',
  STUDIO_GOOGLE_CLIENT_SECRET: 'google-secret',
  STUDIO_EDITORS: 'Ada <ada@example.com>',
  STUDIO_SESSION_SECRET: 'session-secret-'.repeat(3),
  STUDIO_REPO: 'someone/site',
  STUDIO_GITHUB_APP_ID: '424242',
  STUDIO_GITHUB_APP_PRIVATE_KEY: privateKey,
  SITE_NAME: 'quiet-otter-123',
};
const without = (...keys) => Object.fromEntries(Object.entries(ALL).filter(([k]) => !keys.includes(k)));
const reply = (o, status = 200) => new Response(JSON.stringify(o), { status });

function gateFor(env, { google = () => reply({ error: 'invalid_grant' }, 400), app = () => reply({ id: 1, name: 'The App' }), installation = () => reply({ id: 7, permissions: APP_MAY }), repository = () => reply({ permissions: { push: true } }) } = {}) {
  const asked = [];
  let clock = Date.parse('2026-12-22T09:00:00Z');
  const gate = createGate({
    env,
    now: () => clock,
    fetch: async (url) => {
      const u = new URL(url);
      asked.push(u.pathname);
      if (u.hostname === 'oauth2.googleapis.com') return google();
      if (u.pathname === '/app') return app();
      if (u.pathname.endsWith('/installation')) return installation();
      return repository();
    },
  });
  const read = async () => {
    const res = await gate.handle(new Request('https://example.org/studio-api/google/setup'));
    const text = await res.text();
    return { status: res.status, text, ...JSON.parse(text) };
  };
  return { read, asked, later: (ms) => (clock += ms) };
}
const states = ({ steps }) => Object.fromEntries(Object.entries(steps).map(([k, s]) => [k, s.why || s.state]));

test('a site with nothing filled in: four things to do, and nobody is asked anything', async () => {
  const g = gateFor({});
  const said = await g.read();
  assert.equal(said.enabled, false);
  assert.deepEqual(states(said), { google: 'todo', github: 'todo', admins: 'todo', secret: 'todo' });
  assert.deepEqual(g.asked, []);
});

test('all of it right: done, tried out at Google and GitHub', async () => {
  const g = gateFor(ALL);
  const said = await g.read();
  assert.equal(said.enabled, true);
  assert.deepEqual(states(said), { google: 'done', github: 'done', admins: 'done', secret: 'done' });
  assert.deepEqual(g.asked.sort(), ['/app', '/repos/someone/site/installation', '/token']);
  assert.equal(said.project, null);
});

test('half of a pair, and values that are refused, say which', async () => {
  const say = async (env, answers) => states(await gateFor(env, answers).read());
  assert.equal((await say(without('STUDIO_GOOGLE_CLIENT_SECRET'))).google, 'no-secret');
  assert.equal((await say(without('STUDIO_GOOGLE_CLIENT_ID'))).google, 'no-id');
  assert.equal((await say({ ...ALL, STUDIO_GOOGLE_CLIENT_ID: 'my client' })).google, 'id-form');
  assert.equal((await say(ALL, { google: () => reply({ error: 'invalid_client' }, 401) })).google, 'refused');
  assert.equal((await say(without('STUDIO_GITHUB_APP_ID'))).github, 'no-app-id');
  assert.equal((await say(without('STUDIO_GITHUB_APP_PRIVATE_KEY'))).github, 'no-key');
  assert.equal((await say({ ...ALL, STUDIO_GITHUB_APP_PRIVATE_KEY: 'half a key' })).github, 'key-unreadable');
  assert.equal((await say(ALL, { app: () => reply({ message: 'bad' }, 401) })).github, 'key-refused');
  assert.equal((await say(ALL, { installation: () => reply({ message: 'Not Found' }, 404) })).github, 'not-installed');
  assert.equal((await say({ ...ALL, STUDIO_EDITORS: 'Ada' })).admins, 'no-address');
  assert.equal((await say({ ...ALL, STUDIO_SESSION_SECRET: 'short' })).secret, 'too-short');
});

test('an App that may do too little says what is lacking; one that may do more is fine', async () => {
  const lacking = await gateFor(ALL, { installation: () => reply({ id: 7, permissions: { ...APP_MAY, contents: 'read', checks: undefined } }) }).read();
  assert.deepEqual(lacking.steps.github, { state: 'wrong', why: 'may-not', lacks: ['contents', 'checks'] });
  assert.match(sayState(lacking.steps.github, 'someone/site'), /Contents, Checks/);
  const more = await gateFor(ALL, { installation: () => reply({ id: 7, permissions: { ...APP_MAY, statuses: 'write', actions: 'read' } }) }).read();
  assert.equal(more.steps.github.state, 'done');
});

test('an access token instead of an App is tried out too', async () => {
  const env = { ...without('STUDIO_GITHUB_APP_ID', 'STUDIO_GITHUB_APP_PRIVATE_KEY'), STUDIO_GITHUB_TOKEN: 'github_pat_x' };
  const say = async (repository) => states(await gateFor(env, { repository }).read()).github;
  assert.equal(await say(() => reply({ permissions: { push: true } })), 'done');
  assert.equal(await say(() => reply({ permissions: { push: false } })), 'may-not-write');
  assert.equal(await say(() => reply({}, 401)), 'token-refused');
  assert.equal(await say(() => reply({}, 404)), 'no-repository');
});

test('no answer is not a "wrong"', async () => {
  const down = () => {
    throw new Error('offline');
  };
  const said = states(await gateFor(ALL, { google: down, app: down }).read());
  assert.equal(said.google, 'unsure');
  assert.equal(said.github, 'unsure');
});

test('it says nothing of what is filled in, to anyone', async () => {
  for (const answers of [{}, { google: () => reply({ error: 'invalid_client', error_description: 'client 998877-abc' }, 401), app: () => reply({ message: 'App 424242' }, 401) }]) {
    const { text } = await gateFor(ALL, answers).read();
    for (const [k, value] of Object.entries(ALL)) if (k !== 'SITE_NAME') assert.ok(!text.includes(value), k);
    for (const bit of ['998877', '424242', 'ada', 'Ada', 'example.com', 'someone', 'BEGIN', 'The App']) assert.ok(!text.includes(bit), bit);
  }
});

test('asking again and again doesn’t reach Google and GitHub each time', async () => {
  const g = gateFor(ALL, { installation: () => reply({}, 404) });
  await Promise.all([g.read(), g.read(), g.read()]);
  assert.equal(g.asked.length, 3);
  g.later(21 * 1000);
  await g.read();
  assert.equal(g.asked.length, 6);
});

test('GitHub’s form is filled in with what the server checks for', () => {
  const u = new URL(appForm({ name: 'A Site With Quite A Long Name Studio', studioUrl: 'https://a.example/studio/' }));
  assert.equal(u.origin + u.pathname, 'https://github.com/settings/apps/new');
  assert.ok(u.searchParams.get('name').length <= 34);
  for (const [k, v] of Object.entries(APP_MAY)) assert.equal(u.searchParams.get(k), v, k);
  assert.equal(u.searchParams.get('public'), 'false');
  assert.equal(new URL(appForm({ name: 'S', studioUrl: 'https://a.example/', organisation: 'some-org' })).pathname, '/organizations/some-org/settings/apps/new');
});

test('the addresses Google may send people back to', () => {
  const end = '/studio-api/google/callback';
  assert.deepEqual(returnAddresses('https://a.example', 'https://a.example'), [`https://a.example${end}`]);
  assert.deepEqual(returnAddresses('https://a.example', 'https://www.a.example'), [`https://a.example${end}`]);
  assert.deepEqual(returnAddresses('https://otter.netlify.app', 'https://www.a.example'), [`https://otter.netlify.app${end}`, `https://a.example${end}`]);
});

test('a secret made here is long enough, and never the same', () => {
  assert.ok(newSecret().length >= 48);
  assert.notEqual(newSecret(), newSecret());
});
