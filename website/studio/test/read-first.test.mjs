// Asking someone without the Studio to read a change before it is on the
// site (core/readFirst.js): the right pages, each with its own link.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isReadable, pagesToRead, readFirst } from '../core/readFirst.js';
import { SITE_FILES } from '../core/sitePages.js';
import { say } from '../../shared/say.js';
import { askedFor, markChanged } from '../../pages/toolbox/changedWords.js';
import { compilePage } from '../../scripts/lib/compile-docs.mjs';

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
  assert.match(body, /“Obtain consent”\n.*“The form”\n.+\nhttps:\/\/deploy-preview-7--x\.netlify\.app\/toolbox\/in-action\/consent\?changed=\w+\n/);
  assert.match(body, /netlify\.app\/about-us\n/);
  assert.match(body, /Ria$/);
  // Many pages stay a message; none is still a link.
  const many = readFirst(Array.from({ length: 11 }, (_, i) => ({ title: `P${i}`, at: `/p${i}`, isNew: false, under: [], marks: '' })), at).body;
  assert.equal(many.match(/https:/g).length, 8);
  assert.ok(many.includes(say('And {n} more pages.', { n: 3 })));
  assert.match(readFirst([], at).body, /netlify\.app\n/);
});

test('the link brings along which passages to mark, and the page finds them', () => {
  const card = (words) => `<table data-view="cards"><tbody><tr><td>${words}</td></tr><tr><td>Stays</td></tr></tbody></table>`;
  const text = (a, b, c, d) => `# Page\n\nThe first.\n\n* One\n* ${a}\n\n## ${b}\n\n<details>\n\n<summary>More</summary>\n\n${c}\n\n</details>\n\n${card(d)}\n`;
  const file = (before, after) => ({ path: 'docs-content/a.md', status: 'modified', before, after });
  const marked = (f) => {
    const [{ marks }] = pagesToRead([f]);
    // The site's own build knows its pages and pictures; the Studio's reading here doesn't. The words are the same.
    const { ast } = compilePage(f.after, 'a.md', { assetMap: new Map(), pageSlugs: new Set(['a']), usedAssets: new Set(), assetUrl: (n) => `/docs-assets/${n}` });
    const out = [];
    const walk = (n) => {
      if (n.changed) out.push(JSON.stringify(n).match(/"(?:value|body)":"(?:<p>)?([^"<]+)/)?.[1]);
      if (n.type === 'details') out.push(n.open ? 'open' : 'closed');
      [...(n.children || []), ...(n.cards || [])].forEach(walk);
    };
    walk(markChanged(ast, askedFor(marks) || new Set()));
    return out;
  };
  const was = text('Two', 'A heading', 'Folded away.', 'Card');
  assert.deepEqual(marked(file(was, text('Two and a half', 'A heading', 'Folded away.', 'Card'))), ['Two and a half', 'closed']);
  assert.deepEqual(marked(file(was, text('Two', 'Another heading', 'Folded up.', 'New card'))), ['Another heading', 'open', 'Folded up.', 'New card']);
  assert.deepEqual(marked(file(was, was)), ['closed']);

  const less = file(`${was}\nThe last.\n`, was);
  assert.equal(pagesToRead([less])[0].marks, '');
  assert.ok(readFirst(pagesToRead([less]), { preview: 'https://p.example', site: 'S', from: 'R' }).body.includes(say('Something was taken out.')));
  assert.equal(pagesToRead([file(was, text('Three', 'A heading', 'Folded away.', 'Card'))])[0].less, false);
});
