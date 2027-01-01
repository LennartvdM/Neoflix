/**
 * subtitles.js — what stands under the picture while somebody speaks (Reel.jsx), out of the lines in system/content/session-film.js, text unedited. Everybody in the film speaks Dutch, so they are on
 * unless one switches them off. What the narrator says is in the picture already. Node-safe.
 * A line there can be a whole turn of half a minute: here it is cut where a sentence ends, or a part of one, and each piece gets its share of the time by its length. So within a long turn they are
 * right to about a second, until the film's own subtitle file is here.
 */
import { LINES } from '../../system/content/session-film.js';

const LONG = 84; // characters: two lines at most
const HOLDS = (text) => Math.max(1.8, 0.9 + text.length * 0.075); // s: no piece stands much longer than it takes to read it twice
/** Pieces of a turn: by sentence; a long sentence at a comma, or before a word that begins something (the one nearest its middle). */
const WHERE = [/[.?!:]['’)]? (?=\S)/g, /, (?=\S)/g, / (?=(and|but|because|through|that|when|which) )/g, / /g];
function pieces(text) {
  if (text.length <= LONG) return [text];
  const list = WHERE.map((ends) => [...text.matchAll(ends)].map((m) => m.index + m[0].length).filter((n) => n > 16 && n < text.length - 16)).find((x) => x.length);
  const at = list.reduce((best, n) => (Math.abs(n - text.length / 2) < Math.abs(best - text.length / 2) ? n : best));
  return [...pieces(text.slice(0, at).trim()), ...pieces(text.slice(at).trim())];
}

export const SUBTITLES = LINES.filter((line) => line.who !== 'vo').flatMap(({ t, end, text }) => {
  const parts = pieces(text);
  const all = parts.reduce((n, part) => n + part.length, 0);
  let from = t;
  return parts.map((part) => {
    const to = from + (end - t) * (part.length / all);
    const piece = { t: from, end: Math.min(to, from + HOLDS(part)), text: part.replace(/'/g, '’') };
    from = to;
    return piece;
  });
});
export const subtitleAt = (t) => SUBTITLES.find((x) => t >= x.t && t < x.end)?.text ?? '';
