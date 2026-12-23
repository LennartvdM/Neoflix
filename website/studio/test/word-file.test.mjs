// A Word file as pages (core/wordFile.js). What matters most: nothing in it
// changes its meaning or goes missing without a word, and what its writer hid
// or deleted is not published.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { NotAWordFile, pagesFrom, pageText, readWord, toldAs, typedNumbers } from '../core/wordFile.js';

const NS =
  'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

const r = (text, props = '') => `<w:r><w:rPr>${props}</w:rPr><w:t xml:space="preserve">${text}</w:t></w:r>`;
const p = (inside, style = '') => `<w:p><w:pPr>${style && `<w:pStyle w:val="${style}"/>`}</w:pPr>${inside.startsWith('<') ? inside : r(inside)}</w:p>`;
const step = (text, list = 1) => `<w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="${list}"/></w:numPr></w:pPr>${r(text)}</w:p>`;
const cell = (inside, props = '') => `<w:tc><w:tcPr>${props}</w:tcPr>${inside}</w:tc>`;
const table = (...rows) => `<w:tbl>${rows.map((c) => `<w:tr>${c.join('')}</w:tr>`).join('')}</w:tbl>`;
const picture = (attr) => `<w:r><w:drawing><wp:inline><wp:docPr id="1" name="x" descr="A camera"/><a:graphic><a:graphicData uri="picture"><pic:pic><pic:blipFill><a:blip ${attr}/></pic:blipFill></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;

async function word(body, more = {}) {
  const zip = new JSZip();
  const part = (name) => `<Override PartName="/word/${name}.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.${name}+xml"/>`;
  zip.file('[Content_Types].xml', `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="png" ContentType="image/png"/><Default Extension="emf" ContentType="image/x-emf"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>${['styles', 'numbering', 'footnotes'].map(part).join('')}</Types>`);
  zip.file('_rels/.rels', `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="word/document.xml"/></Relationships>`);
  zip.file(
    'word/_rels/document.xml.rels',
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${[['s', 'styles', 'styles.xml'], ['n', 'numbering', 'numbering.xml'], ['f', 'footnotes', 'footnotes.xml'], ['png', 'image', 'media/a.png'], ['emf', 'image', 'media/b.emf']].map(([id, type, to]) => `<Relationship Id="${id}" Type="${REL}/${type}" Target="${to}"/>`).join('')}<Relationship Id="web" Type="${REL}/hyperlink" Target="https://example.org/" TargetMode="External"/><Relationship Id="disk" Type="${REL}/hyperlink" Target="file:///C:/Users/someone/plan.docx" TargetMode="External"/></Relationships>`,
  );
  const styles = { Title: 'Title', Heading1: 'heading 1', Heading2: 'heading 2', Caption: 'caption', TOC1: 'toc 1' };
  zip.file('word/styles.xml', `<w:styles ${NS}>${Object.entries(styles).map(([id, name]) => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/></w:style>`).join('')}</w:styles>`);
  const kind = (id, format) => `<w:abstractNum w:abstractNumId="${id}"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="${format}"/></w:lvl></w:abstractNum>`;
  zip.file('word/numbering.xml', `<w:numbering ${NS}>${kind(1, 'decimal')}${kind(2, 'lowerLetter')}<w:num w:numId="1"><w:abstractNumId w:val="1"/></w:num><w:num w:numId="2"><w:abstractNumId w:val="2"/></w:num><w:num w:numId="3"><w:abstractNumId w:val="1"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num></w:numbering>`);
  zip.file('word/footnotes.xml', `<w:footnotes ${NS}>${[1, 2].map((n) => `<w:footnote w:id="${n}">${p(`Note ${n}.`)}</w:footnote>`).join('')}</w:footnotes>`);
  zip.file('word/media/a.png', PNG, { base64: true });
  zip.file('word/media/b.emf', 'x');
  for (const [name, text] of Object.entries(more)) zip.file(name, text);
  zip.file('word/document.xml', `<w:document ${NS}><w:body>${body}</w:body></w:document>`);
  return readWord(await zip.generateAsync({ type: 'nodebuffer' }), 'My_old file.docx');
}
const page = (w, i = 0, opts) => pageText(pagesFrom(w, opts)[i], (n) => `../.gitbook/assets/p${n}.png`);

test('raised and lowered figures, signs and steps keep their meaning', async () => {
  const w = await word(
    [
      p(`${r('SpO')}${r('2', '<w:vertAlign w:val="subscript"/>')}<w:r><w:sym w:font="Symbol" w:char="f0b3"/></w:r>${r(' 90, 10')}${r('6', '<w:vertAlign w:val="superscript"/>')}${r(' per m')}${r('-2', '<w:vertAlign w:val="superscript"/>')}`),
      p(`${r('\uf0a3', '<w:rFonts w:ascii="Symbol"/>')}${r(' 5 ')}<w:r><w:sym w:font="Nobody" w:char="F0FF"/></w:r>`),
      step('One'),
      step('Two'),
      p('Wait.'),
      step('Three'),
      p('Again.'),
      step('Another one', 3),
    ].join(''),
  );
  assert.equal(page(w), '# My old file\n\nSpO₂≥ 90, 10⁶ per m⁻²\n\n≤ 5 \\[sign\\]\n\n1. One\n2. Two\n\nWait.\n\n3. Three\n\nAgain.\n\n1. Another one\n');
  assert.equal(toldAs(w.told).length, 1);
  assert.equal((await word(step('a', 2))).told.letters, true);
});

test('what was hidden, deleted or said in the margin stays out, and what can’t come along leaves a mark', async () => {
  const w = await word(
    [
      p(`${r('Seen.')}${r(' SECRET', '<w:vanish/>')}${r(' Also seen.', '<w:vanish w:val="0"/>')}`),
      p(`${r('It is ')}<w:ins w:id="1" w:author="A">${r('new')}</w:ins><w:del w:id="2" w:author="A"><w:r><w:delText>SECRET</w:delText></w:r></w:del>`),
      p(`${r('Dose: ')}<m:oMath><m:f><m:num><m:r><m:t>a</m:t></m:r></m:num><m:den><m:r><m:t>b</m:t></m:r></m:den></m:f></m:oMath>${r(' per kg')}`),
      p('<w:r><w:drawing><wp:inline><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"/></a:graphic></wp:inline></w:drawing></w:r>'),
      p(picture('r:embed="emf"')),
      p(picture('r:link="disk"')),
    ].join(''),
    { 'word/comments.xml': `<w:comments ${NS}><w:comment w:id="1" w:author="A">${p('SECRET')}</w:comment></w:comments>`, 'word/footer1.xml': `<w:ftr ${NS}>${p('Version 3')}</w:ftr>` },
  );
  const text = page(w);
  assert.doesNotMatch(text, /SECRET/);
  assert.match(text, /^Seen\. Also seen\.$/m);
  assert.match(text, /^It is new$/m);
  assert.match(text, /^Dose: \\\[formula\\\] per kg$/m);
  assert.equal(text.match(/<img src=""/g).length, 3);
  assert.deepEqual(w.told, { hidden: true, tracked: true, comments: 1, formulas: 1, charts: 1, pictures: 1, linked: 1, signs: 0, merged: false, letters: false, margins: true, numbers: [] });
  assert.equal(toldAs(w.told).length, 8);
  assert.deepEqual(toldAs((await word(p('Plain.'))).told), []);
});

test('a page for each chapter, without typed numbers and each with its own notes and pictures', async () => {
  const note = (n) => `<w:r><w:rPr><w:vertAlign w:val="superscript"/></w:rPr><w:footnoteReference w:id="${n}"/></w:r>`;
  const w = await word(
    [
      p('The protocol', 'Title'),
      p('1. Before ..... 2', 'TOC1'),
      p('For everyone.'),
      p('1. Before', 'Heading1'),
      p(`${r('Ask.')}${note(1)}`),
      p('1.1 Who', 'Heading2'),
      p(picture('r:embed="png"')),
      p('The camera', 'Caption'),
      p('2. After', 'Heading1'),
      p(`${r('Look.')}${note(2)}`),
    ].join(''),
  );
  assert.deepEqual([w.title, w.chapters], ['The protocol', ['Before', 'After']]);
  const split = { split: true };
  assert.deepEqual(pagesFrom(w, { ...split, title: 'Ours' }).map((x) => x.title), ['Ours', 'Before', 'After']);
  assert.equal(page(w, 0, split), '# The protocol\n\nFor everyone.\n\n{% pages %}\n');
  assert.equal(page(w, 1, split), '# Before\n\nAsk. \\[1\\]\n\n## Who\n\n<figure><img src="../.gitbook/assets/p0.png" alt="A camera"><figcaption><p>The camera</p></figcaption></figure>\n\n***\n\n1. Note 1.\n');
  assert.equal(page(w, 2, split), '# After\n\nLook. \\[1\\]\n\n***\n\n1. Note 2.\n');
  assert.match(page(w), /## Before\n[^]*### Who\n[^]*## After\n[^]*\\\[2\\\]\n\n\*\*\*\n\n1\. Note 1\.\n2\. Note 2\.\n$/);
  assert.deepEqual(w.told.numbers, ['1.', '1.1', '2.']);

  // A dose is no chapter's number.
  const left = (...lines) => typedNumbers(lines).map((n, i) => lines[i].slice(n));
  const doses = ['2.5 mg/kg caffeine', '0.9 % NaCl flush', '3 steps', '2.5 ET tube', '7.5 MHz probe', '0.5 Something', '37.5 °C'];
  assert.deepEqual(left(...doses), doses);
  assert.deepEqual(left('2 Doses', '2.1 Steps', '2.2 wat je nodig hebt', '2.3 mg caffeine', '10) Last', '2.2.1 Who', '2.2.2 Where'), ['2 Doses', 'Steps', 'wat je nodig hebt', '2.3 mg caffeine', 'Last', 'Who', 'Where']);
  const dosed = await word([p('Doses', 'Title'), p('1. Caffeine', 'Heading1'), p('2.5 mg/kg caffeine', 'Heading2'), p('0.9 % NaCl flush', 'Heading2')].join(''));
  assert.match(page(dosed), /## Caffeine\n[^]*### 2\.5 mg\/kg caffeine\n[^]*### 0\.9 % NaCl flush/);

  // Words in a field, and words that used to be hidden, are words.
  const field = await word(`<w:p>${r('Give ')}<w:fldSimple w:instr=" DOCPROPERTY dose ">${r('5 mg')}</w:fldSimple><w:r><w:rPr><w:rPrChange w:id="1" w:author="A"><w:rPr><w:vanish/></w:rPr></w:rPrChange></w:rPr><w:t xml:space="preserve"> now</w:t></w:r></w:p>`);
  assert.match(page(field), /Give 5 mg now/);

  // A file whose writer made headings by making them bold.
  const bold = await word(p(r('Before:', '<w:b/>')) + p('Ask.') + p(r('Stop at once.', '<w:b/>')));
  assert.equal(page(bold), '# My old file\n\n## Before\n\nAsk.\n\n**Stop at once.**\n');
});

const field = (type) => `<w:r><w:fldChar w:fldCharType="${type}"/></w:r>`;

test('tables, boxes and links', async () => {
  const w = await word(
    [
      table([cell(p('Who')), cell(p('What | how'))], [cell(p('Doctor'), '<w:vMerge w:val="restart"/>'), cell(p('looks'))], [cell(p(''), '<w:vMerge/>'), cell(step('talks'))]),
      table([cell(p('Stop when asked.'))]),
      p(`<w:hyperlink r:id="web">${r('Here')}</w:hyperlink>${r(' and ')}<w:hyperlink r:id="disk">${r('there')}</w:hyperlink>${r(' &lt;b&gt; *x*')}`),
      p(`${field('begin')}<w:r><w:instrText xml:space="preserve"> HYPERLINK "https://example.org/a" \\l "steps" </w:instrText></w:r>${field('separate')}${r('The steps')}${field('end')}`),
    ].join(''),
  );
  assert.equal(
    page(w),
    '# My old file\n\n| Who | What \\| how |\n| --- | --- |\n| Doctor | looks |\n| Doctor | 1. talks |\n\n{% hint style="info" %}\nStop when asked.\n{% endhint %}\n\n[Here](https://example.org/) and there \\<b> \\*x\\*\n\n[The steps](https://example.org/a#steps)\n',
  );
  assert.equal(w.told.merged, true);
});

test('another kind of file is refused as such', async () => {
  await assert.rejects(readWord(Buffer.from('%PDF-1.7'), 'a.pdf'), NotAWordFile);
  await assert.rejects(readWord(await new JSZip().file('content.xml', 'x').generateAsync({ type: 'nodebuffer' }), 'a.odt'), NotAWordFile);
});
