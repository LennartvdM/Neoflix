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
 * THE MAP is a network (the owner, 2026-12: "a stereotypical graph
 * network, not a compact grid"). Each question is a hub, a node of its
 * own; the four units' answers to it are stations clustered around it,
 * on spokes of different lengths. The hubs follow one another as the
 * story does (the spine), each placed a stride from the last in a
 * direction of its own, so the clusters scatter instead of lining up.
 * Long threads tie each unit's answers from one question to the next.
 * The camera looks at one station at a time and hops to the next.
 */
export const STATION = { w: 480, h: 400 };
// A place nobody has filled is a smaller node.
const OPEN = { w: 320, h: 240 };
export const sizeOf = (q, u) => (QUESTIONS[q].cells[u] ? STATION : OPEN);
// A hub's own node.
export const HUB = { r: 58 };
// Spokes run this long, hub centre to station centre, each its own.
const SPOKE = { min: 600, max: 740 };
// Edge lengths for the layout of the hubs, and how far apart any two
// hubs must stay (a cluster reaches about 1050 from its hub).
const LAYOUT = { spine: 2500, link: 3300, apart: 2300 };
const MARGIN = 420;
// Kept as a scale for the camera: about one step between stations.
export const SPAN = { x: 860, y: 860 };

// A fixed pseudo-random number in [-1, 1]: the map is the same on every
// visit.
function noise(q, u, k) {
  const v = Math.sin(q * 127.1 + u * 311.7 + k * 74.7) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
}

/**
 * Cross-links: two questions that are not next to each other in the
 * story but rest on the same chapter or the same source. Each carries
 * its reason, which is drawn on the track. (The units' own pages and the
 * FAQ are under nearly every question, so they don't count.)
 */
export const LINKS = (() => {
  const out = [];
  QUESTIONS.forEach((a, i) =>
    QUESTIONS.forEach((b, j) => {
      if (j <= i + 1) return;
      const chapters = a.pages.filter((p) => /^c/.test(p) && b.pages.includes(p));
      const sources = a.under.map((x) => x[0]).filter((x) => b.under.some((y) => y[0] === x));
      const why = [...sources, ...chapters.map((c) => `Toolbox ${c.slice(1)}`)];
      if (why.length) out.push({ a: i, b: j, why: `Both rest on ${why[0]}` });
    })
  );
  return out;
})();

// The hubs, laid out as a network: springs along the spine and the
// cross-links, every hub pushing every other away, settled from a fixed
// start, so the clusters spread in two directions instead of lining up.
const HUBS = (() => {
  const n = QUESTIONS.length;
  const p = QUESTIONS.map((_, q) => ({
    x: q * 2200 + noise(q, 0, 5) * 600,
    y: Math.sin(q * 1.3) * 1600 + noise(q, 0, 6) * 600,
  }));
  const springs = [
    ...QUESTIONS.slice(1).map((_, q) => [q, q + 1, LAYOUT.spine]),
    ...LINKS.map((l) => [l.a, l.b, LAYOUT.link]),
  ];
  const STEPS = 900;
  for (let step = 0; step < STEPS; step += 1) {
    const f = p.map(() => ({ x: 0, y: 0 }));
    for (let i = 0; i < n; i += 1) {
      for (let j = i + 1; j < n; j += 1) {
        const dx = p[j].x - p[i].x;
        const dy = p[j].y - p[i].y;
        const d = Math.hypot(dx, dy) || 1;
        const push = (100 * LAYOUT.apart * LAYOUT.apart) / (d * d);
        f[i].x -= (dx / d) * push;
        f[i].y -= (dy / d) * push;
        f[j].x += (dx / d) * push;
        f[j].y += (dy / d) * push;
      }
    }
    for (const [i, j, len] of springs) {
      const dx = p[j].x - p[i].x;
      const dy = p[j].y - p[i].y;
      const d = Math.hypot(dx, dy) || 1;
      const pull = (d - len) * 0.08;
      f[i].x += (dx / d) * pull;
      f[i].y += (dy / d) * pull;
      f[j].x -= (dx / d) * pull;
      f[j].y -= (dy / d) * pull;
    }
    const cool = 1 - step / STEPS;
    p.forEach((h, i) => {
      h.x += Math.max(-200, Math.min(200, f[i].x)) * cool;
      h.y += Math.max(-200, Math.min(200, f[i].y)) * cool;
    });
  }
  return p;
})();

// Where each station's centre lies, relative to its hub: the units go
// round the hub in order, a quarter turn apart give or take, each
// cluster turned its own way.
const RAW = QUESTIONS.map((_, q) => {
  const turn = noise(q, 0, 7) * Math.PI;
  return UNITS.map((__, u) => {
    const a = turn + (u * Math.PI) / 2 + noise(q, u, 8) * 0.14;
    const r = SPOKE.min + (SPOKE.max - SPOKE.min) * (0.5 + 0.5 * noise(q, u, 9));
    return { x: HUBS[q].x + Math.cos(a) * r, y: HUBS[q].y + Math.sin(a) * r };
  });
});

// Everything shifted so the map starts at (MARGIN, MARGIN).
const BOUNDS = (() => {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  RAW.forEach((row, q) =>
    row.forEach((c, u) => {
      const { w, h } = sizeOf(q, u);
      x0 = Math.min(x0, c.x - w / 2);
      y0 = Math.min(y0, c.y - h / 2);
      x1 = Math.max(x1, c.x + w / 2);
      y1 = Math.max(y1, c.y + h / 2);
    })
  );
  return { x0, y0, x1, y1 };
})();
const shift = (p) => ({ x: Math.round(p.x - BOUNDS.x0 + MARGIN), y: Math.round(p.y - BOUNDS.y0 + MARGIN) });

export const hubAt = (q) => shift(HUBS[q]);
export const centreOf = (q, u) => shift(RAW[q][u]);
export const stationAt = (q, u) => {
  const c = centreOf(q, u);
  const { w, h } = sizeOf(q, u);
  return { x: c.x - w / 2, y: c.y - h / 2, w, h };
};
// The whole map, in its own units.
export const MAP = {
  w: Math.ceil(BOUNDS.x1 - BOUNDS.x0 + 2 * MARGIN),
  h: Math.ceil(BOUNDS.y1 - BOUNDS.y0 + 2 * MARGIN),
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
export const CAMERA = { here: 0.7, out: 0.55, ms: 1000, maxMs: 1700, towardHub: 0.35 };

/**
 * Where the camera rests to look at the station (q, u): on the station,
 * leaning a little toward its hub, so the question it answers (and the
 * spoke to it) is always in view.
 */
export function cameraAt(q, u) {
  const c = centreOf(q, u);
  const h = hubAt(q);
  return { x: c.x + (h.x - c.x) * CAMERA.towardHub, y: c.y + (h.y - c.y) * CAMERA.towardHub, s: CAMERA.here };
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
 * The tracks: the network's edges, each a curve that bows to one side by
 * its own amount, drawn as broad dashed lines under the nodes.
 *   spoke   hub to each answer around it (the same question, another
 *           unit is two spokes away, through the hub)
 *   spine   hub to the next hub: the story
 *   thread  a unit's answer to the next question's answer of the same unit
 *   link    hub to a hub further on that rests on the same source (LINKS)
 */
function edge(A, B, bow) {
  const dx = B.x - A.x;
  const dy = B.y - A.y;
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
const line = (e) => `M${e.A.x} ${e.A.y} ${curve(e)}`;

const spoke = (q, u) => edge(hubAt(q), centreOf(q, u), 0.12 * noise(q, u, 3));
const spine = (q) => edge(hubAt(q), hubAt(q + 1), 0.16 * noise(q, 0, 10));
const thread = (q, u) => edge(centreOf(q, u), centreOf(q + 1, u), 0.24 * noise(q, u, 4));

const link = (l) => edge(hubAt(l.a), hubAt(l.b), 0.18 * noise(l.a, l.b, 11));

export function tracks() {
  const out = [];
  LINKS.forEach((l) => {
    const e = link(l);
    // Where the reason is written: the curve's middle.
    const mid = { x: (e.A.x + 3 * e.c1.x + 3 * e.c2.x + e.B.x) / 8, y: (e.A.y + 3 * e.c1.y + 3 * e.c2.y + e.B.y) / 8 };
    out.push({ key: `link${l.a}:${l.b}`, kind: 'link', from: e.A, d: line(e), why: l.why, mid });
  });
  QUESTIONS.forEach((_, q) => {
    if (q < QUESTIONS.length - 1) out.push({ key: `spine${q}`, kind: 'spine', from: hubAt(q), d: line(spine(q)) });
    UNITS.forEach((__, u) => {
      out.push({ key: `spoke${q}:${u}`, kind: 'spoke', from: hubAt(q), d: line(spoke(q, u)) });
      if (q < QUESTIONS.length - 1) {
        out.push({ key: `thread${q}:${u}`, kind: 'thread', from: centreOf(q, u), d: line(thread(q, u)) });
      }
    });
  });
  return out;
}

/**
 * The way you came, along the tracks: to another unit on the same
 * question in and out through the hub, to another question down (or up)
 * the unit's thread; a jump does the first, then the second.
 */
export function walked(trail) {
  const parts = [];
  for (let k = 1; k < trail.length; k += 1) {
    let [q, u] = trail[k - 1];
    const [bq, bu] = trail[k];
    const start = centreOf(q, u);
    let d = `M${start.x} ${start.y}`;
    if (u !== bu) {
      d += curve(spoke(q, u), true) + curve(spoke(q, bu));
      u = bu;
    }
    while (q !== bq) {
      d += q < bq ? curve(thread(q, u)) : curve(thread(q - 1, u), true);
      q += Math.sign(bq - q);
    }
    parts.push(d);
  }
  return parts.join(' ');
}

/**
 * What comes up around a station while you stay, in map coordinates:
 * the sources it rests on and the film moment tucked under its lower
 * edge (under = what it rests on), and where it stops: a spur running on
 * outward, away from the hub, and ending there.
 */
export function satellites(q, u) {
  const { x, y, w, h } = stationAt(q, u);
  const c = centreOf(q, u);
  const hub = hubAt(q);
  const len = Math.hypot(c.x - hub.x, c.y - hub.y) || 1;
  const out = { x: (c.x - hub.x) / len, y: (c.y - hub.y) / len };
  const end = { x: Math.round(c.x + out.x * 520), y: Math.round(c.y + out.y * 460) };
  return {
    slips: [0, 1].map((i) => ({ x: x + 36 + i * 164, y: y + h - 36, w: 152, h: 134 })),
    film: { x: x + w - 120, y: y + h - 110, w: 270, h: 240 },
    edge: { x: end.x + (out.x < 0 ? -244 : 24), y: end.y - 30, w: 220 },
    spur: `M${c.x} ${c.y} C${c.x + out.x * 200 - out.y * 80} ${c.y + out.y * 200 + out.x * 80} ${end.x - out.x * 160} ${end.y - out.y * 160} ${end.x} ${end.y}`,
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
