/**
 * pastedPictures.js — what becomes of the pictures in pasted text.
 *
 * A web page, Google Docs, Word and a mail all put their text on the
 * clipboard with only the address of each picture. The site shows no picture
 * from elsewhere (img-src 'self', netlify.toml), so an address is of no use
 * to it. It isn't kept either: Google's carry a key to the document, Word's
 * the name of someone's computer, and what is saved here is public.
 *
 * So a picture becomes a picture block: with its file, when it was in the
 * paste itself or is one of the site's own; else empty, a marked place for
 * her to fill. The site draws nothing for an empty one, and Site health lists it.
 *
 * Works on the HTML as text: no DOM, so it can be tested.
 */

const IMG = /<img\b(?:"[^"]*"|'[^']*'|[^'">])*>/gi;
const decode = (s) => s.replace(/&(?:quot|#34);/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const encode = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? decode(m[1] ?? m[2] ?? m[3]).trim() : '';
};
const small = (n) => n !== '' && parseFloat(n) <= 40;

/** Copied inside the Studio itself: its blocks come with everything they need. */
export const fromEditor = (html) => /\sdata-pm-slice=/.test(html);

/** The words in it, without tags: '' when what was copied is only a picture. */
export const wordsIn = (html) => decode(html.replace(/<!--[\s\S]*?-->|<(style|script|title)\b[\s\S]*?<\/\1>/gi, '').replace(/<[^>]*>/g, ' ')).trim();

/** The pictures in it: [{ src, alt }]. Icons and counting pixels are left out. */
export function picturesIn(html) {
  const out = [];
  placePictures(html, (p) => (out.push(p), null));
  return out;
}

/**
 * Every picture as `fate(picture)` says: a string is the file for its block,
 * '' an empty block, null no block at all.
 */
export function placePictures(html, fate) {
  const clean = html.replace(/<!--[\s\S]*?-->/g, '');
  const placed = clean.replace(IMG, (tag, at) => {
    const src = attr(tag, 'src');
    if (!src || (small(attr(tag, 'width')) && small(attr(tag, 'height')))) return '';
    const before = clean.slice(0, at);
    const inTable = (before.match(/<table\b/gi) || []).length > (before.match(/<\/table>/gi) || []).length;
    const file = fate({ src, alt: attr(tag, 'alt'), inTable });
    return file == null ? '' : `<div data-type="figure" data-src="${encode(file)}" data-alt="${encode(attr(tag, 'alt'))}"></div>`;
  });
  // A paragraph that held nothing but the picture would stay behind empty.
  const wrap = '(?:\\s|&nbsp;|</?(?:span|a|b|i|o:p)\\b[^>]*>)*';
  return placed.replace(new RegExp(`<p\\b[^>]*>${wrap}(<div data-type="figure"[^>]*></div>)${wrap}</p>`, 'gi'), '$1');
}

/** A picture that is in the paste itself → { type, base64, name }, or null. */
export function insidePaste(src, alt = '') {
  const m = src.match(/^data:(image\/(png|jpeg|gif|webp));base64,([A-Za-z0-9+/=\s]+)$/i);
  if (!m) return null;
  const name = alt.toLowerCase().replace(/\.(png|jpe?g|gif|webp)$/, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  return { type: m[1].toLowerCase(), base64: m[3].replace(/\s+/g, ''), name: `${name || 'picture'}.${m[2].toLowerCase().replace('jpeg', 'jpg')}` };
}

/** What she is told about the ones that stayed behind; '' when none did. */
export function leftBehind(pictures) {
  const n = pictures.length;
  if (!n) return '';
  const loose = pictures.filter((p) => p.inTable).length;
  const said = [n === 1 ? 'One picture didn’t come along.' : `${n} pictures didn’t come along.`];
  if (n > loose) said.push(n === 1 ? 'Its place is marked in the text.' : loose ? 'Outside tables, their places are marked in the text.' : 'Their places are marked in the text.');
  if (pictures.some((p) => /^https:\/\/[\w.-]+\.googleusercontent\.com\//i.test(p.src))) said.push('In Google Docs, File → Download → Web page gives you the pictures as files.');
  return said.join(' ');
}
