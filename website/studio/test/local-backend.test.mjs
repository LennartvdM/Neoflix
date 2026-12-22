// The local backend against a throwaway git repository: commits land on
// the right branch, the working tree is only touched for the checked-out
// branch, merges refuse conflicts, and CRs/comments persist.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createLocalApi } from '../server/localApi.js';

let dir;
let api;
const sh = (...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8' }).trim();

before(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-local-'));
  sh('init', '-q', '-b', 'main');
  sh('config', 'user.name', 'Tester');
  sh('config', 'user.email', 'tester@example.invalid');
  fs.mkdirSync(path.join(dir, 'docs-content'));
  fs.writeFileSync(path.join(dir, 'docs-content/a.md'), '# A\n\nOne.\n');
  fs.writeFileSync(path.join(dir, 'docs-content/b.md'), '# B\n\nTwo.\n');
  fs.writeFileSync(path.join(dir, '.gitignore'), '.studio/\n');
  sh('add', '-A');
  sh('commit', '-q', '-m', 'initial');
  api = createLocalApi({ repoRoot: dir });
});

after(() => fs.rmSync(dir, { recursive: true, force: true }));

test('init reports the checked-out branch as live', async () => {
  const { repo, user } = await api.init();
  assert.equal(repo.defaultBranch, 'main');
  assert.equal(user.name, 'Tester');
});

test('reads see uncommitted working-tree edits on the live branch', async () => {
  fs.writeFileSync(path.join(dir, 'docs-content/a.md'), '# A\n\nOne, edited by hand.\n');
  const f = await api.readFile('main', 'docs-content/a.md');
  assert.match(f.content, /edited by hand/);
  const tree = await api.listTree('main', 'docs-content');
  assert.deepEqual(tree.map((e) => e.path), ['docs-content/a.md', 'docs-content/b.md']);
  assert.ok(tree.every((e) => /^[0-9a-f]{40}$/.test(e.sha)));
  sh('checkout', '-q', '--', 'docs-content/a.md');
});

test('committing to the live branch commits only the given paths', async () => {
  fs.writeFileSync(path.join(dir, 'unrelated.txt'), 'leave me alone\n');
  sh('add', 'unrelated.txt'); // staged by hand, must stay staged
  const head = await api.head('main');
  const { sha } = await api.commit('main', {
    message: 'Edit b',
    expectedHead: head,
    changes: [{ path: 'docs-content/b.md', content: '# B\n\nTwo, via Studio.\n' }, { path: 'docs-content/new.md', content: '# New\n' }],
  });
  assert.notEqual(sha, head);
  assert.equal(sh('show', '--name-only', '--format=', sha), 'docs-content/b.md\ndocs-content/new.md');
  assert.equal(sh('diff', '--cached', '--name-only'), 'unrelated.txt');
  sh('reset', '-q', 'unrelated.txt');
  fs.rmSync(path.join(dir, 'unrelated.txt'));
});

test('a stale expectedHead is a conflict', async () => {
  await assert.rejects(
    api.commit('main', { message: 'x', expectedHead: '0'.repeat(40), changes: [{ path: 'docs-content/b.md', content: 'x' }] }),
    (e) => e.code === 'conflict',
  );
});

test('change-request branches are written without touching the working tree', async () => {
  await api.createBranch('studio/fix-a', 'main');
  const before = fs.readFileSync(path.join(dir, 'docs-content/a.md'), 'utf8');
  await api.commit('studio/fix-a', {
    message: 'Fix A',
    changes: [{ path: 'docs-content/a.md', content: '# A\n\nOne, fixed in a CR.\n' }, { path: 'docs-content/b.md', delete: true }],
  });
  assert.equal(fs.readFileSync(path.join(dir, 'docs-content/a.md'), 'utf8'), before);
  assert.equal(sh('branch', '--show-current'), 'main');
  assert.match((await api.readFile('studio/fix-a', 'docs-content/a.md')).content, /fixed in a CR/);
  assert.equal(await api.readFile('studio/fix-a', 'docs-content/b.md'), null);
  const cmp = await api.compare('main', 'studio/fix-a');
  assert.equal(cmp.aheadBy, 1);
  assert.deepEqual(cmp.files.map((f) => [f.path, f.status]), [['docs-content/a.md', 'modified'], ['docs-content/b.md', 'removed']]);
  const branches = await api.listBranches('studio/');
  assert.deepEqual(branches.map((b) => b.name), ['studio/fix-a']);
});

test('binary files round-trip through base64', async () => {
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 1, 2, 255]);
  await api.commit('studio/fix-a', { message: 'img', changes: [{ path: 'docs-content/.gitbook/assets/x.png', base64: png.toString('base64') }] });
  const back = await api.readBinary('studio/fix-a', 'docs-content/.gitbook/assets/x.png');
  assert.deepEqual(Buffer.from(back.base64, 'base64'), png);
});

test('a change request merges into the live branch and updates the working tree', async () => {
  const cr = await api.createChangeRequest({ title: 'Fix A', description: 'Better wording', branch: 'studio/fix-a' });
  assert.equal(cr.status, 'open');
  const merged = await api.mergeChangeRequest(cr.id);
  assert.equal(merged.status, 'merged');
  assert.match(fs.readFileSync(path.join(dir, 'docs-content/a.md'), 'utf8'), /fixed in a CR/);
  assert.ok(!fs.existsSync(path.join(dir, 'docs-content/b.md')));
  assert.equal(sh('status', '--porcelain'), '');
  const list = await api.listChangeRequests();
  assert.equal(list[0].status, 'merged');
});

test('conflicting edits refuse to merge and leave both branches alone', async () => {
  await api.createBranch('studio/one', 'main');
  await api.commit('studio/one', { message: 'one', changes: [{ path: 'docs-content/a.md', content: '# A\n\nVersion one.\n' }] });
  const mainBefore = await api.head('main');
  await api.commit('main', { message: 'live', changes: [{ path: 'docs-content/a.md', content: '# A\n\nVersion live.\n' }] });
  const mainAfter = await api.head('main');
  assert.notEqual(mainAfter, mainBefore);
  await assert.rejects(api.mergeInto('studio/one', 'main', { message: 'm' }), (e) => e.code === 'conflict' && e.detail.files.includes('docs-content/a.md'));
  await assert.rejects(api.updateFromBase('studio/one', 'main'), (e) => e.code === 'conflict');
  assert.equal(await api.head('main'), mainAfter);
});

test('a commit onto live brings live in, with a choice where both changed the same', async () => {
  const [mine, live] = [await api.head('studio/one'), await api.head('main')];
  const { base } = await api.compare('main', 'studio/one');
  assert.match((await api.readFileAt(base, 'docs-content/a.md')).content, /^# A/);
  await api.commit('studio/one', { message: 'Bring in live changes', changes: [{ path: 'docs-content/a.md', content: '# A\n\nVersion one.\n' }], expectedHead: mine, onto: live });
  assert.equal((await api.compare('main', 'studio/one')).behindBy, 0);
  assert.match((await api.readFile('studio/one', 'docs-content/a.md')).content, /Version one/);
  assert.ok((await api.listTree(base)).length > 0);
});

test('updateFromBase brings live changes into a CR branch', async () => {
  await api.createBranch('studio/two', 'main');
  await api.commit('studio/two', { message: 'two', changes: [{ path: 'docs-content/new.md', content: '# New\n\nCR edit.\n' }] });
  await api.commit('main', { message: 'live 2', changes: [{ path: 'docs-content/a.md', content: '# A\n\nLive again.\n' }] });
  await api.updateFromBase('studio/two', 'main');
  assert.match((await api.readFile('studio/two', 'docs-content/a.md')).content, /Live again/);
  assert.equal((await api.compare('main', 'studio/two')).behindBy, 0);
});

test('history and readFileAt walk a file’s past', async () => {
  const h = await api.history('main', 'docs-content/a.md', { limit: 10 });
  assert.ok(h.length >= 3);
  assert.equal(h[0].message, 'live 2');
  const old = await api.readFileAt(h[h.length - 1].sha, 'docs-content/a.md');
  assert.equal(old.content, '# A\n\nOne.\n');
});

test('comment threads persist outside git', async () => {
  const t = await api.createThread({ path: 'docs-content/a.md', quote: 'Live again', body: 'Is this right?' });
  await api.reply(t.id, 'Yes.');
  await api.setResolved(t.id, true);
  const [back] = await api.listThreads();
  assert.equal(back.comments.length, 2);
  assert.equal(back.resolved, true);
  assert.equal(sh('status', '--porcelain'), '');
});

test('paths cannot escape the repository', async () => {
  await assert.rejects(api.readFile('main', '../etc/passwd'), (e) => e.code === 'invalid');
  await assert.rejects(api.readFile('main', '.git/config'), (e) => e.code === 'invalid');
  await assert.rejects(api.commit('main', { message: 'x', changes: [{ path: '/tmp/x', content: '' }] }), (e) => e.code === 'invalid');
});
