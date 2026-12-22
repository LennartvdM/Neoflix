// What belongs to a site and what is shared (scripts/lib/site-files.mjs),
// and Neoflix's own list of pages. CI builds a whole site from starter/.
//
//   node --test studio/test/new-site.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { OWN, NEOFLIX, isShared } from '../../scripts/lib/site-files.mjs';
import { RECORD } from '../../scripts/lib/update-plan.mjs';
import { pageAt, pageOfFile } from '../core/sitePages.js';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
const covers = (entry, file) => (entry.endsWith('/') ? file.startsWith(entry) : file === entry);

test('every file listed as a site’s own exists here, and the starter has one', () => {
  const own = OWN.filter((entry) => entry !== RECORD); // new-site.mjs writes that one
  for (const entry of [...own, ...NEOFLIX]) assert.ok(files.some((f) => covers(entry, f)), `${entry} is listed, but there is no such file`);
  for (const entry of own) assert.ok(files.some((f) => covers(`starter/${entry}`, f)), `starter/ has no ${entry}`);
});

test('the starter never brings its own copy of a shared file', () => {
  for (const f of files.filter((x) => x.startsWith('starter/'))) assert.ok(!isShared(f.slice('starter/'.length)), `${f} would replace a shared file`);
});

test('Neoflix: an address and a file lead to their page', () => {
  assert.equal(pageAt('/').id, 'home');
  assert.equal(pageAt('/contact').id, 'neoflix');
  assert.equal(pageAt('/publications/some-paper').id, 'publications');
  assert.equal(pageAt('/neoflix/deeper'), undefined);
  assert.equal(pageAt('/toolbox'), undefined);
  assert.equal(pageOfFile('website/public/papers/a.pdf').id, 'publications');
  assert.equal(pageOfFile('website/shared/routeMeta.js').id, 'seo');
  assert.equal(pageOfFile('website/site.pages.js'), undefined);
});
