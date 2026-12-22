// Whose site this is stands in one file, website/site.config.js. A name,
// address or repository typed anywhere else in the code is a string that
// stays behind when the site moves to its owner's accounts.
//
//   node --test studio/test/site-identity.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as site from '../../site.config.js';

const WEBSITE = fileURLToPath(new URL('../../', import.meta.url));
const SKIP_DIRS = new Set(['node_modules', 'dist', 'generated', 'public', 'framer-map', 'travelling', 'test']);

// Files that may say it, and why.
const MAY = {
  'site.config.js': 'the one place',
  'pages/neoflix/content.js': 'the page’s own words, edited in the Studio',
  'pages/toolbox/legacyGitbookUrls.js': 'addresses of the retired GitBook space',
  'lib/utils/renderMarkdown.js': 'turns those old addresses into today’s',
  'studio/app/config.js': 'the retired mirror’s repository (mirror.source)',
};

function* sources(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (!SKIP_DIRS.has(e.name)) yield* sources(join(dir, e.name));
    } else if (/\.(js|jsx|mjs|css|html)$/.test(e.name)) yield join(dir, e.name);
  }
}

// Comments may name the site; only what the code says counts. An address
// holds '//', so a line comment is one that starts its line or follows a space.
const code = (text) =>
  text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(^|\s)\/\/.*$/gm, '$1');

test('the site’s address, repository owner and Studio name are typed in site.config.js only', () => {
  const said = [
    site.SITE_HOST,
    site.REPO.owner,
    `${site.REPO.owner}/${site.REPO.name}`,
    site.STUDIO_NAME,
    site.TOOLBOX_NAME,
  ];
  const found = [];
  for (const file of sources(WEBSITE)) {
    const rel = relative(WEBSITE, file).replaceAll('\\', '/');
    if (MAY[rel]) continue;
    const text = code(readFileSync(file, 'utf8'));
    for (const s of said) if (text.includes(s)) found.push(`${rel}: ${s}`);
  }
  assert.deepEqual(found, [], `import it from site.config.js instead:\n  ${found.join('\n  ')}`);
});

test('site.config.js is plain data Node can load', () => {
  const text = code(readFileSync(join(WEBSITE, 'site.config.js'), 'utf8'));
  assert.ok(!/\bimport\b/.test(text), 'no imports, no import.meta');
  assert.match(site.SITE_URL, /^https:\/\/[^/]+$/, 'an origin without a trailing slash');
  assert.ok(!site.SITE_HOST.startsWith('www.'));
  assert.match(site.CONTACT_EMAIL, /^\S+@\S+$/);
});

test('the installable-app manifest carries the site’s name', () => {
  // Browsers fetch it as a plain file, so it can't import the config.
  const m = JSON.parse(readFileSync(join(WEBSITE, 'public/site.webmanifest'), 'utf8'));
  assert.equal(m.name, site.SITE_NAME);
  assert.equal(m.short_name, site.SITE_NAME);
});
