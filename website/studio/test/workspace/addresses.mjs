// A page gets another address, and one is deleted, through the Studio's own
// save: what lands on the branch has to be something the build accepts.
import assert from 'node:assert/strict';
import { setup, text } from '../support/workspace-env.mjs';

const MOVED = 'website/pages/toolbox/movedPages.js';
const LEGACY = 'website/pages/toolbox/legacySlugMap.js';
const D = 'docs-content/';
const { gh, wsm, ws } = await setup({
  [`${D}SUMMARY.md`]: '# Table of contents\n\n* [Welcome](README.md)\n* [Consent](consent/README.md)\n  * [Forms](consent/forms.md)\n* [Gear](gear.md)\n',
  [`${D}README.md`]: '# Welcome\n\nSee [forms](consent/forms.md).\n',
  [`${D}consent/README.md`]: '# Consent\n\n[Gear](../gear.md)\n',
  [`${D}consent/forms.md`]: '# Forms\n\n[Up](README.md)\n',
  [`${D}gear.md`]: '# Gear\n\n[Consent](consent/README.md)\n',
  [MOVED]: "export const MOVED_PAGES = {\n  '5.-consent':\n    'consent',\n  'old-gear':\n    'gear',\n};\n",
  [LEGACY]: "const legacySlugMap = {\n  'Consent-Forms': 'consent/forms',\n  'Gear-Old': 'gear',\n};\n\nexport default legacySlugMap;\n",
});
const { changeAddress, currentTree, deletePage, findByPath, addPage, renamePage } = await import('../../app/state/tree.js');
const { parseSummary } = await import('../../core/summary.js');
const { readMoved, readLegacy } = await import('../../core/addresses.js');
const idOf = async (path) => findByPath(await currentTree(), path).node.id;
const at = (p) => text(gh, 'main', p);

await wsm.createThread({ path: `${D}consent/forms.md`, quote: 'Forms', body: 'Which form?' });

// --- moved, sub-pages and all ---
await changeAddress(await idOf('consent/README.md'), 'Asking first');
assert.equal(ws.get().threads[0].path, `${D}consent/forms.md`);
await wsm.save();
assert.equal(at(`${D}consent/README.md`), null);
assert.equal(at(`${D}consent/forms.md`), null);
assert.match(at(`${D}asking-first/README.md`), /\[Gear\]\(\.\.\/gear\.md\)/);
assert.match(at(`${D}README.md`), /\[forms\]\(asking-first\/forms\.md\)/);
assert.match(at(`${D}gear.md`), /\[Consent\]\(asking-first\/README\.md\)/);
assert.match(at(`${D}SUMMARY.md`), /\* \[Consent\]\(asking-first\/README\.md\)\n {2}\* \[Forms\]\(asking-first\/forms\.md\)/);
assert.deepEqual(readMoved(at(MOVED)), { '5.-consent': 'asking-first', 'old-gear': 'gear', consent: 'asking-first', 'consent/forms': 'asking-first/forms' });
assert.equal(readLegacy(at(LEGACY))['Consent-Forms'], 'asking-first/forms');
await wsm.refreshThreads();
assert.equal(ws.get().threads[0].path, `${D}asking-first/forms.md`, 'its comments are still its comments');

// --- a page deleted: what led to it leads to the page above it ---
await deletePage(await idOf('gear.md'));
await wsm.save();
assert.equal(at(`${D}gear.md`), null);
assert.equal(readMoved(at(MOVED))['old-gear'], '');
assert.equal(readMoved(at(MOVED)).gear, '');
assert.equal(readLegacy(at(LEGACY))['Gear-Old'], '');

// --- taken back before it was saved: not a trace ---
const before = [at(MOVED), at(LEGACY), at(`${D}SUMMARY.md`)];
await deletePage(await idOf('asking-first/forms.md'));
wsm.discardAll();
await changeAddress(await idOf('asking-first/forms.md'), 'Paperwork');
await changeAddress(await idOf('asking-first/paperwork.md'), 'Forms');
assert.deepEqual(Object.keys(ws.get().drafts), [], 'there and back again is no change at all');
assert.deepEqual([at(MOVED), at(LEGACY), at(`${D}SUMMARY.md`)], before);

// --- a page nobody has seen yet needs no redirect ---
const rel = await addPage({ where: { inside: await idOf('asking-first/README.md') }, title: 'Draft' });
await renamePage(rel, 'Children');
await changeAddress(await idOf(rel), 'Children');
await wsm.save();
assert.ok(at(`${D}asking-first/children.md`));
assert.equal(at(`${D}asking-first/draft.md`), null);
assert.equal(at(MOVED), before[0]);
assert.ok(parseSummary(at(`${D}SUMMARY.md`)));

// --- a moved page's past goes along, also before the move is saved ---
const C = `${D}asking-first/children.md`;
await wsm.writeText(C, '# Children\n\nSee [forms](forms.md).\n');
await wsm.save();
const shas = async (p) => (await wsm.history(p, { limit: 50 })).map((v) => v.sha);
const past = await shas(C);
assert.ok(past.length >= 2);
await changeAddress(await idOf('asking-first/forms.md'), 'Paperwork');
await changeAddress(await idOf('asking-first/children.md'), 'Young people');
const N = `${D}asking-first/young-people.md`;
assert.deepEqual(await shas(N), past);
await wsm.save();
const now = await wsm.history(N, { limit: 50 });
assert.deepEqual(now.slice(1).map((v) => v.sha), past);
assert.equal(await wsm.readAsNow(await wsm.readAt(past[0], now[1].at), N, now[1].at), '# Children\n\nSee [forms](paperwork.md).\n', 'an older version links to where the page is now');
await gh.close();
process.exit(0);
