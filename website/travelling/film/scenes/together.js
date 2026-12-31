/**
 * Round the table: "Then watch it together. They ask. Now they see it too."
 *
 * JOURNEY. The day has come. They lift the screen over their head once
 * more, and this time someone is waiting: four people round a table, with
 * one stool free. Each waits in their own way: one waves, one cannot sit
 * still, one leans back and drums on the table, one swivels. The screen goes
 * to the head of the table, and they sit down among the others.
 * PLACE. They watch. Over every head is now what each makes of it, and it is
 * not the same: one has it upside down, and is content with it.
 *   The one who cannot sit still has a hand up, is off the stool, and jumps
 * for the picture: that, there! The film stops. Whose film it is runs round
 * to the front, and while it is run back they draw it in the air, for
 * everyone. The first sees it; the second; the third goes round on their
 * stool, and looks at us.
 *   And the fourth leans back. No. (A second in which nothing happens.) They
 * pluck what they made of it out of the air, put it on the table, so that
 * everyone hops, and shove it over: look. The two of them take hold of it,
 * one on either side, and turn it. It takes two goes. What was drawn comes
 * down into it, and fits. They look; they look at the other; they nod. And
 * they throw it back up over their head.
 *   AFTER THAT they stay, and it is never the same (improv.js): most of the
 * time they watch, or look at one another, and now and then one of them does
 * something (`LIVES`). Everyone stays who they are: the one who was wrong looks
 * now and then whether what is over their head is still the right way up.
 *
 * How to run a session is not told here (the owner: "half of veerles film is
 * about how to handle that meeting which isn't fun").
 */
import { STAGE } from '../../world.js';
import * as THREE from 'three';
import { ROOMS } from '../operator.js';
import { INK, HEAD, clamp, clay, ease, grow, mix, pill, seg, span, thread, v3 } from '../kit.js';
import { SIGNS, balloon } from './asks.js';
import { grasp, hold, poses } from '../acting.js';
import { path } from '../hero.js';
import { headcam } from '../headcam.js';
import { blend, grips, overhead, placed, strides } from '../carry.js';
import { AGAIN, broll } from '../broll.js';
import { playback } from '../playback.js';
import { STOOL, TABLE, meeting, over } from '../meeting.js';
import { notion, thinker } from '../thinker.js';
import { LEFT_AT, PLANNER } from './plan.js';
import { glances, improv } from '../improv.js';
import { bump, cast, feels, ways } from './round.js';

const LIFT = [0.5, 1.4];
const WALK = [1.0, 4.9];
const DOWN = [4.7, 5.8];
const JOURNEY = 7.2;
const DONE = 19;
/** The screen, at the head of the table; `packet` takes it from there. */
export const STANDS = { x: 0, y: 2.95, z: -2.0, rx: 0, ry: 0, rz: 0, s: 1.12 };
const SPEEDS = [[0, 1], [1.4, 0], [4.5, -1.4], [5.6, 0.5], [6.6, 0], [16.6, 1]];
/** What each makes of it at first: how it is turned, how large, how much of it. (Not half of it on its side: that is a question mark, and there is a real one beside it.) */
const MAKES = [null, [0.5, 0.95, 1], [1.5, 0.85, 1], [2.7, 1, 0.9], [-0.7, 0.95, 0.5]];
/** And when they see it. The one who has it upside down has to turn it over. */
const SEES = [null, [5.9, 6.35], [6.2, 6.75], null, [6.75, 7.25]];
export const facing = ([x, z], [tx, tz] = [0, 0.3]) => Math.atan2(tx - x, tz - z);
/** Round someone, not through them. */
const bend = (a, by, b, k) => mix(mix(a, by, k), mix(by, b, k), k);

/** Over a head, what they think: `over`, but of the one nearest to us higher and smaller, so that we see what goes on at the table. */
export const above = (i, s, o) => (i === 4 ? o.set(s.x + 0.2, STOOL + 2.4, s.z) : over(i, s, o));
export const LARGE = [0, 0.4, 0.4, 0.4, 0.32];

// ── the piece ──
const FRONT = { x: 0.62, y: 0, z: -1.45, turn: 0 }; // before the screen, at the head of the table
const THERE = { x: -1.15, y: 0, z: -1.45, turn: 2.5 }; // at the picture
const DRAW = [4.55, 5.75];
const AIR = { x: -0.36, y: 1.67, z: -0.6 };
const drawn = (k, o) => {
  path(k, o);
  return o.set((o.x + 0.06) * 0.92, (o.y - 0.25) * 0.8, o.z * 0.2);
};
const line = poses([[DRAW[0], { ink: 0 }], [4.95, { ink: 0.3 }], [5.45, { ink: 0.82 }, ease.io], [DRAW[1], { ink: 1 }, ease.out]]);
const [PLUCK, THUMP, SHOVE, TURNS, FITS, THROW] = [10.15, 10.55, [11.2, 11.6], [[12.0, 12.6], [12.95, 13.5]], [13.55, 14.0], [15.75, 16.4]];
/** What they made of it, on the table: `rim` is where one takes hold of it, `a` round it. */
const HALF = [0.54, 0.34];
const [ON, MID] = [{ x: -1.05, z: 0.7 }, { x: -0.36, z: 0.02 }];
const FLOATS = TABLE.y + 0.36;
const { out: quick, in: falls } = ease;
const acts = [
  // Whose film it is.
  poses([
    [1.0, { tall: 1, lean: 0.12 }], [1.2, { tall: 1.08, lean: 0.25 }, quick], [2.2, { tall: 1.02, lean: 0.12 }],
    [3.1, { tall: 1, lean: 0.12 }], [4.4, { tall: 1, lean: 0.05 }], [5.72, { lean: 0.25, tall: 1 }],
    // Like that. Do you see?
    [5.95, { lean: -0.25, tall: 1.08 }, quick], [6.8, { lean: -0.1, tall: 1.02 }], [8.9, { lean: 0.05, tall: 1 }],
    [10.55, { lean: 0.05 }], [10.7, { lean: -0.6 }, quick], [11.1, { lean: 0 }], [11.6, { lean: 0.2, tall: 1 }],
    [12.0, { lean: 1.1, tall: 1.1, roll: 0 }], [12.6, { lean: 1.25, tall: 0.9, roll: -0.1 }, falls], [12.95, { lean: 1.1, tall: 1.1, roll: 0 }], [13.5, { lean: 1.25, tall: 0.9, roll: -0.1 }, falls],
    [13.8, { lean: 0.5, tall: 1, roll: 0 }], [14.4, { lean: 0.35, tall: 1 }], [15.1, { lean: 0.35 }], [15.3, { lean: -0.2, tall: 1.06 }, quick], [15.9, { lean: 0, tall: 1 }],
    // Phew.
    [16.35, { tall: 1.04, lean: -0.2 }], [16.7, { tall: 0.94, lean: 0.25 }], [17.0, { tall: 1, lean: 0 }],
    [18.4, { lean: 0 }], [18.8, { lean: 0.12 }],
  ]),
  // Who saw it before.
  poses([[5.8, { tall: 1, lean: 0.12 }], [6.2, { tall: 1.06, lean: 0.3 }], [6.35, { tall: 1.09, lean: 0 }, quick], [7.0, { tall: 1, lean: 0.1 }], [11.5, { lean: 0.1 }], [12.2, { lean: 0.55 }], [13.9, { lean: 0.6 }], [14.5, { lean: 0.12 }]]),
  // Who cannot sit still.
  poses([
    [0.6, { tall: 1, lean: 0.1 }], [0.85, { tall: 0.84, lean: 0.3 }], [1.05, { tall: 1.15, lean: 0.05 }, quick], [1.45, { tall: 1.12 }], [1.7, { tall: 1.1 }], [1.85, { tall: 1 }],
    [3.2, { lean: 0 }], [3.4, { lean: 0.35 }], [4.0, { lean: 0.25 }], [4.3, { lean: 0 }], [5.7, { lean: 0.35 }], [6.2, { lean: 0.35 }], [6.5, { lean: 0 }], [11.5, { lean: 0.12 }], [12.2, { lean: 0.5 }], [13.9, { lean: 0.55 }], [14.5, { lean: 0.12 }],
  ]),
  // Who has it upside down.
  poses([
    [0.5, { tall: 1, lean: -0.4, roll: 0 }], [1.2, { tall: 1.04, lean: -0.5 }], [1.7, { tall: 1, lean: -0.4 }], [9.0, { lean: -0.45 }], [9.65, { lean: -0.45, tall: 1 }],
    // Then look at this.
    [9.85, { tall: 0.86, lean: 0.1 }], [10.08, { tall: 1.17, lean: -0.1 }, quick], [PLUCK, { tall: 1.17, lean: -0.15 }], [10.28, { tall: 1.2, lean: -0.5 }], [THUMP, { tall: 0.86, lean: 0.9 }, falls], [10.8, { tall: 0.98, lean: 0.7 }],
    [11.12, { tall: 0.94, lean: -0.1 }], [11.2, { lean: -0.1 }], [11.6, { tall: 1.06, lean: 1.3 }, quick], [12.0, { tall: 0.92, lean: 1.2, roll: 0 }],
    [12.6, { tall: 1.12, lean: 1.05, roll: -0.08 }, quick], [12.95, { tall: 0.92, lean: 1.2, roll: 0 }], [13.5, { tall: 1.12, lean: 1.05, roll: -0.08 }, quick], [13.85, { tall: 1, lean: 0.9, roll: 0 }],
    // Hm.
    [14.15, { roll: 0 }], [14.4, { roll: 0.16, lean: 0.8 }], [14.75, { roll: 0.16 }], [14.95, { roll: 0, lean: 0.55 }], [15.35, { lean: 0.6, tall: 1 }],
    [15.6, { tall: 0.82, lean: 0.35 }], [THROW[0], { tall: 0.84 }], [15.9, { tall: 1.2, lean: -0.5 }, quick], [16.2, { tall: 1.04, lean: -0.3 }], [THROW[1], { tall: 1.03 }], [16.48, { tall: 0.9, lean: 0.1 }, quick], [16.75, { tall: 1.02 }], [17.1, { tall: 1, lean: 0.12 }],
  ]),
  // Who is new.
  poses([
    [4.4, { tall: 1, lean: 0.12, roll: 0 }], [4.9, { lean: 0.75, roll: 0.1 }], [5.4, { roll: 0.1 }], [5.7, { roll: -0.1 }], [6.7, { lean: 0.8, roll: -0.06, tall: 1 }], [7.0, { lean: -0.1, roll: 0, tall: 1.07 }], [7.35, { tall: 0.88 }],
    [7.78, { tall: 1.1 }], [8.25, { tall: 1.06, roll: 0 }], [8.6, { tall: 1, roll: 0.13 }], [8.88, { roll: 0.13 }], [9.15, { roll: 0 }], [11.5, { lean: 0 }], [12.2, { lean: 0.45 }], [13.9, { lean: 0.5 }], [14.5, { lean: 0.12 }],
  ]),
];
/** Where it happens, for who only watches. */
const focus = poses([
  [0.9, { x: 0, y: 2.8, z: -2 }], [1.3, { x: -1.46, y: 1.7, z: -0.9 }], [2.2, { x: -0.7, y: 2.3, z: -1.8 }], [3.4, { x: -1.0, y: 1.5, z: -1.4 }], [3.7, { x: 2.3, y: 1.2, z: -0.4 }], [4.3, { x: 0.6, y: 1.4, z: -1.4 }],
  [4.6, { x: AIR.x, y: AIR.y, z: AIR.z }], [8.7, { x: AIR.x, y: AIR.y, z: AIR.z }],
  [9.1, { x: -2.1, y: 1.5, z: 1.2 }], [10.2, { x: -2.1, y: 1.9, z: 1.2 }], [THUMP, { x: ON.x, y: 1.1, z: ON.z }], [SHOVE[0], { x: ON.x, y: 1.1, z: ON.z }], [SHOVE[1], { x: MID.x, z: MID.z }], [14.2, { x: MID.x, y: 1.1, z: MID.z }],
  [14.6, { x: -2.1, y: 1.4, z: 1.2 }], [15.6, { x: -1.6, y: 1.3, z: 1.0 }], [16.2, { x: -2.2, y: 2.4, z: 1.2 }], [17.0, { x: -2.2, y: 2.2, z: 1.2 }], [17.6, { x: 0, y: 2.8, z: -2 }],
]);
// ── and on it goes ──
/** One thing at a time, and long rests between. */
const LIVES = improv({
  asks: [5.6, 7.4], // a hand goes up, and there is an answer
  almost: [3.8, 4.8], // a hand goes up; but no. They only wanted to scratch their head
  drums: [4.2, 5.6], // on the table, until someone looks at that hand
  swivels: [4.6, 6.2], // on their stool, until someone looks at them
  checks: [4.8, 6.4], // is it still the right way up?
  traces: [6.2, 8.4], // one follows it with a finger, and then two do
  stretches: [6.0, 7.2], // one does, and it is catching
}, { seed: 11, pause: [3, 7.5] });
const thumps = (now) => bump(now, THUMP, 0.13);

export default function together({ scene }) {
  const group = new THREE.Group();
  const inner = headcam(scene);
  const film = playback(inner, SPEEDS);
  const lens = { ...inner, of: 'together', on: false, whole: false };
  const who = thinker(scene);
  const room = meeting(scene);
  const others = cast(scene);
  if (!room.group.parent) room.take(group);
  const { people } = room;
  const minds = people.map(({ own }) => {
    if (own) return null;
    const mark = thread({ r: 0.052, closed: true, steps: 70 });
    mark.run(Array.from({ length: 32 }, (_, i) => path(i / 32)).map((o) => o.set((o.x + 0.06) * 0.85, (o.y - 0.25) * 0.95, o.z * 0.2)));
    const inside = new THREE.Group();
    inside.add(mark);
    const o = notion(inside);
    const dots = o.children.slice(2); // they lead down to a head; on a table there is none
    group.add(o);
    return { o, mark, inside, dots };
  });
  const pole = pill(0.05, STANDS.y - 0.4, clay(INK.sky));
  pole.position.set(0, (STANDS.y - 0.4) / 2, STANDS.z - 0.1);
  const ask = balloon({ asks: SIGNS.asks }); // what they thought, said aloud

  // What they draw in the air.
  const air = thread({ r: 0.034, closed: true, steps: 110 });
  air.run(Array.from({ length: 40 }, (_, i) => drawn(i / 40, v3())));
  const photo = broll('watch', { h: 2.5 }); // on the wall, clear of the recording: a real table, and all of them look at the same screen
  group.add(pole, ask, air, photo);
  const mine = people[0];
  const [from, tip, spot] = [v3(), v3(), v3()];

  const seat = people.map(({ x, z, turn }) => ({ x, y: STOOL, z, turn }));
  const spun = seat[4].turn - Math.PI * 4; // once and a half round, and on to where they sat
  const going = [
    ways(seat[0], [
      [3.45, 3.7, { x: 2.5, y: 0, z: 0.75, turn: -3.5 }, { high: 0.3 }], [3.7, 4.5, FRONT, { steps: 2, via: { x: 3.4, z: -2.2 } }],
      [16.75, 16.97, { turn: 1.25 }], [16.95, 17.75, { x: 2.5, y: 0, z: 0.75, turn: -0.5 }, { steps: 2, via: { x: 3.4, z: -2.2 } }], [17.85, 18.15, seat[0], { high: 0.32 }],
    ]),
    ways(seat[1], [[16.55, 16.8, {}, { high: 0.12 }]]),
    ways(seat[2], [
      [1.8, 2.12, THERE, { high: 0.3 }], [2.42, 2.72, {}, { high: 0.42 }], [2.86, 3.18, {}, { high: 0.5 }], [3.28, 3.45, { turn: 0.35 }, { high: 0.06 }],
      [4.15, 4.5, seat[2], { high: 0.34 }], [6.85, 7.1, {}, { high: 0.2 }], [16.45, 16.75, {}, { high: 0.22 }],
    ]),
    ways(seat[3], [[9.9, 10.05, { turn: 2.0 }], [15.76, 16.0, {}, { high: 0.16 }], [16.9, 17.3, { turn: seat[3].turn }]]),
    ways(seat[4], [[7.42, 8.42, { turn: -Math.PI * 4 + 0.1 }], [8.95, 9.45, { turn: spun }], [16.7, 16.95, {}, { high: 0.1 }]]),
  ];
  /** How number i stands or sits at that second. */
  const stands = (i, now) => {
    const s = going[i](now);
    const a = acts[i](now);
    s.tall *= a.tall ?? 1;
    s.lean += a.lean ?? 0;
    s.roll += a.roll ?? 0;
    if (i !== 3) s.y += thumps(now - i * 0.015);
    // They draw it with all of them: along with it, up to it, down to it.
    if (!i) {
      const draws = span(now, 4.35, 4.6, 5.7, 5.95);
      drawn(line(now).ink, tip);
      s.x += draws * 0.3 * tip.x;
      s.tall *= 1 + draws * 0.4 * tip.y;
      s.roll -= draws * 0.1 * tip.x;
    }
    return s;
  };
  /** Where what the one who has it upside down made of it is, and how it is turned; `rim(a)`: where to take hold of it. */
  const theirs = { x: 0, y: 0, z: 0, turned: 0, down: 0 };
  const their = (now, up) => {
    const turned = -(Math.PI / 2) * (seg(now, ...TURNS[0]) + seg(now, ...TURNS[1]));
    const stood = TABLE.y + Math.hypot(HALF[0] * Math.sin(turned), HALF[1] * Math.cos(turned)) + 0.02;
    const lifts = seg(now, PLUCK, PLUCK + 0.14, quick);
    const falls_ = seg(now, PLUCK + 0.12, THUMP, falls);
    const back = seg(now, 11.0, 11.18) - seg(now, 11.2, 11.3);
    const goes = seg(now, SHOVE[0], SHOVE[1], quick);
    const nears = seg(now, 15.4, 15.65);
    const k = clamp((now - THROW[0]) / (THROW[1] - THROW[0]));
    const x = mix(mix(ON.x - 0.12 * back, MID.x, goes), ON.x - 0.1, nears);
    const z = mix(mix(ON.z, MID.z, goes), ON.z + 0.05, nears);
    const y = stood + 0.12 * nears;
    theirs.x = mix(mix(up.x, x, falls_), up.x, k);
    theirs.y = mix(mix(up.y + 0.12 * lifts, y, falls_), up.y, k) + 0.9 * 4 * k * (1 - k) * (1 - 0.3 * k);
    theirs.z = mix(mix(up.z, z, falls_), up.z, k);
    theirs.turned = turned - Math.PI * k;
    theirs.down = Math.min(falls_, 1 - seg(k, 0.6, 1));
    return theirs;
  };
  const rim = (a, dz = 0) => {
    const own = a - theirs.turned;
    return [theirs.x + Math.cos(a) * 0.52 * Math.hypot(Math.cos(own), 0.62 * Math.sin(own)), theirs.y + Math.sin(a) * 0.52 * Math.hypot(Math.cos(own), 0.62 * Math.sin(own)), theirs.z + 0.04 + dz];
  };

  return {
    group,
    lens,
    waits: 1.1,
    arrive: WALK[1] - 1.1,
    journey: JOURNEY,
    still: JOURNEY + DONE + 1,
    update({ tells, t, entered: e, out, left, clock, hero, cam, away }) {
      const again = t - e > 0.5;
      const goes = again ? 1 : 0;
      const now = t - JOURNEY + (again ? DONE : 0);
      tells.since = again ? 99 : t; // (for the sentence above the table: film/unfinished.js)
      photo.plays(again ? e - AGAIN : now + 3.4, 1 - clamp(out * 4), !!left);
      photo.scale.setScalar(STAGE.phone ? 0.86 : 1); // (whole, in a narrow window as well)
      photo.position.set((STAGE.phone ? 2.75 : 3.25) + (left ? 0 : away), 4.0, -3.2);
      const here = 1 - out;
      const act = LIVES(Math.max(now - DONE, 0));
      const T = act.lasts;
      /** Of what they do now, if it is `is`: on from a to b, off from c to d. */
      const does = (is, ...when) => (now > DONE && act.is === is ? span(act.k, ...when) : 0);
      const turn = now > DONE && act.is === 'asks' ? 1 + Math.floor(act.r(1) * 3.99) : 2; // who has a question
      const asks = does('asks', 0.5, 1.0, 2.2, 2.7);
      const asked = Math.max(asks, again ? 0 : span(now, 3.3, 3.6, 4.6, 4.85)) * (1 - clamp(out * 4)); // in the place of their cloud
      const answers = does('asks', 2.4, 3.0, T - 1.0, T - 0.3);
      const at = left || again ? 0 : away;

      // ── they carry it over ──
      const f = strides(t, WALK[0], WALK[1], clock);
      const up = goes || seg(t, ...LIFT);
      const down = goes || seg(t, ...DOWN);
      const off = goes || seg(t, 1.0, 2.0);
      const sits = goes || seg(t, 5.9, 6.75, ease.sine);
      const onto = goes || clamp((t - 6.75) / 0.3);
      const round = Math.sin(Math.PI * sits);
      let one = {
        x: bend(mix(PLANNER.x, 0, off), 3.4, 2.5, sits),
        y: f.y * (1 - down) + 0.1 * Math.sin(sits * Math.PI * 2) ** 2,
        // Along the front of the calendar, and not to the back before it is behind them (the owner,
        // 2026-12-23: "He clips through the jira board on his way to the meeting").
        z: bend(mix(PLANNER.z, -1.3, goes || seg(t, 2.1, 3.3, ease.sine)), -2.6, 0.75, sits) - 0.22 * span(t, 3.5, 4.1, 4.5, 5.2), // (round the one who sits there already)
        turn: mix(mix(mix(PLANNER.turn, Math.PI / 2, seg(t, 0.7, 1.3)), 0, seg(t, 4.4, 5.1) * (1 - seg(t, 5.75, 6.0))), -0.4, seg(t, 6.2, 6.7)),
        roll: f.roll * (1 - down) + 0.055 * Math.sin(sits * Math.PI * 2) * round,
        lean: 0.4 * round,
        // They gather for it, heave, and it is up; at the pole they are on their toes. And hop onto the stool.
        tall: 1 - 0.16 * span(t, 0.35, 0.6, 0.62, 0.95) + 0.12 * span(t, 0.95, 1.3, 1.35, 1.7) - 0.1 * span(t, 4.75, 5.0, 5.05, 5.4) + 0.16 * span(t, 5.2, 5.6, 5.75, 6.0)
          - 0.16 * span(t, 6.5, 6.7, 6.72, 6.8) + 0.12 * span(t, 6.74, 6.84, 6.95, 7.05) - 0.2 * span(t, 7.03, 7.12, 7.13, 7.35),
      };
      if (onto > 0) Object.assign(one, { x: mix(2.5, mine.x, onto), y: STOOL * onto + 0.32 * 4 * onto * (1 - onto), z: mix(0.75, mine.z, onto), turn: mix(-0.4, mine.turn, ease.sine(onto)) });
      if (now > 0) {
        const is = stands(0, now);
        one = { ...is, tall: is.tall * (again ? 1 : one.tall), lean: is.lean * (again ? 1 : seg(now, 0, 0.5)) };
      }
      let screen = blend(LEFT_AT, overhead(one, { tilt: f.tilt }), up);
      screen.z -= 0.5 * Math.sin(Math.PI * up); // (round the back of his head)
      screen = blend(screen, STANDS, down);
      // It is up: it still sways a little; and it feels it when someone jumps at it.
      if (!again) {
        const sways = (since, how) => (since > 0 ? how * Math.exp(-since * 4) * Math.sin(since * 13) : 0);
        screen.rz += (sways(t - 5.7, 0.05) + sways(now - 2.57, 0.022) + sways(now - 3.02, 0.03)) * down;
      }
      Object.assign(hero, placed(screen));
      if (!left) room.take(group);
      if (room.holds(group)) room.draw({ at, here });
      // It comes up out of the floor, and goes back into it.
      const stem = goes && !left ? seg(e, 0.2, 0.9) : seg(t, DOWN[0], DOWN[1]) * (1 - clamp(out * 2.5));
      pole.visible = stem > 0.01;
      pole.scale.y = Math.max(stem, 0.01);
      pole.position.y = ((STANDS.y - 0.4) / 2) * stem;

      // ── what is on ──
      const came = left ? 0 : inner.take(group);
      const melt = Math.max(came * (1 - seg(e, 0.4, 1.2)), clamp(out * 1.6));
      film.put(group, { e, now, left, clock });
      lens.on = inner.holds(group) && melt < 0.995;
      if (lens.on) {
        const stops = again ? 0 : Math.max(span(now, 1.4, 1.55, 4.35, 4.5), span(now, 6.6, 6.75, 16.4, 16.6));
        inner.show({ melt, lit: 0, says: 0, stops, bar: again ? 0 : span(now, 1.0, 1.4, 17.0, 17.8), noted: 3 });
      }

      // ── who sits there ──
      if (!left) {
        who.take(group, clock, 0.6);
        others.take(group, clock);
      }
      const ours = room.holds(group); // `packet` goes on with the same people
      const looksAt = focus(now);
      const watched = [looksAt.x, looksAt.y, looksAt.z];
      const people_ = people.map((_, i) => (i ? stands(i, now) : one));
      const eye = (i) => [people_[i].x, people_[i].y + 1.2, people_[i].z];
      const seen = above(3, people_[3], from);
      const it = their(now, seen);
      const table = it.down; // how far what they made of it is off their head
      const piece = now > 0.3 && now < DONE - 0.6; // else there is only the screen
      // Is it still the right way up? A little to the one side, a little to the other; yes.
      const tilts = now > DONE && act.is === 'checks' ? poses([[1.3, { a: 0 }], [2.0, { a: 0.34 }], [2.5, { a: 0.34 }], [3.1, { a: -0.12 }], [T - 1.1, { a: 0 }]])(act.k).a : 0;
      const tilted = (dx) => [seen.x + dx * Math.cos(tilts), seen.y + dx * Math.sin(tilts) - 0.12, seen.z + 0.16];
      const pats = (a, b, fast) => span(now, a, a + 0.12, b - 0.12, b) * Math.sin(now * fast);

      /** They take hold of it at `a`, twice: a quarter round, and once more. */
      const grip = (a) => TURNS.map(([p, q], n) => [span(now, p - (n ? 0.22 : 0.3), p - 0.04, q, q + (n ? 0.25 : 0.12)), a - (Math.PI / 2) * seg(now, p, q)]);
      people.forEach(({ x, z, own }, i) => {
        const me = people_[i];
        let [l, r] = [[-0.38, 0.6, 0.2], [0.38, 0.6, 0.2]];
        const g = (to) => grasp(me, to);
        const sees = [];
        // They see it coming, over someone's head.
        const waits = again ? 0 : 1 - seg(t, 5.6, 6.4);
        if (waits) sees.push([own ? 0 : waits, [mix(-4, 0, seg(t, 3.8, 5.0)), 2.6, mix(1.5, -1.8, seg(t, 3.8, 5.0))]]);
        if (piece) sees.push([Math.min(seg(now, 0.6 + i * 0.05, 1.0 + i * 0.05), 1 - seg(now, 17.6, 18.2)), watched]);
        // To who asks; to who answers.
        sees.push([0.8 * asks * (i === turn ? 0 : 1), eye(turn)], [0.8 * answers * (own ? 0 : 1), eye(0)], [0.7 * answers * (own ? 1 : 0), eye(turn)]);
        let shakes = 0;
        let spins = 0; // while they go round they look straight ahead
        if (own) {
          drawn(line(now).ink, tip);
          const draws = [AIR.x + tip.x, AIR.y + tip.y, AIR.z + tip.z + 0.05];
          const open = span(now, 5.8, 6.0, 6.6, 7.1);
          const w = clock * 4.4;
          sees.push([span(now, 1.0, 1.2, 1.35, 1.6), [0, 2.8, -2]], [span(now, 3.3, 3.5, 3.6, 3.8), eye(2)], [span(now, 5.75, 6.0, 6.2, 6.5), eye(4)], [span(now, 7.0, 7.3, 8.5, 8.8), eye(4)]);
          sees.push([span(now, 11.6, 11.8, 14.2, 14.5), [it.x, it.y, it.z]], [span(now, 14.5, 14.8, 16.2, 16.5), eye(3)]);
          r = hold(r, [
            [span(now, 1.12, 1.3, 1.6, 1.95), [0.42, 1.38, 0.42]], // stop
            [open, [0.66, 1.12, 0.3]],
            ...grip(0.35).map(([k, a]) => [k, g(rim(a, 0.05))]),
            [span(now, 16.3, 16.5, 16.75, 17.0), [0.12, 1.42, 0.36]], // phew
            [answers, [0.26 + 0.12 * Math.sin(w), 0.86 - 0.09 * Math.sin(w * 2), 0.55]],
          ]);
          l = hold(l, [
            [span(now, 4.3, 4.55, 5.75, 5.95), g(draws)],
            [open, [-0.66, 1.12, 0.3]],
            [span(now, 11.7, 11.98, 13.5, 13.8), g([0.1, TABLE.y + 0.06, -0.62])], // leaning on the table
            [answers, [-0.26 + 0.12 * Math.sin(w), 0.84 + 0.09 * Math.sin(w * 2), 0.55]],
          ]);
        }
        if (i === 1) {
          // They know this one. A wave, for who comes; and later on they clap.
          const waves = span(t, 3.9, 4.2, 5.0, 5.3);
          const claps = span(now, 6.35, 6.5, 7.15, 7.3) + span(now, 16.3, 16.45, 17.2, 17.4);
          const c = 0.09 + 0.09 * Math.sin(now * 17);
          sees.push([span(now, 5.9, 6.05, 6.25, 6.4), above(1, me, spot).toArray()]);
          r = hold(r, [[waves, [0.46 + 0.1 * Math.sin(t * 11), 1.42, 0.16]], [claps, [c, 1.05, 0.46]]]);
          l = hold(l, [[claps, [-c, 1.05, 0.46]]]);
        }
        if (i === 2) {
          const [first, second] = [[-0.8, 2.42, -1.8], [-0.6, 2.7, -1.8]];
          const says = span(now, 3.35, 3.55, 4.0, 4.15);
          const cheers = span(now, 6.75, 6.9, 7.1, 7.3) + span(now, 16.4, 16.55, 16.8, 17.1);
          sees.push([span(now, 0.8, 1.0, 1.3, 1.5), eye(0)], [span(now, 1.6, 1.8, 3.1, 3.3), [-0.5, 2.6, -2]], [span(now, 3.25, 3.4, 4.0, 4.2), [2.1, 1.5, 1.1]], [span(now, 6.2, 6.35, 6.6, 6.8), above(2, me, spot).toArray()]);
          l = hold(l, [
            [span(now, 0.9, 1.08, 1.7, 1.85), [-0.36 + 0.1 * Math.sin(now * 14), 1.62, 0.1]], // me, me
            [span(now, 2.2, 2.48, 2.6, 2.74), g(first)],
            [span(now, 2.76, 2.94, 3.06, 3.22), g(second)],
            [says, [-0.5, 1.0 + 0.05 * Math.sin(now * 9), 0.38]],
            [cheers, [-0.44, 1.58, 0.08]],
          ]);
          r = hold(r, [[says, [0.5, 1.0 + 0.05 * Math.sin(now * 9 + 1), 0.38]], [cheers, [0.44, 1.58, 0.08]]]);
        }
        if (i === 3) {
          // Arms crossed, or drumming on the table.
          const drums = again ? 0 : 1 - seg(t, 5.2, 5.6);
          const crossed = again ? 0 : seg(t, 5.3, 5.8) * (1 - seg(now, 9.65, 9.85));
          const edge = [x * 0.72, TABLE.y + 0.06, z - 0.12];
          const [a, b] = [span(now, PLUCK - 0.22, PLUCK, 10.8, 10.98), span(now, 10.95, 11.1, SHOVE[1], 11.75)]; // plucked; shoved
          const nears = span(now, 14.95, 15.4, THROW[0] + 0.3, THROW[0] + 0.4);
          const palms = (d) => g([it.x - 0.26, it.y - 0.02, it.z + d]);
          const own_ = [it.x, it.y, it.z];
          sees.push([span(now, 0.6, 0.85, 1.3, 1.6), own_], [span(now, 7.3, 7.6, 7.9, 8.2), own_], [span(now, 8.8, 9.0, 9.4, 9.7), eye(0)], [span(now, 9.7, 9.9, 15.0, 15.2) * (1 - span(now, 14.6, 14.75, 15.05, 15.2)), own_], [span(now, 14.6, 14.8, 15.1, 15.35), eye(0)], [span(now, 15.4, 15.5, 16.9, 17.2), own_]);
          shakes = 0.42 * pats(8.95, 9.85, 11);
          l = hold(l, [
            [drums, [grasp(me, edge)[0], grasp(me, edge)[1] + 0.05 * Math.max(0, Math.sin(clock * 9)), grasp(me, edge)[2]]],
            [crossed, [0.13, 0.7, 0.38]],
            [a, palms(0.18)], [b, palms(0.18)],
            ...grip(Math.PI + 0.3).map(([k, a]) => [k, g(rim(a, 0.05))]),
            [nears, palms(0.18)],
            [span(now, THROW[0] + 0.08, THROW[0] + 0.26, 16.25, 16.8), [-0.4, 1.6, 0.2]],
          ]);
          r = hold(r, [
            [crossed, [-0.13, 0.62, 0.42]],
            [a, palms(-0.18)], [b, palms(-0.18)],
            [span(now, 11.75, 11.98, 13.5, 13.8), g([-1.15, TABLE.y + 0.06, 0.1])],
            [nears, palms(-0.18)],
            [span(now, THROW[0] + 0.08, THROW[0] + 0.26, 16.25, 16.8), [0.4, 1.6, 0.2]],
          ]);
        }
        if (i === 4) {
          const swivels = again ? 0 : 1 - seg(t, 4.6, 5.4);
          me.turn += 0.55 * swivels * Math.sin(clock * 1.5);
          spins = span(now, 7.3, 7.5, 8.2, 8.5);
          sees.push([span(now, 6.7, 7.0, 7.2, 7.75), above(4, me, spot).toArray()], [span(now, 7.3, 7.6, 8.85, 9.1), [0.6, 3.0, 12]]);
          l = hold(l, [[spins, [-0.68, 1.12, 0]]]);
          r = hold(r, [[spins, [0.68, 1.12, 0]]]);
        }
        if (now > DONE) {
          const at_ = act.k;
          if (i === 1) {
            const c = at_ * 1.9 - 2.2;
            const two = does('traces', 2.2, 2.9, T - 1.5, T - 0.9);
            r = hold(r, [[two, [0.24 - 0.2 * Math.sin(c), 1.02 + 0.09 * Math.sin(c * 2), 0.5]]]);
            sees.push([does('traces', 1.3, 1.7, 2.5, 3.0), eye(2)], [does('traces', T - 1.6, T - 1.3, T - 0.6, T - 0.1), eye(2)]);
          }
          if (i === 2) {
            const c = at_ * 1.9;
            const [half, head] = [does('almost', 0.3, 0.65, 1.2, 1.7), does('almost', 1.4, 1.8, T - 0.9, T - 0.4)];
            l = hold(l, [[half, [-0.38, 1.4, 0.14]], [head, [-0.3, 1.43 + 0.025 * Math.sin(at_ * 9), -0.02]], [does('traces', 0.4, 0.9, T - 1.4, T - 0.8), [-0.24 + 0.2 * Math.sin(c), 1.02 + 0.09 * Math.sin(c * 2), 0.5]]]);
            me.tall *= 1 + 0.07 * half;
            sees.push([half, eye(0)], [head, [0, 1.0, 0.6]], [does('traces', 0.3, 0.8, T - 1.7, T - 1.4), [0, 2.8, -2]], [does('traces', T - 1.5, T - 1.2, T - 0.5, T - 0.1), eye(1)], [does('drums', 1.5, 1.9, T - 1.2, T - 0.8), [people[3].x * 0.72, TABLE.y, people[3].z]]);
          }
          if (i === 3) {
            const taps = does('drums', 0.3, 0.7, T - 1.9, T - 1.5);
            const feelsIt = does('checks', 0.9, 1.3, T - 0.9, T - 0.4);
            l = hold(l, [[taps, g([x * 0.72, TABLE.y + 0.06 + 0.05 * Math.max(0, Math.sin(clock * 9)) * taps, z - 0.12])], [feelsIt, g(tilted(0.36))]]);
            me.tall *= 1 + 0.08 * feelsIt;
            sees.push([does('drums', T - 2.0, T - 1.7, T - 0.9, T - 0.5), eye(2)], [does('checks', 0.2, 0.7, T - 0.7, T - 0.2), above(3, me, spot).toArray()]);
          }
          if (i === 4) {
            const on = does('swivels', 0.2, 1.4, T - 2.0, T - 1.2);
            me.turn += 0.6 * on * Math.sin(at_ * 2.1);
            me.tall *= 1 + 0.05 * does('swivels', T - 1.6, T - 1.3, T - 0.8, T - 0.3);
            sees.push([does('swivels', T - 1.7, T - 1.4, T - 0.8, T - 0.3), eye(0)]);
          }
          if (own) sees.push([does('swivels', 2.0, 2.4, T - 1.1, T - 0.7), eye(4)], [does('stretches', T - 1.8, T - 1.5, T - 1.2, T - 0.9), eye(4)], [does('stretches', T - 1.2, T - 0.9, T - 0.6, T - 0.2), eye(3)]);
          // One does it, and the next, and the next.
          const nth = [-1, 0, -1, 2, 1][i];
          if (nth >= 0) {
            const from_ = 0.1 + nth * 1.45;
            const wide_ = 0.42 + 0.2 * act.r(5 + i);
            const up = does('stretches', from_, from_ + 0.7, from_ + 1.2, from_ + 1.8);
            l = hold(l, [[up, [-wide_, 1.78 - 0.4 * wide_, -0.08]]]);
            r = hold(r, [[up, [wide_, 1.78 - 0.4 * wide_, -0.08]]]);
            me.tall *= 1 + 0.12 * up;
            me.lean -= 0.45 * up;
            sees.push([up, [me.x * 1.6, 3.6, me.z - 2]], [nth ? does('stretches', from_ - 1.0, from_ - 0.6, from_ - 0.2, from_ + 0.2) : 0, eye(nth === 1 ? 1 : 4)]);
          }
        }
        const others_ = [1, 2, 3, 4, 0].filter((n) => n !== i);
        const free = now > DONE ? glances(now - DONE, [[0, 0.03], feels(me, [[1, eye(others_[0])]]), [0, 0.1], feels(me, [[1, eye(others_[1])]]), feels(me, [[1, eye(others_[3])]]), [0.12, 0.4]], { seed: 40 + i, every: [3.5, 10], takes: 0.7 }) : undefined;
        const [look, down_] = feels(me, sees, free);
        // Whose turn it is has a hand up; and the others nod.
        const n = T - 1.3 + i * 0.12;
        const nods = does('asks', n, n + 0.2, n + 0.25, n + 0.5) + (i === 3 ? 1.5 * span(now, 14.9, 15.08, 15.1, 15.32) + 1.1 * span(now, 15.3, 15.46, 15.48, 15.7) : 0) + (i && i !== 3 ? 0.8 * span(now, 13.9 + i * 0.12, 14.02 + i * 0.12, 14.05 + i * 0.12, 14.25 + i * 0.12) : 0) + (i === 3 ? 0.7 * span(now, 1.3, 1.42, 1.45, 1.6) : 0);
        if (i === turn && !own && asks) [r] = [hold(r, [[asks, [0.42, 1.5, 0.16]]])];
        me.lean += 0.05 * Math.sin(clock * 0.45 + i * 2) + (i === turn ? 0.12 * asks : 0) + (own ? 0.15 * answers : 0);
        const how = { ...me, look: look * (1 - spins) + shakes, down: down_ + 0.6 * nods };
        if (own) {
          if (!who.holds(group)) return;
          const g_ = again ? 0 : seg(t, 0.35, 0.6) * (1 - seg(t, DOWN[1] - 0.05, DOWN[1] + 0.35));
          const h = grips(one, screen, 1 - Math.min(up, 1 - down * 0.9));
          const hands = { lx: l[0], ly: l[1], lz: l[2], rx: r[0], ry: r[1], rz: r[2] };
          for (const k in hands) hands[k] = mix(hands[k], h[k], g_);
          who.put({ ...how, ...hands, size: 1 - clamp(out * 1.4), bubble: 0 }, clock);
          return;
        }
        if (ours) others.put(i, { ...how, l, r, size: 1 - clamp(out * 1.3) }, clock);
        // What they make of it; and then the same.
        const mind = minds[i];
        const [rolled, size, part] = MAKES[i];
        const same = again ? 1 : SEES[i] ? seg(now, ...SEES[i], ease.land) : seg(now, TURNS[0][0], TURNS[1][1]);
        const all = again ? 1 : SEES[i] ? clamp(same) : seg(now, 13.3, 13.9);
        const late = stands(i, now - 0.1); // it comes after them
        above(i, late, mind.o.position).add(spot.set(at, (late.y - STOOL) * 0.8 + 0.03 * Math.sin(clock * 1.3 + i), 0));
        if (i === 3) mind.o.position.lerp(spot.set(it.x + at, it.y, it.z), now > PLUCK && now < THROW[1] ? 1 : 0);
        mind.o.rotation.z = 0.03 * Math.sin(clock + i) * (1 - (i === 3 ? table : 0)) + (i === 3 ? (again ? 0 : it.turned) + tilts : 0);
        // (Over by half a turn is right again; and thrown up it goes round, and what is in it stays as it is.)
        mind.inside.rotation.z = i === 3 && !again ? rolled * (1 - clamp(-it.turned / Math.PI)) - it.turned : rolled * (1 - same);
        mind.inside.scale.setScalar(mix(size, 1, same));
        mind.mark.show(0, mix(part, 1, all), 1, 0);
        const lit = i === 3 ? span(now, FITS[1] - 0.08, FITS[1] + 0.08, FITS[1] + 0.1, FITS[1] + 0.6) : SEES[i] ? span(now, SEES[i][1] - 0.2, SEES[i][1], SEES[i][1] + 0.05, SEES[i][1] + 0.5) : 0;
        const wave = span(now, 16.6 + i * 0.12, 16.75 + i * 0.12, 16.8 + i * 0.12, 17.1 + i * 0.12);
        const pops = again ? seg(e, 0.2, 0.8) : seg(now, 0.05 + i * 0.16, 0.5 + i * 0.16, ease.land);
        grow(mind.o, pops * (1 - clamp(out * 4)) * (1 - (i === turn ? seg(asked, 0, 0.6) : 0)), LARGE[i] * (1 + 0.14 * lit + 0.1 * wave));
        if (i === 3) {
          // It lands on the table, and on a head.
          const lands = span(now, THUMP - 0.02, THUMP + 0.06, THUMP + 0.07, THUMP + 0.25) + 0.6 * span(now, THROW[1] - 0.02, THROW[1] + 0.06, THROW[1] + 0.07, THROW[1] + 0.3);
          mind.o.scale.y *= 1 - 0.22 * lands;
          mind.o.scale.x *= 1 + 0.12 * lands;
        }
        mind.dots.forEach((o) => grow(o, i === 3 ? 1 - clamp(table * 4) : 1));
      });

      // ── what is drawn in the air ──
      const ink = again ? 0 : line(now).ink;
      const fits = seg(now, FITS[0], FITS[1], falls);
      from.set(AIR.x + at, AIR.y + 0.02 * Math.sin(clock * 1.4) + 0.3 * bump(now, THUMP + 0.03, 0.3), AIR.z);
      air.position.copy(from).lerp(spot.set(it.x + at, it.y, it.z + 0.1), fits);
      air.scale.setScalar(mix(1, 0.37, fits) * (1 + 0.1 * span(now, 5.75, 5.95, 6.0, 6.4)));
      air.show(0, ink, now > DRAW[0] && now < FITS[1] + 0.02 && !again ? 1 - clamp(out * 4) : 0, ink >= 1 ? 0 : 0.05);

      // ── who has the word ──
      ask.draw(people_[turn], { asks: asked }, 0.92);
      if (ask.visible) ask.position.copy(above(turn, stands(turn, now - 0.1), spot)).add(from.set(at, -0.6, 0.12));

      const back = goes || seg(t, 3.6, 6.4);
      Object.assign(cam, ROOMS.together);
    },
  };
}
