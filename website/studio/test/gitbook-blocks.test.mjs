// Every block the editor can insert survives a write → read cycle, and
// an edit to one block leaves every other line of the file alone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getSchema } from '@tiptap/core';
import { Node as PMNode } from '@tiptap/pm/model';
import { baseExtensions } from '../editor/schema.js';
import { parsePage } from '../core/gitbook/parse.js';
import { serializePage } from '../core/gitbook/serialize.js';
import { canon } from '../core/gitbook/canon.js';

const schema = getSchema(baseExtensions);
const t = (text, marks) => (marks ? { type: 'text', text, marks } : { type: 'text', text });
const p = (...content) => ({ type: 'paragraph', content });

const everything = {
  type: 'doc',
  content: [
    p(t('Plain, '), t('bold', [{ type: 'bold' }]), t(', '), t('italic', [{ type: 'italic' }]), t(', '),
      t('struck', [{ type: 'strike' }]), t(', '), t('code', [{ type: 'code' }]), t(', '),
      t('a link', [{ type: 'link', attrs: { href: 'https://example.org/a b' } }]), t(' and '),
      t('red on yellow', [{ type: 'gbColor', attrs: { color: 'red', background: 'yellow' } }]), t('.')),
    p(t('Line one'), { type: 'hardBreak' }, t('line two with * stars _under_ [brackets] and {% liquid %} and <tags>')),
    { type: 'heading', attrs: { level: 2, anchor: 'pinned-anchor' }, content: [t('A heading')] },
    { type: 'heading', attrs: { level: 3 }, content: [t('# not a heading inside')] },
    { type: 'bulletList', content: [
      { type: 'listItem', content: [p(t('one'))] },
      { type: 'listItem', content: [p(t('two')), { type: 'bulletList', content: [{ type: 'listItem', content: [p(t('nested'))] }] }] },
    ] },
    { type: 'orderedList', attrs: { start: 3 }, content: [
      { type: 'listItem', content: [p(t('three'))] },
      { type: 'listItem', content: [p(t('four'))] },
    ] },
    { type: 'taskList', content: [
      { type: 'taskItem', attrs: { checked: true }, content: [p(t('done'))] },
      { type: 'taskItem', attrs: { checked: false }, content: [p(t('to do'))] },
    ] },
    { type: 'blockquote', content: [p(t('A quote')), p(t('over two paragraphs'))] },
    { type: 'codeBlock', attrs: { language: 'js', title: 'example.js', lineNumbers: 'true' }, content: [t('const a = 1;\nconsole.log(a);')] },
    { type: 'codeBlock', attrs: { language: 'bash' }, content: [t('echo ```nested fences```')] },
    { type: 'horizontalRule' },
    { type: 'hint', attrs: { style: 'warning' }, content: [p(t('Careful'))] },
    { type: 'tabs', content: [
      { type: 'tab', attrs: { title: 'First "tab"' }, content: [p(t('one'))] },
      { type: 'tab', attrs: { title: 'Second' }, content: [{ type: 'embed', attrs: { url: 'https://example.org/x', caption: 'Smith et al. (2020)' } }] },
    ] },
    { type: 'stepper', content: [
      { type: 'step', content: [{ type: 'heading', attrs: { level: 3 }, content: [t('Step one')] }, p(t('Do this'))] },
      { type: 'step', content: [p(t('Then that'))] },
    ] },
    { type: 'columns', content: [
      { type: 'column', content: [p(t('Left'))] },
      { type: 'column', content: [p(t('Right'))] },
    ] },
    { type: 'details', attrs: { open: true }, content: [
      { type: 'detailsSummary', content: [t('Show more', [{ type: 'bold' }])] },
      { type: 'detailsContent', content: [p(t('Hidden content'))] },
    ] },
    { type: 'embed', attrs: { url: 'https://www.youtube.com/watch?v=abc' } },
    { type: 'fileBlock', attrs: { src: '.gitbook/assets/protocol.pdf', caption: 'The protocol' } },
    { type: 'fileBlock', attrs: { src: '.gitbook/assets/deck.pptx' } },
    { type: 'figure', attrs: { src: '.gitbook/assets/photo (1).png', alt: 'A photo', caption: 'Caption & more', width: '375' } },
    { type: 'worldmap', attrs: { city: 'vienna' } },
    { type: 'worldmap' },
    { type: 'contentRef', attrs: { url: 'welcome/faqs.md', label: 'faqs.md' } },
    { type: 'pageList' },
    { type: 'button', attrs: { href: 'https://neoflix.care', label: 'Visit', kind: 'secondary' } },
    { type: 'table', attrs: { align: ['left', 'center'] }, content: [
      { type: 'tableRow', content: [{ type: 'tableHeader', content: [p(t('Name'))] }, { type: 'tableHeader', content: [p(t('Value | pipe'))] }] },
      { type: 'tableRow', content: [{ type: 'tableCell', content: [p(t('a'))] }, { type: 'tableCell', content: [p(t('b', [{ type: 'bold' }]))] }] },
    ] },
    { type: 'cards', content: [
      { type: 'card', attrs: { target: 'welcome/who-is-this-for.md', targetLabel: 'who-is-this-for.md', cover: '.gitbook/assets/image.png', coverLabel: 'image.png' }, content: [
        { type: 'cardCell', content: [p(t('Who is this for?', [{ type: 'gbColor', attrs: { color: 'blue' } }, { type: 'bold' }])), p(t('Find out.'))] },
      ] },
      { type: 'card', content: [{ type: 'cardCell', content: [p(t('No link'))] }] },
      { type: 'card', attrs: { color: 'green', mark: 'check' }, content: [{ type: 'cardCell', content: [p(t('Do', [{ type: 'bold' }])), p(t('Ask before you record.'))] }] },
      { type: 'card', attrs: { color: 'purple' }, content: [{ type: 'cardCell', content: [p(t('Just a colour'))] }] },
    ] },
    { type: 'htmlBlock', attrs: { html: '<div align="center">raw</div>' } },
    { type: 'liquidBlock', attrs: { source: '{% include "snippet.md" %}' } },
  ],
};

test('constructed document is valid', () => {
  assert.doesNotThrow(() => PMNode.fromJSON(schema, everything).check());
});

test('every block type survives write → read', () => {
  const md = serializePage(null, { doc: everything, title: 'Everything', frontmatter: { description: 'All: the blocks', icon: '🧪' } });
  const back = parsePage(md);
  assert.equal(back.title, 'Everything');
  assert.deepEqual(back.frontmatter.data, { description: 'All: the blocks', icon: '🧪' });
  // A new cards block gains GitBook's default column header on the way out.
  const strip = (n) => (n.type === 'cards' ? { ...n, attrs: undefined } : n);
  const a = canon(everything).content.map(strip);
  const b = canon(back.doc).content.map(strip);
  assert.equal(b.length, a.length, md);
  for (let i = 0; i < a.length; i++) assert.deepEqual(b[i], a[i], `block ${i} (${a[i].type})\n\n${md}`);
});

test('editing one block changes only that block', () => {
  const raw = '---\ndescription: Keep me\n---\n\n# Page\n\nFirst   paragraph *with* odd   spacing.\n\n* a\n* b\n\n{% hint style="info" %}\nInside a hint.\n\nSecond paragraph in the hint.\n{% endhint %}\n\nLast.\n';
  const page = parsePage(raw);
  const doc = structuredClone(page.doc);
  const hint = doc.content.find((n) => n.type === 'hint');
  hint.content[1].content[0].text = 'Edited paragraph in the hint.';
  const out = serializePage(page, { doc, title: page.title, frontmatter: page.frontmatter.data });
  assert.equal(out, raw.replace('Second paragraph in the hint.', 'Edited paragraph in the hint.'));
});

test('reordering blocks moves their original source', () => {
  const raw = '# Page\n\nOne   (odd spacing kept).\n\nTwo.\n\nThree.\n';
  const page = parsePage(raw);
  const doc = structuredClone(page.doc);
  doc.content.reverse();
  const out = serializePage(page, { doc, title: page.title });
  assert.equal(out, '# Page\n\nThree.\n\nTwo.\n\nOne   (odd spacing kept).\n');
});

test('changing the description touches one front matter line', () => {
  const raw = '---\ndescription: Old\ncoverY: 0\n---\n\n# Page\n\nBody.\n';
  const page = parsePage(raw);
  const out = serializePage(page, { doc: page.doc, title: page.title, frontmatter: { ...page.frontmatter.data, description: 'New: words' } });
  assert.equal(out, '---\ndescription: "New: words"\ncoverY: 0\n---\n\n# Page\n\nBody.\n');
});

test('renaming the title rewrites only the heading', () => {
  const raw = '# Old title <a href="#x" id="x"></a>\n\nBody.\n';
  const page = parsePage(raw);
  const out = serializePage(page, { doc: page.doc, title: 'New title', titleAnchor: page.titleAnchor });
  assert.equal(out, '# New title <a href="#x" id="x"></a>\n\nBody.\n');
});

test('GitBook embed without caption does not swallow the next tab', () => {
  const raw = '# P\n\n{% tabs %}\n{% tab title="A" %}\n{% embed url="https://a" %}\nCap\n{% endembed %}\n\n{% embed url="https://b" %}\n{% endtab %}\n\n{% tab title="B" %}\n{% embed url="https://c" %}\nC\n{% endembed %}\n{% endtab %}\n{% endtabs %}\n';
  const page = parsePage(raw);
  const tabs = page.doc.content[0];
  assert.equal(tabs.type, 'tabs');
  assert.equal(tabs.content.length, 2);
  assert.deepEqual(tabs.content[0].content.map((n) => [n.type, n.attrs.url, n.attrs.caption]), [
    ['embed', 'https://a', 'Cap'],
    ['embed', 'https://b', ''],
  ]);
});
