/**
 * unfinished.js: the sentence that doesn't fit (the owner, SIXTEEN-SLIDES.md, slide 1).
 *
 * "When the slide opens, a third piece of text is in the picture, in the lead's place. […] The crew pushes it off the slide while they work. Then the two lines appear."
 * It stands before the lead, over the table; they come up round it and have to get past it. The one across the table shoves it aside with both hands, without
 * looking up from the work. Now it is in the way of the pale one, who looks over the top of it, ducks, and heaves it out of the picture.
 *
 * It is text of the page, not of the film (letters have to be read), so both go by this: the second it is at, and where the sentence is then. Its hands: scenes/moment.js.
 * It already stands in the page before there is any code (first.js), so it is also what there is to read while the film is fetched. Node-safe.
 */
import { FIRST, where } from './ring.js';

export const UNFINISHED = ['So if I put', 'a small bend in', 'the catheter here, it'];
/** The seconds (since the slide opened) of: the shove, how long it slides; the pale one looks over it, ducks, heaves; it is out of the picture. */
export const SHOVE = [2.5, 3.05];
export const [PEEKS, DUCKS, HEAVES, AWAY] = [3.2, 3.75, 3.95, 4.6];
/** When the two lines come, in the same seconds. */
export const THEN = [4.5, 6];
/** So much later than it used to does everything else begin there. */
export const LATE = 2.4;

/** The same sentence, once it could be said to the end: on slide 10, above the table, "with nobody in its way". It comes down when the real footage there has gone. */
export const FINISHED = ['So if I put a small bend', 'in the catheter here, it goes in', 'much more easily.'];
export const COMES = 8.7;
/** What it hangs over (the top of their screen), in the room. */
export const OVER = [0, 4.32, -2];
/** Second `t` there: how far it still is above its place (in its own height), and how much of it is there; null: not yet. */
export function finishedAt(t) {
  if (t < COMES) return null;
  const s = t - COMES;
  return { y: -0.7 * Math.exp(-s * 5) * Math.cos(s * 7), there: seg(s, 0, 0.3) };
}

/** Its middle, in the room; and its letters, as a share of the picture's height (the picture is small on a phone, and then they are larger in it). */
const STANDS = [-0.42, 1.2, 1.5];
export const letters = (high) => (high ? 0.07 : 0.056);
const [ASIDE, OFF] = [-0.95, -6.4];
const clamp = (v) => Math.max(0, Math.min(1, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));

/** Where it is at second `t`: how far to the side (in units of the room), up, and how far tilted (degrees); null when it is gone. */
export function unfinishedAt(t) {
  if (t >= AWAY) return null;
  const k = seg(t, ...SHOVE);
  const slid = k === 1 ? 1 : 1 - (1 - k) ** 3; // (quick, and then it scrapes to a stop)
  const scrapes = Math.sin(k * Math.PI * 5) * (1 - k) * (k > 0 ? 1 : 0);
  const h = seg(t, HEAVES, AWAY);
  const lifts = Math.sin(Math.PI * clamp(h * 1.15)) * 0.34;
  return { x: ASIDE * slid + OFF * h * h, y: lifts, turn: -1.6 * scrapes - 13 * h };
}
/** And that in the window, in the frame the picture has there ({ x, y, tall }). */
export function unfinishedIn(frame, t) {
  const at = unfinishedAt(t);
  if (!at) return null;
  const [x, y] = where([STANDS[0] + at.x, STANDS[1] + at.y, STANDS[2]], FIRST, frame);
  return { x, y, turn: at.turn };
}
