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
 * THE MAP. Every place is a station at a fixed spot, and the map is a
 * graph, not a grid (the owner, 2026-12): the stations lie where they
 * lie, not on rows and columns, and the tracks between them curve. The
 * order still holds (units run left to right, questions top to bottom),
 * so the arrows keep their meaning. The camera looks at one station at a
 * time and hops to the next: out, over, in.
 */
export const STATION = { w: 480, h: 400 };
// Centre to centre, on average. The gaps hold the tracks, and what comes
// up when you stay: what a place rests on tucked under its lower edge,
// where it stops in the gap to its upper right.
export const SPAN = { x: 860, y: 690 };
// How far a station lies from where a grid would put it. Slow waves
// (neighbours lean the same way, so gaps stay open) plus a little of
// each station's own. Keep these under about a third of the gaps.
const DRIFT = { x: 118, y: 92, own: 26 };
const MARGIN = 260;

// A fixed pseudo-random number in [-1, 1] per station: the map is the
// same on every visit.
function noise(q, u, k) {
  const v = Math.sin(q * 127.1 + u * 311.7 + k * 74.7) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
}

export const stationAt = (q, u) => ({
  x: Math.round(MARGIN + u * SPAN.x + DRIFT.x * Math.sin(q * 0.93 + u * 1.71 + 0.4) + DRIFT.own * noise(q, u, 1)),
  y: Math.round(MARGIN + q * SPAN.y + DRIFT.y * Math.sin(u * 1.37 + q * 0.61 + 1.9) + DRIFT.own * noise(q, u, 2)),
});
export const centreOf = (q, u) => {
  const at = stationAt(q, u);
  return { x: at.x + STATION.w / 2, y: at.y + STATION.h / 2 };
};
// The whole map, in its own units.
export const MAP = {
  w: 2 * MARGIN + (UNITS.length - 1) * SPAN.x + STATION.w,
  h: 2 * MARGIN + (QUESTIONS.length - 1) * SPAN.y + STATION.h,
};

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
 * The tracks: the edges of the graph, one between every two places a
 * step apart (the same question in the next unit, the same unit on the
 * next question), each a curve that bows to one side or the other.
 * Broad dashed lines under the stations, so they show in the gaps.
 */
function edge(a, b, bow) {
  const A = centreOf(...a);
  const B = centreOf(...b);
  const dx = B.x - A.x;
  const dy = B.y - A.y;
  // Bend sideways, by a share of the edge's length.
  const nx = -dy * bow;
  const ny = dx * bow;
  return {
    A,
    B,
    c1: { x: A.x + dx / 3 + nx, y: A.y + dy / 3 + ny },
    c2: { x: A.x + (2 * dx) / 3 + nx, y: A.y + (2 * dy) / 3 + ny },
  };
}
const curve = (e, back) =>
  back
    ? `C${e.c2.x} ${e.c2.y} ${e.c1.x} ${e.c1.y} ${e.A.x} ${e.A.y}`
    : `C${e.c1.x} ${e.c1.y} ${e.c2.x} ${e.c2.y} ${e.B.x} ${e.B.y}`;

const across = (q, u) => edge([q, u], [q, u + 1], 0.22 * noise(q, u, 3));
const down = (q, u) => edge([q, u], [q + 1, u], 0.2 * noise(q, u, 4));

export function tracks() {
  const out = [];
  QUESTIONS.forEach((_, q) =>
    UNITS.forEach((__, u) => {
      for (const [key, e, ok] of [
        [`a${q}:${u}`, u < UNITS.length - 1 && across(q, u), u < UNITS.length - 1],
        [`d${q}:${u}`, q < QUESTIONS.length - 1 && down(q, u), q < QUESTIONS.length - 1],
      ]) {
        if (ok) out.push({ key, from: [q, u], d: `M${e.A.x} ${e.A.y} ${curve(e)}` });
      }
    })
  );
  return out;
}

/**
 * The way you came, along the tracks: every step of the trail, a jump
 * going along its question first, then down its unit.
 */
export function walked(trail) {
  const parts = [];
  for (let k = 1; k < trail.length; k += 1) {
    let [q, u] = trail[k - 1];
    const [bq, bu] = trail[k];
    const start = centreOf(q, u);
    let d = `M${start.x} ${start.y}`;
    while (u !== bu) {
      d += u < bu ? curve(across(q, u)) : curve(across(q, u - 1), true);
      u += Math.sign(bu - u);
    }
    while (q !== bq) {
      d += q < bq ? curve(down(q, u)) : curve(down(q - 1, u), true);
      q += Math.sign(bq - q);
    }
    parts.push(d);
  }
  return parts.join(' ');
}

/**
 * What comes up around a station while you stay, in map coordinates:
 * the sources it rests on and the film moment tucked under its lower
 * edge (under = what it rests on), and where it stops: a spur into the
 * middle of the gap at its upper right, which ends there.
 */
export function satellites(q, u) {
  const { x, y } = stationAt(q, u);
  const c = centreOf(q, u);
  // The middle of the gap between this station, the one to its right
  // and the ones above them; past the map's edge, where they would be.
  const right = u < UNITS.length - 1 ? stationAt(q, u + 1) : { x: x + SPAN.x, y };
  const up = q > 0 ? stationAt(q - 1, u) : { x, y: y - SPAN.y };
  const end = {
    x: Math.round((x + STATION.w + right.x) / 2),
    y: Math.round((y + up.y + STATION.h) / 2),
  };
  return {
    slips: [0, 1].map((i) => ({ x: x + 36 + i * 164, y: y + STATION.h - 36, w: 152, h: 134 })),
    film: { x: x + STATION.w - 120, y: y + STATION.h - 110, w: 270, h: 240 },
    edge: { x: end.x - 104, y: end.y + 18, w: 220 },
    spur: `M${c.x} ${c.y} C${c.x + 150} ${c.y - 40} ${end.x - 40} ${end.y + 140} ${end.x} ${end.y}`,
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
