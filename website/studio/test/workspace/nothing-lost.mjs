// Someone else, or she herself, changes something around a page she is writing
// in: a page that moves, a heading, the contents, another change request.
import assert from 'node:assert/strict';
import { setup, sleep, text } from '../support/workspace-env.mjs';

const D = 'docs-content/';
const MOVED = 'website/pages/toolbox/movedPages.js';
const LEGACY = 'website/pages/toolbox/legacySlugMap.js';
const table = (rows) => `export const MOVED_PAGES = {\n${rows.map(([a, b]) => `  '${a}': '${b}',\n`).join('')}};\n`;
const contents = (gear = 'gear.md', name = 'Gear') => `# Table of contents\n\n* [Welcome](README.md)\n* [Consent](consent.md)\n* [${name}](${gear})\n`;
const gear = (one, two = 'Two.', head = 'Cameras') => `# Gear\n\n${one}\n\n## ${head}\n\n${two}\n`;
const link = (id, to = 'gear.md') => `# Consent\n\nSee [it](${to}#${id}).\n`;

const { gh, wsm, ws, settings } = await setup({
  [D + 'SUMMARY.md']: contents(),
  [D + 'README.md']: '# Welcome\n',
  [D + 'gear.md']: gear('One.'),
  [D + 'consent.md']: link('cameras'),
  [MOVED]: table([]),
  [LEGACY]: 'const legacySlugMap = {\n};\n\nexport default legacySlugMap;\n',
});
const tree = await import('../../app/state/tree.js');
const at = (path) => text(gh, 'main', path);
const idOf = async (rel) => tree.findByPath(await tree.currentTree(), rel).node.id;

// A colleague renames a heading on the page she has an unsaved edit in: the links keep going there.
const { baseSha } = await wsm.readVersion(D + 'gear.md');
await wsm.writeText(D + 'gear.md', gear('One, hers.'), { baseSha });
gh.commitFiles('main', { [D + 'gear.md']: gear('One.', 'Two.', 'Mobile devices'), [D + 'consent.md']: link('mobile-devices') }, 'theirs');
await wsm.refresh();
await wsm.save();
assert.equal(at(D + 'gear.md'), gear('One, hers.', 'Two.', 'Mobile devices'));
assert.equal(at(D + 'consent.md'), link('mobile-devices'));

// A new address for a page someone else changed meanwhile: not before she has saved.
await wsm.writeText(D + 'gear.md', gear('One, again.', 'Two.', 'Mobile devices'));
gh.commitFiles('main', { [D + 'gear.md']: gear('One, hers.', 'Two, theirs.', 'Mobile devices') }, 'theirs');
await wsm.refresh();
await assert.rejects(tree.changeAddress(await idOf('gear.md'), 'Equipment'), /Save first/);
await wsm.save();
assert.equal(at(D + 'gear.md'), gear('One, again.', 'Two, theirs.', 'Mobile devices'));

// A colleague gives the page she is writing in another address: her words are on that page, and there is one.
await wsm.writeText(D + 'gear.md', gear('One, once more.', 'Two, theirs.', 'Mobile devices'));
gh.commitFiles('main', { [D + 'gear.md']: null, [D + 'equipment.md']: at(D + 'gear.md'), [D + 'consent.md']: link('mobile-devices', 'equipment.md'), [D + 'SUMMARY.md']: contents('equipment.md'), [MOVED]: table([['gear', 'equipment']]) }, 'moved');
await wsm.save();
assert.equal(ws.get().save.conflicts, null);
assert.equal(at(D + 'gear.md'), null);
assert.equal(at(D + 'equipment.md'), gear('One, once more.', 'Two, theirs.', 'Mobile devices'));
assert.equal(await tree.whereNow('gear.md'), 'equipment.md', 'and her screen can go there');

// One that was deleted leads to the page above it, which isn't hers to write these words in.
await wsm.writeText(D + 'consent.md', '# Consent\n\nHers.\n');
gh.commitFiles('main', { [D + 'consent.md']: null, [MOVED]: table([['gear', 'equipment'], ['consent', '']]) }, 'deleted');
await assert.rejects(wsm.save());
assert.equal(at(D + 'README.md'), '# Welcome\n');
await wsm.resolveConflict(D + 'consent.md', 'mine');
assert.equal(at(D + 'consent.md'), '# Consent\n\nHers.\n');

// A new page, asked for while the contents were read again.
const where = { inside: await idOf('consent.md') };
gh.commitFiles('main', { [D + 'SUMMARY.md']: contents('equipment.md', 'Our gear') }, 'theirs');
await wsm.refresh();
assert.equal(await tree.addPage({ where, title: 'Forms' }), 'consent/forms.md');
await wsm.save();
assert.match(at(D + 'SUMMARY.md'), /\* \[Consent\]\(consent\.md\)\n {2}\* \[Forms\]\(consent\/forms\.md\)\n\* \[Our gear\]/);

// Discard: the title in the menu goes back too.
await tree.renamePage('equipment.md', 'Wrong name');
await tree.discardPage('equipment.md');
assert.equal(tree.findByPath(await tree.currentTree(), 'equipment.md').node.title, 'Gear');

// Discard on a page that got another address: its text goes back, the page stays.
await tree.changeAddress(await idOf('equipment.md'), 'Tools');
await wsm.writeText(D + 'tools.md', '# Gear\n\nNonsense.\n');
assert.equal((await tree.savedPage('tools.md')).moved, true);
await tree.discardPage('tools.md');
await wsm.save();
assert.equal(at(D + 'tools.md'), gear('One, once more.', 'Two, theirs.', 'Mobile devices'));
assert.match(at(MOVED), /'?gear'?:\s*'tools'/);
await tree.addPage({ where: { after: await idOf('tools.md') }, title: 'Never saved' });
assert.equal(await tree.savedPage('never-saved.md'), null, 'nothing to go back to');
wsm.discardAll();

// The autosave comes while she goes to another change request: nothing travels along.
settings.set({ publishMode: 'change-requests' });
await wsm.openChangeRequest('Other work');
await wsm.writeText(D + 'consent.md', '# Consent\n\nIn the request.\n');
await wsm.save();
const other = ws.get().branch;
await wsm.writeText(D + 'consent.md', '# Consent\n\nIn the request, unsaved.\n');
await wsm.switchBranch('main');
settings.set({ autosave: true, autosaveSeconds: 0.1 });
await wsm.writeText(D + 'tools.md', '# Gear\n\nOn live.\n');
gh.onRequest = () => sleep(150);
await wsm.switchBranch(other);
await sleep(1500);
gh.onRequest = null;
settings.set({ autosave: false });
assert.equal(ws.get().branch, other);
assert.equal(await wsm.readText(D + 'consent.md'), '# Consent\n\nIn the request, unsaved.\n');
assert.notEqual(await wsm.readText(D + 'tools.md'), '# Gear\n\nOn live.\n');
assert.equal(ws.get().crs.length, 1, 'and no change request nobody asked for');
await wsm.switchBranch('main');
assert.equal(await wsm.readText(D + 'tools.md'), '# Gear\n\nOn live.\n');

await gh.close();
process.exit(0);
