// A draft edited from an older version never overwrites a newer one, however
// the Studio's idea of "the head" moved meanwhile (tab focus, reopening,
// bringing in live changes): where both changed the same words the save stops
// and asks, and otherwise both changes are in it (both-changed.mjs).
import assert from 'node:assert/strict';
import { setup, text } from '../support/workspace-env.mjs';

const P = 'docs-content/page.md';
const { gh, wsm, ws } = await setup({ 'docs-content/SUMMARY.md': '# TOC\n\n* [Page](page.md)\n', [P]: '# Page\n\nOriginal para.\n\nSecond para.\n' });

await wsm.writeText(P, '# Page\n\nOriginal para, MY EDIT.\n\nSecond para.\n');
gh.commitFiles('main', { [P]: '# Page\n\nTHEIR FIX to para 1.\n\nSecond para.\n' }, 'colleague edit');
await wsm.refresh(); // tab focus moves ws.head to the colleague's commit
await assert.rejects(wsm.save(), (e) => e.code === 'conflict');
assert.equal(ws.get().save.status, 'conflict');
const [c] = ws.get().save.conflicts;
assert.equal(c.path, P);
assert.match(c.theirs, /THEIR FIX/);
assert.match(c.mine, /MY EDIT/);
assert.match(text(gh, 'main', P), /THEIR FIX/, "the colleague's fix is still there");

// "Keep mine" is a decision, and then the save goes through.
await wsm.resolveConflict(P, 'mine');
assert.match(text(gh, 'main', P), /MY EDIT/);

// The same after "Bring in live changes" on a change request: the merge
// brings live's fix to q.md into the branch underneath an unsaved draft.
const Q = 'docs-content/q.md';
const R = 'docs-content/r.md';
gh.commitFiles('main', { [Q]: 'Q one.\n\nQ two.\n', [R]: 'R.\n' }, 'add q and r');
await wsm.refresh();
const { settings } = await import(new URL('../../app/state/settings.js', import.meta.url).href);
settings.set({ publishMode: 'change-requests' });
await wsm.openChangeRequest('Edit pages');
await wsm.writeText(R, 'R — saved edit.\n');
await wsm.save();
await wsm.writeText(Q, 'Q one.\n\nQ two — MY UNSAVED EDIT.\n');
gh.commitFiles('main', { [Q]: 'Q one — LIVE FIX.\n\nQ two.\n' }, 'live fix');
const cr = ws.get().crs.find((x) => x.branch === ws.get().branch);
await wsm.updateFromLive(cr);
await wsm.save();
assert.equal(text(gh, cr.branch, Q), 'Q one — LIVE FIX.\n\nQ two — MY UNSAVED EDIT.\n', 'the live fix stays in the change request');
await gh.close();
process.exit(0);
