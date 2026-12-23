// Asking someone without the Studio to read a change before it is on the
// site (core/readFirst.js): the right pages, each with its own link.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isReadable, pagesToRead, readFirst } from '../core/readFirst.js';
import { SITE_FILES } from '../core/sitePages.js';
import { say } from '../../shared/say.js';

const page = (form) => `# Obtain **consent**\n\nFirst.\n\n## The form\n\n${form}\n\n## Afterwards\n\nKeep a copy.\n`;
const changed = { path: 'docs-content/in-action/consent.md', status: 'modified', before: page('Sign it.'), after: page('Sign it twice.') };
const fresh = { path: 'docs-content/pages/about-us.md', status: 'added', before: null, after: '# About us\n\n## Who\n\nWe.\n' };
const home = Object.keys(SITE_FILES).filter((p) => SITE_FILES[p].page.live === '/').map((path) => ({ path, status: 'modified', before: 'a', after: 'b' }));

test('the pages to read, each once, and where on them it changed', () => {
  const files = [changed, fresh, ...home];
  assert.deepEqual(
    pagesToRead(files).map(({ at, isNew, under }) => [at, isNew, under]),
    [['/toolbox/in-action/consent', false, ['The form']], ['/about-us', true, []], ['/', false, []]],
  );
  assert.equal(pagesToRead([changed])[0].title, 'Obtain consent');
  // Nothing to read: a page that goes, the menu, words only search engines show, a picture.
  for (const f of [{ ...changed, status: 'removed' }, { path: 'docs-content/SUMMARY.md', status: 'modified' }, { path: 'website/shared/routeMeta.js', status: 'modified' }, { path: 'docs-content/.gitbook/assets/a.png', status: 'added' }]) {
    assert.equal(isReadable(f), false, f.path);
  }
});

test('the message links to the pages in the preview, never to the live site', () => {
  const at = { preview: 'https://deploy-preview-7--x.netlify.app/', site: 'Example', from: 'Ria' };
  const { subject, body } = readFirst(pagesToRead([changed, fresh]), at);
  assert.equal(subject, say('Would you read this before it goes on {site}?', { site: 'Example' }));
  assert.match(body, /“Obtain consent”\n.*“The form”\nhttps:\/\/deploy-preview-7--x\.netlify\.app\/toolbox\/in-action\/consent\n/);
  assert.match(body, /netlify\.app\/about-us\n/);
  assert.match(body, /Ria$/);
  // Many pages stay a message; none is still a link.
  const many = readFirst(Array.from({ length: 11 }, (_, i) => ({ title: `P${i}`, at: `/p${i}`, isNew: false, under: [] })), at).body;
  assert.equal(many.match(/https:/g).length, 8);
  assert.ok(many.includes(say('And {n} more pages.', { n: 3 })));
  assert.match(readFirst([], at).body, /netlify\.app\n/);
});
