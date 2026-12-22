// A new site takes its address and repository from the host that builds it
// (scripts/fill-in.mjs), until it writes down its own.
//
//   node --test studio/test/fill-in.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fillIn } from '../../scripts/fill-in.mjs';
import { BLANK, studioName } from '../core/blankSite.js';
import { getField } from '../core/jsfields.js';

const config = (url = BLANK.url, owner = BLANK.repo.owner, name = BLANK.repo.name) => `/** Whose. */\nexport const SITE_NAME = 'New site';\nexport const SITE_URL = '${url}'; // no slash\nexport const REPO = { owner: '${owner}', name: '${name}' };\n`;
const NETLIFY = { NETLIFY: 'true', URL: 'https://quiet-otter-123.netlify.app', REPOSITORY_URL: 'https://github.com/the-hospital/our-site' };
const said = (text) => ['SITE_URL', 'REPO.owner', 'REPO.name'].map((at) => getField(text, at));

test('on Netlify the stand-ins become the site’s own', () => {
  const { text, filled, missing } = fillIn(config(), NETLIFY);
  assert.deepEqual(said(text), ['https://quiet-otter-123.netlify.app', 'the-hospital', 'our-site']);
  assert.deepEqual([filled, missing], [['SITE_URL', 'REPO'], []]);
  assert.match(text, /^\/\*\* Whose\. \*\/\n[\s\S]*; \/\/ no slash\n/, 'the rest stays as it was');
  assert.deepEqual(said(fillIn(config(), { ...NETLIFY, URL: 'http://www.site.org/', REPOSITORY_URL: 'git@github.com:the-hospital/our-site.git' }).text), ['https://www.site.org', 'the-hospital', 'our-site']);
});

test('what a site wrote down stays, each by itself', () => {
  const own = config('https://site.org', 'someone', 'site');
  assert.deepEqual(fillIn(own, NETLIFY), { text: own, filled: [], missing: [] });
  assert.deepEqual(said(fillIn(config('https://site.org'), NETLIFY).text), ['https://site.org', 'the-hospital', 'our-site']);
  // Somebody's account may really be called that.
  assert.deepEqual(said(fillIn(config('https://site.org', 'your-account', 'site'), NETLIFY).text), ['https://site.org', 'your-account', 'site']);
});

test('elsewhere nothing changes, and what the host doesn’t say is named', () => {
  assert.deepEqual(fillIn(config(), { ...NETLIFY, NETLIFY: undefined }), { text: config(), filled: [], missing: [] });
  const bare = fillIn(config(), { NETLIFY: 'true', REPOSITORY_URL: 'https://gitlab.com/a/b' });
  assert.deepEqual(bare, { text: config(), filled: [], missing: ['SITE_URL', 'REPO'] });
});

test('the Studio has a name of its own at GitHub before the site has one', () => {
  assert.equal(studioName({ name: 'New site Studio', siteName: 'New site', repo: { name: 'our-site' } }), 'our-site Studio');
  assert.equal(studioName({ name: 'Ward 7 Studio', siteName: 'Ward 7', repo: { name: 'our-site' } }), 'Ward 7 Studio');
});
