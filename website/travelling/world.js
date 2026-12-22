/**
 * world.js — the rules of the travelling interface, without any drawing.
 *
 * Where every place stands on the map (its station), where the camera
 * looks and how it hops, the tracks, what comes up when you stay, and
 * where a place is (its address). Travelling.jsx draws what this
 * returns. Node-safe.
 *
 * Two kinds of step, one meaning each, so a neighbour's reason is always
 * legible:
 *   round the hub     the same question in another unit
 *   along the thread  the same unit on the next (or the last) question
 */

import { QUESTIONS, UNITS, STORY } from './places.js';

// The stage is drawn at this size and scaled as one piece.
export const STAGE = { w: 1440, h: 900 };
/**
 * The stage takes the window's shape before it shrinks. What the letters'
 * size depends on is its height, and the panel and the route take the
 * same 236 of that whatever happens; so in a low window it gets lower
 * (the map can do with `low`), and then wider, and only then smaller.
 * Everything here reads STAGE and VIEW when it is asked, not before.
 */
export const SHAPE = { w: 1440, wide: 1800, low: 800, h: 900 };
export function shapeStage(w, h) {
  const scale = Math.min(w / SHAPE.w, h / SHAPE.low);
  STAGE.w = Math.round(Math.max(SHAPE.w, Math.min(SHAPE.wide, w / scale)));
  STAGE.h = Math.round(Math.max(SHAPE.low, Math.min(SHAPE.h, h / scale)));
  return scale;
}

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
// Room round the outermost stations: for what comes up beside one (the
// spur and its words reach about 540 past a station's edge).
const MARGIN = 620;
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

// Where the questions begin: the first one a unit meets. The story
// ends in "ask them how", and this is where how begins; all four units
// answer it, each differently.
export const START = { q: 0, u: 0 };

/**
 * THE WAY IN. The story's sentences are stations too, strung along one
 * track that comes in from outside the network and ends at the first
 * question's hub. A reader starts at its far end and walks it, so the
 * first thing they do is what the whole interface asks of them: one
 * gesture, one hop, along a track.
 *
 * It runs mostly sideways, because the window is wide and low: from each
 * station the next one shows at the window's edge, with the track to it.
 * The side is whichever has most room clear of the network.
 */
export const LED_IN = STORY.filter((beat) => !beat.closes).length; // sentences on the way in
export const CLOSING = STORY.findIndex((beat) => beat.closes); // the one past the last question
export const LAST = QUESTIONS.length - 1;
const STRIDE = 1250; // station to station
const APPROACH = 1750; // the last station to the hub it leads to
const BENDS = [0.5, -0.38, 0.3, -0.45]; // each stride turns a little, its own way
const WAY_IN = (() => {
  const hub = HUBS[START.q];
  const others = [...RAW.flat(), ...HUBS.filter((_, q) => q !== START.q)];
  const along = (a) => {
    let p = { x: hub.x + Math.cos(a) * APPROACH, y: hub.y + Math.sin(a) * APPROACH };
    const points = [p];
    for (let k = 1; k < LED_IN; k += 1) {
      const b = a + BENDS[(k - 1) % BENDS.length];
      p = { x: p.x + Math.cos(b) * STRIDE, y: p.y + Math.sin(b) * STRIDE };
      points.push(p);
    }
    return points.reverse(); // first sentence first: the far end
  };
  const room = (points) => {
    const last = points[points.length - 1];
    const probes = [...points, { x: (last.x + hub.x) / 2, y: (last.y + hub.y) / 2 }];
    return Math.min(...probes.flatMap((p) => others.map((o) => Math.hypot(p.x - o.x, p.y - o.y))));
  };
  let best = null;
  for (const side of [0, Math.PI]) {
    for (let tilt = -0.35; tilt <= 0.351; tilt += 0.05) {
      const points = along(side + tilt);
      const r = room(points);
      if (!best || r > best.r) best = { r, points };
    }
  }
  return best.points;
})();

// The way out: one station past the last question's hub, on whichever
// side of it has most room, so the path ends somewhere instead of
// stopping.
const WAY_OUT = (() => {
  const hub = HUBS[LAST];
  const others = [...RAW.flat(), ...HUBS.filter((_, q) => q !== LAST), ...WAY_IN];
  let best = null;
  for (let a = 0; a < Math.PI * 2; a += 0.05) {
    const p = { x: hub.x + Math.cos(a) * APPROACH, y: hub.y + Math.sin(a) * APPROACH };
    const half = { x: (p.x + hub.x) / 2, y: (p.y + hub.y) / 2 };
    const r = Math.min(...[p, half].flatMap((c) => others.map((o) => Math.hypot(c.x - o.x, c.y - o.y))));
    if (!best || r > best.r) best = { r, p };
  }
  return best.p;
})();
const WAY = [...WAY_IN, WAY_OUT];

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
  WAY.forEach((c) => {
    x0 = Math.min(x0, c.x - STATION.w / 2);
    y0 = Math.min(y0, c.y - STATION.h / 2);
    x1 = Math.max(x1, c.x + STATION.w / 2);
    y1 = Math.max(y1, c.y + STATION.h / 2);
  });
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
// The story's stations: centre and box.
export const storyAt = (k) => shift(WAY[k]);
// What a sentence's track leads to: the next one, the first question's
// hub after the last on the way in; the closing one hangs on the last hub.
const onward = (k) => (k === CLOSING ? hubAt(LAST) : k < LED_IN - 1 ? storyAt(k + 1) : hubAt(START.q));
// A sentence with a film in its card (`reel`) is taller by that much.
const REEL_H = 150;
export const storyBox = (k) => {
  const c = storyAt(k);
  const h = STATION.h + (STORY[k].reel ? REEL_H : 0);
  return { x: c.x - STATION.w / 2, y: c.y - h / 2, w: STATION.w, h };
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
export const VIEW = {
  top: 128,
  get bottom() {
    return STAGE.h - 108;
  },
};
const VIEW_MID = {
  get x() {
    return STAGE.w / 2;
  },
  get y() {
    return (VIEW.bottom - VIEW.top) / 2;
  },
};

/**
 * The camera. `here` is the zoom you look at a station with; on a hop
 * it pulls out to at most `out` × that, further when the hop is long, so
 * both stations and the track between them are in view at the top of
 * the hop; then it comes down on the new one. `ms` is a one-step hop;
 * longer ones take longer, up to `maxMs`. `towardHub` is how far the
 * resting camera leans from the station to its hub (`towardNext`: from a
 * sentence of the story to the next); `forHub` is how far it may pull
 * back from `here` to have the hub in view whole, `least` how far for
 * anything at all; `roomMs` is the glide
 * when staying brings something up and the camera makes room for it.
 * `turn` is how far into a hop the station you are going to starts to
 * turn dark (see "The role passes" in travelling.css).
 * Guesses, like the timings below.
 */
export const CAMERA = { here: 0.7, out: 0.55, ms: 1000, maxMs: 1700, towardHub: 0.35, forHub: 0.9, least: 0.85, towardNext: 0.3, roomMs: 700, turn: 0.35 };

// Room kept between what the camera frames and the window's edge, in map
// units (the window fades out over its top and bottom 22 px).
const FRAME = 48;
const EDGE = 32; // the least of it: just clear of the fade
const within = (v, lo, hi) => (lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v)));

// The camera's resting point: on a station at `c`, leaning `lean` of the
// way toward `toward`, but never so far that any of `boxes` leaves the
// window; pulled out only if they would not fit at the reading zoom.
function rest(c, toward, lean, boxes) {
  const x0 = Math.min(...boxes.map((b) => b.x));
  const y0 = Math.min(...boxes.map((b) => b.y));
  const x1 = Math.max(...boxes.map((b) => b.x + b.w));
  const y1 = Math.max(...boxes.map((b) => b.y + b.h));
  const view = { w: STAGE.w, h: VIEW.bottom - VIEW.top };
  const s = Math.min(CAMERA.here, view.w / (x1 - x0 + 2 * FRAME), view.h / (y1 - y0 + 2 * FRAME));
  const half = { w: view.w / 2 / s, h: view.h / 2 / s };
  return {
    x: within(c.x + (toward.x - c.x) * lean, x1 - half.w + FRAME, x0 + half.w - FRAME),
    y: within(c.y + (toward.y - c.y) * lean, y1 - half.h + FRAME, y0 + half.h - FRAME),
    s,
  };
}

/**
 * THE PILE (the owner, 2026-12: "The hopping means you lose your old
 * card. For a brief moment you're untethered and then you're onto a new
 * card without the context of the last one. So we're going to stack the
 * cards. The card travels with the user and slides under the new one.")
 *
 * The card you leave comes along in your hand, and where you land it
 * goes under the new one (under = what it rests on), its top showing
 * above it: the last card as a tab you can read (`tab` high), the two
 * before it as bare edges (`edge` each, `inset` narrower every time).
 * Deeper ones are in the pile but out of sight.
 *
 * What is in your hand is near, and near never goes behind far. A first
 * version let the new station land on top of the card while it was
 * still small and far off, and the owner saw at once what that does:
 * "It breaks all z-dimension: what you think is close suddenly slides
 * behind something that is far. The older card lands next to the new
 * one and only slides under it after the landing." So the card in the
 * hand is over everything on the map for as long as the map moves; it
 * comes down beside the station (`gap` away, on the side you came from:
 * `besideBox`), the two are side by side for `waitMs`, and then it goes
 * under.
 */
export const PILE = { tab: 124, edge: 22, inset: 16, shown: 3, gap: 30, waitMs: 500 };
/** How far a pile of `n` cards shows above the station it lies under. */
export const pileRise = (n) => (n > 0 ? PILE.tab + (Math.min(n, PILE.shown) - 1) * PILE.edge : 0);
/** The room it takes there, given the station's box. */
export const pileBox = (box, n) => ({ x: box.x, y: box.y - pileRise(n), w: box.w, h: pileRise(n) });
const under = (box, n) => (n > 0 ? [pileBox(box, n)] : []);
/**
 * Where the card in the hand comes down: beside the station at `box`,
 * level with its top, on the side the reader came from (`from`, the
 * middle of the place they left), so the card they were on is behind
 * them and the way on is clear. The camera keeps that spot in the
 * window for as long as there is a pile (`cameraAt`, `storyCamera`), so
 * it does not have to move again when the card has gone under.
 */
export function besideBox(box, card, from) {
  const left = from.x <= box.x + box.w / 2;
  return { x: left ? box.x - PILE.gap - card.w : box.x + box.w + PILE.gap, y: box.y, w: card.w, h: card.h };
}

/**
 * Where the camera rests to look at the station (q, u): on the station,
 * leaning toward its hub, so the question it answers (and the spoke to
 * it) is in view; but never so far that the station, or anything that
 * has come up round it while you stayed, leaves the window. Staying can
 * therefore move the camera a little: it makes room.
 *
 * The hub is in the window whole, its label too, or not at all: half a
 * number under the panel's edge reads as a mistake.
 */
export function cameraAt(q, u, depth = 1, pile = 0, beside = null) {
  const box = stationAt(q, u);
  const boxes = [box, ...under(box, pile), ...(beside ? [beside] : []), ...around(q, u, depth).map((a) => a.box)];
  const look = (more) => rest(centreOf(q, u), hubAt(q), CAMERA.towardHub, [...boxes, ...more]);
  const whole = look([hubBox(q)]);
  if (whole.s >= CAMERA.here * CAMERA.forHub) return whole;
  // Out of sight, then; or, where there is no room for that either, in
  // view after all, for as far back as the text allows.
  return without(hubBox(q), look([]), boxes) || (whole.s >= CAMERA.here * CAMERA.least ? whole : look([]));
}

// The resting camera `cam`, moved up or down just far enough that `box`
// is out of the window altogether; null if `boxes` do not allow it.
function without(box, cam, boxes) {
  const half = { w: STAGE.w / 2 / cam.s, h: VIEW_MID.y / cam.s };
  if (box.x > cam.x + half.w || box.x + box.w < cam.x - half.w) return cam;
  const above = box.y + box.h / 2 < cam.y;
  const y = above ? Math.max(cam.y, box.y + box.h + half.h) : Math.min(cam.y, box.y - half.h);
  const fits = above ? y - half.h + EDGE <= Math.min(...boxes.map((b) => b.y)) : y + half.h - EDGE >= Math.max(...boxes.map((b) => b.y + b.h));
  return fits ? { ...cam, y } : null;
}

/**
 * The same on the way in: on the sentence, leaning toward the next one
 * (after the last, toward the hub the way in leads to), so where the
 * track goes is in view.
 */
export function storyCamera(k, pile = 0, beside = null) {
  const next = onward(k);
  const box = storyBox(k);
  return rest(storyAt(k), next, CAMERA.towardNext, [box, ...under(box, pile), ...(beside ? [beside] : []), ...storyAround(k).map((a) => a.box)]);
}

/**
 * Stepped back from the question q: all four answers and their hub in
 * the window at once. The room round them is wider in the map than at a
 * station, because the window's soft edge is, from up here.
 */
export function wideCamera(q) {
  const boxes = [hubBox(q), ...UNITS.map((_, j) => stationAt(q, j))].map((b) => ({ x: b.x - 30, y: b.y - 30, w: b.w + 60, h: b.h + 60 }));
  return rest(hubAt(q), hubAt(q), 0, boxes);
}

/**
 * How far a hop from camera a to camera b pulls out, at its top. One
 * that starts stepped back is high enough already.
 */
export function hopTop(a, b) {
  const w = Math.abs(a.x - b.x) + STATION.w * 1.6;
  const h = Math.abs(a.y - b.y) + STATION.h * 1.6;
  const fit = Math.min(STAGE.w / w, (VIEW.bottom - VIEW.top) / h);
  return Math.min(fit, a.s, b.s, Math.max(a.s, b.s) * CAMERA.out);
}

/**
 * Where a point of the map is in the window, seen through the camera
 * (`k` is the scale it is seen at), and the other way round: where in
 * the map, and how large, something has to be to be seen at `at` in the
 * window whatever the camera does (`laid` is that as a transform). That
 * is how a card is held in the hand while the map moves under it.
 */
export const inWindow = (cam, p) => ({ x: (p.x - cam.x) * cam.s + VIEW_MID.x, y: (p.y - cam.y) * cam.s + VIEW_MID.y, k: cam.s });
export const heldAt = (cam, at) => ({ x: cam.x + (at.x - VIEW_MID.x) / cam.s, y: cam.y + (at.y - VIEW_MID.y) / cam.s, k: at.k / cam.s });
export const laid = (h) => `translate(${h.x}px, ${h.y}px) scale(${h.k})`;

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
  { name: 'Further on', after: 1200 }, // where the tracks go that leave the window (signposts)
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
 *   lead    the way in: one sentence of the story to the next, and the
 *           last one to the first question's hub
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

const lead = (k) => (k === CLOSING ? edge(hubAt(LAST), storyAt(k), 0.1) : edge(storyAt(k), onward(k), 0.1 * (k % 2 ? -1 : 1)));

export function tracks() {
  const out = [];
  STORY.forEach((_, k) => out.push({ key: `lead${k}`, kind: 'lead', from: storyAt(k), d: line(lead(k)) }));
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
 * The tracks that start where the reader stands: the ones a step can
 * take. Among the questions: the spoke in to the hub and the ones out to
 * the other answers, the unit's thread back and on, and the hub's
 * cross-links. On the story: the track in and the track on. As the keys
 * `tracks()` gives them.
 */
export function waysFrom(s, q, u) {
  if (s === CLOSING) return [`lead${s}`];
  if (s != null) return [`lead${s - 1}`, `lead${s}`];
  return [
    ...UNITS.map((_, j) => `spoke${q}:${j}`),
    `thread${q - 1}:${u}`,
    `thread${q}:${u}`,
    ...LINKS.filter((l) => l.a === q || l.b === q).map((l) => `link${l.a}:${l.b}`),
    ...(q === START.q ? [`lead${LED_IN - 1}`] : []),
    ...(q === LAST ? [`lead${CLOSING}`] : []),
  ];
}

/**
 * The way you came. A step along a track (round the hub, down or up
 * the unit's thread, or over a cross-link) is drawn on that track; a jump (a hub, a stop on
 * the route, a dot in the matrix) is drawn as the flight it was, straight
 * across, because nobody walked the stations in between. Every piece is
 * drawn once, in the track's own direction, however often it was
 * walked, so the dashes stay dashes and sit on the track's own.
 */
export function walked(trail) {
  const onTracks = new Map();
  const flights = new Map();
  for (let k = 1; k < trail.length; k += 1) {
    const [q, u] = trail[k - 1];
    const [bq, bu] = trail[k];
    if (q === bq && u !== bu) {
      onTracks.set(`spoke${q}:${u}`, line(spoke(q, u)));
      onTracks.set(`spoke${q}:${bu}`, line(spoke(q, bu)));
    } else if (u === bu && Math.abs(q - bq) === 1) {
      const from = Math.min(q, bq);
      onTracks.set(`thread${from}:${u}`, line(thread(from, u)));
    } else if (u === bu && linkOf(q, bq)) {
      [[q, u], [bq, u]].forEach(([i, j]) => onTracks.set(`spoke${i}:${j}`, line(spoke(i, j))));
      const l = linkOf(q, bq);
      onTracks.set(`link${l.a}:${l.b}`, line(link(l)));
    } else if (q !== bq || u !== bu) {
      const [A, B] = q < bq || (q === bq && u < bu) ? [[q, u], [bq, bu]] : [[bq, bu], [q, u]];
      flights.set(`${A}>${B}`, line(edge(centreOf(...A), centreOf(...B), 0.06)));
    }
  }
  return { tracks: [...onTracks.values()].join(' '), flights: [...flights.values()].join(' ') };
}

/**
 * How much of the way in was walked: the first `led` stretches of it,
 * and, once it was walked to its end, the spoke out to the first answer.
 * `closed` is the unit from which the closing sentence was reached, or
 * null: the way out, drawn the same.
 */
export function ledWay(led, closed = null) {
  const parts = STORY.slice(0, led).map((_, k) => line(lead(k)));
  if (led >= LED_IN) parts.push(line(spoke(START.q, START.u)));
  if (closed != null) parts.push(line(spoke(LAST, closed)), line(lead(CLOSING)));
  return parts.join(' ');
}

/**
 * What stands round a sentence of the story, in map coordinates. The
 * people beside you (`beside` in places.js) are small nodes round their
 * station, each looking at it along a track that stops at its wall in a
 * dot: the map's sign for "nobody has said". The film moment (`proof`)
 * is tucked under the lower right corner, like every film moment.
 */
// The places a person can stand, round the station (none above it: that
// is where the pile shows); each takes the ones furthest from the track
// in and the track on, so nobody stands on the way.
const BESIDE = { w: 250, h: 110, at: [[-490, -290], [470, -300], [510, 175], [-500, 190], [0, 330]] };
const apart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
function standing(k, n) {
  const c = storyAt(k);
  const ends = [k > 0 && k !== CLOSING ? storyAt(k - 1) : null, onward(k)].filter(Boolean);
  const ways = ends.map((e) => Math.atan2(e.y - c.y, e.x - c.x));
  return BESIDE.at
    .map((at, i) => ({ at, i, clear: Math.min(...ways.map((w) => apart(Math.atan2(at[1], at[0]), w))) }))
    .sort((a, b) => b.clear - a.clear)
    .slice(0, n)
    .sort((a, b) => a.i - b.i)
    .map((slot) => slot.at);
}
export function storyAround(k) {
  const beat = STORY[k];
  const c = storyAt(k);
  const box = storyBox(k);
  const out = [];
  const slots = standing(k, (beat.beside || []).length);
  (beat.beside || []).forEach((person, i) => {
    const [dx, dy] = slots[i];
    const from = { x: c.x + dx, y: c.y + dy };
    const len = Math.hypot(dx, dy);
    // Where the line from them to the station's middle meets its wall,
    // less a little so the dot sits just off it.
    // Someone who sees in (`seesIn`): the line goes on under the card.
    const wall = beat.seesIn ? 0.92 : 1 - Math.min(dx ? box.w / 2 / Math.abs(dx) : Infinity, dy ? box.h / 2 / Math.abs(dy) : Infinity) - 18 / len;
    const end = { x: Math.round(from.x - dx * wall), y: Math.round(from.y - dy * wall) };
    const bow = (i % 2 ? -1 : 1) * 0.14;
    const mid = { x: (from.x + end.x) / 2 - (end.y - from.y) * bow, y: (from.y + end.y) / 2 + (end.x - from.x) * bow };
    out.push({
      kind: 'beside',
      person,
      box: { x: from.x - BESIDE.w / 2, y: from.y - BESIDE.h / 2, w: BESIDE.w, h: BESIDE.h },
      sight: `M${from.x} ${from.y} Q${mid.x} ${mid.y} ${end.x} ${end.y}`,
      end: beat.seesIn ? null : end,
    });
  });
  const film = beat.proof && QUESTIONS[beat.proof.q].cells[beat.proof.u]?.film;
  if (film) out.push({ kind: 'film', film, box: { x: box.x + box.w - 120, y: box.y + box.h - 110, w: 270, h: 240 } });
  return out;
}

/**
 * Steps along the way in, counted like steps on the network. `s` is the
 * sentence the reader is on, or null when they are among the questions
 * at (q, u). From the last sentence it is one step to the first answer;
 * from any answer to the last question it is one step to the closing
 * sentence, and back.
 */
export function stepsToStory(k, s, q, u) {
  if (s != null) return k === s ? 0 : k === CLOSING || s === CLOSING ? LED_IN + LAST : Math.abs(k - s);
  return k === CLOSING ? 1 + LAST - q : LED_IN - k + stepsBetween(q, u, START.q, START.u);
}
export const stepsFromStory = (s, i, j) => (s === CLOSING ? 1 + LAST - i : LED_IN - s + stepsBetween(i, j, START.q, START.u));

/**
 * What comes up around a station while you stay, in map coordinates:
 * the sources it rests on and the film moment tucked under its lower
 * edge (under = what it rests on), and where it stops: a spur running
 * out sideways and ending there, with the words nobody has said at its
 * end.
 *
 * The spur leaves on the side away from the hub when that side is free,
 * and always sideways: the window is wide and low, and under the station
 * is where the sources are.
 */
const WHERE_IT_STOPS = { w: 250, h: 190, reach: 500 };
const overlap = (a, b, pad = 0) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;
/** The room a hub takes: its node and the label under it. */
export function hubBox(q) {
  const h = hubAt(q);
  const label = 40 + QUESTIONS[q].short.length * 17;
  const half = Math.max(HUB.r + 12, label / 2);
  return { x: h.x - half, y: h.y - HUB.r - 12, w: half * 2, h: HUB.r * 2 + 12 + 22 + 50 };
}
function stopOn(q, u, side) {
  const c = centreOf(q, u);
  const hub = hubAt(q);
  const len = Math.hypot(c.x - hub.x, c.y - hub.y) || 1;
  // Level with the station's upper half: under it is taken.
  const end = { x: c.x + side * WHERE_IT_STOPS.reach, y: Math.round(c.y - 60 + within((c.y - hub.y) / len, -0.5, 0.5) * 160) };
  return {
    end,
    box: { x: side > 0 ? end.x + 26 : end.x - 26 - WHERE_IT_STOPS.w, y: end.y - 34, w: WHERE_IT_STOPS.w, h: WHERE_IT_STOPS.h },
    spur: `M${c.x} ${c.y} C${c.x + side * 260} ${c.y} ${end.x - side * 150} ${end.y} ${end.x} ${end.y}`,
  };
}
const STOPS = QUESTIONS.map((_, q) =>
  UNITS.map((__, u) => {
    const c = centreOf(q, u);
    const hub = hubAt(q);
    const first = c.x >= hub.x ? 1 : -1;
    const free = (side) => {
      const { box } = stopOn(q, u, side);
      return (
        QUESTIONS.every((___, i) => !overlap(box, hubBox(i), 30)) &&
        QUESTIONS.every((___, i) => UNITS.every((____, j) => (i === q && j === u) || !overlap(box, stationAt(i, j), 30)))
      );
    };
    return stopOn(q, u, free(first) || !free(-first) ? first : -first);
  })
);

export function satellites(q, u) {
  const { x, y, w, h } = stationAt(q, u);
  const { end, box, spur } = STOPS[q][u];
  return {
    slips: [0, 1].map((i) => ({ x: x + 20 + i * 168, y: y + h - 36, w: 164, h: 152 })),
    film: { x: x + w - 120, y: y + h - 110, w: 270, h: 240 },
    edge: box,
    spur,
    end,
  };
}

/**
 * The same, as the list of what is actually there at this depth (a
 * station without a film moment has none), each with the room it takes.
 */
export function around(q, u, depth) {
  const at = satellites(q, u);
  const out = [];
  if (depth >= SEAMS_OPEN_AT) {
    QUESTIONS[q].under.slice(0, at.slips.length).forEach((_, i) => out.push({ kind: 'slip', box: at.slips[i] }));
    if (QUESTIONS[q].cells[u]?.film) out.push({ kind: 'film', box: at.film });
  }
  if (depth >= DEPTHS.length) out.push({ kind: 'edge', box: at.edge });
  return out;
}

/**
 * Steps between two places along the tracks. Round a hub every answer
 * is one step from every other (in through the hub, out again); a
 * question on is one step down the unit's own thread.
 */
export const stepsBetween = (q, u, i, j) => Math.abs(q - i) + (u === j ? 0 : 1);
/** The next unit round the hub (d = 1 clockwise, -1 the other way); after the last comes the first. */
export const roundHub = (u, d) => (u + d + UNITS.length) % UNITS.length;

export const inWorld = (q, u) => q >= 0 && q < QUESTIONS.length && u >= 0 && u < UNITS.length;
export const cellOf = (q, u) => QUESTIONS[q].cells[u];

/** The cross-link between two questions, if they rest on the same source. */
export const linkOf = (q, i) => LINKS.find((l) => (l.a === q && l.b === i) || (l.b === q && l.a === i));

/**
 * FURTHER ON: where the tracks go that leave the window. The next
 * question is a whole window away at the resting zoom, and so is every
 * question that rests on the same source, so staying brings up a
 * signpost for each at the window's edge, where its track runs out of
 * it (or, when that track is not in view, in its direction). They are
 * on the glass, not on the map: `box` is in the window's own pixels.
 *
 * A signpost never covers anything: it slides along the edge to the
 * nearest spot clear of the stations, the hubs, the pile and all that
 * can still come up round the station. It also never moves: the camera
 * makes room as you stay, so the spot has to be clear wherever the
 * camera will rest here (`beside` is the card in the hand, which that
 * depends on). If there is no such spot `box` is null; travelling-check
 * says so.
 */
export const SIGN = { h: 58, inset: 26, pad: 12, from: 2 };
const signWidth = (tag, name) => Math.round(64 + Math.max(tag.length * 8.9, name.length * 10.4));
const sample = (e, n = 80) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const m = 1 - t;
    const at = (k) => m * m * m * e.A[k] + 3 * m * m * t * e.c1[k] + 3 * m * t * t * e.c2[k] + t * t * t * e.B[k];
    return { x: at('x'), y: at('y') };
  });
export function signposts(q, u, pile = 0, beside = null) {
  const cams = DEPTHS.map((_, d) => cameraAt(q, u, d + 1, pile, beside)).slice(SIGN.from - 1);
  const cam = cams[0];
  const view = { w: STAGE.w, h: VIEW.bottom - VIEW.top };
  const seen = (p) => inWindow(cam, p);
  const ways = [
    q < LAST
      ? { goto: `${q + 1}:${u}`, tag: 'Next', name: QUESTIONS[q + 1].short, to: centreOf(q + 1, u), track: sample(thread(q, u)) }
      : { goto: `s:${CLOSING}`, tag: 'Next', name: STORY[CLOSING].tag, to: storyAt(CLOSING), track: sample(lead(CLOSING)) },
    ...LINKS.filter((l) => l.a === q || l.b === q).map((l) => {
      const other = l.a === q ? l.b : l.a;
      const track = sample(link(l));
      return { goto: `${other}:${u}`, tag: l.why, name: QUESTIONS[other].short, to: centreOf(other, u), track: l.a === q ? track : track.reverse() };
    }),
  ];
  const taken = [
    stationAt(q, u),
    ...under(stationAt(q, u), pile),
    ...around(q, u, DEPTHS.length).map((a) => a.box),
    ...QUESTIONS.flatMap((_, i) => [hubBox(i), ...UNITS.map((__, j) => stationAt(i, j)).filter((___, j) => i !== q || j !== u)]),
    storyBox(CLOSING),
  ].flatMap((b) => cams.map((c) => ({ ...inWindow(c, b), w: b.w * c.s, h: b.h * c.s })));
  const from = seen(centreOf(q, u));
  return ways.map(({ goto, tag, name, to, track }) => {
    const w = signWidth(tag, name);
    const lo = { x: SIGN.inset, y: SIGN.inset };
    const hi = { x: view.w - SIGN.inset - w, y: view.h - SIGN.inset - SIGN.h };
    const target = seen(to);
    // Where the track leaves the window, or the edge in its direction.
    const inside = track.map(seen).filter((p) => p.x > 0 && p.x < view.w && p.y > 0 && p.y < view.h);
    let aim = inside[inside.length - 1];
    if (!aim) {
      const d = { x: target.x - from.x, y: target.y - from.y };
      const t = Math.min(1, ...['x', 'y'].map((k) => (d[k] ? ((d[k] > 0 ? (k === 'x' ? view.w : view.h) : 0) - from[k]) / d[k] : Infinity)));
      aim = { x: from.x + d.x * t, y: from.y + d.y * t };
    }
    const spots = [];
    for (let x = lo.x; x <= hi.x; x += 8) spots.push({ x, y: lo.y }, { x, y: hi.y });
    for (let y = lo.y; y <= hi.y; y += 8) spots.push({ x: lo.x, y }, { x: hi.x, y });
    let best = null;
    spots.forEach((p) => {
      const box = { x: Math.round(p.x), y: Math.round(p.y), w, h: SIGN.h };
      const mid = { x: box.x + w / 2, y: box.y + SIGN.h / 2 };
      // Near where the track leaves, and rather toward where it goes than away from it.
      const far = Math.hypot(mid.x - aim.x, mid.y - aim.y) + 0.35 * Math.hypot(mid.x - target.x, mid.y - target.y);
      if ((!best || far < best.far) && !taken.some((b) => overlap(box, b, SIGN.pad))) best = { far, box };
    });
    if (best) taken.push(best.box);
    const middle = best && { x: best.box.x + w / 2, y: best.box.y + SIGN.h / 2 };
    return { goto, tag, name, box: best && best.box, turn: best && Math.round((Math.atan2(target.y - middle.y, target.x - middle.x) * 180) / Math.PI) };
  });
}

/**
 * THE PILE, LAID OUT. At the closing station there is no next card to
 * go under, so the pile comes apart: the answers you carried, one per
 * question (the last one you read), in the questions' order. A question
 * you have no answer to has its place among them (`u` is null). The story's
 * own sentences stay out of it. Window pixels, like the signposts, in
 * the part of the window left of the station. `from` is where they lay:
 * the pile's top; `by` the point they pass on their way, left of the
 * station and just above its top, so that none of them slides over the
 * sentence the reader has just begun.
 */
export const LAID = { from: 2, w: 295, h: 84, gap: 14, rows: 4, title: 34, right: 84, top: 244 };
export function laidOut(pile) {
  const read = pile.filter((name) => !name.startsWith('s:')).map((name) => name.split(':').map(Number));
  const cards = QUESTIONS.map((_, q) => ({ q, u: read.find(([i]) => i === q)?.[1] ?? null }));
  const cols = Math.ceil(cards.length / LAID.rows);
  const right = STAGE.w / 2 - LAID.right;
  // As low as it may stand, in a window that has the room for it.
  const top = Math.min(LAID.top, VIEW.bottom - VIEW.top - 32 - LAID.rows * (LAID.h + LAID.gap) + LAID.gap);
  const x0 = right - cols * LAID.w - (cols - 1) * LAID.gap;
  const cam = storyCamera(CLOSING, pile.length, pile.length ? besideBox(storyBox(CLOSING), STATION, storyAt(CLOSING)) : null);
  const from = inWindow(cam, pileBox(storyBox(CLOSING), pile.length));
  return {
    title: { x: x0, y: top - LAID.title },
    cards: cards.map((card, n) => {
      const box = { x: x0 + Math.floor(n / LAID.rows) * (LAID.w + LAID.gap), y: top + (n % LAID.rows) * (LAID.h + LAID.gap), w: LAID.w, h: LAID.h };
      return { ...card, box, from: { x: Math.round(from.x - box.x), y: Math.round(from.y - box.y) }, by: { x: right - LAID.w - box.x, y: top - LAID.h - 20 - box.y } };
    }),
  };
}

/** Is (i, j) one of the ways on from (q, u) at this depth? For the matrix. */
export function isNeighbour(i, j, q, u, depth) {
  const dj = Math.abs(j - u);
  const di = Math.abs(i - q);
  return (i === q && dj > 0) || (j === u && (di === 1 || (depth >= SIGN.from && !!linkOf(q, i))));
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


/**
 * One gesture is one step. Wheel and trackpad deltas are summed until
 * `threshold` px, then one step is taken on the dominant axis, and
 * nothing more until the wheel has been quiet for `gap` ms, so inertia
 * does not carry a reader two places. A wheel that counts in lines
 * counts `line` px for each. The place under the pointer is where a tick
 * goes once the pointer has been moved `aim` px since the last one.
 * Guesses, like the timings above.
 */
export const WHEEL = { threshold: 40, gap: 160, line: 16, aim: 8 };
