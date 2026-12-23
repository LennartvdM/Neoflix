// The site itself gets a new version while an editor has words waiting, and
// in the tab of before she keeps "her" file whole. That is her words in old
// code. The save puts them into the file of today, or nothing she writes
// would be saved any more: the server lets only words through.
import assert from 'node:assert/strict';
import { setup, text } from '../support/workspace-env.mjs';

const P = 'website/pages/neoflix/content.js';
const before = "import x from './x.js';\nexport const sections = [\n  {\n    id: 'a',\n    title: 'First',\n  },\n  {\n    id: 'b',\n    title: 'Second',\n  },\n];\n";
const after = "import y from './y.js';\n// put in order\nexport const sections = [\n  {\n    id: 'a',\n    title: 'First',\n  },\n  {\n    id: 'b',\n    title: 'Second, better',\n  },\n  {\n    id: 'c',\n    title: 'Third',\n  },\n];\nexport const more = y;\n";
const { gh, wsm, ws } = await setup({ [P]: before });

gh.commitFiles('main', { [P]: after }, 'A new version of the site');
await wsm.refresh();
const now = await wsm.readBase(P);
assert.equal(now, after);
// What the old tab leaves behind: the old file with her word, standing on today's version.
await wsm.writeText(P, before.replace('First', 'First of all'));

await wsm.save();
assert.equal(text(gh, 'main', P), after.replace('First', 'First of all'), 'her word, and everything of the new version');
assert.deepEqual(ws.get().drafts, {});

// Words that were only words go in as they are.
await wsm.writeText(P, text(gh, 'main', P).replace('Third', 'Last'));
await wsm.save();
assert.match(text(gh, 'main', P), /'Last'/);

// The new version changed the very words she did: she is asked about those, and only those.
const live = text(gh, 'main', P);
await wsm.writeText(P, before.replace('First', 'First of all').replace('Second', 'Second thoughts'));
await assert.rejects(wsm.save(), (e) => e.code === 'conflict');
const [c] = ws.get().save.conflicts;
const asked = c.pieces.filter((p) => typeof p !== 'string');
assert.equal(asked.length, 1);
await wsm.resolveConflict(P, ['mine']);
assert.equal(text(gh, 'main', P), live.replace('Second, better', 'Second thoughts'));
await gh.close();
process.exit(0);
