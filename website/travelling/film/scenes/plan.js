/**
 * On the calendar: "Nobody is waiting for it. So find a time that suits
 * everyone."
 *
 * (The owner, 2026-12-22: "But he doesn't have a group of fans waiting with
 * bated breath for him to show his findings. He first has to schedule a
 * meeting"; and: "it's fun to see these simple characters do sophisticated
 * pixar manouvres".)
 *
 * JOURNEY. Out of the chair; the screen is heavier than they thought; once
 * more, and up it goes, over their head, notes and all, and out. And where
 * they come they plant their feet and hold it up high: here it is! Four
 * empty stools. They look left; they look right; they look at us. They put
 * it down.
 * PLACE. A calendar on wheels: a column for every day, a row for everyone
 * who should be there, and it is full. They pull the session out of the
 * screen, a small thing, and go along the days with it: they shove the frame
 * on, and whoever cannot make it shakes their head. This day not; this one
 * not; this one not. And here only one is taken. The session goes on their
 * own head for a moment, for that takes two hands: they tug, it holds, they
 * tug, and out it comes, and the session flies. One thing to the next day,
 * a few quick steps, and they catch it. Then it goes in at the foot of the
 * free column, and up, with all of them: from their knees to their toes and
 * off the floor, past one row after the other, and everyone it passes nods.
 * AND ON IT GOES. It is not today. They fill the time: see `lives`. Mostly with
 * other people's days (the owner, 2026-12-28: "he should start negotiating with
 * the Jira board as an idle … moving other people's schedules and they start
 * objecting, shaking their head, various permutations that almost work but don't
 * work out. Not that it matters because he already set a date that worked"):
 * see `TALKS`.
 */
import { STAGE } from '../../world.js';
import * as THREE from 'three';
import { gives as gives_ } from '../notice.js';
import { leads } from '../pointing.js';
import { ROOMS } from '../operator.js';
import { HEAD, INK, ball, capGeometry, clamp, clay, ease, grow, mesh, mix, onBody, pill, rim, seg, slab, span, thread, v3 } from '../kit.js';
import { tieOf } from '../ties.js';
import { grasp, hold, poses, wide } from '../acting.js';
import { BOX, path } from '../hero.js';
import { headcam } from '../headcam.js';
import { blend, grips, overhead, placed, strides } from '../carry.js';
import { LONG } from '../building.js';
import { AGAIN, broll } from '../broll.js';
import { MONITOR, SEAT, office } from '../office.js';
import { thinker } from '../thinker.js';
import { STOOL, TEAM, seatFor } from '../meeting.js';
import { glances, settles } from '../improv.js';
import { colleague, enters, leaves } from './peer.js';
import { stands } from './idle.js';
import { repertoire } from './repertoire.js';

const SEEN = { x: 0.1, y: 2.6, z: 11.9, tx: 0, ty: 1.85, tz: 0 };
const WAITS = 1.5; // the building stands still until they have it
const LIFT = [1.12, 1.62];
const WALK = [1.6, 5.3];
const DOWN = [7.46, 7.92];
const JOURNEY = 8.0;
/** Where they put it down, how large it is there, and where they stand then: `together` goes on from here. */
const TAKES = 0.6; // seconds in which he is taken over from where he was
const LEAP = 1.9; // how high he goes over the table, going back
export const LEFT_AT = { x: -2.62, y: (BOX.h * 0.62) / 2 + 0.03, z: 0.35, rx: 0, ry: 0.22, rz: 0, s: 0.62 };
export const PLANNER = { x: -1.2, z: 0.75, turn: 2.35 };

// ── the calendar ──
const BOARD = { x: 1.05, y: 2.5, z: -0.55, w: 4.9, h: 2.9, turn: -0.12 };
const [DAYS, ROWS] = [5, TEAM.length];
const CELL = { w: 0.78, h: 0.44 };
const column = (day) => -1.32 + day * (CELL.w + 0.06);
const cell = (day, row, o = v3()) => o.set(column(day), 0.72 - row * (CELL.h + 0.05), 0.075);
/** Who is taken, and when: `day`s for every row. On the fourth only one is, and that can be moved to the fifth. */
const BUSY = [[0, 2], [1, 2, 4], [0, 1], [1, 3], [0, 2, 4]];
const FREE = 3;
const MOVED = 3; // the row
/** The session: low, as one brings it, and as high as everyone's rows together. */
const LOW = CELL.h - 0.06;
const HIGH = ROWS * (CELL.h + 0.05) - 0.06;
const FOOT = cell(0, ROWS - 1).y - LOW / 2;
/** Four empty stools. */
const STOOLS = [[-0.05, 1.72], [0.95, 1.95], [1.95, 1.9], [2.87, 1.58]];

// ── the way there, in seconds from setting off ──
const { out: quick, in: falls, io, sine } = ease;
const [TOOK, STOOD, PUT] = [{ x: MONITOR.x, z: -0.35 }, { x: -1.1, z: 0.55 }, { x: -2.45, z: -0.27 }];
const comes = poses([
  [0, { x: SEAT.x, y: SEAT.y, z: SEAT.z, turn: SEAT.turn, tall: 1, lean: 0.06, roll: 0, look: 0, down: 0.05, high: 0, tips: 0 }],
  // Out of the chair.
  [0.1, { tall: 0.84, lean: 0.4 }], [0.28, { tall: 1.14, y: 0.5, lean: 0.2 }, quick], [0.5, { ...TOOK, y: 0, turn: Math.PI, tall: 1.05 }], [0.58, { tall: 0.82, lean: 0.3 }, quick], [0.7, { tall: 0.98 }],
  // Hup. No.
  [0.76, { lean: 0.4, high: 0 }], [0.9, { tall: 1.09, lean: -0.3, high: 0.07 }, quick], [1.0, { tall: 0.93, lean: 0.2, high: 0 }, falls],
  // And now with all of it.
  [LIFT[0], { tall: 0.76, lean: 0.45, down: 0.2 }], [1.42, { tall: 1.17, lean: -0.35, down: -0.2 }, quick], [LIFT[1], { tall: 1.12, tips: 0, roll: 0, ...TOOK, turn: Math.PI }],
  [1.76, { tall: 0.88 }], [1.86, { tips: 0.085, roll: -0.05 }], [1.95, { tall: 1.04, lean: 0.05, down: 0.02 }], [2.15, { tips: -0.05, roll: 0.03, tall: 1 }], [2.45, { tips: 0, roll: 0 }],
  [2.3, { turn: Math.PI / 2 }], [2.1, { x: -0.3, z: 1.3 }], [2.6, { x: STOOD.x, z: 1.35, lean: 0.14 }], [3.4, { ...STOOD }], // (round the front of the chair, that comes by)
  // In they come. Here it is!
  [4.95, { turn: Math.PI / 2, lean: 0.14, tall: 1 }], [5.35, { turn: 0, lean: 0.05 }], [5.42, { high: 0 }], [5.56, { tall: 0.8, lean: 0.25, high: -0.2 }], [5.8, { tall: 1.15, lean: -0.3, high: 0.3, down: -0.1 }, quick],
  [5.92, { tips: 0 }], [6.02, { tips: 0.045 }], [6.14, { tips: -0.045 }], [6.26, { tips: 0 }],
  // …
  [6.3, { look: 0, tall: 1.14, lean: -0.3, high: 0.28 }], [6.46, { look: -0.95, down: 0.05 }, io], [6.6, { look: -0.95 }], [6.82, { look: 0.95, tall: 1.09 }, io], [6.96, { look: 0.95, high: 0.2, lean: -0.15 }], [7.1, { look: 0 }, io],
  [7.28, { tall: 0.92, lean: 0.05, high: -0.02, down: 0.08, ...STOOD, look: 0, turn: 0 }],
  [DOWN[0], { ...PUT, tall: 1, high: 0 }, io], [DOWN[1], { tall: 0.8, lean: 0.35, down: 0.25 }, falls], [JOURNEY, { tall: 0.86 }],
]);

// ── and there, in seconds from arriving ──
/** On the floor before the calendar: `a` along it, `b` off it. */
const [CO, SI] = [Math.cos(BOARD.turn), Math.sin(BOARD.turn)];
const before = (a, b) => ({ x: BOARD.x + a * CO + b * SI, z: BOARD.z - a * SI + b * CO });
const P = { x: PLANNER.x, z: PLANNER.z };
const pushes = (day, back = 0) => before(column(day) - 0.8 - back, 0.64);
const POP = 1.4; // out of the screen
const PUSHED = [[3.42, 3.8], [4.62, 4.98], [5.82, 6.26]];
const days = poses([[PUSHED[0][0], { day: 0 }], [PUSHED[0][1], { day: 1 }, io], [PUSHED[1][0], { day: 1 }], [PUSHED[1][1], { day: 2 }, io], [PUSHED[2][0], { day: 2 }], [PUSHED[2][1], { day: 3.1 }, sine], [6.48, { day: FREE }]]);
const [HAT, LOOSE, SLAP, CATCH, IN] = [8.12, 9.5, 10.36, 10.96, 12.12];
/** How far the thing that is in the way gives. */
const gives = poses([[8.6, { out: 0 }], [8.78, { out: 0.09 }, quick], [8.9, { out: 0 }], [9.0, { out: 0 }], [9.2, { out: 0.13 }, quick], [9.3, { out: 0.04 }], [LOOSE, { out: 0.2 }, falls]]);
const CAUGHT = [-0.36, 1.5, 0.24];
const nodAt = (t, s) => span(t, s, s + 0.18, s + 0.22, s + 0.44);
const HEADS = [[0, 0], [0.4, 0], [-0.45, 0], [0.1, 0.35], [0.05, -0.3]];
const LEAVES = 13.04; // their hands leave it, and it goes on by itself
const highs = poses([[12.36, { h: LOW }], [12.76, { h: 0.8 }, falls], [LEAVES, { h: 1.5 }, (k) => k], [13.5, { h: HIGH + 0.09 }, quick], [13.72, { h: HIGH }]]);
/** When it passes whose row: from the lowest up. */
const PASSES = [13.3, 13.12, 12.96, 12.74, IN + 0.05];
const DONE = 17.4;
const AGREED = 11.55; // its thumb goes up 2.5 seconds on, when the last of them has nodded (PASSES, 14.12)
const SHUT = 4.31; // turned to the screen
const [CAL, FLAT_ON] = [2.2, 2.75]; // to the calendar: so that we see something of them; and straight
const acts = poses([
  [0, { ...PUT, y: 0, turn: 0, tall: 0.86, lean: 0.35, roll: 0, look: 0, down: 0.25 }],
  [0.2, { tall: 1.05, lean: -0.1, down: 0 }, quick], [0.3, { ...PUT, tall: 1, turn: 0 }], [0.45, { turn: 1.45 }], [0.66, { x: -1.08, z: -0.08, lean: 0.1, turn: 1.6 }, sine], [0.94, { ...P, turn: SHUT, lean: 0.1 }, sine],
  // They get it out of there.
  [1.06, { lean: 0.8, tall: 0.94, down: 0.25 }], [1.26, { lean: -0.5, tall: 1.05, ...P }], [1.32, { lean: -0.5 }], [POP, { lean: -1.0, tall: 1.12, x: P.x + 0.1 }, quick], [1.56, { tall: 0.95, lean: 0 }], [1.7, { ...P, tall: 1, down: 0.1 }], [1.42, { turn: SHUT }], [1.68, { turn: 5.3 }, io],
  [2.0, { turn: 5.3, down: 0.1 }], [2.35, { turn: CAL, down: -0.5, lean: -0.1 }, io], [2.6, { ...pushes(0) }, io],
  // Not this day.
  [3.0, { look: 0 }], [3.08, { look: -0.35, down: -0.3 }], [3.2, { look: 0.3 }], [3.28, { look: 0, turn: CAL, lean: -0.1, tall: 1, down: -0.2 }],
  [3.36, { tall: 0.9, lean: -0.35, turn: 1.95 }], [PUSHED[0][0], { lean: 0.5 }, falls], [3.6, { lean: 1.05, tall: 0.95 }], [3.84, { lean: 1.0, turn: 1.95 }], [4.0, { lean: -0.05, tall: 1.04, turn: CAL, down: -0.5 }],
  // Nor this one.
  [4.26, { look: 0 }], [4.34, { look: -0.35, down: -0.3 }], [4.44, { look: 0.3 }], [4.5, { look: 0, turn: CAL, lean: -0.05, tall: 1.02, down: -0.2 }],
  [4.56, { tall: 0.88, lean: -0.4, turn: 1.95 }], [PUSHED[1][0], { lean: 0.5 }, falls], [4.8, { lean: 1.15, tall: 0.94 }], [5.0, { lean: 1.05, turn: 1.95 }], [5.14, { lean: -0.05, tall: 1.03, turn: CAL, down: -0.5 }],
  // Nor this.
  [5.42, { look: 0, tall: 1, down: -0.5, lean: -0.05 }], [5.54, { tall: 0.92, down: 0.1, lean: 0.1, turn: CAL }],
  [5.72, { tall: 0.8, lean: -0.5, turn: 1.85, down: 0 }], [PUSHED[2][0], { lean: 0.6 }, falls], [6.0, { lean: 1.45, tall: 0.96 }], [6.26, { lean: 1.3, turn: 1.85 }], [6.48, { lean: -0.2, tall: 1.05, turn: CAL, down: -0.5 }],
  // Here! Oh.
  [6.6, { tall: 0.94 }], [6.74, { tall: 1.16, lean: -0.3 }, quick], [7.0, { tall: 1.14, down: -0.5 }], [7.36, { tall: 0.95, lean: 0, down: -0.35, roll: 0 }], [7.55, { roll: 0.16 }], [7.86, { roll: 0.16, tall: 0.95, turn: CAL, ...pushes(FREE) }],
  // It takes two hands. That goes here for now.
  [8.0, { roll: 0, down: 0.05, tall: 0.97 }], [HAT + 0.06, { tall: 0.92, down: 0 }, quick], [8.24, { tall: 1 }],
  [8.5, { ...before(column(FREE), 0.72), turn: FLAT_ON, tall: 1.12, y: 0.06, lean: 0.35 }, io], [8.6, { lean: 0.3 }],
  // It holds. It still does. And then it does not.
  [8.78, { lean: -0.55, tall: 1.08 }, quick], [8.92, { lean: 0.35, tall: 1.12 }], [9.0, { lean: 0.35 }], [9.2, { lean: -0.8, tall: 1.05, y: 0.06 }, quick], [9.3, { lean: -0.2, tall: 1.12 }], [9.38, { ...before(column(FREE), 0.72), lean: 0.1 }],
  [LOOSE, { lean: -0.9, tall: 1.05, y: 0.06 }, falls], [9.68, { ...before(column(FREE) + 0.06, 1.3), y: 0.14, tall: 1.18, lean: -1.1 }, quick], [9.82, { y: 0, tall: 0.8, lean: -0.3 }, falls], [9.94, { tall: 1, ...before(column(FREE) + 0.06, 1.3), turn: FLAT_ON }],
  // To the next day with it.
  [10.24, { ...before(column(FREE + 1) - 0.08, 0.86), tall: 0.95, y: 0.02, lean: -0.5 }, io], [SLAP, { ...before(column(FREE + 1) - 0.08, 0.72), lean: 0.65, tall: 1.12, y: 0.08 }, falls], [10.46, { tall: 0.86, y: 0, down: 0 }, quick], [10.56, { tall: 1, lean: 0, turn: FLAT_ON, look: 0 }],
  // And where is …?
  [10.68, { down: -0.65, look: -0.4, ...before(column(FREE + 1) - 0.08, 0.72), turn: FLAT_ON }, quick], [10.9, { ...before(column(FREE) + 0.12, 0.98), turn: 1.3, look: 0, tall: 1.06, lean: -0.1 }, io], [CATCH, { tall: 1.12, y: 0.06, turn: 1.3 }], [CATCH + 0.12, { tall: 0.82, y: 0, down: 0.05, lean: 0.15 }, quick],
  // As if they do that every day.
  [11.26, { tall: 1.06, turn: 0.8, look: -0.75, lean: -0.1 }, io], [11.62, { tall: 1.05, turn: 0.8, look: -0.75, lean: -0.1, ...before(column(FREE) + 0.12, 0.98) }],
  // In it goes, at the foot; and up.
  [11.9, { ...before(column(FREE), 0.72), turn: FLAT_ON, look: 0, tall: 1.02, lean: -0.4, down: 0 }, io], [IN, { lean: 0.6, tall: 0.86, down: -0.1 }, falls], [12.36, { tall: 0.72, lean: 0.4, down: -0.35, y: 0 }],
  [12.76, { tall: 1.14, lean: 0.15, y: 0.06 }, falls], [LEAVES, { y: 0.6, tall: 1.24, down: -0.4 }, (k) => k], [13.2, { y: 0.68, tall: 1.16, lean: 0 }, quick], [13.46, { y: 0, tall: 1.1 }, falls], [13.56, { tall: 0.74, down: -0.5 }, quick], [13.8, { tall: 1.06 }], [13.95, { tall: 0.94, turn: FLAT_ON }],
  // It suits everyone.
  [14.12, { tall: 1.14, lean: -0.3, turn: 2.0 }, quick], [14.5, { tall: 1.1, lean: -0.3, turn: 2.0, down: -0.5, ...before(column(FREE), 0.72) }],
  [14.7, { tall: 0.97, lean: 0.1, down: 0, turn: 3.4 }, io], [14.9, { turn: 4.6 }], [15.95, { ...P, turn: 4.45, lean: 0.1, tall: 1 }, sine],
  // And you too, for a moment.
  [16.2, { turn: 5.3, look: 0.75, tall: 1.03, lean: 0 }, io], [16.75, { turn: 5.3, look: 0.75 }], [17.0, { look: 0, tall: 1 }], [DONE, { turn: PLANNER.turn, down: -0.5, look: -0.38, lean: 0.2 }, io],
]);
/** Steps of someone in a hurry: from, to. */
const WALKS = [[0.32, 0.92], [2.34, 2.6], [8.24, 8.5], [10.66, 10.9], [11.64, 11.9], [14.72, 15.92]];

// ── what if … ──
/**
 * To clear a day that is no use to them any more. What is taken goes from the one day to the other along its own row; and whoever's
 * it is nods (`yes`), or shakes their head, and then it springs back by itself. `holds`: they keep a hand on it, and ask once more.
 * `all`: before the session itself. Nobody, of course. The last one never works, and then what the others gave is taken back as well.
 */
const TALKS = {
  negotiates: [{ row: 3, from: 1, to: 2, yes: true }, { row: 2, from: 1, to: 2, yes: true }, { row: 1, from: 1, to: 0 }, { row: 1, from: 1, to: 0, holds: true }],
  swaps: [{ row: 4, from: 0, to: 1, yes: true }, { row: 2, from: 0, to: 2 }, { row: 2, from: 0, to: 2, holds: true }],
  haggles: [{ row: 4, from: 4, to: 1, yes: true }, { row: 3, from: 4, to: FREE, all: true, holds: true }],
};
const SPRINGS = 0.34; // seconds in which one is back
const springy = (k, far) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 - (1 - k) ** 2 * (k < 0.21 ? Math.cos(k * 7.5) : Math.cos(k * 7.5) / far)); // (past its place by as much, from however far it comes)
for (const talk of Object.values(TALKS)) {
  let t = 0.1;
  for (const m of talk) {
    const far = Math.abs(m.to - m.from);
    m.high = m.row < 2; // out of reach: with a jump
    m.comes = t;
    m.takes = t + 0.95; // a hand on it
    m.goes = m.takes + (m.high ? 0.3 : 0.2);
    m.there = m.goes + (m.high ? 0.3 : 0.26 + 0.24 * far);
    m.asks = m.there + 0.3;
    m.lets = m.holds ? m.asks + 1.5 : m.there + 0.1;
    m.back = m.yes ? Infinity : m.asks + (m.holds ? 1.55 : 0.85);
    t = m.yes ? m.asks + 0.75 : m.back + SPRINGS + 0.25;
  }
  // One after the other they take it back.
  talk.filter((m) => m.yes).reverse().forEach((m) => { m.back = t; t += 0.45; });
  talk.ends = t + 0.3;
  talk.lasts = talk.ends + 3.4;
}
/** Where on its row it is at second `k`: 0 as it was, 1 on the other day; and how far off the board. */
const shifted = (m, k) => {
  const along = ease[m.high ? 'out' : 'io'](clamp((k - m.goes) / (m.there - m.goes)));
  const back = springy((k - m.back) / SPRINGS, Math.abs(m.to - m.from));
  const tugs = m.holds ? 0.04 * Math.sin((k - m.asks) * 6) * span(k, m.asks + 0.35, m.asks + 0.6, m.lets - 0.2, m.lets) : 0;
  return { at: along * (1 - back) + tugs, off: 0.13 * Math.max(span(k, m.goes - 0.1, m.goes, m.there - 0.05, m.there + 0.1), span(k, m.back - 0.01, m.back + 0.06, m.back + 0.2, m.back + SPRINGS)) + (m.all ? 0.1 * seg(k, m.goes, m.there) * (1 - seg(k, m.back + 0.1, m.back + SPRINGS)) : 0) };
};
/** Beside what they push, on the side it comes from. */
const besides = (m, day) => before(column(day) + (m.to > m.from ? -1 : 1) * (m.high ? 0.5 : day > FREE ? 0.56 : 0.7), m.high ? 0.8 : 0.72);
const talks_ = (name) => [[TALKS[name].lasts, TALKS[name].lasts], (r, T) => {
  const talk = TALKS[name];
  const one = [];
  let was = P;
  for (const m of talk) {
    const [here, there, right] = [besides(m, m.from), besides(m, m.to), m.to > m.from];
    const flat = right ? 1.95 : 4.0; // turned to what they push
    const walks = Math.min(0.25 + 0.42 * Math.hypot(here.x - was.x, here.z - was.z), 0.85);
    one.push([m.comes, { turn: right ? CAL : 3.75, look: 0, down: -0.3, lean: 0.05, tall: 1, there: 0 }, 0.35], [m.comes, here, walks]);
    if (walks > 0.3) one.push([m.comes, { walks: 1 }, 0.1], [m.comes + walks - 0.1, { walks: 0 }, 0.1]);
    if (m.high) {
      // Too high. So: hup.
      one.push([m.takes - 0.2, { tall: 0.78, lean: 0.25, down: -0.5 }, 0.24], [m.takes + 0.04, { y: 0.62, tall: 1.2, lean: 0.1 }, 0.22, quick], [m.goes + 0.1, { y: 0 }, 0.26, falls], [m.goes + 0.14, { tall: 1.05 }, 0.2], [m.there + 0.06, { tall: 0.8 }, 0.1], [m.there + 0.16, { tall: 1 }, 0.25]);
      if (m.holds) one.push([m.takes + 0.04, there, m.there - m.takes, io], [m.there + 0.3, { tall: 1.24, y: 0.16, lean: 0.35 }, 0.2, quick], [m.lets, { y: 0, tall: 1, lean: 0 }, 0.2]); // on their toes
    } else {
      one.push([m.takes - 0.12, { lean: 0.35, turn: flat }, 0.2], [m.goes - 0.12, { tall: 0.93 }, 0.12], [m.goes, { ...there, lean: 0.85, tall: 0.98 }, m.there - m.goes, io], [m.there + 0.08, { lean: m.holds ? 0.5 : 0.02, tall: 1.02 }, 0.25]);
    }
    // And? They look at whose it is.
    one.push([m.there + 0.16, { turn: m.holds ? flat + 0.35 : 4.35, look: m.holds ? 0.4 : 0.25, down: -0.42 }, 0.3]);
    if (m.yes) one.push([m.asks + 0.24, { tall: 1.09 }, 0.14, quick], [m.asks + 0.4, { tall: 1 }, 0.2]);
    else one.push([m.back, { tall: 0.9, lean: -0.35 }, 0.1, quick], [m.back + 0.2, { lean: 0, tall: 0.98 }, 0.3]);
    was = m.high && !m.holds ? here : there;
  }
  // The others too. Well. And then there is still the one that suits everyone.
  const undone = Math.min(...talk.filter((m) => m.yes).map((m) => m.back));
  one.push([undone, { look: -0.35, down: -0.3, lean: -0.15, turn: 3.0 }, 0.35], [talk.ends, { shrugs: 1, turn: 5.6, look: 0, down: 0, tall: 1.05, lean: -0.1 }, 0.4], [talk.ends + 1.05, { shrugs: 0, tall: 0.95 }, 0.4], [talk.ends + 1.5, { x: P.x, z: P.z }, 0.95], [talk.ends + 1.5, { walks: 1, turn: 4.6 }, 0.12], [talk.ends + 2.3, { walks: 0 }, 0.12]);
  return { one };
}];

// ── and on it goes ──
const STEP = 7.8; // of who walks, in turns a second times two pi: half of it is a foot
const SITS = { x: STOOLS[0][0], z: STOOLS[0][1] };
const ONE = { ...acts(DONE), walks: 0, shows: 0, talks: 0, claps: 0, behind: 0, shades: 0, points: 0, aim: 0, there: 0, holds: 0, tips: 0, rocks: 0, hm: 0, shrugs: 0 };
const lives = repertoire({ one: ONE }, {
  negotiates: talks_('negotiates'),
  swaps: talks_('swaps'),
  haggles: talks_('haggles'),
  // What will it be like, to sit there? One can see it well. They'd clap.
  tries: [[10, 12], (r, T) => ({
    one: [[0.1, { turn: 0.87, look: 0, down: 0.15, lean: 0.12 }, 0.6], [0.6, { x: -0.5, z: 1.34 }, 0.8], [0.62, { walks: 1 }, 0.1], [1.32, { walks: 0 }, 0.1], [1.45, { tall: 0.84, lean: 0.3 }, 0.22], [1.7, { ...SITS }, 0.42], [1.7, { y: 0.56, tall: 1.1 }, 0.24, quick], [1.94, { y: STOOL }, 0.2, falls], [2.14, { tall: 0.88, lean: 0 }, 0.12], [2.28, { tall: 1 }, 0.3],
      [2.5, { turn: -2.06, down: 0.05 }, 0.8], [3.4, { lean: 0.5 }, 0.7], [4.6, { down: 0.45 }, 0.24], [4.88, { down: 0.05 }, 0.26], [5.5, { claps: 1, lean: 0.2 }, 0.35], [7.0 + r(1), { claps: 0 }, 0.4],
      [T - 3.1, { turn: -2.27, down: 0.1 }, 0.4], [T - 2.6, { tall: 0.86, lean: 0.3 }, 0.22], [T - 2.35, { x: -0.52, z: 1.3 }, 0.44], [T - 2.35, { y: 0.5, tall: 1.08 }, 0.2, quick], [T - 2.15, { y: 0 }, 0.24, falls], [T - 1.9, { tall: 0.86 }, 0.12], [T - 1.76, { tall: 1, lean: 0.1 }, 0.3], [T - 1.5, { x: P.x, z: P.z }, 0.7], [T - 1.48, { walks: 1 }, 0.1], [T - 0.9, { walks: 0 }, 0.1]],
  })],
  // One, two, three, four. Yes.
  counts: [[5, 5.8], () => ({
    one: [[0.1, { turn: 1.15, look: 0, down: 0.3, lean: 0.12 }, 0.6], [0.7, { points: 1 }, 0.35], [1.3, { aim: 1, look: 0.06 }, 0.3], [1.9, { aim: 2, look: 0.12 }, 0.3], [2.5, { aim: 3, look: 0.16 }, 0.3], [3.1, { points: 0, down: 0.05 }, 0.45], [3.6, { down: 0.4 }, 0.24], [3.88, { down: 0.05 }, 0.26]],
  })],
  // What they will say. And a small bow.
  rehearses: [[8, 10], (r, T) => ({
    one: [[0.1, { turn: 0.8, look: 0, down: 0, lean: 0 }, 0.7], [0.8, { talks: 1, tall: 1.03 }, 0.45], [2.8, { talks: 0, shows: 1, look: -0.85 }, 0.45], [4.1, { shows: 0, look: 0 }, 0.45], [4.5, { talks: 1 }, 0.45], [T - 2.6, { talks: 0 }, 0.45], [T - 2.0, { lean: 1.5, down: 0.4, tall: 0.96 }, 0.5], [T - 1.2, { lean: 0, down: 0, tall: 1 }, 0.45]],
  })],
  // It isn't quite straight. Now it is. Now it isn't. Now it is.
  straightens: [[5.4, 6.4], () => ({
    one: [[0.1, { turn: 4.55, look: 0, down: 0.15, lean: 0 }, 0.7], [0.9, { roll: 0.13 }, 0.4], [1.7, { roll: 0, holds: 1, lean: 0.35 }, 0.4], [2.2, { tips: 1 }, 0.35], [2.65, { roll: -0.13 }, 0.4], [3.3, { tips: -0.6, roll: 0 }, 0.35], [3.8, { tips: 0 }, 0.35], [4.3, { holds: 0, lean: -0.1 }, 0.45]],
  })],
  // Is that someone coming? No.
  peers: [[4.6, 5.8], (r, T) => ({
    one: [[0.1, { turn: 5.15, look: 0, down: 0, lean: 0 }, 0.8], [0.9, { shades: 1, lean: 0.9, tall: 1.07 }, 0.45], [1.8, { look: 0.35 }, 0.5], [2.6, { look: -0.05 }, 0.5], [T - 1.5, { shades: 0, lean: 0, tall: 0.94, down: 0.2 }, 0.45]],
  })],
  // Heel, toe. Heel, toe.
  rocks: [[5, 8], (r, T) => ({
    one: [[0.1, { turn: 1.2, look: -0.1, down: 0, lean: 0, behind: 1 }, 0.7], [0.9, { rocks: 1 }, 0.6], [2.4 + r(1), { look: -0.5, down: -0.15 }, 0.6], [T - 1.5, { rocks: 0 }, 0.6]],
  })],
  // There it is. It is still there. They all still can.
  checks: [[4.8, 5.6], () => ({
    one: [[0.1, { turn: 2.2, look: 0, down: -0.45, lean: 0 }, 0.5], [0.6, { there: 1, tall: 1.09 }, 0.4], [1.6, { there: 0, tall: 1 }, 0.5], [2.1, { down: 0.15 }, 0.26], [2.4, { down: -0.4 }, 0.28]],
  })],
}, { seed: 403, pause: [2.8, 6.5], first: 'negotiates' });
const WAIT = [[0, 0], [0.16, 0.12], [-0.2, 0.2], [0.35, 0.6], [-0.5, 0.45]];

const body = new THREE.Object3D();
body.rotation.order = 'YXZ';
/** `grasp` the other way round: where in the room it is what they hold at `at`. */
const held = ({ x, y = 0, z, turn = 0, lean = 0, roll = 0, tall = 1 }, at, out) => {
  body.position.set(x, y, z);
  body.rotation.set(lean * 0.3, turn, roll);
  body.scale.set(wide(tall), tall, wide(tall));
  body.updateMatrix();
  return out.set(...at).applyMatrix4(body.matrix);
};

/** From where he sets out in his office: he was there, or nowhere (the corridor). From another place, over the route, it would stand right through what is there. */
const IN_OFFICE = ['rounds', 'desk', 'notes', 'peer'];

export default function plan({ scene }) {
  const group = new THREE.Group();
  const inner = headcam(scene);
  const lens = { ...inner, of: 'plan', on: false, whole: false };
  const who = thinker(scene);
  const room = office(scene);
  if (!room.group.parent) room.take(group);

  const board = Object.assign(new THREE.Group(), { name: 'board', userData: { wide: BOARD.w } }); // (travelling-clips: nobody goes through it)
  leads(gives_(board, 'stands', { foot: -BOARD.y }), 'board', { from: -BOARD.h / 2 });
  const edge = slab(BOARD.w + 0.12, BOARD.h + 0.12, 0.05, clay(INK.sky), { r: 0.2 });
  edge.position.z = -0.03;
  board.add(edge, slab(BOARD.w, BOARD.h, 0.08, clay('#ffffff'), { r: 0.16 }));
  [-1.9, 1.9].forEach((x) => {
    const leg = pill(0.035, 1.5, clay(INK.sky));
    leg.position.set(x, -BOARD.y + 0.86, -0.08);
    const wheel = ball(0.08, clay(INK.slate));
    wheel.position.set(x, -BOARD.y + 0.08, -0.08);
    board.add(leg, wheel);
  });
  const plate = (w, h, d, tone, r = 0.09) => {
    const o = slab(w, h, d, clay(tone), { r, bevel: 0.012 });
    o.castShadow = false;
    return o;
  };
  // The days, over their columns; and an empty place for everyone, every day.
  for (let day = 0; day < DAYS; day += 1) {
    const cap = plate(CELL.w * 0.62, 0.1, 0.03, INK.sky, 0.045);
    cell(day, 0, cap.position).y += 0.42;
    board.add(cap);
    for (let row = 0; row < ROWS; row += 1) {
      const o = plate(CELL.w, CELL.h, 0.02, '#edf2fb');
      cell(day, row, o.position).z = 0.045;
      board.add(o);
    }
  }
  // At the head of every row, whose it is.
  const heads = TEAM.map((tone, row) => {
    const g = new THREE.Group();
    const head = ball(HEAD.r, clay(new THREE.Color(tone).lerp(new THREE.Color('#ffffff'), 0.72)));
    g.add(head, mesh(capGeometry(14, 40, tieOf(tone)), clay(tone)));
    g.scale.setScalar(0.56);
    cell(-1, row, g.position).z = 0.17;
    g.position.x += 0.06;
    board.add(g);
    return g;
  });
  let other = null; // what is in the way
  const taken = {}; // whose, and on which day: `row day`
  BUSY.forEach((days, row) => days.forEach((day) => {
    const o = plate(CELL.w - 0.05, CELL.h - 0.05, 0.05, new THREE.Color(TEAM[row]).lerp(new THREE.Color('#ffffff'), 0.25));
    cell(day, row, o.position);
    if (row === MOVED && day === FREE) other = taken[`${row} ${FREE + 1}`] = o;
    else board.add((taken[`${row} ${day}`] = o));
  }));
  const frame = rim(CELL.w + 0.14, ROWS * (CELL.h + 0.05) + 0.1, 0.07, 0.045, clay(INK.teal), { r: 0.13, bevel: 0.012 });
  board.add(frame);
  // The session: for everyone, and what it is about is on it. It is low when they bring it.
  const session = new THREE.Group();
  const tile = plate(CELL.w - 0.03, LOW, 0.09, INK.mint, 0.12);
  tile.castShadow = true;
  tile.frustumCulled = false;
  const points = tile.geometry.attributes.position;
  const low = Float32Array.from({ length: points.count }, (_, i) => points.getY(i));
  let was = LOW;
  const stretch = (h) => {
    if (h === was) return;
    was = h;
    low.forEach((y, i) => points.setY(i, y + (Math.sign(y) * (h - LOW)) / 2));
    points.needsUpdate = true;
  };
  const mark = thread({ r: 0.06, closed: true, steps: 70 });
  mark.run(Array.from({ length: 32 }, (_, i) => path(i / 32)).map((o) => o.set(o.x + 0.06, (o.y - 0.25) * 1.3, o.z * 0.1)));
  mark.scale.setScalar(0.4);
  mark.position.z = 0.09;
  mark.tint(INK.indigo, INK.iris);
  mark.show(0, 1, 1, 0);
  mark.children[1].visible = false;
  session.add(tile, mark);
  board.position.set(BOARD.x, BOARD.y, BOARD.z);
  board.rotation.y = BOARD.turn;
  const photo = broll('plans', { h: 3.2 }); // on the wall beside the calendar: somebody real, who writes the next session on the board
  const yes = broll('agreed', { h: 3.2 }); // and there, once the day is found: a thumb up (the owner, 2027-01-02: "That matches the second part of the jira chapter")
  group.add(board, session, other, photo, yes);
  // Nobody sits there.
  const row = new THREE.Group();
  const white = clay('#ffffff');
  STOOLS.forEach(([x, z]) => {
    const stool = seatFor(); // (the ones they will sit on in the meeting)
    stool.position.set(x, 0, z);
    row.add(stool);
  });
  group.add(row);

  const [at, spare, hatted] = [v3(), v3(), v3()];
  const flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, BOARD.turn, 0));
  const [turned, other_] = [new THREE.Quaternion(), new THREE.Quaternion()];
  const e_ = new THREE.Euler(0, 0, 0, 'YXZ');
  /** The upper corner of the screen, on the side where they stand. */
  const corner_ = ({ x, y, z, ry, rz, s }) => {
    const [a, b] = [(BOX.w / 2 - 0.05) * s, (BOX.h / 2 - 0.2) * s];
    const across = a * Math.cos(rz) - b * Math.sin(rz);
    return [x + across * Math.cos(ry), y + a * Math.sin(rz) + b * Math.cos(rz), z - across * Math.sin(ry) + 0.12];
  };
  let had = null; // the colleague, when we came in
  let way = null; // were they up for coffee just now, then first back to the desk (coffee.js)
  const late = () => way?.takes ?? 0;

  return {
    group,
    lens,
    arrive: WALK[1] + 0.1 - WAITS,
    ready: (clock) => (way = leaves(clock)),
    get waits() {
      return WAITS + late();
    },
    get journey() {
      return JOURNEY + late();
    },
    get still() {
      return JOURNEY + DONE + late();
    },
    update({ t: since, entered: e, out, left, clock, hero, cam, away, came: before }) {
      const again = since - e > 0.5;
      const t = since - late(); // (below 0 they are still on their way to the desk)
      const late_ = !again && !left && t < 0.2 && way ? stands(way.s.at(since), since, clock) : null;
      const goes = again ? 1 : 0;
      const now = t - JOURNEY + (again ? DONE : 0);
      // Who comes back finds it done: then only the thumb.
      photo.plays(again ? -99 : now - 2.3, 1 - clamp(out * 4), !!left);
      yes.plays(again ? e - AGAIN : now - AGREED, 1 - clamp(out * 4), !!left);
      for (const o of [photo, yes]) o.position.set((STAGE.phone ? -2.35 : -2.75) + (left ? 0 : away), 3.5, -1.5);
      const rests = now > DONE;
      const life = lives(now - DONE);
      const here = left ? 0 : away;
      // Left behind, the calendar rolls off on its wheels, and what was still in the air is where it belongs.
      const rolls = here + 9.5 * out ** 0.55;
      const tidies = left ? seg(out, 0, 0.25) : 0;
      /** A place on the calendar, in the room. */
      const on = (x, y, z, o = v3()) => o.set(x, y, z).applyQuaternion(flat).add(spare.set(BOARD.x + rolls, BOARD.y, BOARD.z));

      // ── they carry it out of the office ──
      const f = strides(t, WALK[0] + 0.3, WALK[1], clock);
      const up = goes || seg(t, ...LIFT);
      const down = goes || seg(t, ...DOWN, falls);
      const { day } = days(now);
      const one = rests ? { ...life.one } : { ...ONE, ...(now < 0 ? comes(t) : acts(now)) };
      if (now > 2.6 && now < 7.8) {
        // With the frame: they go as far as it goes.
        const back = span(now, 3.28, 3.36, 3.37, 3.42) + span(now, 4.48, 4.56, 4.57, 4.62) + 1.4 * span(now, 5.5, 5.72, 5.74, 5.82);
        Object.assign(one, pushes(day, 0.12 * back));
      }
      if (now < 0) {
        one.y += f.y * (1 - down);
        one.roll += f.roll * (1 - down);
        const aside = span(t, 7.24, 7.3, 7.4, 7.46);
        one.y += 0.05 * aside * Math.abs(Math.sin(t * STEP));
      } else {
        const walks = rests ? one.walks : Math.max(...WALKS.map(([a, b]) => span(now, a, a + 0.1, b - 0.1, b)));
        one.y += walks * 0.07 * Math.abs(Math.sin(now * STEP));
        one.roll += walks * 0.06 * Math.sin(now * STEP);
      }
      if (rests) {
        const quiet = (1 - life.on) * seg(now, DONE, DONE + 1);
        const [side, low] = glances(now - DONE, WAIT, { seed: 6, every: [3, 8] });
        const [sways] = settles(now - DONE, { seed: 4, every: [4, 9], takes: 1.1 });
        one.look += side * quiet;
        one.down += low * quiet;
        one.lean += 0.1 * sways * quiet;
        one.roll += 0.02 * sways * quiet;
        one.y += 0.05 * one.rocks * (0.5 - 0.5 * Math.cos(life.k * 2.5));
        one.lean += 0.22 * one.rocks * Math.sin(life.k * 2.5);
      }

      let screen = blend({ ...MONITOR, y: MONITOR.y + (one.high || 0) * (1 - up) }, overhead({ ...one, y: one.y + (one.high || 0) }, { tilt: (now < 0 ? f.tilt : 0) + (one.tips || 0) }), up);
      // Forward first, clear of their own head, and only then down.
      const ahead = goes || seg(t, 7.2, 7.5);
      screen = { ...blend(screen, LEFT_AT, down), z: mix(screen.z, LEFT_AT.z, ahead), x: mix(screen.x, LEFT_AT.x, Math.max(down, ahead * 0.8)) };
      if (one.tips && now > 0) Object.assign(screen, { rz: 0.05 * one.tips, y: screen.y + 0.05 * Math.abs(one.tips) });
      Object.assign(hero, placed(screen));
      if (!left && !again && !room.holds(group)) {
        had = colleague();
        room.take(group);
      }
      const waves = span(t, 1.5, 1.8, 2.9, 3.2);
      if (room.holds(group)) {
        // From where they were: they watch it go. Careful! … Good luck!
        const k = seg(t, 0, 0.7);
        const fears = span(t, 0.8, 0.95, 1.5, 1.8);
        const guest = { ...enters(1), y: 0, look: mix(-0.75, -0.55, seg(t, 0.4, 0.9)), roll: 0, down: 0.05 - 0.3 * seg(t, 1.2, 1.6), lean: 0.1 + 0.3 * fears, tall: 1 + 0.07 * waves - 0.05 * fears };
        const swing = Math.sin(t * 10);
        guest.right = hold([0.38, 0.6, 0.18], [[fears, [0.3, 1.0, 0.45]]]);
        guest.left = hold([-0.38, 0.6, 0.18], [[fears, [-0.3, 1.0, 0.45]], [waves, [-0.48 - 0.1 * swing, 1.52, 0.2]]]);
        guest.y += 0.05 * waves * Math.abs(Math.sin(t * 10));
        if (had && k < 1) {
          for (const n of ['x', 'y', 'z', 'look', 'roll', 'down', 'lean', 'tall']) guest[n] = mix(had[n], guest[n], k);
          guest.turn = had.turn + Math.atan2(Math.sin(guest.turn - had.turn), Math.cos(guest.turn - had.turn)) * k;
          for (const n of ['left', 'right']) guest[n] = guest[n].map((v, i) => mix(had[n][i], v, k));
        }
        room.draw({ at: again || !IN_OFFICE.includes(before) ? -99 : away - LONG, chair: { ...SEAT, x: SEAT.x + 0.3 * seg(t, 0.1, 0.9, quick), z: SEAT.z + 0.2 * seg(t, 0.1, 0.9, quick), turn: mix(SEAT.turn, 5.6, seg(t, 0.1, 1.4, quick)) }, ink: had?.drew < 1 ? 1 : 0, wiped: mix(had?.wiped ?? 1, 1, k), right: mix(had?.drew ?? 1, 1, k), guest, clock, cup: late_ && t < 0 ? late_.other : null, other: late_ && t < 0 && way.s.at(0).held ? late_.cup : null });
      }

      const came = left ? 0 : inner.take(group);
      const melt = Math.max(came * (1 - seg(e, 0.4, 1.2)), clamp(out * 1.6));
      lens.on = inner.holds(group) && melt < 0.995;
      if (lens.on) {
        if (!left) inner.on(clock);
        inner.show({ melt, lit: 0, says: 0, noted: 3 });
      }

      // ── the calendar, and four stools ──
      board.position.x = BOARD.x + rolls;
      row.position.x = here;
      row.children.forEach((o) => grow(o, 1 - clamp(out * 1.4)));
      board.visible = row.visible = Math.abs(here) < 14 && out < 1;
      cell(day, (ROWS - 1) / 2, frame.position).z = 0.1;
      const col = Math.round(day);
      const asked = [2.55, 3.88, 5.05, 6.95][col]; // since when it is that day
      const eased = span(now, asked, asked + 0.12, asked + 0.46, asked + 0.62);
      const talk = rests ? TALKS[life.is] : null;
      const move = talk?.findLast((m) => life.k >= m.comes);
      heads.forEach((o, i) => {
        // Not then: they shake their heads. And when it comes past: yes, that suits me.
        const cannot = BUSY[i].includes(col) && now < 8 ? eased : 0;
        const nod = (s) => nodAt(now, s);
        const yes = nod(PASSES[i]) + nod(PASSES[i] + 0.46) + 0.8 * nod(14.3);
        const follows = mix(0.25, 0.75, day / 3) * (1 - seg(now, 15.0, 16.0));
        // Later on they look about; and when they are asked again: yes, still.
        const [side, low] = rests ? glances(now - DONE, HEADS, { seed: 20 + i, every: [5, 14], takes: 0.8 }) : HEADS[0];
        const still = life.is === 'checks' ? nodAt(life.k, 2.7 + i * 0.14) : 0;
        const settled = seg(now, DONE, DONE + 1);
        // Asked for another day: yes; no; and afterwards no after all.
        let [allows, refuses, speaks] = [0, 0, 0];
        for (const m of talk ?? []) {
          if (i !== m.row && !m.all) continue;
          const late__ = m.all ? 0.07 * ((i * 3) % 5) : 0;
          if (m.yes) allows += nodAt(life.k, m.asks + 0.05) + 0.7 * nodAt(life.k, m.asks + 0.42);
          const no = m.yes ? m.back - 0.35 : m.asks + late__;
          speaks = Math.max(speaks, span(life.k, no - 0.12, no + 0.1, no + (m.holds ? 1.4 : 0.75), no + (m.holds ? 1.6 : 0.95)), m.yes ? span(life.k, m.asks - 0.12, m.asks + 0.05, m.asks + 0.8, m.asks + 1) : 0);
          refuses += span(life.k, no, no + 0.12, no + (m.holds ? 1.35 : 0.72), no + (m.holds ? 1.55 : 0.9)) * Math.sin((life.k - no) * 15);
        }
        o.rotation.set(0.12 + 0.55 * Math.max(yes, still, allows) + low * settled, follows + side * settled + 0.5 * cannot * Math.sin((now - asked) * 15) + 0.62 * refuses, 0);
        // (Whoever answers comes out of their row for it.)
        o.scale.setScalar(0.56 * (1 + (move?.all ? 0.24 : 0.42) * speaks));
        o.position.z = 0.17 + 0.2 * speaks;
      });
      // What they shove about.
      for (const name in taken) {
        const [whose, day_] = name.split(' ').map(Number);
        if (taken[name] === other) continue;
        cell(day_, whose, taken[name].position);
      }
      const has = { x: 0, y: 0, z: 0 }; // what they have a hand on, on the calendar
      for (const m of talk ?? []) {
        const { at: k_, off } = shifted(m, life.k);
        const o = taken[`${m.row} ${m.from}`];
        if (o === other) continue;
        o.position.set(mix(column(m.from), column(m.to), k_), cell(m.from, m.row, spare).y, 0.075 + off);
        if (life.k < m.goes && m !== move) cell(m.from, m.row, o.position);
      }
      if (move) {
        const { at: k_, off } = shifted(move, life.k);
        Object.assign(has, { x: mix(column(move.from), column(move.to), k_), y: cell(move.from, move.row, spare).y, z: 0.075 + off });
      }

      // ── the thing that is in the way ──
      const free = now >= LOOSE;
      const stuck = seg(now, SLAP - 0.12, SLAP, falls);
      other.visible = session.visible = board.visible;
      other.quaternion.copy(flat);
      if (!free) on(column(FREE), cell(FREE, MOVED, spare).y, 0.075 + gives(now).out, other.position);
      else {
        held(one, [0, 1.62 + 0.14 * seg(now, 9.55, 9.75), 0.5], other.position);
        other.quaternion.setFromEuler(e_.set(-0.25, one.turn - Math.PI, 0));
        other.quaternion.slerp(flat, 1 - seg(now, LOOSE, LOOSE + 0.12));
        if (now < LOOSE + 0.12) other.position.lerp(on(column(FREE), cell(FREE, MOVED, spare).y, 0.075 + 0.2, at), 1 - seg(now, LOOSE, LOOSE + 0.12));
        other.position.lerp(on(column(FREE + 1), cell(FREE + 1, MOVED, spare).y, 0.075, at), Math.max(stuck, tidies));
        other.quaternion.slerp(flat, Math.max(stuck, tidies));
      }

      if (rests && move) {
        const m = talk.find((m_) => taken[`${m_.row} ${m_.from}`] === other);
        if (m) {
          const { at: k_, off } = shifted(m, life.k);
          on(mix(column(m.from), column(m.to), k_), cell(m.from, m.row, spare).y, 0.075 + off, other.position);
        }
      }

      // ── who looks for it ──
      if (!left) who.take(group, clock, TAKES);
      const mine = who.holds(group);
      const it = (o, dx = 0, dy = 0, dz = 0) => grasp(one, [o.x + dx, o.y + dy, o.z + dz]);
      let r = [0.4, 0.55, 0.12];
      const swings = (rests ? one.walks : Math.max(...WALKS.map(([a, b]) => span(now, a, a + 0.12, b - 0.12, b)))) * 0.18 * Math.sin(now * STEP);
      let l = [-0.4, 0.55, 0.12 + swings];
      // Under it, or at its sides. (Two places in the room; which hand is at which depends on where they look.)
      const g = again ? 0 : seg(t, 0.52, 0.72) * (1 - seg(now, 0.04, 0.42));
      if (g) {
        const h = grips({ x: 0, z: 0 }, screen, 1 - Math.min(up, 1 - down * 0.9));
        const sides = [[h.lx, h.ly, h.lz], [h.rx, h.ry, h.rz]];
        // When they turn round under it the hands change places, one after the other, along its lower edge.
        const back_ = 1 - seg(t, 1.95, 2.5);
        const fore = 0.14 * Math.sin(Math.PI * back_);
        const [a, b] = sides;
        l = hold(l, [[g, grasp(one, [mix(a[0], b[0], back_), mix(a[1], b[1], back_), mix(a[2], b[2], back_) + fore])]]);
        r = hold(r, [[g, grasp(one, [mix(b[0], a[0], back_), mix(b[1], a[1], back_), mix(b[2], a[2], back_) - fore])]]);
      }
      if (now > 0) {
        const edge = on(column(day) - (CELL.w + 0.14) / 2, -1.02, 0.17, at).toArray();
        const shoves = Math.max(...PUSHED.map(([a, b]) => span(now, a - 0.1, a, b, b + 0.14)));
        const corner = (side) => grasp(one, held({ x: other.position.x, y: other.position.y, z: other.position.z, turn: BOARD.turn }, [side * 0.27, -0.12, 0.09], at).toArray());
        const pulls = span(now, 8.36, 8.56, SLAP + 0.02, SLAP + 0.18);
        const lifts = span(now, IN - 0.08, IN, LEAVES, LEAVES + 0.16);
        const under = (side) => it(on(column(FREE) + side * 0.24, FOOT + Math.max(highs(now).h - 0.1, LOW / 2), 0.2, at));
        const lets = span(now, LEAVES + 0.02, 13.2, 13.4, 13.6);
        const cheers = span(now, 13.98, 14.14, 14.42, 14.68);
        const pat = [LEFT_AT.x + 0.75, LEFT_AT.y * 2 - 0.02 + 0.07 * Math.abs(Math.sin(now * 9)), LEFT_AT.z - 0.12];
        // Out of the picture with it.
        const [c, n] = [Math.cos(LEFT_AT.ry), Math.sin(LEFT_AT.ry)];
        const comesOut = 0.08 + 0.06 * seg(now, 1.06, 1.26, quick) + 0.34 * seg(now, 1.32, POP, falls);
        // One finger, at whichever stool it is.
        const toward = ([a, b], [c_, d], k) => {
          const [x, y, z] = grasp(one, [mix(a, c_, k), STOOL, mix(b, d, k)]);
          const far = Math.hypot(x, y - 0.95, z);
          return [(x / far) * 0.78, 0.95 + ((y - 0.95) / far) * 0.78, (z / far) * 0.78];
        };
        const beat_ = 0.5 - 0.5 * Math.cos(life.k * 11);
        // What they push: with the hand that is behind it.
        const right = move && move.to > move.from;
        const hands_ = move ? span(life.k, move.takes - 0.28, move.takes, move.lets, move.lets + 0.25) : 0;
        const pushing = hands_ ? it(on(has.x + (right ? -0.3 : 0.3), has.y - 0.04, has.z + 0.12, at)) : [0, 1, 0.5];
        // The hand that is nearest to us has the session; the other one does the work.
        l = hold(l, [
          [span(now, 0.9, 1.06, POP, POP + 0.14), it(at.set(LEFT_AT.x + 0.5 * c + comesOut * (n + 0.6), LEFT_AT.y + 0.12, LEFT_AT.z - 0.5 * n + comesOut * c))],
          [seg(now, POP, POP + 0.14) * (1 - seg(now, 7.9, HAT)), [-0.5, 0.92, 0.26]],
          [span(now, POP + 0.1, 1.68, 1.96, 2.2), [0.02, 1.2, 0.62]], // this
          [span(now, 6.6, 6.76, 7.0, 7.3), [-0.5, 1.6, 0.2]], // here!
          [span(now, 7.88, HAT, HAT + 0.02, HAT + 0.2), [-0.14, 1.6, 0.05]],
          [pulls, corner(1)],
          [span(now, 10.6, CATCH - 0.06, 11.62, 11.8), CAUGHT],
          [span(now, 11.08, 11.28, 11.62, 11.8), [-0.47, 1.25, -0.32]],
          [span(now, 11.62, 11.8, IN - 0.06, IN), [-0.14, 1.1, 0.5]],
          [lifts, under(1)],
          [lets, [-0.46, 1.4, 0.1]],
          [cheers, [-0.46, 1.55, 0.1]],
          [span(now, 15.95, 16.15, 16.7, 16.95), grasp(one, pat)],
          [one.behind, [-0.33, 0.62, -0.26]],
          [one.talks, [-0.42 + 0.06 * Math.sin(life.k * 2.7), 0.95 + 0.12 * Math.sin(life.k * 3.7), 0.44]],
          [one.claps, [-0.13 - 0.07 * beat_, 0.98, 0.5]],
          [right ? 0 : hands_, pushing],
          [one.shrugs, [-0.6, 1.02, 0.22]],
        ]);
        r = hold(r, [
          [shoves, grasp(one, edge)],
          [span(now, 7.5, 7.7, 7.88, 8.05), [0.1, 0.93, 0.42]], // hm
          [pulls, corner(-1)],
          [span(now, 10.6, 10.8, 11.1, 11.3), [0.5, 1.2, 0.2]],
          [span(now, 11.62, 11.8, IN - 0.06, IN), [0.14, 1.1, 0.5]],
          [lifts, under(-1)],
          [lets, [0.46, 1.4, 0.1]],
          [cheers, [0.46, 1.55, 0.1]],
          [one.behind, [0.33, 0.62, -0.26]],
          [one.talks, [0.42 + 0.06 * Math.sin(life.k * 3.1), 0.95 + 0.12 * Math.sin(life.k * 3.1 + 2), 0.44]],
          [one.claps, [0.13 + 0.07 * beat_, 0.98, 0.5]],
          [one.shades, [0.12, 1.42, 0.42]],
          [one.points, toward(STOOLS[Math.floor(one.aim)], STOOLS[Math.min(Math.floor(one.aim) + 1, 3)], one.aim % 1)],
          [one.there, [0.14, 1.72, 0.5]],
          [one.shows, [0.62, 1.05, 0.12]],
          [one.holds, grasp(one, corner_(screen))],
          [right ? hands_ : 0, pushing],
          [one.shrugs, [0.6, 1.02, 0.22]],
        ]);
      }
      if (late_) {
        const k = seg(t, -0.3, 0.2);
        const how = { ...one, lx: l[0], ly: l[1], lz: l[2], rx: r[0], ry: r[1], rz: r[2] };
        for (const f in late_.one) how[f] = f === 'turn' ? how.turn + Math.atan2(Math.sin(late_.one.turn - how.turn), Math.cos(late_.one.turn - how.turn)) * (1 - k) : mix(late_.one[f], how[f] ?? 0, k);
        if (mine) who.put({ ...how, size: 1, bubble: 0 }, clock);
      } else if (mine && again && !left && e < TAKES) {
        // Back from the meeting, in one leap over the table: it stands right between his stool and here. (He went through it.)
        const k = ease.io(clamp(e / TAKES)); // (as he is taken over from there: so it is a real curve)
        const up = 4 * k * (1 - k);
        who.put({ ...one, y: (one.y ?? 0) + LEAP * 4 * (1 - k), tall: 1 + 0.12 * up, lx: -0.5, ly: 0.55 + 0.75 * up, lz: 0.1, rx: 0.5, ry: 0.55 + 0.75 * up, rz: 0.1, size: 1, bubble: 0 }, clock);
      } else if (mine) who.put({ ...one, lx: l[0], ly: l[1], lz: l[2], rx: r[0], ry: r[1], rz: r[2], size: 1 - clamp(out * 1.4), bubble: 0 }, clock);

      // ── the session: in their hand, on their head, in the air, on the calendar ──
      const { h } = highs(now);
      stretch(now > IN ? h : LOW);
      const lands = Math.max(seg(now, IN - 0.16, IN, falls), tidies);
      const { head } = who.one.parts;
      if (now >= IN) on(column(FREE), FOOT + h / 2, 0.075, session.position), session.quaternion.copy(flat);
      else {
        const inHand = () => {
          held(one, onBody(l), session.position);
          e_.set(-0.1, clamp(one.turn > 3.6 ? 0.35 : -0.1, -0.5, 0.5), 0.1 * Math.sin(now * 5) - 0.08);
          session.position.y += 0.05;
          session.position.z += 0.1;
          return session.quaternion.setFromEuler(e_);
        };
        const onHead = () => {
          if (!mine) {
            held(one, [0, HEAD.y + HEAD.r + 0.09, -0.12], session.position);
            return session.quaternion.setFromEuler(e_.set(-0.82, one.turn - Math.PI, Math.PI));
          }
          head.updateWorldMatrix(true, false);
          head.localToWorld(session.position.set(0, HEAD.r + 0.09, -0.12)).sub(group.position);
          head.getWorldQuaternion(session.quaternion);
          return session.quaternion.multiply(turned.setFromEuler(e_.set(-Math.PI / 2 - 0.75, 0, 0.1)));
        };
        if (now < HAT) {
          inHand();
          const k = seg(now, HAT - 0.12, HAT);
          if (k) {
            hatted.copy(session.position);
            other_.copy(session.quaternion);
            onHead();
            session.position.lerp(hatted, 1 - k);
            session.quaternion.slerp(other_, 1 - k);
          }
        } else if (now < LOOSE + 0.04) onHead();
        else if (now < CATCH) {
          // Up it goes; and it comes down where they are by then.
          const k = (now - LOOSE - 0.04) / (CATCH - LOOSE - 0.04);
          held(acts(LOOSE + 0.04), [0, HEAD.y + HEAD.r + 0.09, -0.12], session.position);
          held(acts(CATCH), onBody(CAUGHT), at).z += 0.1;
          session.position.lerp(at, k).y += 1.75 * 4 * k * (1 - k);
          session.quaternion.setFromEuler(e_.set(mix(-0.82, -0.1 - Math.PI * 2, k), (FLAT_ON - Math.PI) * (1 - k), Math.PI * (1 - k)));
        } else inHand();
        session.position.lerp(on(column(FREE), FOOT + LOW / 2, 0.075, at), lands);
        session.quaternion.slerp(flat, lands);
      }
      grow(session, seg(now, 1.02, POP + 0.05), mix(0.6, 1, seg(now, IN - 0.22, IN)));
      session.visible &&= board.visible;

      const back = goes || seg(t, 5.2, 7.8);
      Object.assign(cam, goes || t > WAITS ? SEEN : ROOMS.desk); // (until they are out of the office)
    },
  };
}
