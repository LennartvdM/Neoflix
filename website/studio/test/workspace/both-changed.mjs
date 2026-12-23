// She and a colleague change the same page. What they changed in different
// places goes in together, without a question; where both changed the same
// words she chooses, for those words alone.
import assert from 'node:assert/strict';
import { hold, setup, text } from '../support/workspace-env.mjs';

const P = 'docs-content/page.md';
const page = (one, two) => `# Page\n\n${one}\n\nMiddle.\n\n${two}\n`;
const { gh, wsm, ws } = await setup({ 'docs-content/SUMMARY.md': '# TOC\n\n* [Page](page.md)\n', [P]: page('One.', 'Two.') });

// Different paragraphs.
let { baseSha } = await wsm.readVersion(P);
await wsm.writeText(P, page('One.', 'Two, hers.'), { baseSha });
gh.commitFiles('main', { [P]: page('One, theirs.', 'Two.') }, 'colleague');
let h = hold(gh, /^POST .*\/git\/commits$/);
const saving = wsm.save();
await h.reached;
// She types on while it is saved, in the text she has: without theirs.
await wsm.writeText(P, page('One.', 'Two, hers, and more.'), { baseSha });
h.release();
await saving;
assert.equal(text(gh, 'main', P), page('One, theirs.', 'Two, hers.'));
await wsm.writeText(P, page('One.', 'Two, hers, and more still.'), { baseSha });
await wsm.save();
assert.equal(text(gh, 'main', P), page('One, theirs.', 'Two, hers, and more still.'), 'her own words don’t clash with themselves');
assert.equal((await wsm.readVersion(P)).text, page('One, theirs.', 'Two, hers, and more still.'), 'and she gets to see both');

// The tab has been closed and opened: the draft still knows its version.
({ baseSha } = await wsm.readVersion(P));
await wsm.writeText(P, page('One, theirs, hers.', 'Two again, hers.'), { baseSha });
gh.commitFiles('main', { [P]: page('One, once more.', 'Two, hers, and more still.') }, 'colleague');
await wsm.refresh();
await assert.rejects(wsm.save(), (e) => e.code === 'conflict');
let [c] = ws.get().save.conflicts;
assert.equal(c.pieces.filter((x) => typeof x !== 'string').length, 1, 'one question: the paragraph both changed');
await wsm.resolveConflict(P, ['live']);
assert.equal(text(gh, 'main', P), page('One, once more.', 'Two again, hers.'));

// "Mine", and the next letter isn't asked about again.
({ baseSha } = await wsm.readVersion(P));
await wsm.writeText(P, page('One, hers.', 'Two again, hers.'), { baseSha });
gh.commitFiles('main', { [P]: page('One, theirs.', 'Two again, hers.') }, 'colleague');
await assert.rejects(wsm.save(), (e) => e.code === 'conflict');
[c] = ws.get().save.conflicts;
await wsm.resolveConflict(P, 'mine');
await wsm.writeText(P, page('One, hers!', 'Two again, hers.'), { baseSha });
await wsm.save();
assert.equal(text(gh, 'main', P), page('One, hers!', 'Two again, hers.'));
assert.deepEqual(ws.get().drafts, {});
await gh.close();
process.exit(0);
