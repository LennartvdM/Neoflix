/**
 * pdfPages.js — how many pages a PDF has, read from the file itself.
 *
 * The page count under each download used to be typed by hand next to
 * the file name, and went stale the moment a corrected PDF replaced the
 * old one. Now the build (scripts/build-publications-zip.mjs) and the
 * Studio (when a new PDF is dropped in) both ask the file.
 *
 * A PDF's page tree ends in one root dictionary, `<< /Type /Pages … /Count
 * n >>`, whose Count is the number of pages in the document. In older
 * files it sits in plain text; newer ones pack their dictionaries into
 * compressed object streams, so those are inflated and searched too.
 * The largest Count on a Pages node is the root's.
 *
 * Plain JavaScript with no imports: the build runs it in Node and the
 * Studio in the browser, each handing over its own way to inflate a
 * zlib stream (`inflate(bytes) → Promise<Uint8Array>`).
 */
import { sayCount } from '../../shared/say.js';

const PAGES = /\/Type\s*\/Pages(?![A-Za-z])/;
const COUNT = /\/Count\s+(\d+)/;

/** Latin-1 view of the bytes: one character per byte, so offsets line up. */
export function latin1(bytes) {
  let out = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    out += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  }
  return out;
}

/** Largest /Count among the dictionaries that are /Type /Pages. */
function rootCount(text) {
  let best = 0;
  const stack = [];
  for (let i = 0; i < text.length - 1; i++) {
    const a = text[i];
    const b = text[i + 1];
    if (a === '<' && b === '<') {
      stack.push(i);
      i++;
    } else if (a === '>' && b === '>' && stack.length) {
      const start = stack.pop();
      const dict = text.slice(start, i + 2);
      if (PAGES.test(dict)) {
        const m = dict.match(COUNT);
        if (m) best = Math.max(best, Number(m[1]));
      }
      i++;
    }
  }
  return best;
}

/** The PDF with every stream's body blanked out, plus the streams. */
export function splitStreams(text) {
  const streams = [];
  const re = /stream\r?\n/g;
  let plain = '';
  let from = 0;
  let m;
  while ((m = re.exec(text))) {
    // `endstream` also ends in "stream"; only a keyword after the
    // dictionary (`>>`) opens one.
    if (!/>>\s*$/.test(text.slice(Math.max(0, m.index - 64), m.index))) continue;
    const bodyStart = m.index + m[0].length;
    const end = text.indexOf('endstream', bodyStart);
    if (end < 0) break;
    const dictStart = text.lastIndexOf('<<', m.index);
    streams.push({ dict: text.slice(Math.max(dictStart, from), m.index), start: bodyStart, end });
    plain += text.slice(from, bodyStart);
    from = end;
    re.lastIndex = end + 9;
  }
  plain += text.slice(from);
  return { plain, streams };
}

/** Is this a PDF at all? One its publisher locked is, and opens for anyone, though its pages can't be counted. */
export const isPdf = (bytes) => Boolean(bytes) && bytes.length >= 8 && latin1(bytes.subarray(0, 5)) === '%PDF-';

/**
 * @param {Uint8Array} bytes  the whole file
 * @param {(data: Uint8Array) => Promise<Uint8Array>} inflate
 * @returns {Promise<number|null>} pages, or null when they can't be counted
 */
export async function countPdfPages(bytes, inflate) {
  if (!isPdf(bytes)) return null;
  const text = latin1(bytes);
  const { plain, streams } = splitStreams(text);
  let count = rootCount(plain);
  if (count) return count;
  // Compressed object streams: the page tree is in one of these.
  for (const s of streams) {
    if (!/\/Type\s*\/ObjStm/.test(s.dict) || !/\/FlateDecode/.test(s.dict)) continue;
    try {
      const raw = await inflate(bytes.subarray(s.start, s.end));
      count = Math.max(count, rootCount(latin1(raw)));
    } catch {
      // A damaged stream is somebody else's page tree; keep looking.
    }
  }
  if (count) return count;
  // Last resort: count the leaves.
  const leaves = plain.match(/\/Type\s*\/Page(?![A-Za-z])/g);
  return leaves ? leaves.length : null;
}

/** "1.8 MB" — one decimal under 10 MB, none above, KB under 1 MB. */
export function humanSize(bytes) {
  const mb = bytes / (1024 * 1024);
  if (mb >= 10) return `${Math.round(mb)} MB`;
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** "9 pages · 1.8 MB" — what the site prints beside a PDF's download. */
export function pdfMeta(pdf = {}) {
  const parts = [];
  if (Number.isFinite(pdf?.pages) && pdf.pages > 0) parts.push(sayCount(pdf.pages, '{n} page', '{n} pages'));
  if (pdf?.size) parts.push(pdf.size);
  return parts.join(' · ');
}
