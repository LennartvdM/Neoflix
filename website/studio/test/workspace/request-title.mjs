// She gives a change request a title and a description while the Studio is
// still working out the summary of her last save: hers stay.
import assert from 'node:assert/strict';
import { setup, sleep, hold } from '../support/workspace-env.mjs';

const P = 'docs-content/page.md';
const { gh, wsm, ws } = await setup({ 'docs-content/SUMMARY.md': '# TOC\n\n* [Page](page.md)\n', [P]: '# Page\n\nLive.\n' }, { publishMode: 'change-requests' });
await wsm.writeText(P, '# Page\n\nLive one.\n');
await wsm.save();
await sleep(200);
const h = hold(gh, /^GET .*\/compare\//); // GitHub is slow
await wsm.writeText(P, '# Page\n\nLive one two.\n\n# More\n');
await wsm.save();
await h.reached;
const { id } = ws.get().crs[0];
await wsm.updateChangeRequest(id, { title: 'For the ethics board' });
await wsm.updateChangeRequest(id, { description: 'Read by the lawyer.' });
h.release();
await sleep(500);
const cr = ws.get().crs[0];
assert.equal(cr.title, 'For the ethics board');
assert.equal(cr.description, 'Read by the lawyer.');
const [pr] = [...gh.pulls.values()];
assert.equal(pr.title, 'For the ethics board');
assert.match(pr.body, /Read by the lawyer\.[\s\S]*\+3 /, 'and the summary of the last save is under it');

await gh.close();
process.exit(0);
