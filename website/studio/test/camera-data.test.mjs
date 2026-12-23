// What a camera writes into a file is out, and the picture isn't touched
// (scripts/lib/camera-data.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { withoutCameraData } from '../../scripts/lib/camera-data.mjs';

const bytes = (...parts) => Uint8Array.from(parts.flatMap((p) => (typeof p === 'string' ? [...p].map((c) => c.charCodeAt(0)) : typeof p === 'number' ? [p] : [...p])));
const u16 = (n) => [n >> 8, n & 255];
const u32 = (n) => [...u16(n >>> 16), ...u16(n & 0xffff)];
const holds = (b, word) => Buffer.from(b).includes(Buffer.from(word, 'latin1'));

/** An Exif block: how the picture lies, a device, and a place. */
const exif = (turn) => bytes('MM', 0, 42, u32(8), u16(2), u16(0x0112), u16(3), u32(1), u16(turn), 0, 0, u16(0x8825), u16(4), u32(1), u32(38), u32(0), u16(1), u16(2), u16(5), u32(3), u32(56), u32(0), 'SECRETPHONE');
const part = (kind, body) => bytes(0xff, kind, u16(body.length + 2), body);
const jpeg = (turn) =>
  bytes(0xff, 0xd8, part(0xe0, bytes('JFIF', 0)), part(0xe1, bytes('Exif', 0, 0, exif(turn))), part(0xe2, bytes('ICC_PROFILE', 0, 'colours')), part(0xe2, bytes('MPF', 0, 'more')), part(0xfe, bytes('a remark')), part(0xdb, bytes('table')), part(0xda, bytes('scan')), 1, 0xff, 0, 2, 0xff, 0xd1, 3, 0xff, 0xd9, 'SECRETSECOND');

test('a photo keeps its picture and its colours, and how it lies; nothing else', () => {
  const upright = withoutCameraData(jpeg(1));
  assert.equal(upright.place, true);
  assert.deepEqual([...upright.bytes], [...bytes(0xff, 0xd8, part(0xe0, bytes('JFIF', 0)), part(0xe2, bytes('ICC_PROFILE', 0, 'colours')), part(0xdb, bytes('table')), part(0xda, bytes('scan')), 1, 0xff, 0, 2, 0xff, 0xd1, 3, 0xff, 0xd9)]);
  const side = withoutCameraData(jpeg(6));
  assert.ok(!holds(side.bytes, 'SECRET'));
  const at = Buffer.from(side.bytes).indexOf('Exif');
  assert.equal(side.bytes[at + 25], 6, 'it still says which side is up');
  assert.equal(withoutCameraData(side.bytes).place, false);
});

test('PNG and WebP', () => {
  const chunk = (kind, body) => bytes(u32(body.length), kind, body, u32(0));
  const png = withoutCameraData(bytes(0x89, 'PNG\r\n', 0x1a, '\n', chunk('IHDR', bytes('size')), chunk('tEXt', bytes('SECRET')), chunk('eXIf', exif(6)), chunk('IDAT', bytes('dots')), chunk('IEND', bytes())));
  assert.deepEqual([png.place, holds(png.bytes, 'SECRET'), holds(png.bytes, 'dots')], [true, false, true]);
  // It lies on its side, and says so still, in a part that is whole.
  const at = Buffer.from(png.bytes).indexOf('eXIf');
  assert.deepEqual([png.bytes[at + 23], new DataView(png.bytes.buffer).getUint32(at + 30)], [6, zlib.crc32(png.bytes.slice(at, at + 30))]);
  const le = (n) => u32(n).reverse();
  const piece = (kind, body) => bytes(kind, le(body.length), body, body.length % 2 ? [0] : []);
  const inside = (turn) => bytes('WEBP', piece('VP8X', bytes(0x0c, new Array(9).fill(0))), piece('VP8 ', bytes('dots!')), piece('EXIF', exif(turn)), piece('XMP ', bytes('SECRET')));
  const file = (turn) => bytes('RIFF', le(inside(turn).length), inside(turn));
  const webp = withoutCameraData(file(1));
  assert.deepEqual([webp.place, holds(webp.bytes, 'SECRET'), holds(webp.bytes, 'dots!')], [true, false, true]);
  assert.equal(webp.bytes[20], 0, 'and it doesn’t say it holds any');
  assert.equal(new DataView(webp.bytes.buffer).getUint32(4, true), webp.bytes.length - 8);
  const side = withoutCameraData(file(8)).bytes;
  assert.deepEqual([side[20], holds(side, 'SECRET'), side[Buffer.from(side).indexOf('EXIF') + 27]], [8, false, 8]);
});

test('a film: place, time, and the track an action camera keeps them in', () => {
  const box = (kind, ...body) => bytes(u32(bytes(...body).length + 8), kind, ...body);
  const ftyp = box('ftyp', 'isom', u32(0));
  const mdat = box('mdat', 'PICTURES', 'GPS5SECRET', 'GPS5SECRES');
  const at = ftyp.length + 8 + 8;
  const track = (kind, ...tables) => box('trak', box('tkhd', u32(0), 'WHENWHEN', u32(1)), box('mdia', box('hdlr', u32(0), u32(0), kind), box('minf', box('stbl', ...tables))));
  const source = bytes(
    ftyp,
    mdat,
    box('moov', box('mvhd', u32(0), 'WHENWHEN', u32(600)), track('vide'), track('meta', box('stsz', u32(0), u32(0), u32(2), u32(10), u32(10)), box('stsc', u32(0), u32(1), u32(1), u32(1), u32(1)), box('stco', u32(0), u32(2), u32(at), u32(at + 10))), box('udta', box('\u00a9xyz', 'SECRETPLACE'))),
  );
  const film = withoutCameraData(source);
  assert.equal(film.place, true);
  assert.equal(film.bytes.length, source.length, 'the same length, or the pictures aren’t where it says');
  for (const word of ['SECRE', 'GPS5', 'WHEN', 'udta']) assert.ok(!holds(film.bytes, word), word);
  for (const word of ['PICTURES', 'vide']) assert.ok(holds(film.bytes, word), word);
  assert.ok(holds(source, 'SECRETPLACE'), 'what was handed over is left alone');

  // Letters behind it that belong to nothing don't stop that. A place in what can't be read does, and it says so.
  const trailing = withoutCameraData(bytes(source, 0, 0, 0, 0));
  assert.deepEqual([trailing.place, trailing.followed, holds(trailing.bytes, 'SECRETPLACE')], [true, true, false]);
  assert.equal(withoutCameraData(bytes(source, u32(900), 'udta', '\u00a9xyz')).followed, false);
});

test('a file that breaks off, or of another kind, comes back as it was', () => {
  for (const file of [jpeg(1).slice(0, 40), bytes('%PDF-1.7 and so on, and on'), bytes('<svg xmlns="http://www.w3.org/2000/svg"/>'), bytes(u32(8), 'ftypisom', u32(0), u32(900), 'moov')]) assert.equal(withoutCameraData(file).bytes, file);
  assert.deepEqual([jpeg(1).slice(0, 40), bytes('%PDF-1.7 and so on, and on')].map((f) => withoutCameraData(f).followed), [false, true]);
});
