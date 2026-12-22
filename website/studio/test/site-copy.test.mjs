// The copy of the site someone can take home: its readable half
// (core/siteCopy.js), over this site's own toolbox and over what can go wrong.
//
//   node --test studio/test/site-copy.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { assembleToolbox } from '../../scripts/lib/assemble-toolbox.mjs';
import { bookHtml, wordsHtml } from '../core/siteCopy.js';

const DOCS = new URL('../../../docs-content/', import.meta.url);
const site = { name: 'A & B', host: 'site.example', url: 'https://site.example' };
const book = (files, more = {}) => bookHtml({ site, when: '1 May 2026', toolbox: { name: 'Guide', ...assembleToolbox({ files, assetMap: more.assetMap, assetUrl: more.assetUrl, onError: () => {} }) }, ...more });
const plain = (html) => html.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ');
const dead = (html) => {
  const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  return [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]).filter((to) => !ids.has(to));
};

test('every page of this toolbox is in it, once, and no link inside it is dead', () => {
  const files = new Map(readdirSync(DOCS, { recursive: true }).map((f) => String(f).replace(/\\/g, '/')).filter((f) => f.endsWith('.md') && !f.startsWith('.gitbook/')).map((f) => [f, readFileSync(new URL(encodeURI(f), DOCS), 'utf8')]));
  const { manifest } = assembleToolbox({ files, onError: () => {} });
  const html = book(files);
  const listed = [];
  const walk = (items) => items.forEach((n) => (manifest.pages[n.slug] && listed.push(n.slug), walk(n.children || [])));
  [...manifest.sections, { items: manifest.own || [] }].forEach((s) => walk(s.items));
  assert.equal((html.match(/<section id="p-/g) || []).length, listed.length);
  assert.deepEqual(dead(html), []);
  assert.doesNotMatch(html, /undefined|\[object Object\]|href="\/|src="\//);
});

const SUMMARY = '# Table of contents\n\n* [Welcome](README.md)\n* Level: [Basics](basics/README.md)\n  * [Start](basics/start.md)\n';
const files = (start) => new Map([['SUMMARY.md', SUMMARY], ['README.md', '# Welcome\n\nHello <b>you</b> & me.\n'], ['basics/README.md', '# Basics\n\nWords.\n'], ['basics/start.md', `# Start\n\n${start}\n`]]);

test('what needs a click on the site stands open here', () => {
  const html = book(files('{% tabs %}\n{% tab title="One" %}\nfirst\n{% endtab %}\n\n{% tab title="Two" %}\nsecond\n{% endtab %}\n{% endtabs %}\n\n<details>\n\n<summary>More</summary>\n\nhidden\n\n</details>'));
  for (const w of ['One', 'first', 'Two', 'second', 'More', 'hidden']) assert.match(plain(html), new RegExp(`\\b${w}\\b`));
  assert.match(html, /<title>A &amp; B, 1 May 2026<\/title>/);
});

test('links and pictures: a page in here, a file beside it, the site, or named as someone else’s', () => {
  const html = book(files('[top](../README.md#nowhere) and [away](/elsewhere)\n\n![map](../.gitbook/assets/map.png)\n\n![theirs](https://other.example/x.png)'), {
    assetMap: new Map([['map.png', 'map.png']]),
    assetUrl: (n) => `/docs/${n}`,
    fileAt: (a) => (a === '/docs/map.png' ? 'files/map.png' : null),
    missing: ['a/lost.pdf'],
  });
  assert.deepEqual(dead(html), []);
  assert.match(html, /src="files\/map\.png"/);
  assert.match(html, /href="https:\/\/site\.example\/elsewhere"/);
  assert.match(html, /another website[\s\S]*other\.example\/x\.png<\/a>/);
  assert.match(html, /couldn’t be fetched[\s\S]*a\/lost\.pdf/);
});

test('of a page’s values only the words, sentences whole', () => {
  const words = wordsHtml({
    title: 'Hello <you>',
    id: 'intro',
    videos: [{ video: { $call: 'assetUrl', args: ['/x.mp4'] }, alt: 'Blurred' }],
    headlines: [{ firstLine: 'Care takes', secondLine: 'precision.', sectionTarget: 'cost' }],
    sectionTargets: ['cost'],
    header: { line1: 'Yet,', line2prefix: '', line2highlight: 'reflection', line2suffix: ' ', line3: 'helps' },
    steps: [{ text: 'Record,' }, { text: ' Reflect.' }],
    since: 2024,
    link: 'https://x.example',
  });
  assert.deepEqual(words.map(plain).map((s) => s.trim()), ['Hello <you>', 'Care takes precision.', 'Yet, reflection helps', 'Record, Reflect.']);
});
