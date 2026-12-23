// What a colleague changed in a page's Word file, back on the page
// (core/corrections.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import JSZip from 'jszip';
import { compare, correct, readBack, wordCopy } from '../core/corrections.js';

const DOCS = new URL('../../../docs-content/', import.meta.url);
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
const linkTo = (to) => (/^https?:/.test(to) ? to : to.endsWith('.md') ? `https://site.example/${to.slice(0, -3)}` : null);
const options = { linkTo, pictureOf: async () => ({ data: PNG, type: 'png', width: 200, height: 100 }), from: 'site.example' };
const toPage = (href) => href.replace(/^https:\/\/site\.example\/(.*)$/, '$1.md');

/** The Word file of a page, with `edit` done to its text by "a colleague". */
async function sent(raw, edit, more = () => {}) {
  const zip = await JSZip.loadAsync(await wordCopy(raw, 'a/page.md', options));
  const xml = await zip.file('word/document.xml').async('string');
  const after = edit(xml);
  assert.notEqual(after, xml, 'the edit found its place');
  zip.file('word/document.xml', after);
  more(zip);
  return readBack(await zip.generateAsync({ type: 'uint8array' }));
}
const all = (found) => new Set(found.changes.map((c) => c.id));
const told = (found) => found.changes.map((c) => [c.kind, c.byHand || (c.both ? 'both' : ''), c.was, c.now]);
const TRACK = 'w:id="900" w:author="A" w:date="2026-01-01T00:00:00Z"';
const paragraphOf = (words) => new RegExp(`<w:p>(?:(?!<w:p>).)*?${words}.*?</w:p>`, 's');

test('a page nobody touched has nothing to put back, whichever of the toolbox it is', async () => {
  for (const f of fs.readdirSync(DOCS, { recursive: true }).filter((x) => x.endsWith('.md') && !x.endsWith('SUMMARY.md'))) {
    const raw = fs.readFileSync(new URL(f, DOCS), 'utf8');
    const word = await readBack(await wordCopy(raw, f, options));
    assert.equal(word.made.page, f);
    const found = await compare(raw, word, options);
    assert.deepEqual([told(found), found.moved, found.looks], [[], 0, 0], f);
    assert.equal(correct(raw, found, all(found)), raw, f);
  }
});

const PAGE = `---
description: How to ask
---

# Consent

Ask the <mark style="color:red;">parents</mark> before you start, see [the form](form.md).

1. Explain why
2. Ask for a signature
   * on paper
   * or on the screen

CO<sub>2</sub> is measured all the time.

{% hint style="info" %}
Stop when asked.
{% endhint %}

| Who | When |
| --- | --- |
| Doctor | before |

{% worldmap %}

The last words.
`;

test('tracked changes land where they belong, and nothing else on the page is touched', async () => {
  const word = await sent(PAGE, (xml) =>
    xml
      .replace(/<w:t[^>]*> before you start, see <\/w:t>/, `<w:t xml:space="preserve"> </w:t></w:r><w:del ${TRACK}><w:r><w:delText>before</w:delText></w:r></w:del><w:ins ${TRACK}><w:r><w:t>well before</w:t></w:r></w:ins><w:r><w:t xml:space="preserve"> you start, see </w:t>`)
      .replace('is measured all the time', 'is measured every minute')
      .replace(paragraphOf('on paper'), (p) => `${p}${p.replace('on paper', 'with a witness')}`)
      .replace(paragraphOf('Explain why'), '')
      .replace(paragraphOf('The last words'), (p) => `${p}${p.replace('The last words.', 'Ask again a day later.')}`),
  );
  const found = await compare(PAGE, word, options);
  assert.equal(found.changes.length, 5);
  assert.equal(
    correct(PAGE, found, all(found), toPage),
    PAGE.replace('before you', 'well before you')
      .replace('1. Explain why\n2. Ask', '1. Ask')
      .replace('   * on paper\n', '   * on paper\n   * with a witness\n')
      .replace('all the time', 'every minute')
      .replace('words.\n', 'words.\n\nAsk again a day later.\n'),
  );
  // Only what is ticked.
  const one = found.changes.find((c) => c.now.includes('every minute'));
  assert.equal(correct(PAGE, found, new Set([one.id])), PAGE.replace('all the time', 'every minute'));
});

test('changed words beside each other are shown as one change', async () => {
  const word = await sent(PAGE, (xml) => xml.replace('The last words.', 'My very first words.'));
  const [c] = (await compare(PAGE, word, options)).changes;
  assert.deepEqual(c.parts, [{ kind: 'del', value: 'The last ' }, { kind: 'ins', value: 'My very first ' }, { kind: 'same', value: 'words.' }]);
  assert.equal(c.parts.filter((p) => p.kind !== 'ins').map((p) => p.value).join(''), c.was);
  assert.equal(c.parts.filter((p) => p.kind !== 'del').map((p) => p.value).join(''), c.now);
});

test('what the editor did to the page since isn’t taken for the colleague’s', async () => {
  const word = await sent(PAGE, (xml) => xml.replace('Stop when asked.', 'Stop at once when asked.').replace('The last words.', 'The very last words.'));
  const since = PAGE.replace('all the time', 'now and then').replace('Explain why', 'Explain why, and wait').replace('The last words.', 'The last few words.').replace('| Doctor | before |\n', '| Doctor | before |\n| Nurse | after |\n');
  const found = await compare(since, word, options);
  assert.deepEqual(told(found), [
    ['edit', '', 'Stop when asked.', 'Stop at once when asked.'],
    ['edit', 'both', 'The last few words.', 'The very last words.'],
  ]);
});

test('what can’t be put back is named', async () => {
  const word = await sent(PAGE, (xml) =>
    xml
      .replace(/<w:tr>(?:(?!<w:tr>).)*?Doctor.*?<\/w:tr>/s, (row) => `${row}${row.replace('Doctor', 'Midwife').replace('before', 'during')}`)
      .replace(paragraphOf('(?:A map of the world|Een wereldkaart)'), '')
      .replace(paragraphOf('How to ask'), ''),
  );
  const found = await compare(PAGE, word, options);
  assert.deepEqual(found.changes.map((c) => c.byHand).sort(), ['needed', 'only-word', 'table', 'table']);
  assert.equal(correct(PAGE, found, all(found)), PAGE);

  const other = await compare(PAGE, { ...(await readBack(await wordCopy('# Something else\n\nOther words.\n\nAnd more.\n', 'b.md', options))), made: null }, options);
  assert.ok(other.strange);
});

test('comments come along, with who wrote them and where', async () => {
  const word = await sent(
    PAGE,
    (xml) => xml.replace(/(Stop when asked\.<\/w:t><\/w:r>)/, '$1<w:r><w:commentReference w:id="0"/></w:r>'),
    (zip) => zip.file('word/comments.xml', '<w:comments xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:comment w:id="0" w:author="A &amp; B" w:date="2026-01-01T00:00:00Z"><w:p><w:r><w:t>By whom?</w:t></w:r></w:p></w:comment></w:comments>'),
  );
  assert.deepEqual(word.comments, [{ by: 'A & B', text: 'By whom?', about: 'Stop when asked.' }]);
});

test('a link and a title changed in Word', async () => {
  const word = await sent(PAGE, (xml) => xml.replace('>Consent<', '>Asking for consent<').replace('>the form<', '>the short form<'));
  const found = await compare(PAGE, word, options);
  assert.equal(correct(PAGE, found, all(found), toPage), PAGE.replace('# Consent', '# Asking for consent').replace('[the form]', '[the short form]'));
});

const DOSES = `# Doses

| Baby | Dose | Again |
| --- | --- | --- |
| Term | 5 | 10 |
| Preterm | 10 | 20 |
| Small | 20 | 5 |

10<sup>6</sup> cells per ml, or 10⁶ in short, and 106 rooms.

* [ ] Ask the parents
* [x] Check the camera
`;
const cell = (n, words) => (xml) => {
  let k = 0;
  return xml.replace(/(<w:tc>.*?<w:t[^>]*>)([^<]*)(<\/w:t>)/gs, (all, a, was, b) => (k++ === n ? `${a}${words}${b}` : all));
};

test('a dose in a table is compared with the dose in its place', async () => {
  // 5 becomes 10, which stands beside it and below it as well.
  const found = await compare(DOSES, await sent(DOSES, cell(4, '10')), options);
  assert.deepEqual([told(found), found.moved], [[['edit', '', '5', '10']], 0]);
  assert.equal(correct(DOSES, found, all(found)), DOSES.replace('| Term | 5 | 10 |', '| Term | 10 | 10 |'));

  // She changed another cell herself since: hers stays, and what could be either's isn't ticked.
  const mine = DOSES.replace('| Small | 20 | 5 |', '| Small | 25 | 5 |');
  const word = await sent(DOSES, cell(4, '10'));
  const both = await compare(mine, word, options);
  assert.deepEqual(both.changes.map((c) => [c.was, c.now, c.both]), [['5', '10', 'perhaps']]);
  const fresh = await compare(mine, await sent(DOSES, cell(4, '7')), options);
  assert.deepEqual(fresh.changes.map((c) => [c.was, c.now, c.both]), [['5', '7', false]]);

  // A row less, and a dose changed in the row above it.
  const less = await compare(DOSES, await sent(DOSES, (xml) => cell(5, '15')(xml).replace(paragraphRow('Preterm'), '')), options);
  assert.equal(correct(DOSES, less, all(less)), DOSES.replace('| Term | 5 | 10 |', '| Term | 5 | 15 |').replace('| Preterm | 10 | 20 |\n', ''));
});
const paragraphRow = (words) => new RegExp(`<w:tr>(?:(?!<w:tr>).)*?${words}.*?</w:tr>`, 's');

test('a power, a tick and a caption', async () => {
  const power = await compare(DOSES, await sent(DOSES, (xml) => xml.replace('106 rooms', '10⁶ rooms')), options);
  assert.equal(power.changes.length, 1);
  assert.equal(correct(DOSES, power, all(power)), DOSES.replace('106 rooms', '10⁶ rooms'));
  const less = await compare(DOSES, await sent(DOSES, (xml) => xml.replace('or 10⁶ in short', 'or 105 in short')), options);
  assert.equal(correct(DOSES, less, all(less)), DOSES.replace('or 10⁶ in short', 'or 105 in short'));

  const tick = await compare(DOSES, await sent(DOSES, (xml) => xml.replace('☐', '☒')), options);
  assert.deepEqual(told(tick), [['edit', 'tick', '☐ Ask the parents', '☒ Ask the parents']]);

  const picture = '# P\n\n<figure><img src="a.png" alt=""><figcaption><p>Mask &#x26; bag, SpO2 &#x3C; 90</p></figcaption></figure>\n';
  const caption = await compare(picture, await sent(picture, (xml) => xml.replace('Mask', 'Masks')), options);
  assert.match(correct(picture, caption, all(caption)), /<p>Masks &(#x26|amp); bag, SpO2 &(#x3C|lt); 90<\/p>/);
});
