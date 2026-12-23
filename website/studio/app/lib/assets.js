/**
 * assets.js — between how pages *write* a file reference and where the
 * Studio can *load* it from.
 *
 * Pages reference uploads GitBook-style, relative to the page:
 *   ../../.gitbook/assets/photo (1).png
 * The Studio needs a repo path (docs-content/.gitbook/assets/photo (1).png)
 * to read it and a URL (draft data: URL or raw URL) to display it.
 */
import { slugifyAssetName } from '../../../scripts/lib/compile-docs.mjs';
import { STUDIO } from '../config.js';
import { assetUrl } from '../state/workspace.js';

/** Asset file name from any reference to one, or null. */
export function assetName(ref) {
  if (!ref) return null;
  let s = String(ref).trim();
  if (s.startsWith('<') && s.endsWith('>')) s = s.slice(1, -1);
  const m = s.match(/\.gitbook\/assets\/(.+)$/);
  if (!m) return null;
  try {
    return decodeURI(m[1]);
  } catch {
    return m[1];
  }
}

export const assetPath = (name) => `${STUDIO.assetsDir}/${name}`;

/** A src the browser can load for whatever a page wrote. */
export function displayUrl(ref) {
  const name = assetName(ref);
  if (name) return assetUrl(assetPath(name));
  return ref || '';
}

/** How the page at `pageRel` should reference asset `name`. */
export function assetRef(pageRel, name) {
  const depth = String(pageRel || '').split('/').length - 1;
  return `${'../'.repeat(depth)}.gitbook/assets/${name}`;
}

/** Turn a dropped/pasted file name into one that is safe and unique, on the site as well, where names are plainer. */
export function uniqueAssetName(name, taken) {
  const clean = String(name).replace(/[\\/:*?"<>|#%]+/g, '-').replace(/\s+/g, ' ').trim() || 'file';
  const dot = clean.lastIndexOf('.');
  const stem = dot > 0 ? clean.slice(0, dot) : clean;
  const ext = dot > 0 ? clean.slice(dot) : '';
  let candidate = clean;
  let n = 1;
  const onSite = new Set([...taken].map(slugifyAssetName));
  while (onSite.has(slugifyAssetName(candidate))) candidate = `${stem} (${n++})${ext}`;
  return candidate;
}

export function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1] || '');
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

export function formatBytes(n) {
  if (n == null) return '';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
