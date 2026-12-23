/**
 * asWord.js — a page as she has it now, unsaved changes included, as a Word
 * file on her computer (core/toWord.js makes it), and what somebody corrected
 * in that file back on the page (core/corrections.js).
 */
import { parsePage } from '../../core/gitbook/parse.js';
import { compare, correct, wordCopy } from '../../core/corrections.js';
import { fitWithin } from '../../core/pictures.js';
import { pageSlugFromRelPath, publishedNames, resolveInternalLink } from '../../../scripts/lib/compile-docs.mjs';
import { inWords } from '../../../pages/toolbox/checked.js';
import { LANG, LOCALE } from '../../../shared/say.js';
import { slugAt } from '../../../pages/toolbox/address.js';
import { STUDIO, docAbs, docRel, isDocPath } from '../config.js';
import { relativeMd } from '../components/pickers.jsx';
import { flushEdits, listFiles, readText, ws } from '../state/workspace.js';
import { liveUrlFor } from '../state/pages.js';
import { whereNow } from '../state/tree.js';
import { assetName, assetPath } from './assets.js';
import { fileBytes } from './takeCopy.js';
import { put } from './replaceWords.js';

const SHARP = 1600; // pixels: sharp on paper across a sheet
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

/** Word knows no WebP, and older ones no other new kind either: every picture as a JPEG on white, a small PNG as it is. */
async function forWord(bytes) {
  const bitmap = await createImageBitmap(new Blob([bytes]));
  const { width, height } = bitmap;
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50;
  if (isPng && bytes.length < 400 * 1024) return { data: bytes, type: 'png', width, height };
  const { w, h } = fitWithin(width, height, SHARP);
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close?.();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9));
  return { data: new Uint8Array(await blob.arrayBuffer()), type: 'jpg', width, height };
}

/** The whole web address of a link on the page `rel`. */
const linkFrom = (rel) => (to) => {
  if (/^(https?:|mailto:|tel:)/i.test(to)) return to;
  if (to.startsWith('#')) return liveUrlFor(rel) + to;
  const at = resolveInternalLink(to, rel, new Set())?.href;
  return at ? STUDIO.siteUrl + at : null;
};

/** The other way: a link to one of the site's own pages as the page `rel` writes it. */
const linkOn = (rel) => (href) => {
  const own = /^https?:\/\/(?:www\.)?([^/?#]+)([^?#]*)[^#]*(#.*)?$/i.exec(href);
  if (!own || own[1].toLowerCase() !== STUDIO.siteHost.replace(/^www\./, '')) return href;
  const slug = slugAt(own[2]);
  const file = slug != null && listFiles().map((f) => f.path).filter(isDocPath).map(docRel).find((f) => pageSlugFromRelPath(f) === slug);
  if (!file) return href;
  return file === rel && own[3] ? own[3] : relativeMd(rel, file) + (own[3] || '');
};

const NOT_READ = 'This page couldn’t be read. Try again in a moment.';

/** Save the page `rel` as a Word file. → how many of its pictures couldn't be read */
export async function saveAsWord(rel) {
  await flushEdits();
  const raw = await readText(docAbs(rel));
  if (raw == null) throw new Error(NOT_READ);
  const page = parsePage(raw);
  const names = listFiles().map((f) => f.path).filter((p) => p.startsWith(assetPath(''))).map((p) => p.slice(assetPath('').length));
  const onSite = publishedNames(names);
  let missing = 0;
  const pictureOf = async (src) => {
    const name = assetName(src);
    try {
      if (name) return await forWord(await fileBytes(assetPath(name), `/docs-assets/${onSite.get(name)}`));
    } catch {
      // told below
    }
    missing += 1; // a picture on somebody else's site, too: it isn't ours to copy
    return null;
  };
  const address = liveUrlFor(rel).replace(/^https?:\/\/(www\.)?/, '');
  const data = await wordCopy(raw, rel, { linkTo: linkFrom(rel), pictureOf, from: `${STUDIO.siteName} · ${address} · ${inWords(today(), LOCALE)}`, language: { en: 'en-GB', nl: 'nl-NL' }[LANG] || LANG });
  const url = URL.createObjectURL(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
  const name = (page.title || 'page').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim();
  Object.assign(document.createElement('a'), { href: url, download: `${name}.docx` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return missing;
}

/** The page a Word file is a copy of, where it is now; null when it doesn't say, or the page is gone. */
export async function pageOfCopy(word) {
  const rel = word.made?.page;
  if (!rel) return null;
  return listFiles().some((f) => f.path === docAbs(rel)) ? rel : whereNow(rel);
}

/** What the file somebody sent back changes on the page `rel` as it is now: core/corrections.js, and `raw`. */
export async function correctionsFor(rel, word) {
  await flushEdits();
  const raw = await readText(docAbs(rel));
  if (raw == null) throw new Error(NOT_READ);
  const found = await compare(raw, word, { linkTo: linkFrom(rel) });
  // Someone who keeps certain pages doesn't name them: the tree isn't theirs.
  if (ws.get().user?.pages) for (const c of found.changes) if (c.what === 'title') c.byHand = 'admin';
  return { rel, raw, title: parsePage(raw).title, ...found };
}

/** Put the changes in `ids` on the page. → how to take them off again, or null when the page changed meanwhile */
export async function putCorrections(found, ids) {
  await flushEdits();
  const path = docAbs(found.rel);
  const after = correct(found.raw, found, ids, linkOn(found.rel));
  if (!(await put(path, found.raw, after))) return null;
  return async () => {
    await flushEdits();
    return put(path, after, found.raw);
  };
}
