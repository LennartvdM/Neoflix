/**
 * paperPdf.js — a paper's PDF as the publications editor needs it: what
 * the file says about itself (pages, size), and fetching or staging it.
 *
 * The page count comes from the same reader the build uses
 * (pages/publications/pdfPages.js), so the number the editor sees before
 * saving is the number the site will print under the download.
 */
import { countPdfPages, humanSize, isPdf } from '../../../pages/publications/pdfPages.js';
import { base64ToBytes, bytesToBase64, gitBlobSha } from '../lib/gitsha.js';

/** Inflate a zlib stream in the browser. PDF streams often carry a byte
 *  or two after the compressed data, which DecompressionStream reports
 *  as an error at the very end — by then the output is complete, so keep it. */
export async function inflate(data) {
  const ds = new DecompressionStream('deflate');
  const writer = ds.writable.getWriter();
  writer.write(data).catch(() => {});
  writer.close().catch(() => {});
  const reader = ds.readable.getReader();
  const chunks = [];
  let length = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      chunks.push(value);
      length += value.length;
    }
  } catch (err) {
    if (!length) throw err;
  }
  const out = new Uint8Array(length);
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

/** { pdf, pages, bytes, size } — pages is null when they can't be counted (a PDF its publisher locked). */
export async function pdfFacts(bytes) {
  const pages = await countPdfPages(bytes, inflate);
  return { pdf: isPdf(bytes), pages, bytes: bytes.length, size: humanSize(bytes.length) };
}

export async function factsFromBase64(base64) {
  return pdfFacts(base64ToBytes(base64));
}

/**
 * The committed version's facts. The live site serves the same file from
 * its own origin; when that copy is the branch's (same git sha) it is
 * read from there, otherwise from the repository.
 */
export async function committedFacts(backend, branch, path, sha) {
  const name = path.split('/').pop();
  try {
    const res = await fetch(`/papers/${encodeURIComponent(name)}`, { cache: 'no-store' });
    if (res.ok) {
      const bytes = new Uint8Array(await res.arrayBuffer());
      if (!sha || (await gitBlobSha(bytes)) === sha) return pdfFacts(bytes);
    }
  } catch {
    // fall through to the repository
  }
  const file = await backend.readBinary(branch, path);
  return file ? factsFromBase64(file.base64) : null;
}

export async function fileToBase64(file) {
  return bytesToBase64(new Uint8Array(await file.arrayBuffer()));
}

/** What a dropped file must be before it can replace a paper. */
export const PDF_MAX_BYTES = 4 * 1024 * 1024;
