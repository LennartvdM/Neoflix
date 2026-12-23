/**
 * asWord.js — a page as she has it now, unsaved changes included, as a Word
 * file on her computer (core/toWord.js makes it).
 */
import { parsePage } from '../../core/gitbook/parse.js';
import { toWord } from '../../core/toWord.js';
import { fitWithin } from '../../core/pictures.js';
import { publishedNames, resolveInternalLink } from '../../../scripts/lib/compile-docs.mjs';
import { inWords } from '../../../pages/toolbox/checked.js';
import { LANG, LOCALE } from '../../../shared/say.js';
import { STUDIO, docAbs } from '../config.js';
import { flushEdits, listFiles, readText } from '../state/workspace.js';
import { liveUrlFor } from '../state/pages.js';
import { assetName, assetPath } from './assets.js';
import { fileBytes } from './takeCopy.js';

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

/** Save the page `rel` as a Word file. → how many of its pictures couldn't be read */
export async function saveAsWord(rel) {
  await flushEdits();
  const raw = await readText(docAbs(rel));
  if (raw == null) throw new Error('This page couldn’t be read. Try again in a moment.');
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
  const linkTo = (to) => {
    if (/^(https?:|mailto:|tel:)/i.test(to)) return to;
    if (to.startsWith('#')) return liveUrlFor(rel) + to;
    const at = resolveInternalLink(to, rel, new Set())?.href;
    return at ? STUDIO.siteUrl + at : null;
  };
  const address = liveUrlFor(rel).replace(/^https?:\/\/(www\.)?/, '');
  const data = await toWord(
    { title: page.title || STUDIO.siteName, description: page.frontmatter?.data?.description, blocks: page.doc.content },
    { linkTo, pictureOf, from: `${STUDIO.siteName} · ${address} · ${inWords(today(), LOCALE)}`, language: { en: 'en-GB', nl: 'nl-NL' }[LANG] || LANG },
  );
  const url = URL.createObjectURL(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
  const name = (page.title || 'page').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim();
  Object.assign(document.createElement('a'), { href: url, download: `${name}.docx` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return missing;
}
