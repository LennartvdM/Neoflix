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
  offer: { film: [0.635, 0.52, 0.76], words: [0.05, 0.4, 0.25, 'middle'], at: [-3, 0.3] },
  // In the corridors the floor is the one quiet thing.
  rounds: { film: [0.5, 0.5, 0.93], words: [0.05, 0.92, 0.36, 'bottom'], at: [0.6, 1.6] }, // (first it turns off a wall full of doors)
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
  yours: { film: [0.645, 0.4, 0.66], words: [0.045, 0.4, 0.26, 'middle'], at: [-0.6, 1.4] },
};
// To the left whoever brought the recording goes off (film/brings.js); the words come where they went.
const after = (s) => ({ at: [s, s + 1.1] });
const ANSWERS = {
  // One room for all four; only its cameras are others. So nothing moves aside.
  // (Philadelphia's goes down into its lens at once, past where the words are: they wait for it.)
  recorded: [0, 1, 2, 3].map((unit) => ({ ...LEFT, film: [0.63, 0.51, 0.79], ...(unit === 2 ? after(0.4) : null) })),
  firstlook: [{ ...LEFT, ...after(0.2) }, RIGHT, OVER, { ...LEFT, ...after(0.2) }],
  // In Vienna they fill the room from wall to wall; over their heads it is free.
  room: [{ ...LEFT, film: [0.645, 0.515, 0.765] }, { ...LEFT, words: [0.05, 0.18, 0.29, 'top'] }, RIGHT, { ...LEFT, film: [0.635, 0.54, 0.79], on: [[-2.6, 3.6, -0.9], [2.6, 3.6, -0.9]], stalk: [14, 14] }],
  staff: [{ ...LEFT, film: [0.635, 0.54, 0.76], on: [-2.08, -1.05, -0.02].map((x) => [x, 3.02, -0.6]), stalk: [8, 8, 8] }, LEFT, RIGHT, { ...LEFT, on: [[1.1, 2.75, 0.3], [2.85, 2.75, 0.5]], stalk: [10, 10] }], // over the three ticks; over who says it, and who signs
  // The cot stands at the right: a smaller picture, further to the left.
  family: [COT, COT, { ...LEFT, film: [0.61, 0.52, 0.73] }, COT],
  // What is thrown away goes off to the left, what stays goes into the cabinet: there.
  // Philadelphia's two hospitals each have their ring of days. (Its first words on a long stalk: over the leaves that fly.)
  kept: [
    { ...RIGHT, on: [[-2.05, 2.75, 0], [2.85, 3.46, -0.55]], stalk: [18, 10] },
    { ...LEFT, ...after(0.55) },
    { ...LEFT, ...after(0.55), film: [0.645, 0.56, 0.76], on: [[-2.4, 2.66, 0], [1.28, 3.35, 0]], stalk: [62, 10] },
    OVER,
  ],
  // Beside the parents, whose answer it is; and in Melbourne under the picture that is turned away from them.
  shown: [{ ...RIGHT, film: [0.33, 0.5, 0.77] }, { ...LEFT, ...after(0.9) }, RIGHT, RIGHT],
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
  const [top, foot] = [story ? 64 : 122, Math.round(STAGE.h * (scene === 'yours' || scene === 'wider' ? 0.56 : story ? 0.6 : 0.455))];
  const tall = Math.round(Math.min((STAGE.w / wide) * 5.6, (foot - top) * (story ? 1.04 : 1.1)));
  const spot = { x: 44, y: foot + 18, w: STAGE.w - 88, hold: 'top' };
  return { within: scene === 'rounds', film: { x: Math.round(STAGE.w / 2 + (aside * tall) / 5.6), y: Math.round((top + foot) / 2), tall }, words: spot, turn: null, foot: null, on: null, opens: scene === 'fork' ? nine(true) : STORY[scene]?.opens, at: waits(scene, STORY[scene]?.at) };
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
 * While a page is open the film stands above it as a band, or beside it as a column (the owner, 2026-12-27: "maybe some scenes need more vertical
 * space and then the text block moves to the side"). These are the ones that are higher than wide: by the scene, how much of the room has to be in
 * it from side to side (`wide`, in units of the room; a whole frame is 8.7), and where the middle of that is (`x`).
 */
export const COLUMN = {
  offer: { wide: 5.6, x: -0.5 },
  together: { wide: 6, x: 0 },
  packet: { wide: 7, x: 0 },
  recorded: { wide: 6.8, x: 0 },
  room: { wide: 6.6, x: 0 },
  changed: { wide: 5.2, x: 0 },
};
/**
 * Where the film and the page are in a window of `W` by `H`: `film` { x, y, tall } in px, `band` its height above the page, or `side` its width beside it.
 * A window that lies low (a phone on its side) has only room beside.
 * It is small there: the text is what one is reading, and the film says where in the story that is (the owner, 2026-12-27: "the story has to be smaller and its strook
 * has to take up less space, it's mainly cosmetic and a bookmark/index"). So a column shows less of the room to its sides than a whole picture would.
 */
export function besidePage(scene, W, H) {
  const low = H < 480 && W > H * 1.4;
  const of = COLUMN[scene];
  if (low || (of && W >= 820)) {
    const { wide, x } = of || { wide: 8, x: 0 };
    const side = Math.round(Math.max(190, Math.min(290, W * 0.21)));
    const tall = Math.min((side / (wide * 0.74)) * 5.6, H * 0.86);
    return { side, band: 0, film: { x: W - side / 2 - (x * tall) / 5.6, y: H * (low ? 0.52 : 0.57), tall }, middle: W - side / 2 };
  }
  const band = Math.round(Math.max(124, Math.min(190, H * 0.21)));
  const x = W > 860 ? Math.min(W - band * 0.8, W / 2 + 190) : W * 0.72; // (beside what it says there)
  return { side: 0, band, film: { x, y: band / 2 + 8, tall: Math.min(band * 0.98, W / 1.3) }, middle: x };
}
