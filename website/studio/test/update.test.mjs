// Taking updates of the shared code (scripts/update.mjs): what the site
// changed itself stays, whatever the shared code did meanwhile.
//
//   node --test studio/test/update.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RECORD, blobId, planUpdate, serializeRecord } from '../../scripts/lib/update-plan.mjs';

const SCRIPTS = fileURLToPath(new URL('../../scripts/', import.meta.url));

test('ids are the ones git gives', () => {
  assert.equal(blobId('hello\n'), 'ce013625030ba8dba906f756967f9e9ca394464a');
});

test('each file: taken, removed, put together or left', () => {
  const given = { same: '1', newer: '1', mine: '1', both: '1', gone: '1', goneMine: '1', deleted: '1', ownNow: '1', already: '1' };
  const theirs = { same: '1', newer: '2', mine: '1', both: '2', deleted: '2', already: '2', added: '1', clash: '1' };
  const site = { same: '1', newer: '1', mine: 'x', both: 'x', gone: '1', goneMine: 'x', ownNow: '1', already: '2', clash: 'x' };
  const plan = planUpdate({ given, theirs, ours: (p) => site[p] ?? null, isOwn: (p) => p === 'ownNow' });
  assert.deepEqual(Object.fromEntries(plan.map((s) => [s.path, s.do])), { added: 'take', both: 'merge', clash: 'keep', deleted: 'keep', gone: 'remove', goneMine: 'keep', newer: 'take' });
});

test('a site takes an update, and keeps what is its own', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'update-test-'));
  const [source, site] = ['source', 'site'].map((n) => path.join(dir, n));
  const put = (root, files) => {
    for (const [f, text] of Object.entries(files)) {
      const to = path.join(root, f);
      if (text === null) rmSync(to);
      else {
        mkdirSync(path.dirname(to), { recursive: true });
        writeFileSync(to, text);
      }
    }
  };
  const git = (cwd, ...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.org', '-c', 'commit.gpgsign=false', ...a], { cwd, encoding: 'utf8' }).trim();
  const commit = (cwd, message) => (git(cwd, 'add', '-A'), git(cwd, 'commit', '-qm', message), git(cwd, 'rev-parse', 'HEAD'));
  const run = (...a) => spawnSync(process.execPath, ['website/scripts/update.mjs', ...a], { cwd: site, encoding: 'utf8' });
  const has = (f) => readFileSync(path.join(site, f), 'utf8');
  try {
    const lines = Array.from({ length: 12 }, (_, i) => `line ${i}\n`);
    const shared = { 'a.js': 'a1\n', 'merge.js': lines.join(''), 'clash.js': 'old\n', 'old.js': 'old\n' };
    for (const root of [source, site]) {
      mkdirSync(root);
      git(root, 'init', '-q');
      for (const f of ['update.mjs', 'lib/update-plan.mjs', 'lib/site-files.mjs']) {
        mkdirSync(path.join(root, 'website/scripts/lib'), { recursive: true });
        cpSync(path.join(SCRIPTS, f), path.join(root, 'website/scripts', f));
      }
      put(root, shared);
    }
    put(source, { 'website/site.config.js': 'theirs\n', 'starter/README.md': 'start\n' });
    const version = commit(source, 'first');
    const scripts = ['update.mjs', 'lib/update-plan.mjs', 'lib/site-files.mjs'].map((f) => `website/scripts/${f}`);
    const given = Object.fromEntries([...Object.keys(shared), ...scripts].map((f) => [f, blobId(readFileSync(path.join(source, f)))]));
    put(site, { [RECORD]: serializeRecord({ from: source, version, files: given, starter: ['README.md'] }), 'website/site.config.js': 'ours\n' });
    commit(site, 'the site');

    assert.match(run().stdout, /newest shared code/);

    // the site changes two shared files; the shared code changes more
    put(site, { 'merge.js': lines.join('').replace('line 1\n', 'line 1, ours\n'), 'clash.js': 'ours\n' });
    commit(site, 'our own changes');
    put(source, { 'a.js': 'a2\n', 'merge.js': lines.join('').replace('line 10\n', 'line 10, theirs\n'), 'clash.js': 'theirs\n', 'old.js': null, 'new.js': 'new\n', 'website/site.config.js': 'theirs 2\n', 'starter/website/site.nav.js': 'nav\n' });
    commit(source, 'A better a');

    const look = run();
    assert.match(look.stdout, /A better a/);
    assert.match(look.stdout, /Nothing is changed yet/);
    assert.equal(git(site, 'status', '--porcelain'), '', 'looking changes nothing');

    put(site, { 'a.js': 'half done\n' });
    assert.match(run('--take').stderr, /not committed/);
    git(site, 'checkout', '-q', '.');

    const partly = run('--take', '--without', 'website/');
    assert.match(partly.stdout, /website\/site\.nav\.js \(new, not taken/);
    assert.equal(has('a.js'), 'a2\n');
    assert.ok(!existsSync(path.join(site, 'website/site.nav.js')));
    git(site, 'commit', '-qam', 'a part of it');
    const rest = run();
    assert.match(rest.stdout, /website\/site\.nav\.js/, 'what was left out is offered again');
    assert.doesNotMatch(rest.stdout, /  a\.js/);
    git(site, 'reset', '-q', '--hard', 'HEAD~1');
    git(site, 'clean', '-qfd');

    const took = run('--take');
    assert.equal(took.status, 0, took.stderr);
    assert.equal(has('a.js'), 'a2\n');
    assert.equal(has('new.js'), 'new\n');
    assert.ok(!existsSync(path.join(site, 'old.js')));
    assert.match(has('merge.js'), /line 1, ours[\s\S]*line 10, theirs/);
    assert.equal(has('clash.js'), 'ours\n');
    assert.match(took.stdout, /clash\.js \(changed here and in the shared code/);
    assert.equal(has('website/site.config.js'), 'ours\n');
    assert.equal(has('website/site.nav.js'), 'nav\n', 'a new file of the site’s own gets its first version');
    commit(site, 'update');

    // what was left is still named next time, and nothing else is
    const again = run('--take');
    assert.match(again.stdout, /Nothing to take[\s\S]*clash\.js/);
    assert.equal(git(site, 'status', '--porcelain'), '');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
