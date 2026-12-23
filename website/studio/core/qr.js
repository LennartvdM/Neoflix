/**
 * qr.js — a page's address as a QR code, for paper: the squares, where the
 * words under it go, and the same card as an SVG. Everything is made here, so
 * there is no service in between that counts scans or stops working.
 *
 * Sizes are in modules, the code's own squares. The white edge of four of
 * them belongs to the code: without it many phones don't see one.
 */
import qrcode from 'qrcode-generator';

const EDGE = 4;
const LINE = 1.3;

/** The dark squares, row by row: true is dark. Up to 15% of a printed one may be dirty or torn. */
export function squares(address) {
  const code = qrcode(0, 'M');
  code.addData(address);
  code.make();
  const n = code.getModuleCount();
  return Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => code.isDark(y, x)));
}

/** `text` in lines of at most `width`; `measure(text)` says how wide it is. A word that is too long is cut, an address after a slash when it can. */
export function wrap(text, width, measure) {
  const lines = [];
  let line = '';
  const push = () => {
    if (line.trim()) lines.push(line.trim());
    line = '';
  };
  for (const piece of text.match(/[^\s/]+\/*|\/+|\s+/g) || []) {
    if (measure((line + piece).trim()) <= width) line += piece;
    else {
      push();
      for (const letter of piece.trim()) {
        if (measure(line + letter) > width) push();
        line += letter;
      }
    }
  }
  push();
  return lines;
}

/**
 * The card: { width, height, dark, texts }. `texts`: [{ text, x, y, size, bold }],
 * centred on x with the baseline at y. `measure(text, size, bold)`. Without a title it is the code alone.
 */
export function layout({ address, title = '', shown = '' }, measure) {
  const dark = squares(address);
  const n = dark.length;
  const width = n + 2 * EDGE;
  const texts = [];
  let y = n + EDGE;
  const add = (text, size, bold, gap) => {
    if (!text) return;
    y += gap;
    for (const line of wrap(text, n, (t) => measure(t, size, bold))) {
      y += size * LINE;
      texts.push({ text: line, x: width / 2, y: y - size * 0.3, size, bold });
    }
  };
  add(title, n / 13, true, n / 20);
  add(shown, n / 24, false, n / 60);
  return { width, height: Math.ceil(y + EDGE), dark, edge: EDGE, texts };
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const FONT = 'Inter, Helvetica, Arial, sans-serif';

/** One path for all the squares: runs next to each other in one piece, so no hairlines show between them in print. */
const path = ({ dark, edge }) =>
  dark
    .flatMap((row, y) => {
      const runs = [];
      for (let x = 0; x < row.length; x++) {
        if (!row[x]) continue;
        const from = x;
        while (row[x + 1]) x++;
        runs.push(`M${from + edge} ${y + edge}h${x - from + 1}v1h-${x - from + 1}z`);
      }
      return runs;
    })
    .join('');

export function toSvg(card, name) {
  const texts = card.texts.map((t) => `<text x="${t.x}" y="${t.y.toFixed(2)}" font-size="${t.size.toFixed(2)}"${t.bold ? ' font-weight="700"' : ''}>${esc(t.text)}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${card.width} ${card.height}" width="${card.width * 8}" height="${card.height * 8}"><title>${esc(name)}</title><rect width="100%" height="100%" fill="#fff"/><path d="${path(card)}" fill="#000" shape-rendering="crispEdges"/><g fill="#000" font-family="${FONT}" text-anchor="middle">${texts}</g></svg>`;
}

/** The same on a canvas, `scale` dots to a square. */
export function draw(card, canvas, scale) {
  canvas.width = card.width * scale;
  canvas.height = card.height * scale;
  const c = canvas.getContext('2d');
  c.fillStyle = '#fff';
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = '#000';
  card.dark.forEach((row, y) => row.forEach((on, x) => on && c.fillRect((x + card.edge) * scale, (y + card.edge) * scale, scale, scale)));
  c.textAlign = 'center';
  for (const t of card.texts) {
    c.font = `${t.bold ? '700 ' : ''}${t.size * scale}px ${FONT}`;
    c.fillText(t.text, t.x * scale, t.y * scale);
  }
}

/** What the file is called: "qr-obtain-consent". */
export const fileName = (address) => `qr-${address.replace(/^https?:\/\/(www\.)?/, '').split('/').filter(Boolean).at(-1).replace(/[^\w-]+/g, '-')}`;
