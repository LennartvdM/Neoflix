// What a document holds besides what you see (core/insideFile.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import JSZip from 'jszip';
import { insideAs, lookInside, withoutPlaces } from '../core/insideFile.js';

const inflate = async (b) => new Uint8Array(zlib.inflateSync(b, { finishFlush: zlib.constants.Z_SYNC_FLUSH }));
const zipOf = async (files) => {
  const zip = new JSZip();
  for (const [path, body] of Object.entries(files)) zip.file(path, body);
  return zip.generateAsync({ type: 'uint8array' });
};
const rels = (...list) => `<Relationships>${list.map(([id, type, to]) => `<Relationship Id="${id}" Type="http://x/${type}" Target="${to}"/>`).join('')}</Relationships>`;
const look = async (bytes) => {
  const seen = await lookInside(bytes, { inflate });
  return { ...seen, by: Object.fromEntries(insideAs(seen).map((f) => [f.what, f])) };
};

test('a presentation: notes, a skipped slide, a comment, a cropped picture, the sheet behind a chart', async () => {
  const sheet = await zipOf({ 'xl/workbook.xml': '<workbook/>', 'xl/sharedStrings.xml': '<sst><si><t>Name</t></si><si><t>Test &amp; co</t></si></sst>', 'xl/worksheets/sheet1.xml': '<sheetData><row r="1"><c/></row><row r="2"><c/></row></sheetData>' });
  const pic = '<p:blipFill><a:blip r:embed="rId3"/><a:srcRect l="25000" b="10000"/></p:blipFill>';
  const { kind, author, by } = await look(
    await zipOf({
      '[Content_Types].xml': '<Types/>',
      'docProps/core.xml': '<cp:x><dc:creator>A. Colleague</dc:creator></cp:x>',
      'ppt/presentation.xml': '<p:sldIdLst><p:sldId id="256" r:id="rId9"/><p:sldId id="257" r:id="rId8"/></p:sldIdLst>',
      'ppt/_rels/presentation.xml.rels': rels(['rId8', 'slide', 'slides/slide1.xml'], ['rId9', 'slide', 'slides/slide2.xml']),
      'ppt/commentAuthors.xml': '<p:cmAuthor id="0" name="Ria"/>',
      'ppt/slides/slide2.xml': `<p:sld xmlns:p="x">${pic}<p:blipFill><a:blip r:embed="rId3"/><a:srcRect/></p:blipFill></p:sld>`,
      'ppt/slides/_rels/slide2.xml.rels': rels(['rId1', 'notesSlide', '../notesSlides/n1.xml'], ['rId2', 'comments', '../comments/c1.xml'], ['rId3', 'image', '../media/a.png'], ['rId4', 'chart', '../charts/chart1.xml']),
      'ppt/notesSlides/n1.xml': '<p:sp><p:ph type="body"/><a:p><a:t>Say </a:t><a:t>this</a:t></a:p><a:p><a:t>Then that</a:t></a:p></p:sp><p:sp><p:ph type="sldNum"/><a:t>1</a:t></p:sp>',
      'ppt/comments/c1.xml': '<p:cm authorId="0"><p:text>Is this right?</p:text></p:cm>',
      'ppt/charts/chart1.xml': '<c:chart/>',
      'ppt/charts/_rels/chart1.xml.rels': rels(['rId1', 'package', '../embeddings/s.xlsx']),
      'ppt/embeddings/s.xlsx': sheet,
      'ppt/media/a.png': 'picture',
      'ppt/slides/slide1.xml': `<p:sld show="0"><a:p><a:t>Skipped</a:t></a:p>${pic}</p:sld>`,
      'ppt/slides/_rels/slide1.xml.rels': rels(['rId3', 'image', '../media/a.png']),
    }),
  );
  assert.deepEqual([kind, author], ['presentation', 'A. Colleague']);
  assert.deepEqual(by.notes.quotes, ['Say this Then that']);
  assert.deepEqual([by['hidden-slide'].where, by['hidden-slide'].quotes[0]], ['Slide 2', 'Skipped']);
  assert.deepEqual(by.comment.quotes, ['Ria: Is this right?']);
  assert.deepEqual([by.crop.count, by.crop.where, by.crop.pictures[0].cut], [1, 'Slides 1, 2', [0.25, 0, 0, 0.1]]);
  assert.deepEqual(by.sheet.quotes, ['2 rows: Name, Test & co']);
});

test('a text: deleted, added and hidden words, and remarks', async () => {
  const run = (props, text, tag = 'w:t') => `<w:r>${props}<${tag}>${text}</${tag}></w:r>`;
  const { by } = await look(
    await zipOf({
      'word/document.xml': `<w:p>${run('', 'Seen')}<w:del w:id="1">${run('', 'the old name', 'w:delText')}</w:del><w:ins w:id="2">${run('', 'new')}</w:ins>${run('<w:rPr><w:vanish/></w:rPr>', 'not for others')}${run('<w:rPr><w:vanish w:val="0"/></w:rPr>', 'shown')}</w:p>`,
      'word/comments.xml': `<w:comment w:id="0" w:author="Ria">${run('', 'Ask first')}</w:comment>`,
    }),
  );
  assert.deepEqual([by.deleted.quotes, by.added.count, by['hidden-text'].quotes, by.comment.quotes], [['the old name'], 1, ['not for others'], ['Ria: Ask first']]);
});

test('a workbook: hidden sheets, rows and columns, and the rows behind a pivot table', async () => {
  const { by } = await look(
    await zipOf({
      'xl/workbook.xml': '<sheets><sheet name="Counts" sheetId="1" r:id="rId1"/><sheet name="Raw list" sheetId="2" state="veryHidden" r:id="rId2"/></sheets>',
      'xl/_rels/workbook.xml.rels': rels(['rId1', 'worksheet', 'worksheets/sheet1.xml']),
      'xl/worksheets/sheet1.xml': '<cols><col hidden="1" min="3" max="4"/></cols><row r="1"/><row hidden="1" r="2"/>',
      'xl/pivotCache/pivotCacheRecords1.xml': '<r><s v="a"/></r><r><s v="b"/></r>',
    }),
  );
  assert.deepEqual([by['hidden-sheet'].quotes, by['hidden-cells'].quotes, by.pivot.quotes], [['Raw list'], ['Counts: 1 row, 2 columns'], ['2 rows']]);
});

test('other files inside it, a layout with a cropped picture, and a sheet whose tags carry a name', async () => {
  const slide = await look(
    await zipOf({
      'ppt/presentation.xml': '<p:sldIdLst><p:sldId id="1" r:id="rId1"/></p:sldIdLst>',
      'ppt/_rels/presentation.xml.rels': rels(['rId1', 'slide', 'slides/slide1.xml']),
      'ppt/slides/slide1.xml': '<p:sld><p:oleObj r:id="rId1" progId="Excel.Sheet.8"/><p:oleObj r:id="rId2" progId="Equation.3"/><p:oleObj r:id="rId3" progId="Word.Document.12"/></p:sld>',
      'ppt/slides/_rels/slide1.xml.rels': rels(['rId1', 'oleObject', '../embeddings/oleObject1.bin'], ['rId2', 'oleObject', '../embeddings/oleObject2.bin'], ['rId3', 'package', '../embeddings/a.docx']),
      'ppt/embeddings/oleObject1.bin': 'x',
      'ppt/embeddings/oleObject2.bin': 'x',
      'ppt/embeddings/a.docx': 'x',
      'ppt/slideLayouts/slideLayout1.xml': '<p:pic><p:blipFill><a:blip r:embed="rId1"/><a:srcRect l="40000"/></p:blipFill></p:pic>',
      'ppt/slideLayouts/_rels/slideLayout1.xml.rels': rels(['rId1', 'image', '../media/a.png']),
      'ppt/media/a.png': 'x',
    }),
  );
  assert.deepEqual([slide.by.inside.count, slide.by.inside.quotes, slide.by.crop.count], [2, ['An Excel file', 'A Word file'], 1]);
  const { by } = await look(
    await zipOf({
      'xl/workbook.xml': '<x:workbook xmlns:x="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><x:sheets><x:sheet name="Counts" sheetId="1" r:id="rId1"/></x:sheets></x:workbook>',
      'xl/_rels/workbook.xml.rels': rels(['rId1', 'worksheet', 'worksheets/sheet1.xml']),
      'xl/worksheets/sheet1.xml': '<x:worksheet xmlns:x="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><x:row hidden="1" r="2"/></x:worksheet>',
      'xl/comments1.xml': '<x:comments xmlns:x="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><x:comment ref="A1"><x:text><x:t>Who is this?</x:t></x:text></x:comment></x:comments>',
    }),
  );
  assert.deepEqual([by['hidden-cells'].quotes, by.comment.quotes], [['Counts: 1 row'], ['Who is this?']]);
});

test('a PDF: what is written in its margin and attached to it, packed or not', async () => {
  const note = '<< /Type /Annot /Subtype /Text /Rect [ 1 1 2 2 ] /T (Ria) /Contents (Right \\(or not\\)?) >>';
  const link = '<< /Type /Annot /Subtype /Link /Rect [ 1 1 2 2 ] >>';
  const latin = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0));
  const open = await look(latin(`%PDF-1.7\n1 0 obj\n${note}\nendobj\n2 0 obj\n${link}\nendobj\n3 0 obj\n<< /Type /Filespec /F (list.csv) /EF << /F 4 0 R >> >>\nendobj`));
  assert.deepEqual([open.by.comment.count, open.by.comment.quotes, open.by.attached.quotes], [1, ['Ria: Right (or not)?'], ['list.csv']]);
  const packed = zlib.deflateSync(Buffer.from(`1 0 2 90 ${note} ${link}`, 'latin1')).toString('latin1');
  assert.deepEqual((await look(latin(`%PDF-1.7\n5 0 obj\n<< /Type /ObjStm /Filter /FlateDecode /N 2 >>\nstream\n${packed}\nendstream\nendobj`))).by.comment.quotes, ['Ria: Right (or not)?']);
  assert.equal((await look(latin('%PDF-1.7\ntrailer << /Encrypt 9 0 R >>'))).closed, true);
});

test('nothing to tell, or no way to see', async () => {
  assert.deepEqual((await look(await zipOf({ 'word/document.xml': '<w:p><w:r><w:t>Plain</w:t></w:r></w:p>' }))).found, []);
  assert.equal((await look(new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 1, 2]))).closed, true);
  assert.equal((await look(await zipOf({ 'a.txt': 'x' }))).closed, true);
  assert.equal(await withoutPlaces(await zipOf({ '[Content_Types].xml': '<Types/>', 'ppt/media/a.png': 'x' })), null);
});
