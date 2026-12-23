/**
 * pictures.js — the pictures of a site page described in site.pages.js:
 * what they may be called, where they are, and how large they may be.
 * The sign-in gate reads it too (server/gate.js), so it imports nothing.
 *
 * A page names a folder in website/public/ (`pictures`), and a field keeps
 * a picture's address on the site ('/about/ada-1f3c.webp'). No SVG: it can
 * carry a script, and it would run at the site's own address.
 */
export const MAX_SIDE = 2000; // pixels; wide enough for a full screen
export const KEEP_UNDER = 400 * 1024; // a PNG or WebP this small is stored as it is

const FOLDER = /^website\/public\/[a-z0-9-]+(\/[a-z0-9-]+)*\/$/;
const NAME = /^[a-z0-9][a-z0-9-]*\.(webp|jpg|png)$/;

/** May a page keep its pictures here? A folder of its own under public/, and not the papers'. */
export const isPictureFolder = (folder) => FOLDER.test(String(folder)) && !folder.startsWith('website/public/papers/');

/** Is `path` a picture in `folder`: directly in it, with a plain lower-case name? */
export const isPictureIn = (folder, path) => isPictureFolder(folder) && path.startsWith(folder) && NAME.test(path.slice(folder.length));

/** '/about/ada.webp' → 'website/public/about/ada.webp', when that is a picture of `folder`; else null. */
export function pictureFile(folder, address) {
  const path = `website/public${address}`;
  return typeof address === 'string' && address.startsWith('/') && isPictureIn(folder, path) ? path : null;
}

/** 'website/public/about/ada.webp' → '/about/ada.webp'. */
export const pictureAddress = (path) => path.slice('website/public'.length);

/**
 * A name for an uploaded file: its own words, plain, with four random
 * characters. Names are never reused, so no browser shows an old picture
 * under a new one's name.
 */
export function pictureName(fileName, ext, taken = new Set(), random = Math.random) {
  const stem =
    String(fileName)
      .replace(/\.[^.]*$/, '')
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40)
      .replace(/-+$/, '') || 'picture';
  let name;
  do name = `${stem}-${Math.floor(random() * 36 ** 4).toString(36).padStart(4, '0')}.${ext}`;
  while (taken.has(name));
  return name;
}

/**
 * The size to draw a w×h picture at so neither side passes `max`; never larger
 * than it is. A flowchart far longer than it is wide would become unreadable:
 * for such a one the short side counts.
 */
export function fitWithin(w, h, max = MAX_SIDE) {
  const [short, long] = [Math.min(w, h), Math.max(w, h)];
  const k = Math.min(1, long > 2.2 * short ? Math.min(max / short, (3 * max) / long) : max / long);
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) };
}
