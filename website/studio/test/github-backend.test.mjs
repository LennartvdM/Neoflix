/**
 * github-backend.test.mjs — GitHubBackend and the device-flow sign-in,
 * end to end against fake-github.mjs (an in-process GitHub).
 *
 *   cd website && node --test studio/test/github-backend.test.mjs
 *
 * Each test starts its own fake, so tests can't leak state into each other.
 * What this can NOT prove — the real GitHub/Netlify edge cases — is listed in
 * the header of core/backends/github.js and in fake-github.mjs.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { startFakeGitHub } from './fake-github.mjs';
import { GitHubBackend } from '../core/backends/github.js';
import { startDeviceFlow, pollDeviceFlow, saveToken, loadToken, clearToken } from '../core/backends/githubAuth.js';
import { StudioError, branchForTitle } from '../core/backends/contract.js';

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0xff, 0xfe]);
const FILES = {
  'README.md': '# Neoflix\n',
  'docs-content/SUMMARY.md': '# Table of contents\n\n* [Welcome](README.md)\n',
  'docs-content/README.md': '# Welcome\n',
  'docs-content/welcome/quick-start/faqs.md': 'Vragen — antwoorden\n',
  'docs-content-old/stale.md': 'shares a name prefix, not a directory\n',
  'public/previews/logo.png': PNG,
};

async function setup(t, opts = {}) {
  const gh = await startFakeGitHub({ files: FILES, ...opts });
  t.after(() => gh.close());
  const backend = new GitHubBackend({ owner: gh.owner, repo: gh.repo, token: gh.token, apiBase: gh.apiBase, rawBase: gh.rawBase });
  return { gh, backend };
}

/** A direct API call, for arranging state the backend itself never creates. */
async function api(gh, method, path, body) {
  const res = await fetch(gh.apiBase + path, {
    method,
    headers: { Authorization: `Bearer ${gh.token}`, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  return res.status === 204 ? null : res.json();
}

async function rejectsWith(promise, code, pattern) {
  let caught;
  await assert.rejects(promise, (err) => {
    caught = err;
    assert.ok(err instanceof StudioError, `expected a StudioError, got ${err?.stack || err}`);
    assert.equal(err.code, code, `expected '${code}', got '${err.code}': ${err.message}`);
    if (pattern) assert.match(err.message, pattern);
    return true;
  });
  return caught;
}

const gitBlobSha = (text) => {
  const buf = Buffer.from(text);
  return createHash('sha1').update(Buffer.concat([Buffer.from(`blob ${buf.length}\0`), buf])).digest('hex');
};
const byPath = (a, b) => (a.path < b.path ? -1 : 1);

// =============================================================================
// init
// =============================================================================

test('init reports the user and the repo, with the headers GitHub expects', async (t) => {
  const gh = await startFakeGitHub({ files: FILES });
  t.after(() => gh.close());
  const sent = [];
  const backend = new GitHubBackend({
    owner: gh.owner,
    repo: gh.repo,
    token: gh.token,
    apiBase: gh.apiBase,
    rawBase: gh.rawBase,
    fetch: (url, init) => (sent.push({ url, init }), fetch(url, init)),
  });

  assert.deepEqual(await backend.init(), {
    user: { login: 'owner', name: 'Site Owner', avatarUrl: 'https://avatars.example/u/1', via: 'github', role: null, publishes: true },
    repo: { owner: 'neoflix', name: 'site', defaultBranch: 'main', htmlUrl: 'https://github.com/neoflix/site' },
  });
  assert.deepEqual(sent.map((s) => s.url).sort(), [`${gh.apiBase}/repos/neoflix/site`, `${gh.apiBase}/user`]);
  for (const { init } of sent) {
    assert.equal(init.headers.Authorization, `Bearer ${gh.token}`);
    assert.equal(init.headers.Accept, 'application/vnd.github+json');
    assert.equal(init.headers['X-GitHub-Api-Version'], '2022-11-28');
  }
});

test('init remembers the default branch: change requests target it without asking again', async (t) => {
  const { gh, backend } = await setup(t, { defaultBranch: 'live' });
  await backend.init();
  gh.clearLog();
  await backend.createBranch('studio/x-0001', 'live');
  await backend.commit('studio/x-0001', { message: 'edit', changes: [{ path: 'README.md', content: 'x\n' }] });
  await backend.createChangeRequest({ title: 'X', branch: 'studio/x-0001' });
  assert.equal(gh.pulls.get(1).base, 'live');
  assert.ok(!gh.log.some((e) => e.method === 'GET' && e.path === '/repos/neoflix/site'), 'no second repo lookup');
});

// =============================================================================
// files
// =============================================================================

test('listTree lists every blob, or those under a directory prefix', async (t) => {
  const { backend } = await setup(t);
  const all = await backend.listTree('main');
  assert.deepEqual(all.map((f) => f.path).sort(), Object.keys(FILES).sort());

  const readme = all.find((f) => f.path === 'README.md');
  assert.deepEqual(readme, { path: 'README.md', sha: gitBlobSha('# Neoflix\n'), size: 10 }); // real git blob ids
  assert.equal(all.find((f) => f.path === 'public/previews/logo.png').size, PNG.length);

  const docs = ['docs-content/README.md', 'docs-content/SUMMARY.md', 'docs-content/welcome/quick-start/faqs.md'];
  assert.deepEqual((await backend.listTree('main', 'docs-content')).map((f) => f.path).sort(), docs);
  assert.deepEqual((await backend.listTree('main', 'docs-content/')).map((f) => f.path).sort(), docs);
  assert.deepEqual(await backend.listTree('main', 'nowhere'), []);
});

test('listTree walks level by level when GitHub truncates the recursive listing', async (t) => {
  const { gh, backend } = await setup(t);
  const full = (await backend.listTree('main')).sort(byPath);
  gh.truncateTrees = true;
  assert.deepEqual((await backend.listTree('main')).sort(byPath), full);
  gh.clearLog();
  const docs = await backend.listTree('main', 'docs-content/welcome');
  assert.deepEqual(docs.map((f) => f.path), ['docs-content/welcome/quick-start/faqs.md']);
  // it descended only into directories on the way to the prefix, never into public/
  const root = gh.objects.get(gh.head('main')).tree;
  const publicTree = gh.lookup(root, 'public').sha;
  assert.ok(gh.log.some((e) => e.path.includes(`/git/trees/${gh.lookup(root, 'docs-content').sha}`)));
  assert.ok(!gh.log.some((e) => e.path.includes(`/git/trees/${publicTree}`)));
});

test('readFile decodes UTF-8, readBinary returns exact bytes, missing files are null', async (t) => {
  const { gh, backend } = await setup(t);
  const faq = await backend.readFile('main', 'docs-content/welcome/quick-start/faqs.md');
  assert.deepEqual(faq, { content: 'Vragen — antwoorden\n', sha: gitBlobSha('Vragen — antwoorden\n') });

  const logo = await backend.readBinary('main', 'public/previews/logo.png');
  assert.doesNotMatch(logo.base64, /\s/, 'GitHub wraps base64 at 60 columns; the backend unwraps it');
  assert.deepEqual(Buffer.from(logo.base64, 'base64'), PNG);

  assert.equal(await backend.readFile('main', 'docs-content/missing.md'), null);
  assert.equal(await backend.readBinary('main', 'missing.png'), null);
  await rejectsWith(backend.readFile('main', 'docs-content'), 'invalid', /directory/);

  // a branch name with a slash, and a file only on that branch
  await backend.createBranch('studio/draft-ab12', 'main');
  gh.commitFiles('studio/draft-ab12', { 'docs-content/only-here.md': 'hier\n' });
  assert.equal((await backend.readFile('studio/draft-ab12', 'docs-content/only-here.md')).content, 'hier\n');
  assert.equal(await backend.readFile('main', 'docs-content/only-here.md'), null);
});

test('files too big for the contents API are fetched through git/blobs', async (t) => {
  const { gh, backend } = await setup(t);
  gh.contentsLimit = 4; // pretend everything over 4 bytes is "over 1 MB"
  gh.clearLog();
  assert.equal((await backend.readFile('main', 'docs-content/README.md')).content, '# Welcome\n');
  assert.deepEqual(Buffer.from((await backend.readBinary('main', 'public/previews/logo.png')).base64, 'base64'), PNG);
  assert.equal(gh.log.filter((e) => e.path.includes('/git/blobs/')).length, 2);
});

test('rawUrl addresses the branch as refs/heads/<branch> and encodes each path segment; the URL serves the bytes', async (t) => {
  const { gh, backend } = await setup(t);
  assert.equal(
    backend.rawUrl('studio/new-page-ab12', 'public/previews/a b#1.png'),
    `${gh.rawBase}/neoflix/site/refs/heads/studio/new-page-ab12/public/previews/a%20b%231.png`,
  );
  const dflt = new GitHubBackend({ owner: 'neoflix', repo: 'site', token: 'x' });
  assert.equal(dflt.rawUrl('main', 'a/b.md'), '/studio-api/raw/neoflix/site/refs/heads/main/a/b.md');

  await backend.createBranch('studio/img-0001', 'main');
  const res = await fetch(backend.rawUrl('studio/img-0001', 'public/previews/logo.png'));
  assert.equal(res.status, 200);
  assert.deepEqual(Buffer.from(await res.arrayBuffer()), PNG);
});

// =============================================================================
// commits
// =============================================================================

test('commit writes adds, edits, deletes and binaries as ONE commit', async (t) => {
  const { gh, backend } = await setup(t);
  const before = await backend.head('main');
  const bin = Buffer.from([0, 1, 2, 127, 128, 250, 255]);
  const { sha } = await backend.commit('main', {
    message: 'Studio: welcome page',
    expectedHead: before,
    changes: [
      { path: 'docs-content/README.md', content: '# Welkom — café ☕️ 🎉\n' },
      { path: 'docs-content/nieuw/pagina.md', content: 'Één — twee\n' },
      { path: 'docs-content/welcome/quick-start/faqs.md', delete: true },
      { path: 'public/previews/new.bin', base64: bin.toString('base64') },
    ],
  });

  assert.equal(await backend.head('main'), sha);
  const commit = gh.objects.get(sha);
  assert.deepEqual(commit.parents, [before], 'exactly one new commit on top of the old head');
  assert.equal(commit.message, 'Studio: welcome page');

  assert.equal((await backend.readFile('main', 'docs-content/README.md')).content, '# Welkom — café ☕️ 🎉\n');
  assert.equal(gh.fileAt('main', 'docs-content/README.md').toString('utf8'), '# Welkom — café ☕️ 🎉\n', 'stored as UTF-8 bytes');
  assert.equal((await backend.readFile('main', 'docs-content/nieuw/pagina.md')).content, 'Één — twee\n');
  assert.equal(await backend.readFile('main', 'docs-content/welcome/quick-start/faqs.md'), null);
  assert.deepEqual(gh.fileAt('main', 'public/previews/new.bin'), bin);
  assert.equal((await backend.readFile('main', 'README.md')).content, '# Neoflix\n', 'untouched files carry over');
  assert.ok(!(await backend.listTree('main')).some((f) => f.path.startsWith('docs-content/welcome/')), 'emptied directory is gone');

  // the old version is still there in history
  assert.equal((await backend.readFileAt(before, 'docs-content/welcome/quick-start/faqs.md')).content, 'Vragen — antwoorden\n');
});

test('commit rejects malformed change lists before touching GitHub', async (t) => {
  const { gh, backend } = await setup(t);
  gh.clearLog();
  await rejectsWith(backend.commit('main', { message: 'm', changes: [] }), 'invalid');
  await rejectsWith(backend.commit('main', { message: '', changes: [{ path: 'a.md', content: 'a' }] }), 'invalid');
  await rejectsWith(backend.commit('main', { message: 'm', changes: [{ path: 'a.md', content: 'a', delete: true }] }), 'invalid');
  await rejectsWith(backend.commit('main', { message: 'm', changes: [{ path: '../escape.md', content: 'a' }] }), 'invalid');
  await rejectsWith(backend.commit('main', { message: 'm', changes: [{ path: '/abs.md', content: 'a' }] }), 'invalid');
  assert.equal(gh.log.length, 0);
});

test('a commit that changes nothing creates no empty commit', async (t) => {
  const { backend } = await setup(t);
  const before = await backend.head('main');
  const { sha } = await backend.commit('main', { message: 'noop', changes: [{ path: 'README.md', content: '# Neoflix\n' }] });
  assert.equal(sha, before);
  assert.equal(await backend.head('main'), before);
});

test('commit refuses with conflict when the branch moved past expectedHead', async (t) => {
  const { gh, backend } = await setup(t);
  const seen = await backend.head('main');
  gh.commitFiles('main', { 'README.md': 'someone else\n' });
  await rejectsWith(
    backend.commit('main', { message: 'mine', expectedHead: seen, changes: [{ path: 'README.md', content: 'mine\n' }] }),
    'conflict',
  );
  assert.equal(gh.fileAt('main', 'README.md').toString(), 'someone else\n');
});

test('a save racing another save is refused by the fast-forward check, never overwritten', async (t) => {
  const { gh, backend } = await setup(t);
  gh.onRequest = ({ method, path }) => {
    if (method === 'PATCH' && path.endsWith('/git/refs/heads/main')) {
      gh.onRequest = null;
      gh.commitFiles('main', { 'other.md': 'theirs\n' }); // lands between our commit and our ref update
    }
  };
  await rejectsWith(backend.commit('main', { message: 'mine', changes: [{ path: 'README.md', content: 'mine\n' }] }), 'conflict', /fast forward/);
  assert.equal(gh.fileAt('main', 'other.md').toString(), 'theirs\n');
  assert.equal(gh.fileAt('main', 'README.md').toString(), '# Neoflix\n');
});

// =============================================================================
// branches, compare, merge
// =============================================================================

test('createBranch / listBranches / deleteBranch', async (t) => {
  const { backend } = await setup(t);
  const main = await backend.head('main');
  assert.deepEqual(await backend.createBranch('studio/a-1111', 'main'), { name: 'studio/a-1111', sha: main });
  assert.deepEqual(await backend.createBranch('studio/b-2222', main), { name: 'studio/b-2222', sha: main }, 'from a sha');
  await backend.createBranch('feature/x', 'main');

  assert.deepEqual(await backend.listBranches('studio/'), [
    { name: 'studio/a-1111', sha: main },
    { name: 'studio/b-2222', sha: main },
  ]);
  assert.deepEqual((await backend.listBranches()).map((b) => b.name).sort(), ['feature/x', 'main', 'studio/a-1111', 'studio/b-2222']);
  assert.deepEqual(await backend.listBranches('nothing/'), []);

  await rejectsWith(backend.createBranch('studio/a-1111', 'main'), 'conflict', /already exists/);

  await backend.deleteBranch('studio/a-1111');
  await backend.deleteBranch('studio/a-1111'); // already gone: still fine
  assert.deepEqual((await backend.listBranches('studio/')).map((b) => b.name), ['studio/b-2222']);
  await rejectsWith(backend.head('studio/a-1111'), 'not-found');
  await rejectsWith(backend.deleteBranch('main'), 'invalid', /live branch/);
});

test('compare reports ahead/behind and the files the branch changed (three-dot)', async (t) => {
  const { gh, backend } = await setup(t);
  await backend.createBranch('studio/cmp-1', 'main');
  await backend.commit('studio/cmp-1', {
    message: 'edit',
    changes: [
      { path: 'docs-content/README.md', content: 'changed\n' },
      { path: 'docs-content/added.md', content: 'new\n' },
      { path: 'README.md', delete: true },
    ],
  });
  await backend.commit('studio/cmp-1', {
    message: 'move faq',
    changes: [
      { path: 'docs-content/welcome/quick-start/faqs.md', delete: true },
      { path: 'docs-content/welcome/faq.md', content: 'Vragen — antwoorden\n' },
    ],
  });
  gh.commitFiles('main', { 'unrelated.md': 'main moved on\n' });

  const cmp = await backend.compare('main', 'studio/cmp-1');
  assert.equal(cmp.aheadBy, 2);
  assert.equal(cmp.behindBy, 1);
  assert.deepEqual([...cmp.files].sort(byPath), [
    { path: 'README.md', status: 'removed' },
    { path: 'docs-content/README.md', status: 'modified' },
    { path: 'docs-content/added.md', status: 'added' },
    { path: 'docs-content/welcome/faq.md', status: 'renamed', previousPath: 'docs-content/welcome/quick-start/faqs.md' },
  ]);

  const same = await backend.compare('main', 'main');
  assert.deepEqual(same, { aheadBy: 0, behindBy: 0, base: gh.head('main'), files: [] });
});

test('updateFromBase brings main into a branch; mergeInto publishes it; both are no-ops when up to date', async (t) => {
  const { gh, backend } = await setup(t);
  await backend.createBranch('studio/upd-1', 'main');
  await backend.commit('studio/upd-1', { message: 'branch edit', changes: [{ path: 'docs-content/README.md', content: 'branch\n' }] });
  const mainHead = gh.commitFiles('main', { 'README.md': 'main edit\n' });

  const { sha } = await backend.updateFromBase('studio/upd-1', 'main');
  assert.equal(await backend.head('studio/upd-1'), sha);
  assert.equal(gh.objects.get(sha).parents.length, 2, 'a merge commit');
  assert.equal(gh.fileAt('studio/upd-1', 'README.md').toString(), 'main edit\n');
  assert.equal(gh.fileAt('studio/upd-1', 'docs-content/README.md').toString(), 'branch\n');
  assert.equal(gh.head('main'), mainHead, 'main untouched');
  assert.equal((await backend.compare('main', 'studio/upd-1')).behindBy, 0);
  assert.equal((await backend.updateFromBase('studio/upd-1', 'main')).sha, sha, 'nothing new: 204 → current head');

  const merged = await backend.mergeInto('studio/upd-1', 'main', { message: 'Publish upd' });
  assert.equal(await backend.head('main'), merged.sha);
  assert.equal(gh.objects.get(merged.sha).message, 'Publish upd');
  assert.equal(gh.fileAt('main', 'docs-content/README.md').toString(), 'branch\n');
  assert.equal((await backend.mergeInto('studio/upd-1', 'main', {})).sha, merged.sha, 'nothing left to merge');
});

test('conflicting edits surface as StudioError conflict and change nothing', async (t) => {
  const { gh, backend } = await setup(t);
  await backend.createBranch('studio/clash-1', 'main');
  await backend.commit('studio/clash-1', { message: 'branch side', changes: [{ path: 'docs-content/README.md', content: 'branch version\n' }] });
  const mainHead = gh.commitFiles('main', { 'docs-content/README.md': 'main version\n' });
  const branchHead = gh.head('studio/clash-1');

  await rejectsWith(backend.updateFromBase('studio/clash-1', 'main'), 'conflict', /conflicting/);
  await rejectsWith(backend.mergeInto('studio/clash-1', 'main'), 'conflict');
  const cr = await backend.createChangeRequest({ title: 'Clash', branch: 'studio/clash-1' });
  await rejectsWith(backend.mergeChangeRequest(cr.id), 'conflict', /not mergeable/);

  assert.equal(gh.head('main'), mainHead);
  assert.equal(gh.head('studio/clash-1'), branchHead);
  assert.equal((await backend.listChangeRequests())[0].status, 'open');

  // resolve on the branch, then publishing works, with our own commit title
  await backend.commit('studio/clash-1', { message: 'take main', changes: [{ path: 'docs-content/README.md', content: 'main version\n' }] });
  await backend.commit('studio/clash-1', { message: 'more', changes: [{ path: 'docs-content/extra.md', content: 'extra\n' }] });
  const merged = await backend.mergeChangeRequest(cr.id, { message: 'Publish: clash' });
  assert.equal(merged.status, 'merged');
  assert.equal(gh.objects.get(gh.head('main')).message, 'Publish: clash');
});

// =============================================================================
// history
// =============================================================================

test('history lists commits newest first, optionally for one path; readFileAt reads old versions', async (t) => {
  const { backend } = await setup(t);
  const first = (await backend.commit('main', { message: 'First edit', changes: [{ path: 'docs-content/README.md', content: 'v2\n' }] })).sha;
  await backend.commit('main', { message: 'Unrelated', changes: [{ path: 'README.md', content: 'x\n' }] });
  const second = (await backend.commit('main', { message: 'Second edit', changes: [{ path: 'docs-content/README.md', content: 'v3\n' }] })).sha;

  const h = await backend.history('main', 'docs-content/README.md');
  assert.deepEqual(h.map((c) => c.message), ['Second edit', 'First edit', 'Initial commit']);
  assert.equal(h[0].sha, second);
  assert.deepEqual(h[0].author, { name: 'Site Owner', login: 'owner', avatarUrl: 'https://avatars.example/u/1' });
  assert.equal(h[2].author.name, 'Fixture Bot', 'a commit by an email GitHub cannot link to an account');
  assert.equal(h[2].author.login, undefined);
  assert.ok(Date.parse(h[0].date) > Date.parse(h[1].date));

  assert.deepEqual((await backend.history('main', undefined, { limit: 2 })).map((c) => c.message), ['Second edit', 'Unrelated']);

  assert.deepEqual(await backend.readFileAt(first, 'docs-content/README.md'), { content: 'v2\n' });
  assert.equal(await backend.readFileAt(first, 'docs-content/missing.md'), null);
});

// =============================================================================
// change requests
// =============================================================================

test('change request lifecycle: branch → commit → CR → preview → publish', async (t) => {
  const { gh, backend } = await setup(t);
  await backend.init();

  const branch = branchForTitle('Update consent chapter');
  await backend.createBranch(branch, 'main');
  await backend.commit(branch, { message: 'Add consent page', changes: [{ path: 'docs-content/consent.md', content: '# Toestemming\n' }] });

  // a pull request that isn't the Studio's must stay invisible
  await backend.createBranch('feature/manual', 'main');
  await backend.commit('feature/manual', { message: 'manual', changes: [{ path: 'manual.md', content: 'm\n' }] });
  await api(gh, 'POST', '/repos/neoflix/site/pulls', { title: 'Manual PR', head: 'feature/manual', base: 'main' });

  await rejectsWith(backend.createChangeRequest({ title: 'Wrong', branch: 'feature/manual' }), 'invalid', /studio\//);

  const cr = await backend.createChangeRequest({ title: 'Update consent chapter', description: 'Adds the consent page.', branch });
  assert.equal(cr.status, 'open');
  assert.equal(cr.id, String(cr.number));
  assert.equal(cr.title, 'Update consent chapter');
  assert.equal(cr.description, 'Adds the consent page.');
  assert.equal(cr.branch, branch);
  assert.equal(cr.headSha, gh.head(branch));
  assert.equal(cr.url, `https://github.com/neoflix/site/pull/${cr.number}`);
  assert.deepEqual(cr.author, { name: 'owner', login: 'owner', avatarUrl: 'https://avatars.example/u/1' });
  assert.ok(cr.createdAt && cr.updatedAt);

  const listed = await backend.listChangeRequests();
  assert.deepEqual(listed, [cr]);

  // deploy preview: only a *successful* status whose context names deploy-preview counts
  assert.equal(await backend.previewUrl(cr), null);
  gh.addStatus(cr.headSha, { state: 'pending', context: 'netlify/neoflix/deploy-preview', target_url: 'https://app.netlify.com/sites/neoflix/deploys/1' });
  assert.equal(await backend.previewUrl(cr), null);
  gh.addStatus(cr.headSha, { state: 'success', context: 'netlify/neoflix/deploy-preview', target_url: `https://deploy-preview-${cr.number}--neoflix.netlify.app` });
  gh.addStatus(cr.headSha, { state: 'success', context: 'ci/build', target_url: 'https://ci.example/1' });
  assert.equal(await backend.previewUrl(cr), `https://deploy-preview-${cr.number}--neoflix.netlify.app`);
  assert.equal(await backend.previewUrl({ id: cr.id }), `https://deploy-preview-${cr.number}--neoflix.netlify.app`, 'looks up headSha when missing');

  // edit, close, reopen
  const renamed = await backend.updateChangeRequest(cr.id, { title: 'Consent chapter', description: 'Better words.' });
  assert.equal(renamed.title, 'Consent chapter');
  assert.equal(renamed.description, 'Better words.');
  assert.equal((await backend.updateChangeRequest(cr.id, { status: 'closed' })).status, 'closed');
  assert.equal((await backend.updateChangeRequest(cr.id, { status: 'open' })).status, 'open');
  await rejectsWith(backend.updateChangeRequest(cr.id, { status: 'merged' }), 'invalid');

  // publish: one squash commit on main carrying the branch's changes
  const mainBefore = gh.head('main');
  const merged = await backend.mergeChangeRequest(cr.id);
  assert.equal(merged.status, 'merged');
  const mainAfter = gh.head('main');
  assert.deepEqual(gh.objects.get(mainAfter).parents, [mainBefore], 'squash: a single-parent commit');
  assert.equal(gh.objects.get(mainAfter).message, `Consent chapter (#${cr.number})`);
  assert.equal((await backend.readFile('main', 'docs-content/consent.md')).content, '# Toestemming\n');
  assert.equal(await backend.readFile('main', 'manual.md'), null, "the other PR's branch was not merged");

  assert.deepEqual((await backend.listChangeRequests()).map((c) => [c.id, c.status]), [[cr.id, 'merged']]);
  await rejectsWith(backend.mergeChangeRequest(cr.id), 'conflict', /not mergeable/);
  await backend.deleteBranch(branch);
  assert.deepEqual(await backend.listBranches('studio/'), []);
});

// =============================================================================
// comment threads
// =============================================================================

test('comment threads: create, reply, resolve, reopen, list', async (t) => {
  const { gh, backend } = await setup(t);
  const quote = 'a passage with --> and <b>tags</b> — é';
  const t1 = await backend.createThread({ path: 'docs-content/README.md', quote, body: 'Is dit juist? 🤔', cr: '7' });
  assert.equal(t1.path, 'docs-content/README.md');
  assert.equal(t1.quote, quote);
  assert.equal(t1.cr, '7');
  assert.equal(t1.resolved, false);
  assert.deepEqual(t1.comments.map((c) => c.body), ['Is dit juist? 🤔']);
  assert.equal(t1.comments[0].author.login, 'owner');

  // stored as a labelled issue, the anchor hidden in an HTML comment that "-->" can't break
  const issue = gh.issues.get(Number(t1.id));
  assert.deepEqual(issue.labels, ['studio-comment']);
  assert.equal(issue.title, 'Comment on docs-content/README.md');
  const [metaLine, ...rest] = issue.body.split('\n');
  assert.match(metaLine, /^<!-- studio:\{.*\} -->$/);
  assert.equal(metaLine.indexOf('-->'), metaLine.length - 3);
  assert.equal(rest.join('\n'), 'Is dit juist? 🤔');

  const t2 = await backend.createThread({ path: 'docs-content/SUMMARY.md', body: 'Second\nwith two lines' });
  assert.equal(t2.quote, null);
  assert.equal(t2.cr, null);
  assert.equal(t2.comments[0].body, 'Second\nwith two lines');
  await api(gh, 'POST', '/repos/neoflix/site/issues', { title: 'An ordinary issue', body: 'not a thread' });

  const replied = await backend.reply(t1.id, 'Ja, klopt.');
  assert.deepEqual(replied.comments.map((c) => c.body), ['Is dit juist? 🤔', 'Ja, klopt.']);
  assert.equal(new Set(replied.comments.map((c) => c.id)).size, 2, 'comment ids are unique');

  const resolved = await backend.setResolved(t1.id, true);
  assert.equal(resolved.resolved, true);
  assert.equal(resolved.comments.length, 2);

  const list = await backend.listThreads();
  assert.deepEqual(list.map((th) => th.id).sort(), [t1.id, t2.id].sort());
  assert.deepEqual(list.find((th) => th.id === t1.id), resolved);
  assert.deepEqual(list.find((th) => th.id === t2.id), t2);

  assert.equal((await backend.setResolved(t1.id, false)).resolved, false);
  await rejectsWith(backend.reply('999', 'hello?'), 'not-found');
  await rejectsWith(backend.createThread({ path: 'x.md', body: '  ' }), 'invalid');
});

// =============================================================================
// sign-in: device flow
// =============================================================================

test('device flow: code, then a token on the first poll — and the token works', async (t) => {
  const { gh } = await setup(t);
  const flow = await startDeviceFlow({ clientId: gh.clientId, loginBase: gh.loginBase });
  assert.deepEqual(flow, {
    deviceCode: gh.device.issued,
    userCode: 'WDJB-MJHT',
    verificationUri: 'https://github.com/login/device',
    interval: 5,
    expiresIn: 900,
  });
  assert.deepEqual(gh.device.codeRequests, [{ form: { client_id: gh.clientId, scope: 'repo' }, contentType: 'application/x-www-form-urlencoded' }]);

  const sleeps = [];
  const token = await pollDeviceFlow({ clientId: gh.clientId, deviceCode: flow.deviceCode, interval: flow.interval, loginBase: gh.loginBase, sleep: async (ms) => sleeps.push(ms) });
  assert.equal(token, gh.token);
  assert.deepEqual(sleeps, [5000], 'waits one interval before polling');
  assert.deepEqual(gh.device.polls, [{ client_id: gh.clientId, device_code: flow.deviceCode, grant_type: 'urn:ietf:params:oauth:grant-type:device_code' }]);

  const backend = new GitHubBackend({ owner: gh.owner, repo: gh.repo, token, apiBase: gh.apiBase });
  assert.equal((await backend.init()).user.login, 'owner');
});

test('device flow: authorization_pending keeps polling, slow_down adds 5 seconds', async (t) => {
  const { gh } = await setup(t);
  const flow = await startDeviceFlow({ clientId: gh.clientId, scope: 'public_repo', loginBase: gh.loginBase });
  assert.equal(gh.device.codeRequests[0].form.scope, 'public_repo');
  gh.device.script = ['authorization_pending', 'authorization_pending', 'slow_down', 'authorization_pending', 'token'];
  const sleeps = [];
  const token = await pollDeviceFlow({ clientId: gh.clientId, deviceCode: flow.deviceCode, interval: flow.interval, loginBase: gh.loginBase, sleep: async (ms) => sleeps.push(ms) });
  assert.equal(token, gh.token);
  assert.deepEqual(sleeps, [5000, 5000, 5000, 10000, 10000]);
  assert.equal(gh.device.polls.length, 5);
});

test('device flow: access_denied and expired_token end in an auth error', async (t) => {
  const { gh } = await setup(t);
  const noSleep = async () => {};
  let flow = await startDeviceFlow({ clientId: gh.clientId, loginBase: gh.loginBase });
  gh.device.script = ['authorization_pending', 'access_denied'];
  await rejectsWith(pollDeviceFlow({ clientId: gh.clientId, deviceCode: flow.deviceCode, loginBase: gh.loginBase, sleep: noSleep }), 'auth', /cancelled/);

  flow = await startDeviceFlow({ clientId: gh.clientId, loginBase: gh.loginBase });
  gh.device.script = ['expired_token'];
  await rejectsWith(pollDeviceFlow({ clientId: gh.clientId, deviceCode: flow.deviceCode, loginBase: gh.loginBase, sleep: noSleep }), 'auth', /expired/);

  await rejectsWith(startDeviceFlow({ clientId: 'not-our-app', loginBase: gh.loginBase }), 'auth', /client_id/);
});

test('device flow: an AbortSignal stops polling, even mid-wait', async (t) => {
  const { gh } = await setup(t);
  const flow = await startDeviceFlow({ clientId: gh.clientId, loginBase: gh.loginBase });
  gh.device.script = ['authorization_pending']; // forever

  const ac = new AbortController();
  let n = 0;
  await assert.rejects(
    pollDeviceFlow({ clientId: gh.clientId, deviceCode: flow.deviceCode, loginBase: gh.loginBase, signal: ac.signal, sleep: async () => { if (++n === 3) ac.abort(); } }),
    { name: 'AbortError' },
  );
  assert.equal(gh.device.polls.length, 2);

  // the default sleep: aborting during a 5-second wait rejects at once
  const ac2 = new AbortController();
  const started = Date.now();
  setTimeout(() => ac2.abort(), 20);
  await assert.rejects(pollDeviceFlow({ clientId: gh.clientId, deviceCode: flow.deviceCode, interval: 5, loginBase: gh.loginBase, signal: ac2.signal }), { name: 'AbortError' });
  assert.ok(Date.now() - started < 2000);
});

test('token storage: per-tab by default, remembered on request, quiet when storage is unavailable', (t) => {
  const original = {
    sessionStorage: Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage'),
    localStorage: Object.getOwnPropertyDescriptor(globalThis, 'localStorage'),
  };
  t.after(() => {
    for (const [k, d] of Object.entries(original)) {
      if (d) Object.defineProperty(globalThis, k, d);
      else delete globalThis[k];
    }
  });
  const memory = () => {
    const m = new Map();
    return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  };
  const session = memory();
  const local = memory();
  Object.defineProperty(globalThis, 'sessionStorage', { value: session, configurable: true, writable: true });
  Object.defineProperty(globalThis, 'localStorage', { value: local, configurable: true, writable: true });

  assert.equal(loadToken(), null);
  assert.equal(saveToken('t1'), true);
  assert.equal(session.m.get('neoflix-studio-token'), 't1');
  assert.equal(local.m.size, 0);
  assert.equal(loadToken(), 't1');

  assert.equal(saveToken('t2', { remember: true }), true);
  assert.equal(local.m.get('neoflix-studio-token'), 't2');
  assert.equal(session.m.size, 0, 'only one copy kept');
  assert.equal(loadToken(), 't2');

  clearToken();
  assert.equal(loadToken(), null);
  assert.equal(local.m.size + session.m.size, 0);

  // private mode / blocked storage: accessing it throws
  Object.defineProperty(globalThis, 'sessionStorage', { get() { throw new Error('SecurityError'); }, configurable: true });
  const boom = () => { throw new Error('QuotaExceededError'); };
  Object.defineProperty(globalThis, 'localStorage', { value: { getItem: boom, setItem: boom, removeItem: boom }, configurable: true, writable: true });
  assert.equal(saveToken('t3'), false);
  assert.equal(saveToken('t3', { remember: true }), false);
  assert.equal(loadToken(), null);
  assert.doesNotThrow(() => clearToken());
});

// =============================================================================
// errors and caching
// =============================================================================

test('HTTP failures map to StudioError codes and carry GitHub\'s message', async (t) => {
  const { gh, backend } = await setup(t);

  const wrongToken = new GitHubBackend({ owner: gh.owner, repo: gh.repo, token: 'nope', apiBase: gh.apiBase });
  await rejectsWith(wrongToken.init(), 'auth', /Bad credentials/);

  // (`match` pins each forced failure to the call under test — init() above
  // fires two requests at once, and the second may still be in flight)
  gh.failNext({ match: /git\/trees/, status: 403, message: 'API rate limit exceeded for user ID 1.', headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': '1767225600' } });
  const limited = await rejectsWith(backend.listTree('main'), 'rate-limit', /API rate limit exceeded/);
  assert.equal(limited.detail.resetAt, '2026-01-01T00:00:00.000Z');
  assert.equal(limited.detail.status, 403);
  assert.equal(backend.rateLimit.remaining, 0);

  gh.failNext({ match: /git\/trees/, status: 403, message: 'Resource not accessible by integration' });
  await rejectsWith(backend.listTree('main'), 'auth', /not accessible/);

  await rejectsWith(backend.head('no-such-branch'), 'not-found');
  await rejectsWith(backend.listTree('no-such-branch'), 'not-found');

  gh.failNext({ match: /git\/ref\//, status: 409, message: 'Git Repository is empty.' });
  await rejectsWith(backend.head('main'), 'conflict', /empty/);

  await backend.createBranch('studio/empty-0001', 'main');
  await rejectsWith(backend.createChangeRequest({ title: 'Nothing yet', branch: 'studio/empty-0001' }), 'invalid', /No commits between main and studio\/empty-0001/);

  gh.failNext({ match: /git\/ref\//, status: 502, message: 'Bad gateway' });
  await rejectsWith(backend.head('main'), 'network');

  const offline = new GitHubBackend({ owner: 'neoflix', repo: 'site', token: 't', apiBase: gh.apiBase, fetch: async () => { throw new TypeError('fetch failed'); } });
  await rejectsWith(offline.init(), 'network', /fetch failed/);
});

test('GETs revalidate with ETags: a 304 reuses the cached body and costs no quota', async (t) => {
  const { gh, backend } = await setup(t);
  const first = await backend.listTree('main');
  const remaining = backend.rateLimit.remaining;

  gh.clearLog();
  assert.deepEqual(await backend.listTree('main'), first);
  assert.deepEqual(gh.log.map((e) => e.status), [304]);
  assert.equal(backend.rateLimit.remaining, remaining);

  // after a change the same URL yields fresh data, never the cached copy
  await backend.commit('main', { message: 'add', changes: [{ path: 'x.md', content: 'x' }] });
  gh.clearLog();
  const third = await backend.listTree('main');
  assert.ok(third.some((f) => f.path === 'x.md'));
  assert.deepEqual(gh.log.map((e) => e.status), [200]);
});

test('github backend: visitor numbers come from /studio-api/visits, whichever way she signed in', async () => {
  const asked = [];
  const fetch = async (url) => {
    asked.push(String(url));
    return new Response(JSON.stringify({ days: [] }), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  // A GitHub token goes through the GitHub proxy; a Google session through the gate.
  await new GitHubBackend({ owner: 'neoflix', repo: 'site', token: 'ghp_x', fetch }).visitorNumbers(7);
  await new GitHubBackend({ owner: 'neoflix', repo: 'site', token: 'nfs1.x', apiBase: '/studio-api/gate', fetch }).visitorNumbers(30);
  assert.deepEqual(asked, ['/studio-api/visits?days=7', '/studio-api/visits?days=30']);
  await new GitHubBackend({ owner: 'neoflix', repo: 'site', token: 'ghp_x', fetch }).visitorNumbers(undefined, { year: 2027 });
  assert.equal(asked.at(-1), '/studio-api/visits?year=2027');
});
