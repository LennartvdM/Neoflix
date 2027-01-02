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

import { QUESTIONS, UNITS, STORY, calledOf } from './places.js';

// The stage is drawn at this size and scaled as one piece.
export const STAGE = { w: 1440, h: 900, upright: false, lying: false };
/**
 * The stage takes the window's shape before it shrinks. What the letters'
 * size depends on is its height, and the panel and the route take the
 * same 236 of that whatever happens; so in a low window it gets lower
 * (the map can do with `low`), and then wider, and only then smaller.
 * Everything here reads STAGE and VIEW when it is asked, not before. (`STAGE.phone`: Travelling.jsx, `isPhone`. Then the story has words of its own, phone.js.)
 */
/** `least`: and in a window as low as this, as with a browser at 200%, it gets lower still, for the letters' sake. */
export const SHAPE = { w: 1440, wide: 1800, low: 800, h: 900, snug: 1120, least: { at: 520, low: 730 }, words: 600 }; // (`words`: lower than this the words keep to themselves, without a moment of the film or two parts of a page under them, so that the card into their text has its room)
/**
 * NEXT TO SOMETHING ELSE (the owner, 2026-12-22: "an awkward breakpoint
 * that requires me to move the preview in the sidebar every time we want to
 * check"). A window that is not so wide first makes the stage less wide
 * (`snug`), and one that is higher than it is wide gets the stage UPRIGHT:
 * the film above, its caption under it, larger. There is no width at which
 * the film and the story go away, and no kind of screen either: a phone gets
 * the upright stage from edge to edge, with larger letters (`.pocket`).
 */
export const UPRIGHT = { below: 0.95, w: 700, wide: 1000, low: 1180, h: 1600 };
/**
 * A PHONE ON ITS SIDE: wide, and hardly any height. A stage as high as a
 * desk's comes out at less than half its size there, and its small letters
 * at 6 px. So a stage of its own (`.lying`), a little over half as high:
 * one line at the top, the route only its dots, the words down one side
 * and the picture beside them.
 */
/** (`h`: a laptop's browser at 200% is as low, and not as wide: there the stage takes the height there is. `tight`: under this the question takes two lines.) */
export const LYING = { at: 430, w: 960, wide: 1600, low: 560, h: 640, tight: 1100 };
export function shapeStage(w, h) {
  const ratio = w / h;
  STAGE.upright = ratio < UPRIGHT.below;
  STAGE.lying = !STAGE.upright && h < LYING.at;
  STAGE.under = h < SHAPE.words;
  const to = STAGE.upright ? UPRIGHT : STAGE.lying ? LYING : { ...SHAPE, w: Math.max(SHAPE.snug, Math.min(SHAPE.w, SHAPE.h * ratio)), h: Math.max(SHAPE.h, SHAPE.snug / ratio), low: h < SHAPE.least.at ? SHAPE.least.low : SHAPE.low };
  const scale = Math.min(w / to.w, h / to.low);
  STAGE.w = Math.round(Math.max(to.w, Math.min(to.wide, w / scale)));
  STAGE.h = Math.round(Math.max(to.low, Math.min(to.h, h / scale)));
  return scale;
}
/** Not so wide: the panel and the cross-section are arranged for it. */
export const isSnug = () => STAGE.w < 1330;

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
      if (why.length) out.push({ a: i, b: j, why: `Both rest on ${calledOf(why[0])}` });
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
// The fork: the last sentence, from which the eight questions can be entered in any order (scenes/fork.js).
export const FORK = STORY.findIndex((beat) => beat.forks);
/** Which questions have been asked, in whatever unit, of the places that were `seen`. */
export const askedOf = (seen) => QUESTIONS.map((_, q) => UNITS.some((__, u) => seen[`${q}:${u}`]));
/**
 * On from question `q` (from the fork: -1): the next one, round and round, that has not been asked yet. Null: that was
 * all of them. (The owner, 2026-12-25: "at the end it cycles through the rest and then back to the fork".)
 */
export const nextAsk = (seen, q = -1) => {
  const asked = askedOf(seen);
  for (let i = 1; i <= QUESTIONS.length; i += 1) {
    const next = (q + i) % QUESTIONS.length;
    if (next !== q && !asked[next]) return next;
  }
  return null;
};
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
export const storyBox = (k) => {
  const c = storyAt(k);
  return { x: c.x - STATION.w / 2, y: c.y - STATION.h / 2, w: STATION.w, h: STATION.h };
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
  get top() {
    return STAGE.lying ? 70 : 128;
  },
  get bottom() {
    return STAGE.h - (STAGE.lying ? 44 : 108);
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
 * longer ones take longer, up to `maxMs`. `roomMs` is the glide when you
 * step back from a question and in again. `turn` is how far into a hop
 * the station you are going to starts to turn dark (see "The role
 * passes" in travelling.css).
 */
export const CAMERA = {
  get here() {
    return STAGE.upright ? 1 : 0.7;
  },
  out: 0.55, ms: 1000, maxMs: 1700, roomMs: 700, turn: 0.15,
};

/**
 * A flight is a hop on which the film has something to tell (useCamera): as
 * long as that takes. From `long` on it can be cut short, landing within
 * `hurryMs`; the new card is seen for the last `landMs` of it,
 * put down from `from` px off. The travelling itself is in the film (film/building.js).
 */
export const FLIGHT = { long: 3000, landMs: 850, hurryMs: 800, from: 64 };

/**
 * THE FILM AND ITS CAPTION (the owner, 2026-12-22: "the block of text is
 * the only thing we're giving the user to focus on. But it should be the
 * role of a caption to the real slide. And the real slide would be some
 * spectacular animated abstract cartoon that tells the story").
 *
 * And then (the same day): "The cards are becoming redundant. The captions
 * can be wherever the animations need them to be." So while the film is on
 * there is no card at all: captions.js says where the words and the picture
 * are, place by place. What follows here is for a browser that cannot show
 * the film: there the station you are on is the caption, always in the same
 * spot of the window, at the left, `CAPTION.x` its middle.
 * SCENES names what plays where: a sentence of the story, a question.
 */
export const CAPTION = {
  get x() {
    return STAGE.upright ? 24 + STATION.w / 2 : 226;
  },
  // Upright: at the foot, with room under it for what it rests on and the signposts.
  get down() {
    return STAGE.upright ? Math.round((VIEW.bottom - VIEW.top) / 2 - STATION.h / 2 - 226) : 14;
  },
  get right() {
    return STAGE.upright ? 0 : 420;
  },
  get top() {
    return Math.round(VIEW_MID.y + this.down - (STATION.h / 2) * CAMERA.here);
  },
};
export const SCENES = {
  story: ['moment', 'beside', 'offer', 'rounds', 'onfilm', 'desk', 'notes', 'peer', 'plan', 'together', 'packet', 'wider', 'teach', 'units', 'fork', 'yours'],
  questions: ['recorded', 'firstlook', 'room', 'staff', 'family', 'kept', 'shown', 'changed'],
};
/** What happens in a room we were in already: nobody walks there. */
export const roomOf = (scene) => ({ offer: 'beside', notes: 'desk', peer: 'desk', packet: 'together' })[scene] || scene;
export const sceneOf = (s, q) => (s != null ? SCENES.story[s] : SCENES.questions[q]);
/** Where the camera is when the middle `c` of a card is in the caption's spot. */
const captioned = (c) => ({ x: c.x + (VIEW_MID.x - CAPTION.x) / CAMERA.here, y: c.y - CAPTION.down / CAMERA.here, s: CAMERA.here });

// Room kept between what the camera frames and the window's edge, in map
// units (the window fades out over its top and bottom 22 px).
const FRAME = 48;
const within = (v, lo, hi) => (lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v)));

// The camera's point and zoom with all of `boxes` in the window, as near to `c` as they allow.
function framing(c, boxes) {
  const x0 = Math.min(...boxes.map((b) => b.x));
  const y0 = Math.min(...boxes.map((b) => b.y));
  const x1 = Math.max(...boxes.map((b) => b.x + b.w));
  const y1 = Math.max(...boxes.map((b) => b.y + b.h));
  const view = { w: STAGE.w, h: VIEW.bottom - VIEW.top };
  const s = Math.min(CAMERA.here, view.w / (x1 - x0 + 2 * FRAME), view.h / (y1 - y0 + 2 * FRAME));
  const half = { w: view.w / 2 / s, h: view.h / 2 / s };
  return { x: within(c.x, x1 - half.w + FRAME, x0 + half.w - FRAME), y: within(c.y, y1 - half.h + FRAME, y0 + half.h - FRAME), s };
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
 * hand is over everything on the map until the station has come down
 * beside it (`gap` away: `besideBox`), as near as it is.
 *
 * And it is the card your eyes are on (the owner, 2026-12-22: "It's very
 * uncomfortable to be looking at the active card, tracking it with your
 * eyes and then seeing it go negative with the next card appearing dark
 * behind it while your familiar card shifts behind it"). So it does not
 * move aside, it does not slide away and it does not change colour: it
 * stays where it is, and `waitMs` after landing beside it the station
 * comes over it, in `overMs`, and is there to be read in the same spot.
 */
export const PILE = {
  get tab() {
    return STAGE.upright ? 58 : 124; // upright only its name: the film is above it
  },
  get edge() {
    return STAGE.upright ? 11 : 22;
  }, inset: 16, shown: 3, gap: 30, waitMs: 140, overMs: 800,
};
/** How far a pile of `n` cards shows above the station it lies under. */
export const pileRise = (n) => (n > 0 ? PILE.tab + (Math.min(n, PILE.shown) - 1) * PILE.edge : 0);
/** The room it takes there, given the station's box. */
export const pileBox = (box, n) => ({ x: box.x, y: box.y - pileRise(n), w: box.w, h: pileRise(n) });
/**
 * Where the card in the hand is when the station at `box` has landed:
 * beside it, already in the caption's spot. Going on, the station comes
 * from the right, out of the void where the film is, and over the card;
 * going back (`back`) from the left.
 */
export const besideBox = (box, card, back = false) => ({ x: back ? box.x + box.w + PILE.gap : box.x - PILE.gap - card.w, y: box.y, w: card.w, h: card.h });
/** Where a place is on the path: a sentence, a question in a unit, the closing one. */
const along = (name) => {
  const [a, b] = name.split(':');
  return a === 's' ? (Number(b) === CLOSING ? Infinity : Number(b)) : LED_IN + Number(a) + Number(b) / UNITS.length;
};
/** Does going from one place to the other go back? */
export const goesBack = (from, to) => along(to) < along(from);

/** Where the camera rests to look at the station (q, u), and at a sentence of the story: in the caption's spot. */
export const cameraAt = (q, u) => captioned(centreOf(q, u));
export const storyCamera = (k) => captioned(storyAt(k));

/** Where the hop to `cam` ends when a card lies `aside` of the station: there. */
export const beside = (cam, aside) => ({ ...cam, x: cam.x + aside });

/**
 * Stepped back from the question q: all four answers and their hub in
 * the window at once. The room round them is wider in the map than at a
 * station, because the window's soft edge is, from up here.
 */
export function wideCamera(q) {
  const boxes = [hubBox(q), ...UNITS.map((_, j) => stationAt(q, j))].map((b) => ({ x: b.x - 30, y: b.y - 30, w: b.w + 60, h: b.h + 60 }));
  return framing(hubAt(q), boxes);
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
 * What comes up round a sentence of the story, in map coordinates: the
 * film moment (`proof`), tucked under the lower right corner like every
 * film moment. (The people beside you are in the film: scenes/beside.js.)
 */
export function storyAround(k) {
  const beat = STORY[k];
  const box = storyBox(k);
  const film = beat.film || (beat.proof && QUESTIONS[beat.proof.q].cells[beat.proof.u]?.film);
  return film ? [{ kind: 'film', film, box: { x: box.x + box.w - 120, y: box.y + box.h - 110, w: 270, h: 240 } }] : [];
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
 * the sources it rests on and the film moment, tucked under its lower
 * edge (under = what it rests on).
 */
/** The room a hub takes: its node and the label under it. */
export function hubBox(q) {
  const h = hubAt(q);
  const label = 40 + QUESTIONS[q].short.length * 17;
  const half = Math.max(HUB.r + 12, label / 2);
  return { x: h.x - half, y: h.y - HUB.r - 12, w: half * 2, h: HUB.r * 2 + 12 + 22 + 50 };
}
export function satellites(q, u) {
  const { x, y, w, h } = stationAt(q, u);
  return {
    slips: [0, 1].map((i) => ({ x: x + 20 + i * 168, y: y + h - 36, w: 164, h: 152 })),
    film: { x: x + w - 120, y: y + h - 110, w: 270, h: 240 },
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
 * ON THE GLASS, in the window's own pixels, over the film's empty edges.
 *
 * FURTHER ON (`signposts`): the next question, along the foot of the film; and beside it who else can be asked
 * this one, as long as there is somebody you have not heard about it (since 2026-12-25: that four units answer the
 * same question was only to be seen from their names in the panel). (Until
 * 2026-12-23 also every question that rests on the same source, and what nobody has
 * said: bookkeeping, in the middle of a story. The map still has those tracks.)
 */
export const SIGN = { h: 58, inset: 26, gap: 12, from: 2 };
/** How wide a name is, about: an i takes half the room of an a, and an m or a w half as much again. */
const wide = (name) => [...name].reduce((all, c) => all + (/[iljtfrI .,'?!]/.test(c) ? 6.4 : /[mwMW]/.test(c) ? 14.5 : 10.3), 0);
const signWidth = (tag, name) => Math.round(66 + Math.max(tag.length * 8.9, wide(name)));
export function signposts(q, u, seen = {}) {
  const next = nextAsk(seen, q);
  const other = [1, 2, 3].map((d) => roundHub(u, d)).find((j) => cellOf(q, j) && !seen[`${q}:${j}`]);
  const ways = [next != null ? { goto: `${next}:${u}`, tag: 'Next', name: QUESTIONS[next].question } : { goto: `s:${FORK}`, tag: 'That was all eight', name: 'Back to the questions' }];
  ways[0].way = '↓'; // as one scrolls
  if (other != null) ways.push({ goto: `${q}:${other}`, tag: 'Same question', name: `Ask ${UNITS[other].name}`, way: '→', same: true });
  let right = STAGE.w - SIGN.inset;
  // As many as there is room for: the others are on the route as well.
  return ways.flatMap((way) => {
    const w = signWidth(way.tag, way.name);
    if (right - w < CAPTION.right + 20) return [];
    const box = { x: right - w, y: VIEW.bottom - VIEW.top - (STAGE.upright ? 12 : SIGN.inset) - SIGN.h, w, h: SIGN.h };
    right -= w + SIGN.gap;
    return { ...way, box };
  });
}
/**
 * And into the text under this question, on the other side, where the story has the same card (the owner, 2026-12-30: "'Your Team' story slides don't have cards that point to the text sections, they only point to more story beats"). In a
 * window higher than it is wide, or one as low as a phone on its side, there is no room for it: there it stands under the words (Words.jsx). It is there as soon as one is, before the ways on: else it is a rail one can't get off (the owner, 2027-01-02:
 * "no ingress into chapters … rails that they can't get out of, quite claustrophobic", in a window of 590 high, that had none because it was lower than 600). `signs`: what `signposts` gave.
 */
export function doorTo(q, signs) {
  if (STAGE.upright || STAGE.lying) return null;
  const { question } = QUESTIONS[q];
  const w = signWidth('Read more', question) - 26; // (no arrow)
  const { y, h } = signs[0].box;
  return 60 + w + SIGN.gap <= Math.min(...signs.map(({ box }) => box.x)) ? { tag: 'Read more', name: question, box: { x: 60, y, w, h } } : null;
}

/**
 * THE PILE, LAID OUT. At the closing station there is no next card to
 * go under, so the pile comes apart: the questions, in their order, each with
 * the answer you carried (the last one you read; and where that unit has none yet,
 * another's). A question you did not ask has its place among them (`u` is null). The story's
 * own sentences stay out of it. In the window's pixels, along the foot of
 * the stage (there is no route here), under the film's last picture.
 * `from` is where they lay: the pile's top; `by` the point they pass on
 * their way, so that none of them slides over the sentence the reader
 * has just begun.
 */
export const LAID = { from: 2, h: 114, tall: 88, gap: 10, cols: 4, title: 26, right: 34, foot: 30 };
export function laidOut(pile) {
  const read = pile.filter((name) => !name.startsWith('s:')).map((name) => name.split(':').map(Number));
  const cards = QUESTIONS.map(({ cells }, q) => {
    const u = read.find(([i]) => i === q)?.[1] ?? null;
    return { q, u: u == null || cells[u] ? u : cells.findIndex(Boolean) };
  });
  const h = isSnug() ? LAID.h : LAID.tall; // (narrower cards: the question and the answer take two lines each)
  const rows = Math.ceil(cards.length / LAID.cols);
  const x0 = CAPTION.right + 24;
  const w = Math.floor((STAGE.w - LAID.right - x0 - (LAID.cols - 1) * LAID.gap) / LAID.cols);
  const top = STAGE.h - VIEW.top - LAID.foot - rows * h - (rows - 1) * LAID.gap;
  const from = inWindow(storyCamera(CLOSING), pileBox(storyBox(CLOSING), pile.length));
  return {
    title: { x: x0, y: top - LAID.title },
    cards: cards.map((card, n) => {
      const box = { x: x0 + (n % LAID.cols) * (w + LAID.gap), y: top + Math.floor(n / LAID.cols) * (h + LAID.gap), w, h };
      return { ...card, box, from: { x: Math.round(from.x - box.x), y: Math.round(from.y - box.y) }, by: { x: x0 - box.x, y: Math.round(from.y - box.y) } };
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
// /travelling?q=the-staffs-say&unit=vienna, the wall of all eight: /travelling?at=questions, and any other place of the story by its name:
// /travelling?at=desk. (The first has none: that is /travelling itself.)
export const storyAddress = (s) => (s === 0 ? '' : `?at=${s === FORK ? 'questions' : STORY[s].id}`);
export const FORK_ADDRESS = storyAddress(FORK);

export function addressOf(q, u) {
  return `?q=${QUESTIONS[q].slug}&unit=${UNITS[u].slug}`;
}

/** The place a query string names (`s`: a place of the story), or null if it names none. */
export function placeAt(search) {
  const params = new URLSearchParams(search || '');
  const s = params.get('at') === 'questions' ? FORK : STORY.findIndex(({ id }) => id === params.get('at'));
  if (s >= 0) return { ...START, s };
  const q = QUESTIONS.findIndex((x) => x.slug === params.get('q'));
  const u = UNITS.findIndex((x) => x.slug === params.get('unit'));
  if (q < 0 && u < 0) return null;
  return { q: Math.max(q, 0), u: Math.max(u, 0) };
}
