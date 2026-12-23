/**
 * insideFile.js — what a document holds besides what you see when you open it.
 *
 * Whoever downloads a presentation gets all of it: the notes under a slide, a
 * slide that is skipped, the part of a photo that was cropped away, and behind
 * a chart the whole sheet its numbers came from. In a hospital that can be a
 * patient. The Studio shows it before the file goes on the site
 * (components/InsideDialog.jsx). It changes nothing in it but one thing, as in any
 * photo: where its pictures were made comes out (withoutPlaces).
 *
 *   lookInside(bytes, { inflate }) →
 *     { kind, found: [{ what, count, where: [], quotes: [], pictures: [] }], author, closed }
 *
 * `what`: see SAYS. `closed`: a kind of file, or a locked one, it can't look into.
 * No DOM, so it runs in the tests. Loaded when a document is added, not before.
 */
import { withoutCameraData } from '../../scripts/lib/camera-data.mjs';
import { latin1, splitStreams } from '../../pages/publications/pdfPages.js';

const PER_KIND = 6; // quotes shown
const LONG = 160;

const ENTITY = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const plain = (s) => s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (all, hex, dec, name) => (hex || dec ? String.fromCodePoint(parseInt(hex || dec, hex ? 16 : 10)) : (ENTITY[name] ?? all)));
const tidy = (s) => s.replace(/\s+/g, ' ').trim();
const short = (s) => (s.length > LONG ? `${s.slice(0, LONG).replace(/\s+\S*$/, '')}…` : s);
const attr = (xml, name) => {
  const m = new RegExp(`\\s${name}="([^"]*)"`).exec(xml);
  return m ? plain(m[1]) : null;
};
/** The text of every `tag` in a piece of XML; a new paragraph is a space. */
const textIn = (xml, tag) => tidy(plain([...xml.replace(/<\/(?:a|w):p>/g, (end) => `<${tag}> </${tag}>${end}`).matchAll(new RegExp(`<${tag}(?:\\s[^>]*)?>([^<]*)</${tag}>`, 'g'))].map((m) => m[1]).join('')));
/** Some programs write a sheet's tags with a name before them (<x:row>): without it. */
function bareSheet(xml) {
  const name = /\sxmlns:(\w+)="http:\/\/(?:schemas\.openxmlformats\.org|purl\.oclc\.org\/ooxml)\/spreadsheetml\/(?:2006\/)?main"/.exec(xml)?.[1];
  return name ? xml.replace(new RegExp(`(</?)${name}:`, 'g'), '$1') : xml;
}
const FILE = [[/\.xls\w?$|^Excel/i, 'An Excel file'], [/\.do[ct]\w?$|^Word/i, 'A Word file'], [/\.(pp[ts]|pot)\w?$|^PowerPoint/i, 'A presentation'], [/\.pdf$|^Acro/i, 'A PDF']];
const all = (xml, re) => [...xml.matchAll(re)].map((m) => m[0]);

/** 'ppt/slides/slide1.xml' + '../media/a.png' → 'ppt/media/a.png' */
function resolve(from, to) {
  if (to.startsWith('/')) return to.slice(1);
  const path = from.split('/').slice(0, -1);
  for (const step of to.split('/')) {
    if (step === '..') path.pop();
    else if (step !== '.') path.push(step);
  }
  return path.join('/');
}

/** What was found, by kind, in the order it was met. */
function finds() {
  const by = new Map();
  return {
    add(what, { quote, where, picture, n = 1 } = {}) {
      if (!by.has(what)) by.set(what, { what, count: 0, where: [], quotes: [], pictures: [] });
      const it = by.get(what);
      it.count += n;
      if (where != null && !it.where.includes(where)) it.where.push(where);
      if (quote && it.quotes.length < PER_KIND) it.quotes.push(short(quote));
      if (picture) it.pictures.push(picture);
    },
    list: () => [...by.values()],
  };
}

async function office(zip, found, JSZip) {
  const part = async (path) => ((s) => (path.startsWith('xl/') ? bareSheet(s) : s))((await zip.file(path)?.async('string')) || '');
  const paths = (re) => Object.keys(zip.files).filter((p) => re.test(p));
  const linksOf = async (path) => {
    const rels = await part(path.replace(/([^/]+)$/, '_rels/$1.rels'));
    return all(rels, /<Relationship\s[^>]*>/g)
      .filter((r) => attr(r, 'TargetMode') !== 'External')
      .map((r) => ({ id: attr(r, 'Id'), type: (attr(r, 'Type') || '').split('/').pop(), to: resolve(path, attr(r, 'Target') || '') }));
  };

  /** Pictures in a part that show less than they hold. */
  const seen = new Set();
  const cropped = async (path, xml, where) => {
    const links = await linksOf(path);
    for (const fill of all(xml, /<(\w+):blipFill\b[\s\S]*?<\/\1:blipFill>/g)) {
      const rect = /<a:srcRect\b[^>]*>/.exec(fill)?.[0];
      if (!rect) continue;
      const cut = ['l', 't', 'r', 'b'].map((side) => Math.max(0, Number(attr(rect, side)) || 0) / 100000);
      if (!cut.some((c) => c >= 0.02)) continue; // a hair's breadth, from the fitting
      const to = links.find((l) => l.id === (attr(fill, 'r:embed') || ''))?.to;
      const file = to && zip.file(to);
      if (!file) continue;
      const key = `${to} ${cut}`;
      if (seen.has(key)) {
        found.add('crop', { where, n: 0 });
        continue;
      }
      seen.add(key);
      const type = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp' }[/\.(\w+)$/.exec(to)?.[1].toLowerCase()];
      found.add('crop', { where, picture: type ? { type, bytes: await file.async('uint8array'), cut } : { cut } });
    }
  };

  /** A sheet that travels along behind a chart or an object. */
  const looked = new Set();
  const sheetBehind = async (where, path) => {
    looked.add(path);
    const inner = await JSZip.loadAsync(await zip.file(path).async('uint8array')).catch(() => null);
    const strings = inner && bareSheet((await inner.file('xl/sharedStrings.xml')?.async('string')) || '');
    const words = all(strings || '', /<si>[\s\S]*?<\/si>/g).map((si) => textIn(si, 't')).filter(Boolean);
    const rows = [];
    for (const p of inner ? Object.keys(inner.files).filter((f) => /^xl\/worksheets\/[^/]+\.xml$/.test(f)) : []) rows.push(all(bareSheet(await inner.file(p).async('string')), /<row\s[^>]*[^/]>/g).length);
    const n = rows.reduce((a, b) => a + b, 0);
    found.add('sheet', { where, quote: [n ? `${n} ${n === 1 ? 'row' : 'rows'}` : '', words.slice(0, 12).join(', ')].filter(Boolean).join(': ') || path.split('/').pop() });
  };

  /** Any other file that was put in it, whole: a double click opens it. */
  const embedded = async (path, xml, where) => {
    for (const l of await linksOf(path)) {
      if (!/\/embeddings\//.test(l.to) || !zip.file(l.to) || looked.has(l.to)) continue;
      looked.add(l.to);
      const owner = all(xml, /<(?:o:OLEObject|p:oleObj)\s[^>]*>/g).find((t) => attr(t, 'r:id') === l.id);
      const made = (owner && (attr(owner, 'ProgID') || attr(owner, 'progId'))) || '';
      if (/^(Equation|MathType)/i.test(made)) continue; // a formula
      found.add('inside', { where, quote: FILE.find(([is]) => is.test(l.to) || is.test(made))?.[1] || '' });
    }
  };
  /** And what nothing above led to. */
  const left = () => paths(/^(ppt|word|xl)\/embeddings\/[^/]+$/).filter((p) => !looked.has(p)).forEach((p) => found.add('inside', { quote: FILE.find(([is]) => is.test(p))?.[1] || '' }));

  if (zip.file('ppt/presentation.xml')) {
    const links = await linksOf('ppt/presentation.xml');
    const slides = all(await part('ppt/presentation.xml'), /<p:sldId\s[^>]*>/g).map((s) => links.find((l) => l.id === attr(s, 'r:id'))?.to).filter(Boolean);
    const people = new Map(all(await part('ppt/commentAuthors.xml'), /<p:cmAuthor\s[^>]*>/g).map((a) => [attr(a, 'id'), attr(a, 'name')]));
    for (const a of all(await part('ppt/authors.xml'), /<p188:author\s[^>]*>/g)) people.set(attr(a, 'id'), attr(a, 'name'));
    for (const [i, path] of slides.entries()) {
      const n = i + 1;
      const xml = await part(path);
      if (/<p:sld(?=[^>]*\sshow="(?:0|false)")/.test(xml)) found.add('hidden-slide', { where: n, quote: textIn(xml, 'a:t') });
      await cropped(path, xml, n);
      for (const l of await linksOf(path)) {
        if (l.type === 'notesSlide') {
          const body = all(await part(l.to), /<p:sp>[\s\S]*?<\/p:sp>/g).filter((sp) => /<p:ph\s[^>]*type="body"/.test(sp));
          const text = body.map((sp) => textIn(sp, 'a:t')).join(' ').trim();
          if (text) found.add('notes', { where: n, quote: text });
        } else if (l.type === 'comments') {
          for (const c of all(await part(l.to), /<(p:cm|p188:cm)\s[\s\S]*?<\/\1>/g)) {
            const who = people.get(attr(c, 'authorId'));
            found.add('comment', { where: n, quote: `${who ? `${who}: ` : ''}${textIn(c, 'p:text') || textIn(c, 'a:t')}` });
          }
        } else if (l.type === 'chart') {
          for (const behind of await linksOf(l.to)) if (/\.xls\w$/i.test(behind.to) && zip.file(behind.to)) await sheetBehind(n, behind.to);
        } else if (l.type === 'package' && /\.xls\w$/i.test(l.to) && zip.file(l.to)) await sheetBehind(n, l.to);
      }
      await embedded(path, xml, n);
    }
    for (const path of paths(/^ppt\/slide(Layouts|Masters)\/[^/]+\.xml$/)) await cropped(path, await part(path));
    left();
    return 'presentation';
  }

  if (zip.file('word/document.xml')) {
    for (const path of paths(/^word\/(document|footnotes|endnotes|header\d*|footer\d*)\.xml$/)) {
      const xml = await part(path);
      for (const del of all(xml, /<w:del\s[^>]*[^/]>[\s\S]*?<\/w:del>/g)) {
        const text = textIn(del, 'w:delText');
        if (text) found.add('deleted', { quote: text });
      }
      const added = all(xml, /<w:ins\s[^>]*[^/]>[\s\S]*?<\/w:ins>/g).filter((x) => textIn(x, 'w:t')).length;
      if (added) found.add('added', { n: added });
      for (const run of all(xml, /<w:r[ >](?:(?!<\/w:r>)[\s\S])*<w:vanish(?:\s*\/>| w:val="(?:1|true|on)"\s*\/>)[\s\S]*?<\/w:r>/g)) {
        const text = textIn(run, 'w:t');
        if (text) found.add('hidden-text', { quote: text });
      }
      await cropped(path, xml);
      for (const l of await linksOf(path)) {
        if (l.type === 'chart') for (const behind of await linksOf(l.to)) if (/\.xls\w$/i.test(behind.to) && zip.file(behind.to)) await sheetBehind(null, behind.to);
        if (l.type === 'package' && /\.xls\w$/i.test(l.to) && zip.file(l.to)) await sheetBehind(null, l.to);
      }
      await embedded(path, xml);
    }
    left();
    for (const c of all(await part('word/comments.xml'), /<w:comment\s[\s\S]*?<\/w:comment>/g)) found.add('comment', { quote: `${attr(c, 'w:author') ? `${attr(c, 'w:author')}: ` : ''}${textIn(c, 'w:t')}` });
    return 'text';
  }

  if (zip.file('xl/workbook.xml')) {
    const links = await linksOf('xl/workbook.xml');
    for (const s of all(await part('xl/workbook.xml'), /<(?:\w+:)?sheet\s[^>]*>/g)) {
      const name = attr(s, 'name');
      if (/hidden/i.test(attr(s, 'state') || '')) {
        found.add('hidden-sheet', { quote: name });
        continue;
      }
      const path = links.find((l) => l.id === attr(s, 'r:id'))?.to;
      const xml = path ? await part(path) : '';
      const rows = all(xml, /<row(?=[^>]*\shidden="(?:1|true)")[^>]*>/g).length;
      const cols = all(xml, /<col(?=[^>]*\shidden="(?:1|true)")[^>]*>/g).reduce((n, c) => n + Math.min(Number(attr(c, 'max')) - Number(attr(c, 'min')) + 1 || 1, 1000), 0);
      if (rows || cols) found.add('hidden-cells', { n: rows + cols, quote: `${name}: ${[rows && `${rows} ${rows === 1 ? 'row' : 'rows'}`, cols && `${cols} ${cols === 1 ? 'column' : 'columns'}`].filter(Boolean).join(', ')}` });
    }
    for (const path of paths(/^xl\/comments[^/]*\.xml$|^xl\/comments\/[^/]+\.xml$/)) for (const c of all(await part(path), /<comment\s[\s\S]*?<\/comment>/g)) found.add('comment', { quote: textIn(c, 't') });
    for (const path of paths(/^xl\/pivotCache\/pivotCacheRecords\d*\.xml$/)) {
      const n = all(await part(path), /<r>/g).length;
      if (n) found.add('pivot', { quote: `${n} ${n === 1 ? 'row' : 'rows'}` });
    }
    for (const path of paths(/^xl\/drawings\/[^/]+\.xml$/)) await cropped(path, await part(path));
    for (const path of paths(/^xl\/worksheets\/[^/]+\.xml$/)) await embedded(path, (await part(path)).replace(/<oleObject\s/g, '<p:oleObj '));
    left();
    return 'workbook';
  }
  return null;
}

/** A PDF's text between brackets, or in hexadecimals. */
function pdfText(raw) {
  let s;
  if (raw.startsWith('<')) s = raw.slice(1, -1).replace(/\s/g, '').replace(/../g, (h) => String.fromCharCode(parseInt(h, 16)));
  else
    s = raw.slice(1, -1).replace(/\\([0-7]{1,3}|\r\n|[\s\S])/g, (_, c) => {
      if (/^[0-7]/.test(c)) return String.fromCharCode(parseInt(c, 8));
      return { n: '\n', r: '\r', t: '\t', b: '', f: '', '\n': '', '\r': '', '\r\n': '' }[c] ?? c;
    });
  if (s.startsWith('\xfe\xff')) s = s.slice(2).replace(/([\s\S])([\s\S])/g, (_, a, b) => String.fromCharCode(a.charCodeAt(0) * 256 + b.charCodeAt(0)));
  return tidy(s);
}
const PDF_STRING = String.raw`(\((?:[^()\\]|\\[\s\S]|\((?:[^()\\]|\\[\s\S])*\))*\)|<(?!<)[0-9A-Fa-f\s]*>)`;
const inPdf = (dict, name) => {
  const m = new RegExp(`/${name}\\s*${PDF_STRING}`).exec(dict);
  return m ? pdfText(m[1]) : '';
};

async function pdf(bytes, found, inflate) {
  const { plain: loose, streams } = splitStreams(latin1(bytes));
  if (/\/Encrypt\s+\d+\s+\d+\s+R/.test(loose) || streams.some((s) => /\/Encrypt\s+\d/.test(s.dict))) return { closed: true };
  let text = loose;
  for (const s of streams) {
    if (!/\/Type\s*\/ObjStm/.test(s.dict) || !/\/FlateDecode/.test(s.dict)) continue;
    text += `\n${latin1(await inflate(bytes.subarray(s.start, s.end)).catch(() => new Uint8Array()))}`;
  }
  const MARK = /\/Subtype\s*\/(Text|FreeText|Highlight|Underline|StrikeOut|Squiggly|Caret|Ink|Stamp)(?![A-Za-z])/g;
  for (const m of text.matchAll(MARK)) {
    // The object it stands in: between the one before and the one after.
    const from = Math.max(text.lastIndexOf(' obj', m.index), text.lastIndexOf('/Rect', m.index) - 600, 0);
    const until = text.indexOf('endobj', m.index);
    const around = text.slice(from, Math.min(until < 0 ? Infinity : until, m.index + 3000));
    if (!/\/Rect\b/.test(around)) continue; // a font or a tag
    const at = text.lastIndexOf('<<', m.index);
    const near = text.slice(at, m.index + 3000).split(/endobj/)[0];
    const [quote, who] = [inPdf(near, 'Contents'), inPdf(near, 'T')];
    found.add('comment', { quote: quote ? `${who ? `${who}: ` : ''}${quote}` : '' });
  }
  const files = text.match(/\/Type\s*\/Filespec\b[\s\S]{0,400}?\/EF\b|\/EF\s*<<[\s\S]{0,400}?\/Type\s*\/Filespec\b/g) || [];
  for (const f of files) found.add('attached', { quote: inPdf(f, 'UF') || inPdf(f, 'F') });
  return {}; // (its author is often who set the type)
}

export async function lookInside(bytes, { inflate } = {}) {
  const found = finds();
  const head = latin1(bytes.subarray(0, 5));
  if (head === '%PDF-') {
    const { closed = false } = await pdf(bytes, found, inflate);
    return { kind: 'pdf', found: found.list(), author: '', closed };
  }
  const shut = { kind: null, found: [], author: '', closed: true };
  if (!head.startsWith('PK')) return shut;
  const { default: JSZip } = await import('jszip');
  const zip = await JSZip.loadAsync(bytes).catch(() => null);
  const kind = zip && (await office(zip, found, JSZip));
  if (!kind) return shut;
  const core = (await zip.file('docProps/core.xml')?.async('string')) || '';
  return { kind, found: found.list(), author: textIn(core, 'dc:creator') || textIn(core, 'cp:lastModifiedBy'), closed: false };
}

/**
 * An Office file whose photos say where they were made, without that:
 * new bytes, or null when there is nothing to take out.
 */
export async function withoutPlaces(bytes) {
  if (latin1(bytes.subarray(0, 2)) !== 'PK') return null;
  const { default: JSZip } = await import('jszip');
  const zip = await JSZip.loadAsync(bytes).catch(() => null);
  if (!zip?.file('[Content_Types].xml')) return null;
  let places = 0;
  for (const file of zip.file(/^(ppt|word|xl)\/media\/[^/]+$/)) {
    const clean = withoutCameraData(await file.async('uint8array'));
    if (!clean.place) continue;
    zip.file(file.name, clean.bytes, { createFolders: false });
    places += 1;
  }
  return places ? zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' }) : null;
}

const n = (count, one, many) => `${count} ${count === 1 ? one : many}`;
/** Each finding in words: [what it is, how to take it out]. */
export const SAYS = {
  crop: (f) => [`${n(f.count, 'picture was', 'pictures were')} cropped: the part cut away is still there`, 'Click the picture, then Picture Format → Compress Pictures. Tick “Delete cropped areas of pictures”.'],
  sheet: (f) => [`${n(f.count, 'sheet', 'sheets')} with the numbers behind a chart, all of it`, 'Cut the chart and paste it back as a picture.'],
  inside: (f) => [`${n(f.count, 'other file is', 'other files are')} inside it, whole: a double click opens it`, 'Cut it, and paste it back as a picture.'],
  notes: (f) => [`Speaker notes under ${n(f.count, 'slide', 'slides')}`, 'Fine if they are meant for whoever gives the talk. If not, delete them.'],
  'hidden-slide': (f) => [n(f.count, 'hidden slide', 'hidden slides'), 'It is skipped in the show, and anyone can open it. Delete it if it isn’t meant for others.'],
  comment: (f) => [n(f.count, 'comment', 'comments'), 'Delete them under Review, or save the file without comments.'],
  deleted: (f) => [`${n(f.count, 'piece', 'pieces')} of deleted text can be brought back`, 'In Word: Review → Accept All Changes.'],
  added: (f) => [`${n(f.count, 'addition is', 'additions are')} still marked as a change`, 'In Word: Review → Accept All Changes.'],
  'hidden-text': (f) => [`${n(f.count, 'piece', 'pieces')} of hidden text`, 'In Word: File → Info → Check for Issues → Inspect Document.'],
  'hidden-sheet': (f) => [n(f.count, 'hidden sheet', 'hidden sheets'), 'Right-click a sheet’s tab → Unhide, then delete it.'],
  'hidden-cells': (f) => [`${n(f.count, 'row or column is', 'rows and columns are')} hidden`, 'Unhide them, and delete what isn’t meant for others.'],
  pivot: (f) => [`All the rows behind ${n(f.count, 'pivot table', 'pivot tables')}`, 'Paste the table as values in a new file.'],
  attached: (f) => [n(f.count, 'file is', 'files are') + ' attached to it', 'Save the PDF without its attachments.'],
};
const ORDER = Object.keys(SAYS);

/** → [{ what, title, how, where, quotes, pictures }], what can harm most first. */
export const insideAs = ({ found }) =>
  [...found]
    .sort((a, b) => ORDER.indexOf(a.what) - ORDER.indexOf(b.what))
    .map((f) => {
      const [title, how] = SAYS[f.what](f);
      const slides = f.where.filter((w) => w != null);
      return { ...f, title, how, where: slides.length ? `Slide${slides.length === 1 ? '' : 's'} ${slides.join(', ')}` : '', quotes: f.quotes.filter(Boolean) };
    });
