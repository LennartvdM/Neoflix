/**
 * What an editor types is what a visitor reads, whatever she types: quotes,
 * brackets, an ampersand. Every kind of block, written by the editor's own
 * serialiser and read by the site's compiler.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { serializePage } from '../core/gitbook/serialize.js';
import { parsePage } from '../core/gitbook/parse.js';
import { compilePage, publishedNames } from '../../scripts/lib/compile-docs.mjs';
import './support/register.mjs';
import { addressFault, forMarkdown, webAddress } from '../core/webAddress.js';
import { bibtex, vancouver } from '../../pages/publications/citations.js';
import { formatDate, isDate } from '../../pages/publications/paper.js';

const { uniqueAssetName } = await import('../app/lib/assets.js');

const PIC = '.gitbook/assets/Mother & child.png';
const BLOCKS = {
  tab: '{% tabs %}\n{% tab title="WORD" %}\nx\n{% endtab %}\n{% endtabs %}',
  details: '<details>\n\n<summary>WORD</summary>\n\nx\n\n</details>',
  caption: `<figure><img src="${PIC.replace('&', '&amp;')}" alt="x"><figcaption>WORD</figcaption></figure>`,
  alt: `<figure><img src="${PIC.replace('&', '&amp;')}" alt="WORD"><figcaption></figcaption></figure>`,
  file: `{% file src="${PIC.replace('&', '&amp;')}" %}\nWORD\n{% endfile %}`,
  code: '{% code title="WORD" %}\n```\nx\n```\n{% endcode %}',
  card: '<table data-view="cards"><thead><tr><th></th><th data-hidden data-card-target data-type="content-ref"></th></tr></thead><tbody><tr><td><strong>WORD</strong></td><td><a href="https://x.org/?a=1&amp;b=2">x</a></td></tr></tbody></table>',
  hint: '{% hint style="info" %}\nWORD\n{% endhint %}',
};
const ODD = ['The "golden" hour', 'R&D & Ops', 'Saturation > 90%', 'a < b', "it's 'so'", '{braces} and 100%', 'back\\slash', 'één 👩🏽‍⚕️'];
const ctx = () => ({ assetMap: publishedNames(['Mother & child.png']), pageSlugs: new Set(), usedAssets: new Set() });
const put = (x, w) => (typeof x === 'string' ? x.split('WORD').join(w) : Array.isArray(x) ? x.map((y) => put(y, w)) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).filter(([k]) => k !== 'bid').map(([k, v]) => [k, put(v, w)])) : x);
const entities = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const wordsIn = (n) => (typeof n === 'string' ? n : n && typeof n === 'object' ? Object.values(n).map(wordsIn).join(' ') : '');

for (const [kind, src] of Object.entries(BLOCKS)) {
  test(`odd words in a ${kind} reach the visitor as typed`, () => {
    const page = parsePage(`# T\n\nBefore.\n\n${src}\n\nAfter.\n`);
    for (const word of ODD) {
      const c = ctx();
      const { ast } = compilePage(serializePage(page, { doc: put(page.doc, word), title: 'T', titleAnchor: null, frontmatter: {} }), 'a.md', c);
      const block = ast.children.find((n) => !['heading', 'paragraph'].includes(n.type));
      assert.ok(entities(wordsIn(block)).includes(word) || (kind === 'alt' && block.alt === word), `${word} → ${JSON.stringify(block)}`);
      assert.match(wordsIn(ast.children.at(-1)), /After\./, `${word}: the rest of the page is there`);
      if (kind === 'alt') assert.equal(block.alt, word);
      if (['caption', 'alt', 'file'].includes(kind)) assert.deepEqual([...c.usedAssets], ['Mother & child.png'], word);
      if (kind === 'card') assert.equal(block.cards[0].href, 'https://x.org/?a=1&b=2');
    }
  });
}

test('an end without a beginning doesn’t take the page down', () => {
  const { ast } = compilePage('# T\n\nBefore.\n\n</div>\n\nAfter.\n', 'a.md', ctx());
  assert.match(wordsIn(ast), /Before\.[\s\S]*After\./);
});

test('two files never share a name on the site', () => {
  const names = ['Ward.JPG', 'ward.jpg', 'camera 1.png', 'camera-1.png', '病房.png', '母婴.png'];
  const made = publishedNames(names);
  assert.equal(new Set(made.values()).size, names.length);
  assert.equal(made.get('ward.jpg'), 'ward.jpg', 'the plain one keeps its name');
  assert.equal(uniqueAssetName('Ward.JPG', new Set(['ward.jpg'])), 'Ward (1).JPG');
  assert.equal(uniqueAssetName('new.png', new Set(['ward.jpg'])), 'new.png');
});

test('an address as people type it', () => {
  assert.equal(webAddress('www.erasmusmc.nl'), 'https://www.erasmusmc.nl');
  assert.equal(webAddress(' example.org/a?b=1 '), 'https://example.org/a?b=1');
  assert.equal(webAddress('nurse@example.org'), 'mailto:nurse@example.org');
  for (const s of ['https://example.org', '/toolbox/x', '#here', '../a/b.md', 'b.md#c', '']) assert.equal(webAddress(s), s);
  assert.equal(forMarkdown('https://x.org/a_(b)'), 'https://x.org/a_%28b%29');
  assert.equal(addressFault('example.org'), null);
  assert.equal(addressFault(''), null);
  assert.ok(addressFault('our own site'));
});

test('a paper with a strange date still has citations', () => {
  const paper = (published) => ({ title: 'A title', authors: ['Ada B. Cole'], journal: 'J', published });
  for (const d of ['2022-31-07', '', null, '31-12-2024', '2022-00']) assert.match(bibtex(paper(d)) + vancouver(paper(d)), /A title/);
  assert.equal(formatDate('2022-31-07'), '2022-31-07');
  assert.deepEqual(['2024-02-29', '2024-02', '2024', '2023-02-29', '2022-31-07', '31-12-2024', ''].map(isDate), [true, true, true, false, false, false, false]);
});
