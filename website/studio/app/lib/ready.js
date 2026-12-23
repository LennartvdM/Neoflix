/**
 * ready.js — a picture or film from her computer, ready to be kept: what the
 * camera wrote in it is out (the place, the time, the device:
 * scripts/lib/camera-data.mjs) and a picture isn't larger than a website needs.
 * A phone's photo of 6 MB becomes a few hundred KB. It happens here in the
 * browser, before anything is stored: what is saved can be found at GitHub.
 */
import { withoutCameraData } from '../../../scripts/lib/camera-data.mjs';
import { fitWithin, KEEP_UNDER } from '../../core/pictures.js';
import { toast } from '../components/toast.js';
import { ui } from '../state/ui.js';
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

/** Does it move? A canvas would keep only the first of its pictures. */
function moves(b, kind) {
  if (kind === 'image/webp') return String.fromCharCode(...b.subarray(12, 16)) === 'VP8X' && !!(b[20] & 2);
  if (kind !== 'image/png') return false;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  for (let at = 8; at + 12 <= b.length; at += 12 + v.getUint32(at)) {
    const part = String.fromCharCode(...b.subarray(at + 4, at + 8));
    if (part === 'acTL') return true;
    if (part === 'IDAT') return false;
  }
  return false;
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
    const { bytes, place, followed } = withoutCameraData(raw);
    const { width, height } = bitmap;
    const { w, h } = fitWithin(width, height);
    const still = !moves(raw, kind);
    if (!still && as && as !== kind) throw new Error(`${file.name} moves, and it would stand still under this name. Add it as a new file, and choose that one on the page.`);
    const clean = (w === width || !still) && followed && EXT[kind] && (!as || as === kind) ? new Blob([bytes], { type: kind }) : null;
    if (clean && (!still || clean.size <= KEEP_UNDER)) return { blob: clean, ext: EXT[kind], place };
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, w, h);
    /** A JPEG can't be see-through: without this it would be black there. */
    const jpeg = () => {
      ctx.globalCompositeOperation = 'destination-over';
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, w, h);
      return encode(canvas, 'image/jpeg', 0.88);
    };
    // A browser that can't write WebP hands back a PNG: fine for a
    // drawing (it may be see-through), far too large for a photo.
    let blob = as === 'image/jpeg' ? await jpeg() : await encode(canvas, as || 'image/webp', 0.86);
    if (!as && blob?.type !== 'image/webp' && kind !== 'image/png') blob = await jpeg();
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
  if (/\.(pptx|ppsx|potx|pptm|docx|docm|dotx|xlsx|xlsm|xltx)$/i.test(file.name)) {
    const { withoutPlaces } = await import('../../core/insideFile.js');
    const out = await withoutPlaces(raw);
    return { file: out ? new File([out], file.name, { type: file.type }) : file, place: !!out };
  }
  const { bytes, place, followed } = withoutCameraData(raw);
  if (!followed) toast(`The Studio can’t read ${file.name} to its end, so it may still say when and where it was made. Save it anew with another program to be sure.`, { timeout: 12000 });
  return { file: bytes === raw ? file : new File([bytes], file.name, { type: file.type }), place };
}

const DOCUMENT = /\.(pptx?|pps|ppsx|potx|pptm|docx?|docm|dotx|xlsx?|xlsm|xltx|pdf|od[tps]|key|pages|numbers|rtf|zip)$/i;
/** By its name: something with more in it than you see, perhaps. */
export const isDocument = (name) => DOCUMENT.test(name);

/** What a document holds besides what you see (core/insideFile.js). */
export async function inside(bytes, name) {
  const [{ lookInside, insideAs }, { inflate }] = await Promise.all([import('../../core/insideFile.js'), import('../site/paperPdf.js')]);
  const seen = await lookInside(bytes, { inflate });
  return { ...seen, name, found: insideAs(seen) };
}

/** One question at a time: two at once, and the first would never be answered. */
let asking = Promise.resolve();
const ask = (seen) => {
  const mine = asking.then(() => new Promise((answer) => ui.set({ inside: { ...seen, answer } })));
  // (A moment between two, or a double click answers both.)
  asking = mine.then(() => new Promise((next) => setTimeout(next, 300)));
  return mine;
};

/**
 * Before a document goes on the site: shows her what else is in it, if there is
 * anything. → false when she'd rather not add it.
 */
export async function mayGo(file) {
  if (!isDocument(file.name)) return true;
  const seen = await inside(new Uint8Array(await file.arrayBuffer()), file.name).catch(() => null);
  if (!seen || seen.closed) toast(`The Studio can’t look inside ${file.name}. Check for yourself that it holds no comments, hidden parts or cropped pictures that aren’t meant for others.`, { timeout: 12000 });
  if (!seen?.found.length) return true;
  return ask(seen);
}

export const PLACE_OUT = 'It said where it was made; that is taken out.';
