// Change-request lifecycle: no saves onto a merged one, no deleting saved
// work, merges publish exactly what was reviewed, new pages never replace
// someone else's file of the same name.
import assert from 'node:assert/strict';
import { setup, text } from '../support/workspace-env.mjs';

const P = 'docs-content/page.md';
const SUM = 'docs-content/SUMMARY.md';
const { gh, wsm, ws } = await setup({ [SUM]: '# TOC\n\n## Guides\n\n* [Intro](guides/intro.md)\n', [P]: 'Live.\n', 'docs-content/guides/intro.md': '# Intro\n' }, { publishMode: 'change-requests' });

// 1. Someone merges our change request elsewhere; our next save starts a new one.
await wsm.writeText(P, 'Part one.\n');
await wsm.save();
const first = ws.get().crs[0];
await fetch(`${gh.apiBase}/repos/LennartvdM/Neoflix/pulls/${first.number}/merge`, { method: 'PUT', headers: { Authorization: `Bearer ${gh.token}`, 'Content-Type': 'application/json' }, body: '{"merge_method":"squash"}' });
await wsm.writeText(P, 'Part one.\nPart two.\n');
await wsm.save();
assert.notEqual(ws.get().branch, first.branch);
assert.equal(text(gh, ws.get().branch, P), 'Part one.\nPart two.\n');
assert.equal(ws.get().crs.filter((c) => c.status === 'open').length, 1);

// 2. A merge publishes only the version that was reviewed.
const second = ws.get().crs.find((c) => c.branch === ws.get().branch);
gh.commitFiles(second.branch, { [P]: 'Pushed by someone after review.\n' }, 'late push');
await assert.rejects(wsm.mergeChangeRequest(second), (e) => e.code === 'conflict');
assert.equal(text(gh, 'main', P), 'Part one.\n', 'live unchanged');

// 3. A saved change request whose pull request couldn't open can't be thrown away.
await wsm.switchBranch('main');
await wsm.writeText('docs-content/other.md', 'An hour of saved work.\n');
gh.failNext({ status: 403, message: 'Resource not accessible by personal access token', match: /^POST .*\/pulls$/ });
await wsm.save();
const br = ws.get().branch;
assert.ok(ws.get().pending[br]?.saved);
await assert.rejects(wsm.discardPending(br), (e) => e.code === 'invalid');
assert.ok(gh.head(br), 'the branch with the work still exists');
await wsm.openForReview(br);
assert.ok(ws.get().crs.some((c) => c.branch === br && c.status === 'open'));

// 4. A new page whose name a colleague took meanwhile is a conflict.
await wsm.switchBranch('main');
const tree = await import(new URL('../../app/state/tree.js', import.meta.url).href);
gh.commitFiles('main', { 'docs-content/guides/untitled.md': "# Consent checklist\n\nThe colleague's writing.\n" }, 'colleague adds a page');
await wsm.writeText('docs-content/guides/untitled.md', '# Untitled\n', { baseSha: null }); // what addPage writes
await assert.rejects(wsm.save(), (e) => e.code === 'conflict');
assert.ok(ws.get().save.conflicts.some((c) => c.path === 'docs-content/guides/untitled.md'));
await wsm.resolveConflict('docs-content/guides/untitled.md', 'theirs');
assert.match(text(gh, 'main', 'docs-content/guides/untitled.md'), /colleague/);
assert.ok(tree, 'tree.js loads under the harness');
await gh.close();
process.exit(0);
