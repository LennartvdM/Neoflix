/**
 * ready.js — a picture or film from her computer, ready to be kept: what the
 * camera wrote in it is out (the place, the time, the device:
 * scripts/lib/camera-data.mjs) and a picture isn't larger than a website needs.
 * A phone's photo of 6 MB becomes a few hundred KB. It happens here in the
 * browser, before anything is stored: what is saved can be found at GitHub.
 */
import { withoutCameraData } from '../../../scripts/lib/camera-data.mjs';
import { fitWithin, KEEP_UNDER } from '../../core/pictures.js';
import { formatBytes } from './assets.js';

const MAX_INPUT = 40 * 1024 * 1024;
const EXT = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };
const encode = (canvas, type, quality) => new Promise((resolve) => canvas.toBlob(resolve, type, quality));

/** What a file is, by its first bytes: its name may say something else. */
export function kindOf(b) {
  const at = (from, n) => String.fromCharCode(...b.subarray(from, from + n));
  if (b[0] === 0xff && b[1] === 0xd8) return 'image/jpeg';
  if (at(1, 3) === 'PNG') return 'image/png';
  if (at(0, 4) === 'RIFF' && at(8, 4) === 'WEBP') return 'image/webp';
  if (at(4, 4) === 'ftyp' && /^(hei|hev|mif|msf)/.test(at(8, 4))) return 'image/heic';
  return null;
}

/**
 * A chosen picture → { blob, ext, place }, ready to store. `as`: the kind it has
 * to stay, when it takes the place of a file with that name.
 * Throws with a sentence she can act on.
 */
export async function makeReady(file, { as } = {}) {
  if (file.size > MAX_INPUT) throw new Error(`${file.name} is ${formatBytes(file.size)}. Choose a picture under ${formatBytes(MAX_INPUT)}.`);
  let bitmap;
  try {
    bitmap = await createImageBitmap(file); // turned the right way up, as the camera noted it
  } catch {
    throw new Error(`This browser can’t read ${file.name}. Save it as a JPG or PNG first.`);
  }
  try {
    const raw = new Uint8Array(await file.arrayBuffer());
    const kind = kindOf(raw);
    const { bytes, place, turned } = withoutCameraData(raw);
    const { width, height } = bitmap;
    const { w, h } = fitWithin(width, height);
    const clean = w === width && !turned && EXT[kind] && (!as || as === kind) ? new Blob([bytes], { type: kind }) : null;
    if (clean && clean.size <= KEEP_UNDER) return { blob: clean, ext: EXT[kind], place };
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, w, h);
    // A browser that can't write WebP hands back a PNG: fine for a
    // drawing (it may be see-through), far too large for a photo.
    let blob = await encode(canvas, as || 'image/webp', as === 'image/jpeg' ? 0.88 : 0.86);
    if (!as && blob?.type !== 'image/webp' && kind !== 'image/png') blob = await encode(canvas, 'image/jpeg', 0.88);
    if (clean && (!blob || blob.size >= clean.size || (as && blob.type !== as))) blob = clean;
    if (!blob || !EXT[blob.type] || (as && blob.type !== as)) throw new Error(`${file.name} couldn’t be made ready for the site.`);
    return { blob, ext: EXT[blob.type], place };
  } finally {
    bitmap.close?.();
  }
}

const TYPE = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
const extOf = (name) => /\.([a-z0-9]+)$/i.exec(name || '')?.[1].toLowerCase() || '';

/** By its name: a picture that can be made ready. */
export const isPicture = (name) => extOf(name) in TYPE;

/**
 * Any file for the toolbox → { file, place }. A picture gets the ending of what it
 * became; a drawing in SVG, a moving GIF and a document stay as they are.
 * `keepName`: the file it replaces, which keeps its name and so its kind.
 */
export async function readyFile(file, { keepName } = {}) {
  const raw = new Uint8Array(await file.arrayBuffer());
  const kind = kindOf(raw);
  if (kind) {
    const as = keepName ? TYPE[extOf(keepName)] : undefined;
    const { blob, ext, place } = await makeReady(file, { as });
    const name = TYPE[extOf(file.name)] === blob.type ? file.name : `${file.name.replace(/\.[^.]*$/, '') || 'picture'}.${ext}`;
    return { file: new File([blob], name, { type: blob.type }), place };
  }
  const { bytes, place } = withoutCameraData(raw);
  return { file: bytes === raw ? file : new File([bytes], file.name, { type: file.type }), place };
}

export const PLACE_OUT = 'It said where it was made; that is taken out.';
