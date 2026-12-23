// The one description of every page the Studio edits (website/site.pages.js):
// that it is complete, and that what it names exists.
//
//   node --test studio/test/site-pages.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { DOCK } from '../../site.nav.js';
import { SITE_PAGES } from '../../site.pages.js';
import { SITE_FILES, pageAt, pageOfFile } from '../core/sitePages.js';
import { ROUTE_META } from '../../shared/routeMeta.js';
import { getField } from '../core/jsfields.js';
import { fileOf, problemsWith } from '../core/describedPage.js';

const ROOT = new URL('../../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, ROOT), 'utf8');

test('every page is fully described, once', () => {
  assert.equal(new Set(SITE_PAGES.map((p) => p.id)).size, SITE_PAGES.length);
  for (const p of SITE_PAGES) {
    for (const k of ['id', 'name', 'nav', 'icon', 'sub', 'desc', 'keys']) assert.ok(p[k], `${p.id} has no ${k}`);
    assert.ok(p.live === null || ROUTE_META[p.live], `${p.id}: the site has no page at ${p.live}`);
    for (const a of p.also || []) assert.ok(ROUTE_META[a], `${p.id}: the site has no page at ${a}`);
  }
  const files = SITE_PAGES.flatMap((p) => Object.keys(p.files));
  assert.equal(new Set(files).size, files.length, 'a file belongs to one page');
});

test('every page has an icon, and an editor or a description to draw one from', () => {
  const icons = read('website/studio/app/site/pageIcons.js');
  const editors = read('website/studio/app/site/editors.js');
  for (const p of SITE_PAGES) {
    assert.match(icons, new RegExp(`\\b${p.icon}: `), `no icon called ${p.icon}`);
    assert.ok(p.edit || new RegExp(`\\b${p.id}: \\w+Editor`).test(editors), `${p.id} has no editor: describe its fields in \`edit\``);
    const valueAt = (at) => getField(read(fileOf(p, at)), at);
    if (p.edit) assert.deepEqual(problemsWith(p, valueAt), []);
  }
});

test('every file is there, with the values the Studio edits in it', () => {
  for (const [path, f] of Object.entries(SITE_FILES)) {
    assert.ok(existsSync(new URL(path, ROOT)), path);
    for (const name of f.names) assert.notEqual(getField(read(path), name), undefined, `${path} has no ${name}`);
  }
});

test('the preview can show every value it is sent', () => {
  // pages/draftContent.js puts the words in place; a file it doesn't know stays as published.
  const words = read('website/pages/draftWords.js');
  const put = words.includes('...PUT_PAPERS,') ? words + read('website/pages/publications/draft.js') : words;
  for (const [path, f] of Object.entries(SITE_FILES)) if (f.preview !== false) assert.ok(put.includes(`'${path}':`), `add ${path} to PUT in pages/draftWords.js`);
});

test('an address and a file lead to their page', () => {
  for (const page of SITE_PAGES) {
    if (page.live) assert.equal(pageAt(page.live), page);
    for (const path of Object.keys(page.files)) assert.equal(pageOfFile(path), page);
    if (page.pictures) assert.equal(pageOfFile(`${page.pictures}a.webp`), page);
  }
  assert.equal(pageAt('/toolbox'), undefined);
  assert.equal(pageOfFile('website/site.pages.js'), undefined);
});

test('the dock’s entries have an icon, and lead to a page', () => {
  const [, icons] = read('website/shared/MobileDock.jsx').match(/^const ICONS = \{(.*)\};$/m);
  for (const d of DOCK) {
    assert.match(icons, new RegExp(`\\b${d.icon}: `), `no icon called ${d.icon} in the dock`);
    assert.ok(ROUTE_META[d.to], `the dock leads to ${d.to}, which isn’t a page`);
  }
});
