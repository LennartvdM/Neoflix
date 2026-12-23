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
 *   edge   [x, y, wide]             what nobody has said (questions only);
 *                                   without one it comes last, under the rest
 *   foot   the same                 what an answer rests on, when that is not
 *                                   under the words
 *   on     [[x, y, z], …]           for an answer in parts: the things in the
 *                                   scene itself that the parts are said at
 *                                   (`stalk`: how far a line runs down to it)
 *
 * Everything but `at` and `on` is a share of the stage. Node-safe.
 */
import { STAGE, VIEW } from './world.js';

// Beside the picture, on either side of it; and over it.
const LEFT = { film: [0.635, 0.51, 0.79], words: [0.05, 0.5, 0.275, 'middle'], edge: [0.775, 0.175, 0.19] };
const RIGHT = { film: [0.375, 0.51, 0.79], words: [0.685, 0.46, 0.275, 'middle'], edge: [0.05, 0.175, 0.19] };
const OVER = { film: [0.5, 0.635, 0.7], words: [0.24, 0.17, 0.52, 'top'], middle: true, foot: [0.05, 0.175, 0.17], edge: [0.8, 0.175, 0.17] };

const STORY = {
  // What is in the head on the one side; who cannot see it on the other.
  moment: { film: [0.5, 0.49, 0.9], words: [0.05, 0.32, 0.235, 'middle'], turn: [0.79, 0.3, 0.17, 'middle'], at: [0, 1.6] },
  // The answer to the wish waits until what was said has come over, blurred.
  beside: { film: [0.635, 0.52, 0.76], words: [0.05, 0.345, 0.25, 'middle'], at: [-0.6, 3.2] },
  // What is asked is asked with the thing held out.
  offer: { film: [0.635, 0.52, 0.76], words: [0.05, 0.4, 0.25, 'middle'], at: [-3, 0.3] },
  // In the corridors the floor is the one quiet thing.
  rounds: { film: [0.5, 0.5, 0.93], words: [0.05, 0.92, 0.36, 'bottom'], at: [-0.6, 1.2] },
  // Said while you see it being done; and then it is up there, out of the head.
  onfilm: { film: [0.6, 0.5, 0.88], words: [0.05, 0.4, 0.27, 'middle'], at: [-5.2, 0] },
  desk: { film: [0.655, 0.51, 0.76], words: [0.045, 0.42, 0.25, 'middle'], at: [-1, 1.4] },
  notes: { film: [0.655, 0.51, 0.76], words: [0.045, 0.42, 0.25, 'middle'], at: [-1, 1.6] },
  peer: { film: [0.655, 0.51, 0.76], words: [0.045, 0.42, 0.25, 'middle'], at: [-1, 2.6] },
  plan: { film: [0.645, 0.51, 0.76], words: [0.045, 0.42, 0.25, 'middle'], at: [-1.4, 1.2] },
  together: { film: [0.645, 0.51, 0.76], words: [0.045, 0.42, 0.25, 'middle'], at: [-1.6, 3.8] },
  packet: { film: [0.645, 0.52, 0.76], words: [0.045, 0.42, 0.25, 'middle'], at: [-1, 2.4], on: [[-3.45, 2.0, -2.3], [0, 4.75, -3.2], [3.2, 2.8, -1.8]], stalk: [10, 10, 10] },
  wider: { film: [0.645, 0.5, 0.76], words: [0.045, 0.42, 0.25, 'middle'], at: [-1.2, 1.6], on: [[-3.05, 3.01, -0.9], [0, 3.01, -0.95], [3.05, 3.01, -0.9]], stalk: [10, 10, 10], opens: [[-3.05, 0.36, -0.5, 2.5, 2.35], [0, 0.36, -0.5, 3.2, 2.35], [3.05, 0.36, -0.5, 2.5, 2.35]] },
  teach: { film: [0.645, 0.51, 0.78], words: [0.045, 0.42, 0.25, 'middle'], at: [-1.2, 2.2] },
  units: { film: [0.645, 0.5, 0.78], words: [0.045, 0.42, 0.25, 'middle'], at: [-1.2, 2] },
  // The questions they will meet are laid along the foot (world.js, laidOut).
  yours: { film: [0.645, 0.4, 0.66], words: [0.045, 0.4, 0.26, 'middle'], at: [-0.6, 1.4] },
};
const ANSWERS = {
  // One room for all four; only its cameras are others. So nothing moves aside.
  recorded: [0, 1, 2, 3].map(() => ({ ...LEFT, film: [0.625, 0.51, 0.79], edge: [0.808, 0.175, 0.162] })),
  family: [RIGHT, RIGHT, LEFT, RIGHT],
  staff: [{ ...LEFT, film: [0.635, 0.54, 0.76], on: [-2.08, -1.05, -0.02].map((x) => [x, 3.02, -0.6]), stalk: [8, 8, 8] }, LEFT, RIGHT, { ...LEFT, edge: [0.05, 0.175, 0.19], on: [[1.1, 2.75, 0.3], [2.85, 2.75, 0.5]], stalk: [10, 10] }], // over the three ticks; over who says it, and who signs
  // Beside the parents, whose answer it is; and in Melbourne under the picture that is turned away from them.
  shown: [{ ...RIGHT, film: [0.345, 0.5, 0.77] }, LEFT, RIGHT, RIGHT],
  // What is thrown away goes off to the left, what stays goes into the cabinet: there.
  // Philadelphia's two hospitals each have their ring of days.
  kept: [
    { ...RIGHT, edge: [0.685, 0.175, 0.24], on: [[-2.05, 2.75, 0], [2.85, 3.05, -0.55]], stalk: [18, 18] },
    LEFT,
    { ...LEFT, film: [0.645, 0.56, 0.76], edge: [0.05, 0.175, 0.19], on: [[-2.05, 2.62, 0], [1.28, 3.35, 0]], stalk: [10, 10] },
    OVER,
  ],
  firstlook: [LEFT, RIGHT, OVER, LEFT],
  // In Vienna they fill the room from wall to wall; over their heads it is free.
  room: [LEFT, { ...LEFT, words: [0.05, 0.18, 0.29, 'top'] }, RIGHT, { ...LEFT, film: [0.635, 0.54, 0.79], edge: null, on: [[-2.6, 3.6, -0.9], [2.6, 3.6, -0.9]], stalk: [14, 14] }],
  // Leiden's three things take the whole floor, each with its own words before it.
  changed: [
    { film: [0.5, 0.46, 0.72], words: [0.05, 0.18, 0.3, 'top'], foot: [0.725, 0.18, 0.235], on: [-2.3, 0, 2.3].map((x) => [x * 0.95, 0, 1.85]) },
    OVER,
    LEFT,
    RIGHT,
  ],
};

/**
 * Upright there is less to see at the sides than the scenes were made for:
 * 7.6 units of the 8.7. Where something stands there that matters (the
 * whiteboard!), more: how wide, and how far the middle is moved, in units.
 */
const SIDES = {
  moment: [8.1, -0.15], beside: [8.7, -0.25], offer: [8.3, -0.2],
  recorded: [6.5, -0.1],
  desk: [8.9, -0.62], notes: [8.9, -0.62], peer: [9.4, -0.3],
  plan: [8.3, 0.35], wider: [8.5, 0], teach: [8.4, -0.3], units: [8.4, 0], yours: [8.4, -0.2],
  'changed:0': [9.6, -0.35], 'firstlook:3': [8.3, 0],
  'shown:0': [8.2, -0.25], 'firstlook:2': [9, -0.45], 'room:3': [8.2, -0.15],
};

/** Upright the film is at the top and the words are under it, wide. */
function upright(scene, story, unit) {
  const [wide, aside] = SIDES[scene] || SIDES[`${scene}:${unit}`] || [7.6, 0];
  const [top, foot] = [story ? 64 : 122, Math.round(STAGE.h * (scene === 'yours' ? 0.46 : story ? 0.6 : 0.455))];
  const tall = Math.round(Math.min((STAGE.w / wide) * 5.6, (foot - top) * (story ? 1.04 : 1.1)));
  const spot = { x: 44, y: foot + 18, w: STAGE.w - 88, hold: 'top' };
  return { film: { x: Math.round(STAGE.w / 2 + (aside * tall) / 5.6), y: Math.round((top + foot) / 2), tall }, words: spot, turn: null, foot: null, edge: null, on: null, opens: STORY[scene]?.opens, at: STORY[scene]?.at || [-0.6, 0.5] };
}

export function arrange(scene, unit = 0) {
  const story = !!STORY[scene];
  if (STAGE.upright) return upright(scene, story, unit);
  const a = STORY[scene] || ANSWERS[scene][unit];
  const px = ([x, y, w, hold = 'top']) => ({ x: Math.round(x * STAGE.w), y: Math.round(y * STAGE.h), w: Math.round(w * STAGE.w), hold });
  const [x, y, tall] = a.film;
  return {
    film: { x: Math.round(x * STAGE.w), y: Math.round(y * STAGE.h), tall: Math.round(tall * Math.min(STAGE.h, STAGE.w * 0.62)) },
    words: px(a.words),
    turn: a.turn ? px(a.turn) : null,
    edge: a.edge ? px(a.edge) : null,
    foot: a.foot ? px(a.foot) : null,
    middle: !!a.middle,
    at: a.at || [-0.6, 0.5],
    on: a.on || null,
    stalk: a.stalk,
    opens: a.opens,
  };
}
export const ARRANGED = { story: Object.keys(STORY), questions: Object.keys(ANSWERS) };
/** The room on the stage the words may take: clear of the panel and of the route. */
export const roomFor = (story) => (story ? { top: 70, foot: STAGE.h - 30 } : { top: VIEW.top, foot: VIEW.bottom - 8 });
