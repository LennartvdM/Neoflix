/**
 * build-sheets-word.mjs — the sheets one adapts or fills in (wider/content/own-sheets.js, WORD), as Word files to write in: public/sheets/<id>.docx, made
 * from the same text as the page, so they can't drift. What has to be filled in has a row with room for it. Gitignored; in build.sh, before vite.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';
import { WORD } from '../wider/content/own-sheets.js';
import { SHEETS } from '../wider/content/sheets.js';
import { SITE_URL } from '../shared/routeMeta.js';

const out = resolve(dirname(fileURLToPath(import.meta.url)), '../public/sheets');
const date = new Date(Date.UTC(2024, 0, 1)); // (the same text gives the same file)
const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const run = (text, props = '') => `<w:r>${props ? `<w:rPr>${props}</w:rPr>` : ''}<w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
/** What stands between [brackets] is to be replaced: marked, so that none is forgotten. */
const marked = (text) => text.split(/(\[[^\]]+\])/).filter(Boolean).map((bit) => run(bit, bit.startsWith('[') ? '<w:shd w:val="clear" w:color="auto" w:fill="DDE6FA"/>' : '')).join('');
const p = (style, inner, more = '') => `<w:p><w:pPr><w:pStyle w:val="${style}"/>${more}</w:pPr>${inner}</w:p>`;
const cell = (wide, inner) => `<w:tc><w:tcPr><w:tcW w:w="${wide}" w:type="dxa"/></w:tcPr>${inner}</w:tc>`;
const table = (rows) => `<w:tbl><w:tblPr><w:tblW w:w="9638" w:type="dxa"/><w:tblBorders>${['top', 'bottom', 'insideH'].map((side) => `<w:${side} w:val="single" w:sz="4" w:space="0" w:color="AEB8DC"/>`).join('')}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="90" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:bottom w:w="90" w:type="dxa"/><w:right w:w="160" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid><w:gridCol w:w="4138"/><w:gridCol w:w="5500"/></w:tblGrid>${rows.map(([what, hint]) => `<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="760" w:hRule="atLeast"/></w:trPr>${cell(4138, `${p('Cell', run(what, '<w:b/>'))}${hint ? p('Hint', run(hint)) : ''}`)}${cell(5500, p('Cell', ''))}</w:tr>`).join('')}</w:tbl>${p('Cell', '')}`;
const style = (id, name, props, more = '') => `<w:style w:type="paragraph" w:styleId="${id}"${id === 'Normal' ? ' w:default="1"' : ''}><w:name w:val="${name}"/>${id === 'Normal' ? '' : '<w:basedOn w:val="Normal"/>'}<w:qFormat/><w:pPr>${more}</w:pPr><w:rPr>${props}</w:rPr></w:style>`;
const styles = `${HEAD}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:color w:val="16163A"/><w:sz w:val="22"/><w:lang w:val="en-GB"/></w:rPr></w:rPrDefault></w:docDefaults>${[
  style('Normal', 'Normal', '', '<w:spacing w:after="120" w:line="276" w:lineRule="auto"/>'),
  style('Title', 'Title', '<w:color w:val="1C1C6E"/><w:sz w:val="40"/>', '<w:spacing w:after="80"/>'),
  style('Heading1', 'heading 1', '<w:b/><w:color w:val="1C1C6E"/><w:sz w:val="25"/>', '<w:keepNext/><w:spacing w:before="280" w:after="80"/><w:outlineLvl w:val="0"/>'),
  style('Cell', 'In a table', '', '<w:spacing w:after="0"/>'),
  style('Hint', 'What to think of', '<w:color w:val="55557A"/><w:sz w:val="19"/>', '<w:spacing w:after="0"/>'),
  style('Line', 'A line', '', '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr><w:spacing w:after="90"/>'),
  style('Tick', 'To tick', '', '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="2"/></w:numPr><w:spacing w:after="90"/>'),
].join('')}</w:styles>`;
const level = (n, sign) => `<w:abstractNum w:abstractNumId="${n}"><w:multiLevelType w:val="singleLevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="${sign}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="360" w:hanging="360"/></w:pPr></w:lvl></w:abstractNum>`;
const numbering = `${HEAD}<w:numbering ${NS}>${level(0, '•')}${level(1, '☐')}<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num><w:num w:numId="2"><w:abstractNumId w:val="1"/></w:num></w:numbering>`;
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const rels = (all) => `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${all.map(([type, to], n) => `<Relationship Id="rId${n + 1}" Type="${REL}/${type}" Target="${to}"/>`).join('')}</Relationships>`;
const TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml';
const types = `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${TYPE}.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${TYPE}.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="${TYPE}.numbering+xml"/></Types>`;

mkdirSync(out, { recursive: true });
for (const id of WORD) {
  const sheet = SHEETS[id];
  if (!sheet) throw new Error(`[sheets-word] no sheet ${id}`);
  const { title, use, parts, note, ticks } = sheet;
  const body = [
    p('Title', run(title)), p('Normal', run(use)),
    ...parts.flatMap((part) => [p('Heading1', run(part.name)), ...(part.lines ? part.lines.map((l) => p(ticks ? 'Tick' : 'Line', marked(l))) : [table(part.fill)])]),
    ...(note ? [p('Hint', run(note), '<w:spacing w:before="280"/>')] : []),
    p('Hint', run(`From ${SITE_URL.replace(/^https?:\/\//, '')}/sheets/${id}. You can change anything in it.`), '<w:spacing w:before="120"/>'),
  ].join('');
  const zip = new JSZip();
  const put = (name, text) => zip.file(name, text, { date, createFolders: false });
  put('[Content_Types].xml', types);
  put('_rels/.rels', rels([['officeDocument', 'word/document.xml']]));
  put('word/document.xml', `${HEAD}<w:document ${NS}><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`);
  put('word/_rels/document.xml.rels', rels([['styles', 'styles.xml'], ['numbering', 'numbering.xml']]));
  put('word/styles.xml', styles);
  put('word/numbering.xml', numbering);
  writeFileSync(`${out}/${id}.docx`, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
}
console.log(`[sheets-word] ${WORD.length} sheets as Word files`);
