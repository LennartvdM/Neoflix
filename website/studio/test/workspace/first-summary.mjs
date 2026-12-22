// The save that starts a change request says what the words were and what
// they are, though it opens another version on the way.
import assert from 'node:assert/strict';
import { setup } from '../support/workspace-env.mjs';

const HOME = 'website/pages/home/content.js';
const SUM = 'docs-content/SUMMARY.md';
const contents = '# Table of contents\n\n* [Intro](intro.md)\n';
const { gh, wsm, ws } = await setup({ [HOME]: "export let TAGLINE = 'Old words';\n", [SUM]: contents, 'docs-content/intro.md': '# Intro\n' }, { publishMode: 'change-requests' });

await wsm.readText(HOME);
await wsm.readText(SUM);
await wsm.writeText(HOME, "export let TAGLINE = 'New words';\n");
await wsm.writeText('docs-content/next.md', '# Next\n', { baseSha: null });
await wsm.writeText(SUM, `${contents}* [Next](next.md)\n`);
await wsm.save();

const [cr] = ws.get().crs;
assert.match(cr.summary, /“Old words” → “New words”/);
assert.match(cr.summary, /New page/);
assert.doesNotMatch(cr.summary, /“Intro”/, 'a page that was there already isn’t called new');
await gh.close();
process.exit(0);
