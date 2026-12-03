// Switching branch while a save runs waits for it, so its results land on
// the branch it started on; a write still in flight for a branch we left
// becomes that branch's draft.
import assert from 'node:assert/strict';
import { setup, text, hold } from '../support/workspace-env.mjs';

const P = 'docs-content/page.md';
const IMG = 'docs-content/.gitbook/assets/only-on-live.png';
const { gh, wsm, ws, idb } = await setup({ 'docs-content/SUMMARY.md': '# TOC\n', [P]: 'Live text.\n' }, { publishMode: 'change-requests' });

await wsm.openChangeRequest('Rewrite page');
await wsm.writeText(P, 'UNREVIEWED CR TEXT.\n');
await wsm.save();
const crBranch = ws.get().branch;
await wsm.writeText(P, 'UNREVIEWED CR TEXT, more.\n');
gh.commitFiles('main', { [IMG]: Buffer.from([1, 2, 3]) }, 'image added on live');

const h = hold(gh, /^PATCH .*\/git\/refs\/heads\/studio/);
const s = wsm.save();
await h.reached;
const sw = wsm.switchBranch('main');
h.release();
await s;
await sw;
assert.equal(ws.get().branch, 'main');
assert.equal(ws.get().head, gh.head('main'));
assert.ok(ws.get().files.some((f) => f.path === IMG));
assert.equal(await wsm.readText(P), 'Live text.\n', "live doesn't show the change request's text");
assert.equal(text(gh, crBranch, P), 'UNREVIEWED CR TEXT, more.\n');

await wsm.deleteFile(IMG);
assert.ok(ws.get().drafts[IMG]?.delete, 'deleting works on the branch we are on');
wsm.discard(IMG);

// A write tagged for the change request, arriving after we left it.
await wsm.writeText(P, 'LATE KEYSTROKE FOR THE CR.\n', { branch: crBranch });
assert.equal(ws.get().drafts[P], undefined, "it doesn't become a draft on live");
const stashed = (await idb.idbEntries('draft:')).find(([k]) => k.includes(`:${crBranch}:${P}`));
assert.equal(stashed?.[1].content, 'LATE KEYSTROKE FOR THE CR.\n', "it's kept for the change request");
await gh.close();
process.exit(0);
