/**
 * world.js — the rules of the travelling interface, without any drawing.
 *
 * Where every place stands on the map (its station), where the camera
 * looks and how it hops, the tracks, what comes up when you stay, and
 * where a place is (its address). Travelling.jsx draws what this
 * returns. Node-safe.
 *
 * Two axes, one meaning each, so a neighbour's reason is always legible:
 *   left / right  the same question in another unit
 *   up / down     the same unit on another question
 */

import { QUESTIONS, UNITS } from './places.js';

// The stage is drawn at this size and scaled as one piece.
export const STAGE = { w: 1440, h: 900 };

/**
 * THE MAP. Every place is a station at a fixed spot: units run left to
 * right, questions top to bottom. The camera looks at one station at a
 * time and hops to the next: out, over, in (the owner's direction,
 * 2026-12, after the first version had no camera at all).
 */
export const STATION = { w: 480, h: 400 };
// Centre to centre. The gaps hold the tracks, and what comes up when you
// stay: what a place rests on tucked under its lower corners, where it
// stops in the gap to its upper right.
export const SPAN = { x: 780, y: 620 };
// The whole map, in its own units.
export const MAP = {
  w: (UNITS.length - 1) * SPAN.x + STATION.w,
  h: (QUESTIONS.length - 1) * SPAN.y + STATION.h,
};
export const stationAt = (q, u) => ({ x: u * SPAN.x, y: q * SPAN.y });
export const centreOf = (q, u) => ({ x: u * SPAN.x + STATION.w / 2, y: q * SPAN.y + STATION.h / 2 });

/**
 * The window on the map: between the panel and the route, the full
 * width of the stage. The camera's point sits in its middle.
 */
export const VIEW = { top: 128, bottom: 792 };
const VIEW_MID = { x: STAGE.w / 2, y: (VIEW.bottom - VIEW.top) / 2 };

/**
 * The camera. `here` is the zoom you look at a station with; on a hop
 * it pulls out to at most `out` × that, further when the hop is long, so
 * both stations and the track between them are in view at the top of
 * the hop; then it comes down on the new one. `ms` is a one-step hop;
 * longer ones take longer, up to `maxMs`. Guesses, like the timings below.
 */
export const CAMERA = { here: 0.7, out: 0.55, ms: 1000, maxMs: 1700, lift: { x: 0, y: 0 } };

/** Where the camera rests to look at the station (q, u). */
export function cameraAt(q, u) {
  const c = centreOf(q, u);
  return { x: c.x + CAMERA.lift.x, y: c.y + CAMERA.lift.y, s: CAMERA.here };
}

/** How far a hop from camera a to camera b pulls out, at its top. */
export function hopTop(a, b) {
  const w = Math.abs(a.x - b.x) + STATION.w * 1.6;
  const h = Math.abs(a.y - b.y) + STATION.h * 1.6;
  const fit = Math.min(STAGE.w / w, (VIEW.bottom - VIEW.top) / h);
  return Math.min(fit, Math.min(a.s, b.s) * CAMERA.out);
}

/** The transform that puts the camera's point in the middle of the window. */
export const lens = (cam) => `translate(${VIEW_MID.x - cam.x * cam.s}px, ${VIEW_MID.y - cam.y * cam.s}px) scale(${cam.s})`;

/** A point on the map, on the stage, seen through the camera. */
export const onStage = (cam, x, y) => ({
  x: VIEW_MID.x + (x - cam.x) * cam.s,
  y: VIEW.top + VIEW_MID.y + (y - cam.y) * cam.s,
});

/**
 * Depth, by staying. Each level names what comes up and after how long
 * (ms since arriving). Moving resets to the first.
 *
 * The timings are guesses that have not been felt on a real trackpad
 * yet; tune them here.
 */
export const DEPTHS = [
  { name: 'Next door', after: 0 }, // the ways on
  { name: 'Further on', after: 1200 }, // two steps ahead
  { name: 'Underneath', after: 3000 }, // what it rests on, the film moment
  { name: 'Where it stops', after: 5200 }, // what nobody has said
];

// The depth at which the place you are on comes apart into its parts:
// with what it rests on, because both are what the answer is made of.
export const SEAMS_OPEN_AT = 3;

/**
 * The tracks: the graph of the map, drawn as broad dashed lines through
 * the stations' middles. One line per question runs through the units,
 * one per unit runs through the questions; a line ends where the world
 * does. Lines lie under the stations, so they show in the gaps.
 */
export function tracks() {
  const out = [];
  const lastQ = QUESTIONS.length - 1;
  const lastU = UNITS.length - 1;
  for (let q = 0; q <= lastQ; q += 1) {
    const a = centreOf(q, 0);
    const b = centreOf(q, lastU);
    out.push({ key: `row${q}`, x1: a.x, y1: a.y, x2: b.x, y2: b.y });
  }
  for (let u = 0; u <= lastU; u += 1) {
    const a = centreOf(0, u);
    const b = centreOf(lastQ, u);
    out.push({ key: `col${u}`, x1: a.x, y1: a.y, x2: b.x, y2: b.y });
  }
  return out;
}

// The dash pattern of every track, in map units (also in travelling.css).
export const DASH = { on: 20, off: 24, width: 10 };

/**
 * What comes up around a station while you stay, in map coordinates:
 * the sources it rests on and the film moment tucked under its lower
 * corners (under = what it rests on), and where it stops: a spur into
 * the gap at its upper right that ends there.
 */
export function satellites(q, u) {
  const { x, y } = stationAt(q, u);
  const c = centreOf(q, u);
  const end = { x: x + STATION.w + 70, y: y - 120 };
  return {
    slips: [0, 1].map((i) => ({ x: x + 36 + i * 164, y: y + STATION.h - 36, w: 152, h: 134 })),
    film: { x: x + STATION.w - 90, y: y + STATION.h - 110, w: 270, h: 240 },
    edge: { x: end.x + 22, y: end.y - 26, w: 230 },
    spur: `M${c.x} ${c.y} C${c.x + 190} ${c.y - 60} ${end.x - 60} ${end.y + 120} ${end.x} ${end.y}`,
    end,
  };
}

/** Steps between two places along the tracks. */
export const stepsBetween = (q, u, i, j) => Math.abs(q - i) + Math.abs(u - j);

export const inWorld = (q, u) => q >= 0 && q < QUESTIONS.length && u >= 0 && u < UNITS.length;
export const cellOf = (q, u) => QUESTIONS[q].cells[u];

/** Is (i, j) one of the ways on from (q, u) at this depth? For the matrix. */
export function isNeighbour(i, j, q, u, depth) {
  const dj = Math.abs(j - u);
  const di = Math.abs(i - q);
  return (
    (i === q && (dj === 1 || (dj === 2 && j > u && depth >= 2))) ||
    (j === u && (di === 1 || (di === 2 && i > q && depth >= 2)))
  );
}

// ── addresses: a place can be linked to ─────────────────────────────
// /travelling?q=the-staffs-say&unit=vienna

export function addressOf(q, u) {
  return `?q=${QUESTIONS[q].slug}&unit=${UNITS[u].slug}`;
}

/** The place a query string names, or null if it names none. */
export function placeAt(search) {
  const params = new URLSearchParams(search || '');
  const q = QUESTIONS.findIndex((x) => x.slug === params.get('q'));
  const u = UNITS.findIndex((x) => x.slug === params.get('unit'));
  if (q < 0 && u < 0) return null;
  return { q: Math.max(q, 0), u: Math.max(u, 0) };
}

// Where a reader starts when the address names no place: a question all
// four units answer, each differently.
export const START = { q: 2, u: 0 };

/**
 * One gesture is one step. Wheel and trackpad deltas are summed until
 * `threshold` px, then one step is taken on the dominant axis, and
 * nothing more until the wheel has been quiet for `gap` ms, so inertia
 * does not carry a reader two places. Guesses, like the timings above.
 */
export const WHEEL = { threshold: 40, gap: 160 };
