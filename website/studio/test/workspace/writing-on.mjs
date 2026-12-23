// Writing on while a save runs, and a heading that gets other words: her own
// save is no conflict, someone else's still is, and the links to the heading go along.
import assert from 'node:assert/strict';
import { setup, text, hold } from '../support/workspace-env.mjs';

const A = 'docs-content/a.md';
const B = 'docs-content/b.md';
const page = (head, end = 'End.') => `# Page\n\n## ${head}\n\n${end}\n`;
const link = (id) => `# Bee\n\n[there](a.md#${id})\n`;
const { gh, wsm, ws, settings } = await setup({ 'docs-content/SUMMARY.md': '# TOC\n\n* [Page](a.md)\n* [Bee](b.md)\n', [A]: page('Old words'), [B]: link('old-words') });

// A letter typed as a save finishes still names the version from before it.
const { baseSha } = await wsm.readVersion(A);
await wsm.writeText(A, page('Old words', 'End. One'), { branch: 'main', baseSha });
await wsm.save();
await wsm.writeText(A, page('Old words', 'End. One two'), { branch: 'main', baseSha });
await wsm.save();
assert.equal(text(gh, 'main', A), page('Old words', 'End. One two'), 'no conflict of hers with herself');

// The heading gets other words, and once more while the save runs that starts a change request.
settings.set({ publishMode: 'change-requests' });
await wsm.writeText(A, page('Other words'));
const h = hold(gh, /^POST .*\/git\/refs$/);
const saving = wsm.save();
await h.reached;
await wsm.writeText(A, page('Other words again'));
h.release();
await saving;
const br = ws.get().branch;
assert.ok(wsm.tookEdits('main', br), 'an editor may stay as it is');
assert.equal(text(gh, br, A), page('Other words again'));
assert.equal(text(gh, br, B), link('other-words-again'));
assert.equal(text(gh, 'main', B), link('old-words'), 'nothing reached live');

// Emptied, saved, and only then given its new words.
await wsm.writeText(A, page(''));
await wsm.save();
assert.equal(text(gh, br, B), link('other-words-again'));
await wsm.writeText(A, page('Something else'));
await wsm.save();
assert.equal(text(gh, br, B), link('something-else'));

// Another version of the site is another text.
await wsm.switchBranch('main');
assert.ok(!wsm.tookEdits(br, 'main'));
await gh.close();
process.exit(0);
