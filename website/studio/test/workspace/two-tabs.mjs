// The Studio open twice in one browser: what one tab saves, the other doesn't
// save again, and both work on in one change request.
import assert from 'node:assert/strict';
import { setup, sleep, text } from '../support/workspace-env.mjs';

const A = 'docs-content/a.md';
const B = 'docs-content/b.md';
const page = (body) => `# Page\n\n${body}\n`;
const { gh, wsm, ws } = await setup({ 'docs-content/SUMMARY.md': '# TOC\n\n* [Page](a.md)\n', [A]: page('One.'), [B]: page('Bee.') }, { publishMode: 'change-requests' });
const until = async (ok, why) => {
  for (let i = 0; i < 100 && !ok(); i++) await sleep(30);
  assert.ok(ok(), why);
};

// Unsaved words, and then a second tab, which takes them along.
await wsm.writeText(A, page('One. First tab.'));
await wsm.flushEdits();
await sleep(400); // kept on this device
const tab = await import(new URL('../../app/state/workspace.js?tab=2', import.meta.url).href);
await tab.signInWithToken(gh.token);
assert.equal(await tab.readText(A), page('One. First tab.'));

await wsm.save();
const br = ws.get().branch;
assert.notEqual(br, 'main');
await until(() => tab.ws.get().branch === br && !Object.keys(tab.ws.get().drafts).length, 'the other tab goes along, with nothing left to save');
assert.equal(await tab.readText(A), page('One. First tab.'));

// Another page there: the same change request.
await tab.writeText(B, page('Bee. Second tab.'));
await tab.save();
assert.equal(text(gh, br, B), page('Bee. Second tab.'));
await until(() => ws.get().head === tab.ws.get().head, 'the first tab knows');
assert.equal(await wsm.readText(B), page('Bee. Second tab.'));
assert.equal(tab.ws.get().crs.filter((c) => c.status === 'open').length, 1);

// Both write on in the same words: the one that saves last has added to them, and isn't asked anything.
await wsm.switchBranch('main');
await tab.switchBranch('main');
await wsm.writeText(A, page('One. From one.'));
await sleep(400);
const third = await import(new URL('../../app/state/workspace.js?tab=3', import.meta.url).href);
sessionStorage.setItem('neoflix-studio-branch', 'main');
await third.signInWithToken(gh.token);
await third.writeText(A, page('One. From one. From three.'));
await wsm.save();
const next = ws.get().branch;
await until(() => third.ws.get().branch === next, 'along');
await third.save();
assert.equal(third.ws.get().save.conflicts, null);
assert.equal(text(gh, next, A), page('One. From one. From three.'));

// Someone who went to another change request in one tab stays there.
await tab.switchBranch(br);
await wsm.switchBranch('main');
await wsm.writeText(B, page('Bee. Apart.'));
await wsm.save();
await sleep(500);
assert.equal(tab.ws.get().branch, br);

await gh.close();
process.exit(0);
