/**
 * camera-data.mjs — what a camera or a phone writes into a picture or a film
 * besides what you see: where it was made, when, and with which device. On a
 * website, and in a public repository, anybody can read that.
 *
 *   withoutCameraData(bytes) → { bytes, place, followed }
 *
 * takes it out without touching the picture: only the parts of the file a
 * browser needs to draw it stay, and the note that a photo lies on its side.
 * `place`: it said where it was made. A file of another kind comes back as it
 * was; so does one that doesn't keep to its own rules (`followed`: false), and
 * that one may still say anything.
 *
 * The Studio uses it when a file is added, the build when it puts files on the
 * site. No Node built-ins (as in compile-docs.mjs).
 */
const text = (b, from, n) => String.fromCharCode(...b.subarray(from, from + n));
const view = (b) => new DataView(b.buffer, b.byteOffset, b.byteLength);

function joined(parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

/** What an Exif block says: { place, turned: 0 or how it lies }. */
function readExif(b) {
  const at = text(b, 0, 4) === 'Exif' ? 6 : 0;
  const tiff = b.subarray(at);
  const v = view(tiff);
  const little = text(tiff, 0, 2) === 'II';
  const out = { place: false, turned: 0 };
  try {
    const entries = (ifd) => Array.from({ length: v.getUint16(ifd, little) }, (_, i) => ifd + 2 + i * 12);
    for (const e of entries(v.getUint32(4, little))) {
      const tag = v.getUint16(e, little);
      if (tag === 0x0112) out.turned = [2, 3, 4, 5, 6, 7, 8].find((n) => n === v.getUint16(e + 8, little)) || 0;
      // (Some cameras leave an empty block for the place: only the version of it.)
      if (tag === 0x8825) out.place = entries(v.getUint32(e + 8, little)).some((g) => [2, 4].includes(v.getUint16(g, little)));
    }
  } catch {
    // cut short: it goes anyway
  }
  return out;
}
/** An Exif block that only says how the picture lies; and the same as a part of a JPEG, a PNG and a WebP. */
const lies = (turned) => [0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1, 1, 0x12, 0, 3, 0, 0, 0, 1, 0, turned, 0, 0, 0, 0, 0, 0];
const EXIF = [0x45, 0x78, 0x69, 0x66];
const inJpeg = (turned) => Uint8Array.from([0xff, 0xe1, 0, 34, ...EXIF, 0, 0, ...lies(turned)]);
const inWebp = (turned) => Uint8Array.from([0x45, 0x58, 0x49, 0x46, 26, 0, 0, 0, ...lies(turned)]);
function inPng(turned) {
  const said = [0x65, 0x58, 0x49, 0x66, ...lies(turned)];
  let crc = -1;
  for (const c of said) {
    crc ^= c;
    for (let k = 0; k < 8; k++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  }
  crc = ~crc;
  return Uint8Array.from([0, 0, 0, 26, ...said, crc >>> 24, (crc >>> 16) & 255, (crc >>> 8) & 255, crc & 255]);
}
const PLACE_IN_XMP = /GPSLatitude|GPSLongitude|location=|Location>/;
const saysPlace = (b) => PLACE_IN_XMP.test(new TextDecoder('latin1').decode(b));

// ---------------------------------------------------------------------------
// Pictures: keep what draws, drop the rest
// ---------------------------------------------------------------------------

function jpeg(b) {
  const keep = [b.subarray(0, 2)];
  let place = false;
  let at = 2;
  while (at < b.length - 1) {
    if (b[at] !== 0xff) return null;
    const kind = b[at + 1];
    if (kind === 0xff) {
      at += 1; // filling
      continue;
    }
    if (kind === 0xd9) {
      // The end. A phone may put more pictures behind it, each with its own data.
      keep.push(b.subarray(at, at + 2));
      return { bytes: joined(keep), place };
    }
    const size = (b[at + 2] << 8) | b[at + 3];
    let end = at + 2 + size;
    if (size < 2 || end > b.length) return null;
    const body = b.subarray(at + 4, end);
    if (kind === 0xda) while (end < b.length - 1 && !(b[end] === 0xff && b[end + 1] !== 0 && !(b[end + 1] >= 0xd0 && b[end + 1] <= 0xd7))) end++; // the picture itself, up to the next marker
    const isApp = kind >= 0xe0 && kind <= 0xef;
    if (kind === 0xe1) {
      if (text(body, 0, 4) === 'Exif') {
        const said = readExif(body);
        place ||= said.place;
        if (said.turned) keep.push(inJpeg(said.turned));
      } else place ||= saysPlace(body);
    }
    // JFIF, the colours (ICC), and Adobe's note on how the colours are stored.
    if ((!isApp && kind !== 0xfe) || kind === 0xe0 || kind === 0xee || (kind === 0xe2 && text(body, 0, 11) === 'ICC_PROFILE')) keep.push(b.subarray(at, end));
    at = end;
  }
  return null;
}

const PNG_DRAWS = new Set(['IHDR', 'PLTE', 'IDAT', 'IEND', 'cHRM', 'gAMA', 'iCCP', 'sBIT', 'sRGB', 'cICP', 'bKGD', 'tRNS', 'pHYs', 'acTL', 'fcTL', 'fdAT']);
function png(b) {
  const keep = [b.subarray(0, 8)];
  let place = false;
  for (let at = 8; at + 12 <= b.length; ) {
    const end = at + 12 + view(b).getUint32(at);
    const kind = text(b, at + 4, 4);
    if (end > b.length) return null;
    const body = b.subarray(at + 8, end - 4);
    if (PNG_DRAWS.has(kind)) keep.push(b.subarray(at, end));
    else if (kind === 'eXIf') {
      const said = readExif(body);
      place ||= said.place;
      if (said.turned) keep.push(inPng(said.turned));
    } else if (kind === 'iTXt') place ||= saysPlace(body);
    if (kind === 'IEND') return { bytes: joined(keep), place };
    at = end;
  }
  return null;
}

const WEBP_DRAWS = new Set(['VP8 ', 'VP8L', 'VP8X', 'ALPH', 'ANIM', 'ANMF', 'ICCP']);
function webp(b) {
  const keep = [];
  let [place, turned] = [false, 0];
  const stop = Math.min(b.length, 8 + view(b).getUint32(4, true));
  for (let at = 12; at + 8 <= stop; ) {
    const size = view(b).getUint32(at + 4, true);
    const end = at + 8 + size + (size % 2);
    const kind = text(b, at, 4);
    if (at + 8 + size > b.length) return null;
    const body = b.subarray(at + 8, at + 8 + size);
    if (WEBP_DRAWS.has(kind)) {
      const chunk = b.slice(at, end);
      if (kind === 'VP8X') chunk[8] &= ~0x0c; // "holds Exif", "holds XMP"
      keep.push(chunk);
    } else if (kind === 'EXIF') {
      const said = readExif(body);
      place ||= said.place;
      turned = said.turned;
    } else if (kind === 'XMP ') place ||= saysPlace(body);
    at = end;
  }
  if (!keep.length) return null;
  if (turned && text(keep[0], 0, 4) === 'VP8X') {
    keep[0][8] |= 0x08;
    keep.push(inWebp(turned));
  }
  const body = joined(keep);
  const head = b.slice(0, 12);
  view(head).setUint32(4, body.length + 4, true);
  return { bytes: joined([head, body]), place };
}

// ---------------------------------------------------------------------------
// Films (MP4, MOV): the same length, or every address in the file would be wrong
// ---------------------------------------------------------------------------

/** The boxes between two places: [{ kind, from, body, end }]; `rest`: from where they don't add up. */
function boxes(b, from, to) {
  const out = [];
  const stop = (at) => Object.assign(out, { rest: at });
  for (let at = from; at < to; ) {
    if (at + 8 > to) return stop(at);
    let size = view(b).getUint32(at);
    let head = 8;
    if (size === 1) {
      if (at + 16 > to) return stop(at);
      size = Number(view(b).getBigUint64(at + 8));
      head = 16;
    } else if (size === 0) size = to - at;
    if (size < head || at + size > to) return stop(at);
    out.push({ kind: text(b, at + 4, 4), from: at, body: at + head, end: at + size });
    at += size;
  }
  return out;
}

const FREE = [0x66, 0x72, 0x65, 0x65];
const FILM_PLACE = /\u00a9xyz|loci\0|location\.ISO6709|GPSLatitude/;

function film(source) {
  const b = source.slice();
  const v = view(b);
  const saysIt = (from, to) => FILM_PLACE.test(new TextDecoder('latin1').decode(b.subarray(from, to)));
  let lost = false; // a piece it can't read that says where the film was made
  const within = (box) => {
    const list = boxes(b, box.body, box.end);
    if (list.rest != null && saysIt(list.rest, box.end)) lost = true;
    return list;
  };
  const top = within({ body: 0, end: b.length });
  const moov = top.find((x) => x.kind === 'moov');
  if (!moov) return null;
  let place = false;
  const empty = (box) => {
    place ||= saysIt(box.body, box.end);
    b.set(FREE, box.from + 4);
    b.fill(0, box.body, box.end);
  };
  /** When it was made and changed. */
  const noTime = (box) => b.fill(0, box.body + 4, box.body + 4 + (b[box.body] === 1 ? 16 : 8));

  /** A track that isn't picture or sound: an action camera keeps the place, second by second, in one. */
  const emptyTrack = (trak, stbl) => {
    const table = (kind) => stbl.find((x) => x.kind === kind);
    const at = (box, i) => v.getUint32(box.body + i * 4);
    const [stsz, stsc] = [table('stsz'), table('stsc')];
    const [stco, co64] = [table('stco'), table('co64')];
    const places = stco || co64;
    if (!stsz || !stsc || !places) return;
    let sample = 0;
    let run = 0;
    for (let chunk = 0; chunk < at(places, 1); chunk++) {
      while (run + 1 < at(stsc, 1) && at(stsc, 2 + (run + 1) * 3) <= chunk + 1) run++;
      let from = co64 ? Number(v.getBigUint64(co64.body + 8 + chunk * 8)) : at(stco, 2 + chunk);
      for (let k = at(stsc, 2 + run * 3 + 1); k > 0 && sample < at(stsz, 2); k--, sample++) {
        const size = at(stsz, 1) || at(stsz, 3 + sample);
        place ||= /GPS[59P]/.test(text(b, from, Math.min(size, 4096)));
        b.fill(0, from, from + size);
        from += size;
      }
    }
    empty(trak);
  };

  for (const x of top) if (x.kind === 'uuid' || x.kind === 'meta') empty(x);
  for (const x of within(moov)) {
    if (x.kind === 'udta' || x.kind === 'meta') empty(x);
    else if (x.kind === 'mvhd') noTime(x);
    else if (x.kind === 'trak') {
      const inside = within(x);
      const mdia = inside.find((y) => y.kind === 'mdia');
      const media = mdia ? within(mdia) : [];
      const hdlr = media.find((y) => y.kind === 'hdlr');
      if (hdlr && text(b, hdlr.body + 8, 4) === 'meta') {
        const minf = media.find((y) => y.kind === 'minf');
        const stbl = minf && within(minf).find((y) => y.kind === 'stbl');
        emptyTrack(x, stbl ? within(stbl) : []);
        continue;
      }
      for (const y of [...inside, ...media]) {
        if (y.kind === 'udta' || y.kind === 'meta') empty(y);
        else if (y.kind === 'tkhd' || y.kind === 'mdhd') noTime(y);
      }
    }
  }
  return lost ? null : { bytes: b, place };
}

export function withoutCameraData(bytes) {
  const as = { bytes, place: false, followed: true };
  if (bytes.length < 16) return as;
  const read = (one) => ({ ...as, ...(one || { followed: false }) });
  try {
    if (bytes[0] === 0xff && bytes[1] === 0xd8) return read(jpeg(bytes));
    if (text(bytes, 1, 3) === 'PNG') return read(png(bytes));
    if (text(bytes, 0, 4) === 'RIFF' && text(bytes, 8, 4) === 'WEBP') return read(webp(bytes));
    if (text(bytes, 4, 4) === 'ftyp' && !/^(hei|hev|mif|msf|avi)/.test(text(bytes, 8, 4))) return read(film(bytes));
  } catch {
    return read(null);
  }
  return as;
}
