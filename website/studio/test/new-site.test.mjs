// What belongs to a site and what is shared (scripts/lib/site-files.mjs),
// and Neoflix's own list of pages. CI builds a whole site from starter/.
//
//   node --test studio/test/new-site.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { OWN, NEOFLIX, isShared } from '../../scripts/lib/site-files.mjs';
import { RECORD } from '../../scripts/lib/update-plan.mjs';
import { filesOf, progress } from '../core/firstSteps.js';
import { BLANK } from '../core/blankSite.js';
import { getField } from '../core/jsfields.js';
import { pageAt, pageOfFile } from '../core/sitePages.js';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter(Boolean);
const covers = (entry, file) => (entry.endsWith('/') ? file.startsWith(entry) : file === entry);

test('every file listed as a site’s own exists here, and the starter has one', () => {
  const own = OWN.filter((entry) => entry !== RECORD); // new-site.mjs writes that one
  // Updates come from here, so this repository has nowhere to take them from; and its visitors would send lessons, not stories.
  const elsewhere = ['.github/workflows/update.yml', 'website/pages/stories/'];
  for (const entry of [...own, ...NEOFLIX].filter((e) => !elsewhere.includes(e))) assert.ok(files.some((f) => covers(entry, f)), `${entry} is listed, but there is no such file`);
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

test('the starter’s config holds the stand-ins the code knows', () => {
  const text = readFileSync(`${ROOT}starter/website/site.config.js`, 'utf8');
  const at = { SITE_NAME: BLANK.name, SITE_URL: BLANK.url, CONTACT_EMAIL: BLANK.email, 'REPO.owner': BLANK.repo.owner, 'REPO.name': BLANK.repo.name };
  for (const [path, value] of Object.entries(at)) assert.equal(getField(text, path), value, path);
});

test('a new site starts with every first step still to do', async () => {
  const { FIRST_STEPS } = await import('../../../starter/website/site.start.js');
  const texts = Object.fromEntries(filesOf(FIRST_STEPS).map((f) => [f, readFileSync(`${ROOT}starter/${f}`, 'utf8')]));
  for (const { words = [] } of FIRST_STEPS) {
    for (const { file, at, is } of words) {
      if (at) assert.equal(getField(texts[file], at), is, `${file}, ${at}`);
      else assert.ok(texts[file].includes(is), `${file} doesn't say “${is}”`);
    }
  }
  assert.ok(progress(FIRST_STEPS, texts, texts).every((s) => !s.done));
});

test('a new site has every rule its code points to', () => {
  const numbers = (text) => new Set([...text.matchAll(/^(\d+)\. \*\*/gm)].map((m) => Number(m[1])));
  const rules = numbers(readFileSync(`${ROOT}website/RULES.md`, 'utf8'));
  const here = numbers(readFileSync(`${ROOT}CLAUDE.md`, 'utf8').split('## Hard rules')[1]);
  for (const n of rules) assert.ok(here.has(n), `CLAUDE.md has no rule ${n}`);
  // Only Neoflix's homepage has two versions, and only its editor speaks of them.
  const NOT_THERE = new Set([3]);
  for (const f of files.filter((x) => isShared(x) && /\.(m?jsx?|css|md|toml|sh|html)$/.test(x) && x !== 'website/RULES.md')) {
    const text = readFileSync(`${ROOT}${f}`, 'utf8');
    if (!text.includes('CLAUDE.md')) continue;
    for (const [, n] of text.matchAll(/\brules? (\d+)\b/g)) assert.ok(rules.has(Number(n)) || NOT_THERE.has(Number(n)), `${f} points to rule ${n}, which a new site doesn't have`);
  }
  assert.match(readFileSync(`${ROOT}starter/CLAUDE.md`, 'utf8'), /^@website\/RULES\.md$/m);
});
