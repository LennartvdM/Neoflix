// What happens while a save is in flight: undo and Discard are edits on top
// of it, and typing while the first save opens a change request is kept.
import assert from 'node:assert/strict';
import { setup, text, hold, sleep } from '../support/workspace-env.mjs';

const P = 'docs-content/page.md';
const ORIG = '# Page\n\nThe dose is 5 mg.\n';
const { gh, wsm, ws, settings } = await setup({ 'docs-content/SUMMARY.md': '# TOC\n', [P]: ORIG });

// Undo during the save: the save publishes the typo, the undo stays a draft.
await wsm.writeText(P, ORIG.replace('5 mg', '50 mg'));
let h = hold(gh, /^PATCH .*\/git\/refs\/heads\/main$/);
let s = wsm.save();
await h.reached;
await wsm.writeText(P, ORIG);
h.release();
await s;
assert.equal(await wsm.readText(P), ORIG, 'the Studio shows what the writer sees');
assert.equal(ws.get().save.status, 'dirty', 'and knows it is not saved');
await wsm.save();
assert.equal(text(gh, 'main', P), ORIG, 'the next save puts it back');

// Discard during the save: same.
await wsm.writeText(P, ORIG.replace('5 mg', '500 mg'));
h = hold(gh, /^PATCH .*\/git\/refs\/heads\/main$/);
s = wsm.save();
await h.reached;
wsm.discard(P);
h.release();
await s;
assert.equal(await wsm.readText(P), ORIG);
await wsm.save();
assert.equal(text(gh, 'main', P), ORIG);

// Removing a just-uploaded file during the save that adds it: the commit
// can't be stopped, so the removal is the next save, not a forgotten draft.
const IMG = 'docs-content/.gitbook/assets/new.png';
await wsm.writeBinary(IMG, Buffer.from('not really a png').toString('base64'));
h = hold(gh, /^PATCH .*\/git\/refs\/heads\/main$/);
s = wsm.save();
await h.reached;
await wsm.deleteFile(IMG);
h.release();
await s;
assert.notEqual(text(gh, 'main', IMG), null, 'the save in flight added it');
assert.ok(ws.get().drafts[IMG]?.delete, 'and the removal waits as a draft');
assert.equal(ws.get().save.status, 'dirty');
await wsm.save();
assert.equal(text(gh, 'main', IMG), null, 'the next save takes it off the branch');
assert.equal(ws.get().drafts[IMG], undefined);

// Removing a page twice during the save that removes it leaves nothing behind.
const GONE = 'docs-content/gone.md';
await wsm.writeText(GONE, '# Gone\n', { baseSha: null });
await wsm.save();
await wsm.deleteFile(GONE);
h = hold(gh, /^PATCH .*\/git\/refs\/heads\/main$/);
s = wsm.save();
await h.reached;
await wsm.deleteFile(GONE);
h.release();
await s;
assert.equal(text(gh, 'main', GONE), null);
assert.equal(ws.get().drafts[GONE], undefined, 'no removal of a file that is already gone');

// Typing while the first save on live opens a change request.
settings.set({ publishMode: 'change-requests' });
await wsm.writeText(P, 'Start. First sentence.\n');
h = hold(gh, /^POST .*\/git\/refs$/);
s = wsm.save();
await h.reached;
await wsm.writeText(P, 'Start. First sentence. Second sentence.\n');
await sleep(300);
h.release();
await s;
const br = ws.get().branch;
assert.notEqual(br, 'main');
assert.equal(await wsm.readText(P), 'Start. First sentence. Second sentence.\n');
if (Object.keys(ws.get().drafts).length) await wsm.save();
assert.equal(text(gh, br, P), 'Start. First sentence. Second sentence.\n');
assert.equal(text(gh, 'main', P), ORIG, 'nothing reached live');
await gh.close();
process.exit(0);
