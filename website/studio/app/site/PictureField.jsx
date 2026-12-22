/**
 * PictureField.jsx — a picture on a page described in site.pages.js, and
 * the words for someone who can't see it.
 *
 * A picture is made ready in the browser before it is stored: at most 2000
 * pixels on a side, as WebP. A phone's photo of 6 MB becomes a few hundred
 * KB, and what the camera wrote into it (the place, for one) is gone.
 * It is a draft like any other change until she saves.
 */
import React, { useMemo, useRef, useState } from 'react';
import { Image as ImageIcon, Images, Trash2, UploadCloud } from 'lucide-react';
import { Button, Dialog, Spinner, toast } from '../components/ui.jsx';
import { TextField } from './fields.jsx';
import { ws, useWs, getBackend, writeBinary, deleteFile, assetUrl } from '../state/workspace.js';
import { formatBytes } from '../lib/assets.js';
import { bytesToBase64 } from '../lib/gitsha.js';
import { fitWithin, isPictureIn, KEEP_UNDER, pictureAddress, pictureFile, pictureName } from '../../core/pictures.js';

const MAX_INPUT = 40 * 1024 * 1024;
const EXT = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };
const encode = (canvas, type, quality) => new Promise((resolve) => canvas.toBlob(resolve, type, quality));

/** A chosen file → { blob, ext }, ready to store. Throws with a sentence she can act on. */
export async function makeReady(file) {
  if (file.size > MAX_INPUT) throw new Error(`${file.name} is ${formatBytes(file.size)}. Choose a picture under ${formatBytes(MAX_INPUT)}.`);
  let bitmap;
  try {
    bitmap = await createImageBitmap(file); // turned the right way up, as the camera noted it
  } catch {
    throw new Error(`This browser can’t read ${file.name}. Save it as a JPG or PNG first.`);
  }
  try {
    const { width, height } = bitmap;
    const { w, h } = fitWithin(width, height);
    if (w === width && file.size <= KEEP_UNDER && (file.type === 'image/png' || file.type === 'image/webp')) return { blob: file, ext: EXT[file.type] };
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, w, h);
    // A browser that can't write WebP hands back a PNG: fine for a
    // drawing (it may be see-through), far too large for a photo.
    let blob = await encode(canvas, 'image/webp', 0.86);
    if (blob?.type !== 'image/webp' && file.type !== 'image/png') blob = await encode(canvas, 'image/jpeg', 0.88);
    if (!blob || !EXT[blob.type]) throw new Error(`${file.name} couldn’t be made ready for the site.`);
    return { blob, ext: EXT[blob.type] };
  } finally {
    bitmap.close?.();
  }
}

/** Every picture in the page's folder: the version she is on, and what she added since. */
async function picturesIn(folder) {
  const { branch } = ws.get();
  const saved = (await getBackend().listTree(branch, folder)).map((f) => f.path);
  const { drafts } = ws.get();
  const added = Object.values(drafts).filter((d) => d.base64).map((d) => d.path);
  return [...new Set([...added, ...saved])].filter((p) => isPictureIn(folder, p) && !drafts[p]?.delete);
}

/** `path` and `altPath` are where the address and the description are kept; `inUse(address)` says whether the page still shows it. */
export default function PictureField({ file, path, altPath, label, hint, folder, inUse }) {
  const address = file.get(path) || '';
  const picture = pictureFile(folder, address);
  const draft = useWs((s) => (picture ? s.drafts[picture] : undefined));
  useWs((s) => s.branch); // another version, another address to load it from
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [earlier, setEarlier] = useState(null);
  const input = useRef(null);
  const src = useMemo(() => (picture ? assetUrl(picture) : address), [picture, address, draft]);
  const alt = altPath ? file.get(altPath) : null;

  /** Show `next` here. An upload nobody has saved and nothing shows any more is dropped. */
  const show = (next) => {
    const was = picture;
    if (next === address || !file.set(path, next)) return;
    // The old description is of the old picture.
    if (altPath && alt) file.set(altPath, '');
    const d = was && ws.get().drafts[was];
    if (d?.base64 && d.baseSha == null && !inUse(address)) deleteFile(was).catch(() => {});
  };
  const upload = async (chosen) => {
    if (!chosen || busy) return;
    setBusy(true);
    try {
      const { blob, ext } = await makeReady(chosen);
      const taken = new Set((await picturesIn(folder)).map((p) => p.slice(folder.length)));
      const target = folder + pictureName(chosen.name, ext, taken);
      await writeBinary(target, bytesToBase64(new Uint8Array(await blob.arrayBuffer())), { baseSha: null });
      show(pictureAddress(target));
      if (blob.size < chosen.size * 0.8) toast(`Made smaller for the web: ${formatBytes(chosen.size)} became ${formatBytes(blob.size)}.`);
    } catch (e) {
      toast(e.message, { tone: 'error', timeout: 8000 });
    } finally {
      setBusy(false);
    }
  };
  const chooseEarlier = async () => {
    try {
      setEarlier(await picturesIn(folder));
    } catch (e) {
      toast(e.message, { tone: 'error' });
    }
  };

  return (
    <div className="st-field st-site-field st-picture">
      <label>{label}</label>
      <div
        className="st-picture-row"
        data-over={over || undefined}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          upload(e.dataTransfer.files?.[0]);
        }}
      >
        <div className="st-picture-frame">{address ? <img src={src} alt={alt || ''} /> : busy ? <Spinner /> : <ImageIcon size={24} aria-hidden="true" />}</div>
        <div className="st-picture-side">
          <div className="st-row-wrap">
            <Button size="sm" icon={UploadCloud} loading={busy} onClick={() => input.current?.click()}>
              {address ? 'Replace' : 'Upload a picture'}
            </Button>
            <Button size="sm" variant="ghost" icon={Images} onClick={chooseEarlier}>
              Choose an earlier one
            </Button>
            {address && (
              <Button size="sm" variant="ghost" icon={Trash2} onClick={() => show('')}>
                Remove
              </Button>
            )}
          </div>
          <input
            ref={input}
            type="file"
            accept="image/*"
            hidden
            aria-label={label}
            onChange={(e) => {
              upload(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          {altPath && address ? (
            <TextField file={file} path={altPath} label="What it shows" hint={alt ? undefined : 'A few words for people who can’t see the picture. Screen readers read them out.'} />
          ) : (
            <div className="st-hint-text">{hint || 'Or drop one here. Large photos are made smaller for you.'}</div>
          )}
        </div>
      </div>
      <Dialog open={!!earlier} onClose={() => setEarlier(null)} title="Pictures of this page" size="lg" icon={Images}>
        {earlier?.length ? (
          <div className="st-picture-grid">
            {earlier.map((p) => (
              <button
                key={p}
                type="button"
                aria-current={p === picture || undefined}
                title={p.slice(folder.length)}
                onClick={() => {
                  setEarlier(null);
                  show(pictureAddress(p));
                }}
              >
                <img src={assetUrl(p)} alt="" loading="lazy" />
                <span className="st-truncate">{p.slice(folder.length)}</span>
              </button>
            ))}
          </div>
        ) : (
          <p style={{ margin: 0 }}>This page has no pictures yet.</p>
        )}
      </Dialog>
    </div>
  );
}
