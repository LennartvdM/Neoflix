// scripts/moving-out.mjs, the check that goes with MOVING-OUT.md, on a
// made-up site: what it may call done, and what it must leave open.
//
//   node --test studio/test/moving-out.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inspect, report, repoOfRemote, standsAlone, STEPS, verdict } from '../../scripts/moving-out.mjs';

const SITE = { SITE_URL: 'https://example.org', SITE_HOST: 'example.org', REPO: { owner: 'the-hospital', name: 'site' } };
const NOW = Date.parse('2026-12-22T00:00:00Z');
const OWNER = { OWNER_GITHUB: 'the-hospital', STATED: { hosting: { holder: 'owner', on: '2026-12-01' } } };

function web({ repo = { full_name: 'the-hospital/site', owner: { login: 'the-hospital' } }, enabled = true, ends = '2027-12-01T00:00:00Z', mx = '10 mx.example.net.', people = null } = {}) {
  const asked = [];
  const j = (o, status = 200) => new Response(JSON.stringify(o), { status });
  const fetch = async (url, init = {}) => {
    asked.push([url, init.headers || {}]);
    if (url.includes('/users/')) return url.endsWith('the-hospital') ? j({ login: 'the-hospital', type: 'Organization' }) : j({}, 404);
    if (url.includes('/collaborators')) return people ? j(people.map((login) => ({ login }))) : j({}, 403);
    if (url.includes('api.github.com/repos/')) return repo ? j(repo) : j({}, 404);
    if (url.includes('google/config')) return j({ enabled, missing: enabled ? [] : ['STUDIO_EDITORS'] });
    if (url.includes('rdap')) return j({ entities: [{ roles: ['registrar'], vcardArray: ['vcard', [['fn', {}, 'text', 'Some Registrar']]] }], events: [{ eventAction: 'expiration', eventDate: ends }] });
    if (url.includes('type=NS')) return j({ Answer: [{ type: 2, data: 'dns1.p01.nsone.net.' }] });
    if (url.includes('type=MX')) return j({ Answer: [{ type: 15, data: mx }] });
    return new Response('<html>', { headers: { server: 'Netlify' } });
  };
  return { fetch, asked };
}

const gitSays = (o = {}) => (...a) => ({ 'rev-parse --is-shallow-repository': 'false', 'rev-list --count HEAD': '12', 'remote get-url origin': 'https://github.com/the-hospital/site.git', ...o })[a.join(' ')] ?? '';

async function look({ holders = OWNER, git = gitSays(), root = '/nowhere', token = null, offline = false, ...w } = {}) {
  const { fetch, asked } = web(w);
  const steps = await inspect({ root, site: SITE, holders, fetch: offline ? null : fetch, token, git, now: NOW });
  return { by: Object.fromEntries(steps.map((s) => [s.id, s])), steps, asked };
}
const said = (s) => s.lines.map((l) => l.text).join('\n');

test('the steps are the guide’s, in the guide’s order', () => {
  const guide = readFileSync(new URL('../../../MOVING-OUT.md', import.meta.url), 'utf8');
  const heads = [...guide.matchAll(/^## (\d+)\. (.+)$/gm)].map((m) => [Number(m[1]), m[2]]);
  assert.deepEqual(heads, STEPS.map(([, title], i) => [i + 1, title]));
  for (const part of guide.split(/^## \d+\. /m).slice(1)) assert.match(part, /\*Step back:\*/, `${part.split('\n')[0]} says how to step back`);
});

test('a site in its owner’s hands: the repository is done, what can’t be seen stays open', async () => {
  const { by, steps } = await look();
  assert.equal(by.repository.state, 'done');
  assert.equal(by.hosting.state, 'cannot', 'a statement never makes a step done');
  assert.match(said(by.hosting), /holders\.config\.js says the owner does, written down on 2026-12-01/);
  assert.match(said(by.hosting), /transfer it as well/);
  assert.match(said(by.domain), /Some Registrar/);
  assert.match(said(by.domain), /mx\.example\.net/);
  assert.doesNotMatch(said((await look({ mx: '0 .' })).by.domain), /Mail/, 'a domain that says it has no mail');
  assert.match(report(steps), /8\. The repository: done/);
});

test('still with someone else, moved but not renamed here, or not written down', async () => {
  const theirs = { full_name: 'dev/site', owner: { login: 'dev' } };
  const { by } = await look({ repo: theirs });
  assert.equal(by.repository.state, 'todo');
  assert.match(said(by.repository), /still belongs to dev, not to the-hospital/);
  assert.match(said(by.repository), /it is now dev\/site/);
  const blank = await look({ holders: { OWNER_GITHUB: null, STATED: {} } });
  assert.equal(blank.by.accounts.state, 'todo');
  assert.equal(blank.by.repository.state, 'cannot');
  const typo = await look({ holders: { ...OWNER, OWNER_GITHUB: 'no-such' } });
  assert.match(said(typo.by.accounts), /knows no account called no-such/);
  const gone = await look({ repo: null });
  assert.equal(gone.by.repository.state, 'cannot', 'without a token a private repository looks the same as none');
});

test('trouble is named: sign-in incomplete, a domain about to lapse, half a history', async () => {
  const { by } = await look({ enabled: false, ends: '2027-01-05T00:00:00Z', git: gitSays({ 'rev-parse --is-shallow-repository': 'true', 'remote get-url origin': 'git@github.com:dev/site.git' }) });
  assert.equal(by.google.state, 'todo');
  assert.match(said(by.google), /STUDIO_EDITORS/);
  assert.equal(by.domain.state, 'todo');
  assert.equal(by.copy.state, 'todo');
  assert.match(said(by.repository), /still points at dev\/site/);
});

test('a GitHub token goes to GitHub only, and shows who can get in', async () => {
  const { by, asked } = await look({ token: 'ghp_x', people: ['the-hospital', 'dev'] });
  assert.match(said(by.access), /can get into the repository: dev/);
  assert.ok(asked.some(([, h]) => h.authorization));
  for (const [url, h] of asked) if (h.authorization) assert.match(url, /^https:\/\/api\.github\.com\//);
});

test('offline it asks nobody', async () => {
  const { asked, by } = await look({ offline: true });
  assert.equal(asked.length, 0);
  assert.equal(by.domain.state, 'cannot');
  assert.equal(by.repository.state, 'cannot');
});

test('standing alone: a private package or another repository is seen', () => {
  const root = mkdtempSync(join(tmpdir(), 'moving-out-'));
  try {
    mkdirSync(join(root, 'website'));
    mkdirSync(join(root, '.github/workflows'), { recursive: true });
    const lock = (url) => writeFileSync(join(root, 'website/package-lock.json'), JSON.stringify({ packages: { '': {}, 'node_modules/a': { resolved: 'https://registry.npmjs.org/a.tgz' }, 'node_modules/@dev/b': { resolved: url } } }));
    writeFileSync(join(root, 'netlify.toml'), '');
    lock('git+ssh://git@github.com/dev/b.git');
    writeFileSync(join(root, '.gitmodules'), '');
    writeFileSync(join(root, '.github/workflows/x.yml'), 'k: ${{ secrets.DEV_KEY }} ${{ secrets.GITHUB_TOKEN }}');
    const bad = standsAlone(root);
    assert.deepEqual(bad.filter(([is]) => is === 'todo').length, 2);
    assert.match(JSON.stringify(bad), /@dev\/b/);
    assert.match(JSON.stringify(bad), /secrets \(DEV_KEY\)/);
    lock('https://registry.npmjs.org/b.tgz');
    rmSync(join(root, '.gitmodules'));
    assert.equal(standsAlone(root).filter(([is]) => is === 'todo').length, 0);
  } finally {
    rmSync(root, { recursive: true });
  }
});

test('small parts', () => {
  assert.equal(repoOfRemote('git@github.com:a/b.c.git'), 'a/b.c');
  assert.equal(repoOfRemote('https://x@github.com/a/b/'), 'a/b');
  assert.equal(repoOfRemote('/local/path'), null);
  assert.equal(verdict([{ is: 'note' }]), 'cannot', 'nothing seen is not done');
  assert.equal(verdict([{ is: 'done' }, { is: 'cannot' }, { is: 'todo' }]), 'todo');
});
