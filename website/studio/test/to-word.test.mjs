// A page as a Word file (core/toWord.js): read back with core/wordFile.js,
// every word of every page of the toolbox has to be in it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import JSZip from 'jszip';
import { toWord } from '../core/toWord.js';
import { readWord, pagesFrom, pageText } from '../core/wordFile.js';
import { parsePage } from '../core/gitbook/parse.js';
import { say } from '../../shared/say.js';

const DOCS = new URL('../../../docs-content/', import.meta.url);
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
const linkTo = (to) => (/^https?:/.test(to) ? to : to.endsWith('.md') ? `https://site.example/${to.slice(0, -3)}` : null);
const pictureOf = async (src) => (src.includes('gone') ? null : { data: PNG, type: 'png', width: 1200, height: 600 });
const word = (raw) => {
  const p = parsePage(raw);
  return toWord({ title: p.title, description: p.frontmatter?.data.description, blocks: p.doc.content }, { linkTo, pictureOf, from: 'site.example' });
};

/** The words in blocks, each with how often. */
function words(node) {
  let all = '';
  const go = (n) => {
    if (n.type === 'text') all += n.text;
    if (n.type === 'tab') all += ` ${n.attrs?.title || ''} `;
    if (/^(paragraph|heading|detailsSummary|hardBreak)$/.test(n.type)) all += ' ';
    (n.content || []).forEach(go);
  };
  go(node);
  const out = new Map();
  for (const w of all.match(/[\p{L}\p{N}]+/gu) || []) out.set(w, (out.get(w) || 0) + 1);
  return out;
}

test('every word of every page is in its Word file', async () => {
  for (const f of fs.readdirSync(DOCS, { recursive: true }).filter((x) => x.endsWith('.md') && !x.endsWith('SUMMARY.md'))) {
    const raw = fs.readFileSync(new URL(f, DOCS), 'utf8');
    const back = await readWord(await word(raw), 'x.docx');
    const { title, doc } = parsePage(raw);
    assert.equal(back.title, title, f);
    // (a number typed before a heading is told, and left out)
    const there = words({ content: [...back.blocks, { type: 'paragraph', content: [{ type: 'text', text: back.told.numbers.join(' ') }] }] });
    for (const [w, n] of words(doc)) assert.ok((there.get(w) || 0) >= n, `${f}: “${w}”`);
  }
});

test('an ordinary page comes back as it was; what only a website shows says so', async () => {
  const plain = `# Obtain consent

First **ask**, then _write_ it down: SpO₂ and [the guideline](https://example.org/a).

## The form

3. Third
4. Fourth
   * inside
   * it

* loose

| Who | When |
| --- | --- |
| Doctor | before |

{% hint style="info" %}
Stop when asked.
{% endhint %}

> Said by someone.

<figure><img src="p0" alt="A camera"><figcaption><p>The camera</p></figcaption></figure>
`;
  const back = await readWord(await word(plain), 'x.docx');
  assert.equal(pageText(pagesFrom(back)[0], (i) => `p${i}`), plain);

  const odd = pageText(pagesFrom(await readWord(await word('# Odd\n\nCO<sub>2</sub> and 10<sup>6</sup>.\n\n{% worldmap %}\n\n{% file src="../.gitbook/assets/Team%20talk.pptx" %}\n\n<figure><img src="gone.png" alt="Ward"><figcaption></figcaption></figure>\n\n{% pages %}\n'), 'x.docx'))[0], () => '');
  assert.match(odd, /^CO₂ and 10⁶\.$/m);
  for (const said of [say('A map of the world'), `${say('A file on the page')}: Team talk.pptx`, `${say('Picture')}: Ward`, say('A list of the pages under this one')]) assert.ok(odd.includes(`\\[${said}\\]`), said);
});

test('whoever changes it in Word leaves tracks, and the sheet says where it is from', async () => {
  const zip = await JSZip.loadAsync(await word('# A page\n\nText.\n'));
  assert.match(await zip.file('word/settings.xml').async('string'), /<w:trackRevisions\/>/);
  assert.match(await zip.file(/^word\/header\d*\.xml$/)[0].async('string'), /site\.example/);
});
