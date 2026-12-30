/**
 * captions.js — where the words are, and when.
 *
 * (The owner, 2026-12-22: "The cards are becoming redundant. The captions
 * can be wherever the animations need them to be.")
 *
 * While the film is on there is no card. The words stand in the picture, on
 * a wall, on the floor, beside whoever they are about; and the picture makes
 * room for them. So a place has one arrangement for both: `arrange(scene,
 * unit)`, in the stage's own pixels. Words.jsx draws the words, Film.jsx
 * takes the picture's place from it.
 *
 *   film   [x, y, tall]             the picture's middle, and its 5.6 high
 *   words  [x, y, wide, hold]       `hold`: which part of them is at y
 *   turn   the same                 a story's second sentence, when it has a
 *                                   spot of its own
 *   at     [words, turn]            seconds from arriving. Below nought: while
 *                                   you are still on your way.
 *   foot   the same                 what an answer rests on, when that is not
 *                                   under the words
 *   on     [[x, y, z], …]           for an answer in parts: the things in the
 *                                   scene itself that the parts are said at
 *                                   (`stalk`: how far a line runs down to it;
 *                                   `names`: they are names, no sentences)
 *
 * Everything but `at` and `on` is a share of the stage. Node-safe.
 */
import { LYING, STAGE, VIEW } from './world.js';
import { BREATH } from './phone.js';
import { H, standing } from './film/wall.js';

// Beside the picture, on either side of it; and over it.
const LEFT = { film: [0.635, 0.51, 0.79], words: [0.05, 0.5, 0.275, 'middle'] };
const RIGHT = { film: [0.375, 0.51, 0.79], words: [0.685, 0.46, 0.275, 'middle'] };
const COT = { film: [0.335, 0.52, 0.72], words: [0.7, 0.46, 0.26, 'middle'] };
const OVER = { film: [0.5, 0.635, 0.7], words: [0.24, 0.17, 0.52, 'top'], middle: true };

/** The nine rooms of the fork, as they are at rest: where the middle of each one's foot is, and how large it is. */
const nine = (high) => standing(Array(9).fill(0), [], high).map(({ x, y, z, s, w }) => [x, y, z + 0.57 * s, w, H * s]);

const STORY = {
  // What is in the head on the one side; who cannot see it on the other.
  moment: { film: [0.5, 0.49, 0.9], words: [0.05, 0.32, 0.235, 'middle'], turn: [0.79, 0.3, 0.17, 'middle'], at: [0, 1.6] },
  // The answer to the wish waits until what was said has come over, blurred.
  beside: { film: [0.635, 0.52, 0.76], words: [0.05, 0.345, 0.25, 'middle'], at: [-0.6, 3.2] },
  // What is asked is asked with the thing held out.
  offer: { film: [0.635, 0.52, 0.76], words: [0.05, 0.4, 0.25, 'middle'], at: [-3, 1.1] },
  // In the corridors the floor is the one quiet thing.
  rounds: { film: [0.5, 0.5, 0.93], words: [0.05, 0.835, 0.36, 'bottom'], at: [0.6, 1.6] }, // (first it turns off a wall full of doors; and "Read more" stands under them)
  // Said while you see it being done; and then it is up there, out of the head.
  onfilm: { film: [0.6, 0.5, 0.88], words: [0.05, 0.4, 0.27, 'middle'], at: [-5.2, 0] },
  desk: { film: [0.655, 0.51, 0.76], words: [0.045, 0.42, 0.25, 'middle'], at: [-1, 1.4] },
  notes: { film: [0.655, 0.51, 0.76], words: [0.045, 0.42, 0.25, 'middle'], at: [-1, 1.6] },
  peer: { film: [0.655, 0.51, 0.76], words: [0.045, 0.42, 0.25, 'middle'], at: [-1, 2.6] },
  plan: { film: [0.645, 0.51, 0.76], words: [0.045, 0.42, 0.25, 'middle'], at: [-1.4, 1.2] },
  together: { film: [0.645, 0.51, 0.76], words: [0.045, 0.42, 0.25, 'middle'], at: [-1.6, 3.8] },
  packet: { film: [0.645, 0.52, 0.76], words: [0.045, 0.42, 0.25, 'middle'], at: [-1, 2.4], on: [[-3.45, 2.85, -2.3], [0, 4.75, -3.2], [3.2, 2.75, -1.8]], stalk: [10, 10, 10] },
  wider: { film: [0.645, 0.5, 0.76], words: [0.045, 0.42, 0.25, 'middle'], at: [-1.2, 1.6], on: [[-3.05, 2.82, -0.9], [0, 2.82, -0.95], [3.05, 2.82, -0.9]], stalk: [10, 10, 10], opens: [[-3.05, 0.36, -0.5, 2.4, 2.25], [0, 0.36, -0.5, 3.05, 2.25], [3.05, 0.36, -0.5, 2.4, 2.25]] },
  teach: { film: [0.645, 0.455, 0.78], words: [0.045, 0.42, 0.25, 'middle'], at: [-1.2, 2.2] },
  units: { film: [0.645, 0.5, 0.78], words: [0.045, 0.42, 0.25, 'middle'], at: [-1.2, 2], on: [1.1, -3.3, -1.25, 3.1].map((x) => [x, 0, 2.5]), names: true },
  fork: { film: [0.645, 0.5, 0.735], words: [0.045, 0.42, 0.245, 'middle'], at: [-1.2, 1.2], opens: nine(false) },
  // The questions they will meet are laid along the foot (world.js, laidOut).
  yours: { film: [0.645, 0.4, 0.66], words: [0.045, 0.43, 0.26, 'middle'], at: [-0.6, 1.4] },
};
// To the left whoever brought the recording goes off (film/brings.js); the words come where they went.
const after = (s) => ({ at: [s, s + 1.1] });
const ANSWERS = {
  // One room for all four; only its cameras are others. So nothing moves aside.
  // (Philadelphia's goes down into its lens at once, past where the words are: they wait for it.)
  recorded: [0, 1, 2, 3].map((unit) => ({ ...LEFT, film: [0.63, 0.51, 0.79], ...(unit === 2 ? after(0.4) : null) })),
  firstlook: [{ ...LEFT, ...after(0.2) }, RIGHT, { ...LEFT, ...after(0.2) }, { ...LEFT, ...after(0.2) }],
  // In Vienna they fill the room from wall to wall; over their heads it is free.
  room: [{ ...LEFT, film: [0.645, 0.515, 0.765] }, { ...LEFT, words: [0.05, 0.18, 0.29, 'top'] }, RIGHT, { ...LEFT, words: [0.05, 0.5, 0.245, 'middle'], film: [0.635, 0.54, 0.79], on: [[-2.6, 3.6, -0.9], [2.6, 3.6, -0.9]], stalk: [14, 14] }],
  staff: [{ ...LEFT, film: [0.635, 0.54, 0.76], on: [-2.08, -1.05, -0.02].map((x) => [x, 3.02, -0.6]), stalk: [8, 8, 8] }, LEFT, RIGHT, { ...LEFT, on: [[1.1, 2.75, 0.3], [2.85, 2.75, 0.5]], stalk: [10, 10] }], // over the three ticks; over who says it, and who signs
  // The cot stands at the right: a smaller picture, further to the left.
  family: [COT, COT, { ...LEFT, film: [0.61, 0.52, 0.73] }, COT],
  // What is thrown away goes off to the left, what stays goes into the cabinet: there.
  // Philadelphia's two hospitals each have their ring of days. (Its first words on a long stalk: over the leaves that fly.)
  kept: [
    { ...RIGHT, on: [[-2.05, 2.75, 0], [2.85, 3.46, -0.55]], stalk: [18, 10] },
    { ...LEFT, ...after(0.55) },
    { ...LEFT, ...after(0.55), film: [0.645, 0.56, 0.76], on: [[-2.4, 2.66, 0], [1.28, 3.35, 0]], stalk: [62, 10] },
    { ...LEFT, ...after(0.55) },
  ],
  // Beside the parents, whose answer it is; and in Melbourne under the picture that is turned away from them.
  shown: [{ ...RIGHT, film: [0.33, 0.5, 0.77] }, { ...LEFT, ...after(0.9), film: [0.635, 0.43, 0.74] }, RIGHT, RIGHT], // (Vienna's parents sit nearest of all: higher, or they sit behind the signposts)
  // Leiden's three things take the whole floor, each with its own words before it (and those stay clear of the signposts).
  changed: [
    { ...after(-0.05), film: [0.5, 0.41, 0.8, 0.3], words: [0.05, 0.162, 0.32, 'top'], foot: [0.63, 0.162, 0.33], on: [-2.3, 0, 2.3].map((x) => [x * 0.95, 0, 2.2]) },
    { ...OVER, foot: [0.05, 0.785, 0.3] }, // (three things: what it rests on would come before the screens)
    { ...LEFT, ...after(-0.05), film: [0.66, 0.51, 0.75] },
    RIGHT,
  ],
};

/**
 * Upright there is less to see at the sides than the scenes were made for:
 * 7.6 units of the 8.7. Where something stands there that matters (the
 * whiteboard!), more: how wide, and how far the middle is moved, in units.
 */
const SIDES = {
  packet: [8.9, -0.05], moment: [8.1, -0.15], beside: [8.7, -0.25], offer: [8.3, -0.2],
  recorded: [8.2, 0.1], // (everybody at their post, from the counter to the monitor)
  desk: [8.9, -0.62], notes: [8.9, -0.62], peer: [9.4, -0.3],
  plan: [8.3, 0.35], wider: [8.5, 0], teach: [8.4, -0.3], units: [8.4, 0], fork: [8.75, 0], yours: [9.1, -0.35],
  'family:0': [8.1, -0.5], 'family:1': [8.1, -0.5], 'family:2': [8.1, -0.5], 'family:3': [9.1, -0.1], // (the cot; and who comes to ask)
  'kept:0': [7.9, 1], 'changed:0': [9.6, -0.35], 'firstlook:0': [8.3, -0.25], 'firstlook:3': [8.3, 0],
  'shown:0': [8.2, -0.25], 'firstlook:2': [9, -0.45], 'room:3': [8.2, -0.15],
};

/**
 * On the way the picture is all over the window, also where the words come: so upright they wait until it is as good as in its place.
 * `offer` is in the room one is in already; in `onfilm` it is there as soon as what they see has become a screen.
 */
const EARLY = { offer: -3, onfilm: -2.2 };
const waits = (scene, [words, turn] = [-0.6, 0.5]) => [Math.max(words, EARLY[scene] ?? -0.4), turn];

/** Upright the film is at the top and the words are under it, wide. */
function upright(scene, story, unit) {
  const [wide, aside] = SIDES[scene] || SIDES[`${scene}:${unit}`] || [7.6, 0];
  const [top, foot] = [story ? 64 : 122, Math.round(STAGE.h * (scene === 'yours' || scene === 'wider' ? 0.56 : story ? 0.6 : STAGE.phone ? 0.53 : 0.455))];
  const tall = Math.round(Math.min((STAGE.w / wide) * 5.6, (foot - top) * (story ? 1.04 : 1.1)));
  const spot = STAGE.phone ? { x: 52, y: foot + 34, w: STAGE.w - 104, hold: 'top' } : { x: 44, y: foot + 18, w: STAGE.w - 88, hold: 'top' }; // (phone.js)
  const at = waits(scene, (STORY[scene] || (STAGE.phone ? ANSWERS[scene][unit] : null))?.at);
  return { within: scene === 'rounds', film: { x: Math.round(STAGE.w / 2 + (aside * tall) / 5.6), y: Math.round((top + foot) / 2), tall }, words: spot, turn: null, foot: null, on: null, opens: scene === 'fork' ? nine(true) : STORY[scene]?.opens, at: STAGE.phone && scene !== 'moment' ? [Math.max(at[0], BREATH), Math.max(at[0], BREATH)] : at };
}

/** Where that asks for another: the picture ends at the words on the one side and at the glass on the other. */
const BESIDE = { 'kept:0': [8.9, 0.45], units: [9.5, -0.35] };
/** A phone on its side: the words down the side they are on anyway, the picture in what is left. */
function lying(scene, story, unit) {
  const [wide, aside] = BESIDE[scene] || BESIDE[`${scene}:${unit}`] || SIDES[scene] || SIDES[`${scene}:${unit}`] || [7.6, 0];
  const column = Math.round(Math.min(470, STAGE.w * (STAGE.w < LYING.tight ? 0.4 : 0.36)));
  const right = sideOf(scene, unit) === 'right';
  const [top, foot] = [story ? 20 : VIEW.top, story ? STAGE.h - ({ yours: 216, fork: 58 }[scene] || 20) : VIEW.bottom];
  const room = STAGE.w - column - 60;
  const tall = Math.round(Math.min((room / wide) * 5.6, (foot - top) * 1.06));
  const words = { x: right ? STAGE.w - column - 34 : 44, y: story ? 96 : VIEW.top + 12, w: scene === 'yours' ? 362 : column, hold: 'top' };
  const x = (right ? 0 : STAGE.w - room) + room / 2 + (aside * tall) / 5.6;
  return { film: { x: Math.round(x), y: Math.round((top + foot) / 2), tall }, words, turn: null, foot: null, on: null, opens: STORY[scene]?.opens, at: STORY[scene]?.at || [-0.6, 0.5] };
}

/** How far what is said at things side by side is apart: no label is wider than that, or three of them read as one line. */
const roomBetween = (on) => 0.92 * Math.min(...on.flatMap(([x, y], n) => on.slice(n + 1).filter((o) => Math.abs(o[1] - y) < 0.5).map((o) => Math.abs(o[0] - x))));

export function arrange(scene, unit = 0) {
  const story = !!STORY[scene];
  if (STAGE.upright) return upright(scene, story, unit);
  if (STAGE.lying) return lying(scene, story, unit);
  const a = STORY[scene] || ANSWERS[scene][unit];
  const px = ([x, y, w, hold = 'top']) => ({ x: Math.round(x * STAGE.w), y: Math.round(y * STAGE.h), w: Math.round(w * STAGE.w), hold });
  // `stays`: in a narrow window, where the picture is smaller, what stands on its floor stays where it was.
  const [x, y, share, stays = 0] = a.film;
  const tall = Math.min(share * STAGE.h, share * STAGE.w * 0.62);
  return {
    film: { x: Math.round(x * STAGE.w), y: Math.round(y * STAGE.h + stays * (share * STAGE.h - tall)), tall: Math.round(tall) },
    words: px(a.words),
    turn: a.turn ? px(a.turn) : null,
    foot: a.foot ? px(a.foot) : null,
    middle: !!a.middle,
    within: share > 0.9, // the picture is all round the words
    at: a.at || [-0.6, 0.5],
    on: a.on || null,
    room: a.on && !a.names ? roomBetween(a.on) * (tall / 5.6) : null,
    stalk: a.stalk,
    names: a.names,
    opens: a.opens,
  };
}
/** On which side of the picture they are there: 'left' or 'right', or neither (over it, or on both). */
export function sideOf(scene, unit = 0) {
  const { film, words, turn, middle } = STORY[scene] || ANSWERS[scene][unit];
  if (middle || turn) return null;
  return words[0] < film[0] ? 'left' : 'right';
}
export const ARRANGED = { story: Object.keys(STORY), questions: Object.keys(ANSWERS) };
/** The room on the stage the words may take: clear of the panel and of the route. */
export const roomFor = (story) => (story ? { top: 70, foot: STAGE.h - 30 } : { top: VIEW.top, foot: VIEW.bottom - 8 });

/**
 * What there is to see in a scene, for the small film: [left, top, right, foot] in units of the room, from the middle of its picture (a whole one is
 * 8.7 by 5.6). The owner, 2026-12-28: "The small story needs to aim the camera better so it's better in frame … mainly the vertical positioning that's off,
 * and indeed it varies per scene". So it is aimed at the people and the things, and not at the middle of the room: that is mostly floor and wall.
 * Measured (scripts/travelling-aim.mjs), without who only passes by; of the office only what stands before the window. A question: by the unit.
 */
export const AIM = {
  moment: [-3.4, -2.7, 3.9, 2.6],
  beside: [-4.3, -2.7, 4.5, 2.3],
  offer: [-3.2, 0.3, 3.8, 2.3],
  rounds: [-4.3, -2.4, 4.3, 2.6],
  onfilm: [-1.9, -1.9, 2, 2.2],
  desk: [-2.4, -1, 4.3, 2.4],
  notes: [-2.4, -1, 4.3, 2.4],
  peer: [-4.1, -1.5, 4.3, 2.5],
  plan: [-3.9, -2.2, 3.8, 2.5],
  together: [-2.8, -1.9, 2.6, 2.7],
  packet: [-3.6, -2.3, 3.1, 2.7],
  wider: [-4.7, -2.1, 4.7, 2.5],
  teach: [-3.2, -2, 4.3, 3.2],
  units: [-3.7, -1.9, 3.9, 1.8],
  fork: [-4.1, -2.5, 4.1, 2.5],
  yours: [-4, -2.5, 4.6, 2.7],
  recorded: [[-3.5, -3.9, 3.4, 2.7]],
  firstlook: [[-3.6, -1.6, 3.9, 2.2], [-2.8, -1.5, 2.3, 2.3], [-3.6, -1.2, 3.8, 2.1], [-4, -1.3, 4, 1.8]],
  room: [[-3.7, -2.8, 3.6, 2.1], [-5.2, -2.3, 5.2, 2], [-3.2, -2.5, 2.8, 2.1], [-3.6, -1.6, 3.9, 1.4]],
  staff: [[-3.1, -1.5, 3.5, 2], [-3.2, -1.2, 4, 1.8], [-4.2, -1.1, 3.4, 1.5], [-3.2, -1.2, 3.5, 1.8]],
  family: [[-3.2, -1.2, 4.1, 2], [-3.2, -1.2, 4.1, 2], [-3.2, -2.3, 4.1, 2], [-4.1, -1.1, 4.1, 1.8]],
  kept: [[-4.4, -1.5, 2.4, 2.3], [-1.7, -1.8, 4.3, 1.8], [-2.5, -1.3, 3.7, 1.9], [-3.7, -1, 3.2, 1.8]],
  shown: [[-2.9, -1.5, 3.8, 1.8], [-1.9, -2, 3, 2.6], [-3.5, -1.1, 2.9, 1.7], [-3.3, -1.8, 2.8, 2.4]],
  changed: [[-3.7, -1.8, 3.9, 1.9], [-3.3, -1.4, 3.3, 1.2], [-3.5, -1.8, 3.5, 2], [-4.9, -1.7, 2.9, 2.1]],
};
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const aimOf = (scene, unit) => {
  const aim = AIM[scene] || [-4.3, -2.7, 4.3, 2.7];
  return Array.isArray(aim[0]) ? aim[unit] || aim[0] : aim;
};
/**
 * Where the film and the page are in a window of `W` by `H`: `film` { x, y, tall } in px; `side` the width of the column beside the text, the same on every page (the owner, 2026-12-28: "you have a clean
 * slate to build the layout of your dreams"): the film at its top, down to `foot`, and under it where else it is about this (Column.jsx). A narrow window has the film above the page, `band` high; a window that
 * lies low (a phone on its side) has only room for the film beside it.
 * It is small there: the text is what one is reading, and the film says where in the story that is (the owner, 2026-12-27: "the story has to be smaller and its strook
 * has to take up less space, it's mainly cosmetic and a bookmark/index").
 */
export function besidePage(scene, unit, W, H) {
  const low = H < 480 && W > H * 1.4;
  const column = !low && W >= 760 && H >= 560;
  const side = low ? Math.round(clamp(W * 0.21, 190, 290)) : column ? Math.round(clamp(W * 0.27, 224, 340)) : 0;
  const alone = !side && !!STAGE.phone; // (on a phone the film stands there without words, as wide as the window, until one reads: then the paper goes over it)
  const band = side ? 0 : alone ? Math.round(clamp(H * 0.34, 170, 300)) : Math.round(clamp(H * 0.21, 124, 190));
  const foot = column ? COLUMN.top + Math.round(Math.min(side * 0.74, H * 0.27)) : 0;
  // What is free there, [left, top, right, foot]: between the words and the marks, or under the words (page.css).
  const edge = Math.max(20, W / 2 - 560);
  const free = alone ? [18, 14, W - 18, band - 18] : column
    ? [W - side + 12, COLUMN.top, W - 12, foot - 6]
    : low ? [W - side + 8, 96, W - 8, H - 72]
      : W > 620 ? [edge + Math.min(W * 0.38, 360) + 8, 10, W - edge - 172, band - 11] : [W * 0.47, 9, W - 9, band - 10];
  const [left, top, right, floor] = aimOf(scene, unit);
  const one = Math.min((free[2] - free[0]) / (right - left), (free[3] - free[1]) / (floor - top)); // px of a unit of the room
  // Room to spare beside it: that is mostly on the side of the words. Who comes or waits just outside of what is measured stood in them.
  const spare = free[2] - free[0] - (right - left) * one;
  return {
    side,
    band,
    foot,
    film: { x: free[0] + spare * (side || alone ? 0.5 : 0.85) - left * one, y: (free[1] + free[3] - (top + floor) * one) / 2, tall: one * 5.6 },
  };
}
const COLUMN = { top: 112 }; // px: the words over the film
