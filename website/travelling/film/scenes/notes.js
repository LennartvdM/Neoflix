/**
 * Notes: "Write down what you see. What goes further is up to you."
 *
 * (The owner, 2026-12-22: "He should physically draw his practice curve on the
 * white board, and physically pick the notes and place them from the
 * whiteboard on the screen … sophisticated pixar manoeuvres"; and later that
 * day: "His 'note taking' should be a scroll step. Before that step he doesn't
 * yet know what to do".)
 *
 * JOURNEY. That's it! Wherever they are in their day at the desk (idle.js: at
 * the window, half round on the chair, with a cup in their hand) they shoot
 * up, come back by the shortest way, put down what they have, drop into the
 * chair and stop the film. How long that takes depends on where they were.
 * PLACE. They kick off from the desk, whirl across the room on their chair,
 * hop off; the chair rolls away. They take the pen and draw it with all of
 * them: on their toes for what is high, down on their knees for what is low.
 * The pen flies back to its ledge. A step back, head to one side: yes. Three
 * notes, slapped on beside it, where the questions are. Then they want them
 * on the screen: one in the one hand, one in the other, and there is a
 * third. It goes on the forehead, where the camera was. They look at us with
 * it. A jump for the highest, and they drop into the chair they pull up.
 * AND ON IT GOES (`ACTS`), small and calm: there is nothing left to look for.
 * They stop it once more, run it back, and watch that slowly. They do it after
 * it with their hands in the air. They roll over to the board and go along the
 * line with a finger. They press on the notes: they stick. They look out of
 * the window, from their chair. Nothing leaves this room until they say so.
 */
import * as THREE from 'three';
import { ROOMS } from '../operator.js';
import { clamp, ease, grow, mix, seg, span, v3 } from '../kit.js';
import { grasp, hold, poses } from '../acting.js';
import { AGAIN, broll } from '../broll.js';
import { NOTE, NOTES, OPEN, headcam, note } from '../headcam.js';
import { placed } from '../carry.js';
import { playback } from '../playback.js';
import { BOARD, CUP, DESK, MONITOR, SEAT, WALL, office } from '../office.js';
import { BROW, reach, thinker } from '../thinker.js';
import { glances } from '../improv.js';
import { REST, left as leftBy, near, script, stands, steams } from './idle.js';
import { lived } from './lives.js';
import { colleague, enters } from './peer.js';

/** The piece has its own seconds: `GO` is when they are on their chair again and off they go; until it is over the film stands still. */
const GO = 4.55;
const STOP = [GO - 0.1, 25.0];
const LANDS = 1.3; // so long after that we have arrived
const MARKED = [0.24, 0.46, 0.71]; // of the way along it: where the three questions are

// ── the piece ──
const ACT = [GO, 25.1];
const DONE = 25.5;
/** On the floor before the board: `a` along it, `b` off it. */
const before = (a, b) => {
  const [c, s] = [Math.cos(BOARD.turn), Math.sin(BOARD.turn)];
  return { x: BOARD.x + a * c + b * s, z: BOARD.z - a * s + b * c };
};
const TO = 2.1 + Math.PI * 2; // turned to the board, once round on the chair
const FLAT_ON = Math.PI + BOARD.turn + Math.PI * 2; // straight at it
const AT_SCREEN = { x: 1.42, z: -0.16, turn: 3.93 };
const DRAW = [7.25, 10.9];
const [NOTED, PICKED, STUCK] = [[13.5, 14.7, 15.9], [17.5, 18.3, 19.54], [22.15, 22.92, 23.78]];
/** Where on the board they are. */
const SPOTS = [[-0.68, 0.5], [0.6, 0.5], [0.06, -0.54]];
const { out: quick, in: falls, io, sine } = ease;
const body = poses([
  [4.0, { x: SEAT.x, y: SEAT.y, z: SEAT.z, turn: SEAT.turn, lean: 0.06, roll: 0, tall: 1, look: 0.03, down: 0.05 }],
  [4.6, { tall: 1, lean: 0.06, down: 0.05, x: SEAT.x, z: SEAT.z, turn: SEAT.turn }],
  // They gather; and off.
  [4.95, { tall: 0.84, lean: 1.0, down: 0.2, x: SEAT.x - 0.08, z: SEAT.z - 0.06 }], [5.02, { turn: SEAT.turn - 0.12 }],
  [5.2, { tall: 1.08, lean: -1.0, down: -0.2, look: 0 }, quick], [5.75, { lean: -0.5 }],
  [5.95, { x: 2.0, z: 0.5, turn: TO + 0.1, tall: 0.84, lean: 0.4, y: SEAT.y }, quick],
  // Hop.
  [6.2, { y: 0.78, tall: 1.17, lean: 0.1, down: 0 }, quick], [6.45, { ...before(-0.95, 0.9), y: 0, turn: TO, tall: 1.1 }, falls],
  [6.54, { tall: 0.78, lean: 0.3 }, quick], [6.8, { tall: 1.06, lean: 0.1 }], [7.0, { tall: 1, lean: 0.35, down: 0.5 }], [7.2, { lean: 0.15, down: 0 }],
  // (Here they draw: see `drawing`.)
  [11.0, { ...before(-0.95, 0.9), turn: TO, y: 0, roll: 0, look: 0, tall: 1 }], [11.2, { lean: -0.2 }],
  // A step back. The pen finds its own way.
  [11.85, { ...before(-0.3, 1.5), turn: TO + 0.35, lean: -0.15, look: 0 }, io],
  [12.05, { roll: 0 }], [12.3, { roll: 0.17 }], [12.45, { roll: 0.17 }], [12.7, { roll: -0.13, down: 0 }], [12.85, { roll: -0.13 }], [13.0, { roll: 0, down: 0.45, turn: TO + 0.35, ...before(-0.3, 1.5) }], [13.15, { down: 0 }],
  // One. Two. Three.
  [13.5, { ...before(-1.05, 0.88), turn: TO, tall: 0.92, lean: 0 }, io], [13.82, { tall: 1.13, y: 0.05, lean: 0.4 }, quick], [14.4, { tall: 1.1, y: 0.05, lean: 0.35, turn: TO, ...before(-1.05, 0.88) }],
  [14.75, { ...before(-0.2, 0.86), turn: TO + 0.2, tall: 0.88, y: 0, lean: 0 }, io], [15.02, { tall: 1.16, y: 0.08, lean: 0.4 }, quick], [15.6, { tall: 1.12, y: 0.08, lean: 0.35, turn: TO + 0.2, ...before(-0.2, 0.86) }],
  [15.95, { ...before(-0.95, 0.88), turn: TO + 0.2, tall: 1.05, y: 0, lean: 0 }, io], [16.22, { tall: 0.82, lean: 0.9, down: 0.35 }, quick], [16.85, { tall: 0.84, lean: 0.85, down: 0.35, turn: TO + 0.2 }],
  // And off with them. The first sticks.
  [17.1, { ...before(-1.02, 0.86), turn: TO, tall: 1.12, y: 0.05, lean: 0.4, down: -0.1, look: 0 }, io], [17.35, { tall: 1.12, lean: 0.4 }], [17.49, { tall: 1.16, lean: -0.3 }], [17.62, { tall: 0.94, lean: -0.7, y: 0, ...before(-1.02, 0.86) }, quick],
  [18.02, { ...before(-0.2, 0.84), turn: TO + 0.2, tall: 1.15, y: 0.08, lean: 0.4 }, io], [18.28, { tall: 1.16, lean: 0.1 }], [18.42, { tall: 0.96, lean: -0.5, y: 0, look: 0 }, quick],
  // A hand full. The other hand full. Hm.
  [18.6, { look: -0.95, down: 0.25, lean: 0, tall: 1 }, quick], [18.78, { look: -0.95 }], [18.95, { look: 0.95 }, quick], [19.08, { look: 0.95, down: 0.25, ...before(-0.2, 0.84), turn: TO + 0.2 }],
  [19.3, { look: 0, down: 0, lean: -0.7, tall: 1.06, ...before(-0.36, 0.68), turn: FLAT_ON }, io],
  [19.52, { lean: 0.78, tall: 1 }, falls], [19.62, { lean: 0.8, tall: 0.95 }], [19.85, { lean: -0.6, tall: 1.12 }, quick], [20.05, { lean: 0, tall: 1, turn: FLAT_ON, ...before(-0.36, 0.68), down: 0 }],
  // They look at us; then up, at what is there.
  [20.5, { ...before(-0.4, 1.2), turn: Math.PI * 2 + 0.12, down: 0, roll: 0, tall: 0.96 }, io], [20.65, { tall: 1.02 }], [20.75, { down: 0 }], [20.92, { down: -0.55, roll: 0.09, lean: -0.1 }, quick], [21.2, { down: -0.5, roll: 0.09, turn: Math.PI * 2 + 0.12, ...before(-0.4, 1.2), tall: 1 }],
  [21.85, { ...AT_SCREEN, down: 0, roll: 0, lean: 0.1 }, io],
  // The highest: up!
  [21.98, { tall: 0.8, lean: 0.2, down: -0.3, y: 0 }, quick], [22.13, { tall: 1.18, y: 0.42, lean: 0.5 }, quick], [22.19, { y: 0.42, tall: 1.14 }], [22.38, { y: 0, tall: 1.06, lean: 0.2 }, falls], [22.46, { tall: 0.8, down: 0 }, quick], [22.66, { tall: 1.03, lean: 0 }],
  [22.9, { lean: 0.6, tall: 1.02 }, falls], [23.12, { lean: 0.05, tall: 1 }],
  // And the one on the forehead: it holds on.
  [23.3, { lean: 0 }], [23.44, { lean: -0.6, tall: 1.13, down: -0.3 }], [23.55, { lean: 0.15, tall: 0.95, down: 0 }, quick], [23.76, { lean: 0.55, tall: 0.94, down: 0.2 }], [24.12, { lean: 0.5, tall: 0.95, down: 0.2, ...AT_SCREEN, y: 0 }],
  // The chair, please.
  [24.4, { y: 0.55, tall: 1.12, lean: 0, down: 0 }, quick], [24.64, { x: SEAT.x, y: SEAT.y, z: SEAT.z, turn: SEAT.turn, tall: 1.05 }, falls], [24.72, { tall: 0.8 }, quick], [24.92, { tall: 1.05, lean: -0.1 }], [25.1, { tall: 1, lean: 0.06, down: 0.05, look: 0.03 }],
]);
/** The chair: with them, off by itself, and back under them just in time. */
const AWAY = { x: 0.35, z: 1.15 };
const chairs = poses([
  [5.95, { x: 2.0, z: 0.5, turn: TO + 0.1 }], [7.7, { ...AWAY, turn: TO + 6.4 }, quick],
  [24.14, { ...AWAY, turn: TO + 6.4 }], [24.6, { x: SEAT.x, z: SEAT.z, turn: SEAT.turn + Math.PI * 4 }, sine],
]);
/** How the line comes: it dwells, it runs. */
const lines = poses([[DRAW[0], { ink: 0 }], [8.1, { ink: 0.2 }], [8.75, { ink: 0.48 }, io], [9.4, { ink: 0.6 }], [10.45, { ink: 0.95 }, io], [DRAW[1], { ink: 1 }, quick]]);

// ── and on it goes ──
const SITS = { x: SEAT.x, y: SEAT.y, z: SEAT.z, turn: SEAT.turn };
/** `off` their right hand is not on the desk; `eyes` they look at the screen, whichever way they sit. */
const ONE = { ...SITS, tall: 1, lean: 0.06, roll: 0, look: 0, down: 0.05, tilt: 0, eyes: 1, off: 0, back: 0, up: 0, wide: 0, mimes: 0, chin: 0, taps: 0, traces: 0, edge: 0, push: 0 };
const AT_BOARD = { ...before(-0.62, 1.12), turn: BOARD.turn + Math.PI + 0.06 };
const ACTS = {
  // Once more, that. Slowly.
  again: [[7.0, 9.0], (r, T) => ({
    one: [[0.5, { lean: 0.35, tall: 0.98 }], [0.9, { push: 0 }], [1.1, { push: 1 }], [1.3, { push: 0 }], [1.7, { tall: 1.03, lean: 0.1 }], [2.7, { lean: 0.15 }], [3.3, { lean: 0.7, tall: 0.96, tilt: 0 }], [4.0, { tilt: 0.18 }], [T - 1.8, { lean: 0.75, tilt: 0.18, tall: 0.96 }], [T - 1.2, { lean: 0, tilt: 0, down: 0.05 }], [T - 0.95, { down: 0.3 }], [T - 0.7, { down: 0.05 }]],
    more: { runs: [[1.2, 0], [1.9, -1.6], [2.8 + 0.4 * r(1), 0], [3.3 + 0.4 * r(1), 0.45], [T - 1.5, 1]], stops: [1.2, 3.3 + 0.4 * r(1)] },
  })],
  // The window. Hands behind the head.
  dreams: [[6.0, 8.5], (r, T) => ({ one: [[0.4, { off: 1, tall: 0.97 }], [1.3, { turn: 3.35, eyes: 0, down: -0.2, lean: -0.22 }], [1.6, { back: 1 }], [T * 0.5, { look: 0.25, turn: 3.3 }], [T - 1.7, { look: -0.2, down: -0.28, turn: 3.36, back: 1, lean: -0.24, eyes: 0 }], [T - 0.8, { back: 0, lean: 0.1 }]] })],
  // Aah.
  stretches: [[3.2, 4.2], (r, T) => ({ one: [[0.5, { off: 1, tall: 0.94, lean: 0.2 }], [1.3, { up: 1, tall: 1.16, lean: -0.3, down: -0.35, eyes: 0.4 }], [1.7, { roll: 0.1 }], [T - 1.4, { roll: -0.08, up: 1, tall: 1.15, lean: -0.3, down: -0.3, eyes: 0.4 }], [T - 0.8, { up: 0, roll: 0, tall: 0.95, lean: 0.15, down: 0.1 }]] })],
  // They do it after it, in the air; and again.
  mimes: [[5.4, 7.0], (r, T) => ({ one: [[0.6, { off: 1, lean: 0.15 }], [1.1, { mimes: 1, tall: 1.02 }], [T * 0.6, { tilt: 0.12, lean: 0.2 }], [T - 1.6, { mimes: 1, tilt: 0.12, tall: 1.02 }], [T - 1.2, { mimes: 0, tilt: 0, down: 0.05 }], [T - 0.95, { down: 0.35 }], [T - 0.7, { down: 0.05 }]] })],
  // Hm.
  thinks: [[4.2, 5.8], (r, T) => ({ one: [[0.6, { chin: 1, off: 1, lean: 0.2 }], [1.1, { tilt: 0.24 }], [T * 0.55, { tilt: 0.24 }], [T * 0.55 + 0.4, { tilt: -0.18 }], [T - 1.3, { tilt: -0.18, chin: 1, lean: 0.2 }], [T - 0.8, { tilt: 0, chin: 0 }]] })],
  // One, two, three: they stick.
  taps: [[4.6, 5.6], (r, T) => ({ one: [[0.7, { lean: 0.55, off: 1, taps: 0.01, eyes: 1 }], [1.1, { taps: 1 }], [T - 1.3, { taps: 1, lean: 0.6, tall: 1.02 }], [T - 0.8, { taps: 0, lean: 0.1 }]] })],
  // Over to the board; with a finger along the line: is it what is on there?
  traces: [[8.4, 10.0], (r, T) => ({
    one: [[0.35, { eyes: 1, off: 1, tall: 0.92, lean: 0.4 }], [0.5, { edge: 1 }], [0.65, { edge: 1, tall: 0.9 }], [0.95, { edge: 0, tall: 1.05, lean: -0.3, wide: 0.6 }, quick], [1.25, { x: 1.75, z: 0.42, eyes: 0 }, falls], [2.1, { ...AT_BOARD, tall: 0.94, lean: 0.25, wide: 0 }, quick], [2.4, { traces: 0, tall: 1.02 }], [2.8, { traces: 1 }], [T - 3.2, { traces: 1, tilt: 0 }], [T - 2.9, { traces: 0, tilt: 0.16 }], [T - 2.5, { look: -0.9, tilt: 0.16 }], [T - 2.1, { ...AT_BOARD, look: -0.9, tilt: 0.16, tall: 0.92, lean: 0.35 }], [T - 1.95, { tilt: 0, eyes: 0 }], [T - 1.75, { tall: 1.05, lean: -0.1, look: -0.5 }, quick], [T - 1.2, { x: 1.75, z: 0.42, eyes: 0 }], [T - 0.5, { ...SITS, tall: 0.95, look: 0, eyes: 1 }]],
    more: { line: [2.8, T - 3.2] },
  })],
};
const lives = lived(ACTS, { rest: { one: ONE }, seed: 7, pause: [1.6, 4.4] });
/** How fast it runs, from now on: whatever they still stop, as far as it is known. */
const runs = (now, speeds, known) => {
  const row = lives.until(Math.max(now - DONE, 0) + 12).filter((o) => o.is === 'again');
  for (; known.n < row.length; known.n += 1) {
    const { from: a, lasts, r } = row[known.n];
    ACTS.again[1](r, lasts).more.runs.forEach(([k, fast]) => speeds.push([DONE + a + k, fast]));
  }
};

/** The colleague goes again, out of whatever they were doing. */
const STANDS = { y: 0, roll: 0, look: 0, down: 0.05, lean: 0.1, tall: 1, left: [-0.38, 0.6, 0.18], right: [0.38, 0.6, 0.18] }; // (as office.js has them)
const goesOff = (e) => {
  const goes = { ...STANDS, ...enters(1 - seg(e, 0, 1.8), true) };
  const had = colleague();
  const k = seg(e, 0, 0.5);
  if (!had || k >= 1) return goes;
  for (const n of ['y', 'roll', 'look', 'down', 'lean', 'tall']) goes[n] = mix(had[n] ?? STANDS[n], goes[n], k);
  for (const n of ['left', 'right']) goes[n] = goes[n].map((v, i) => mix((had[n] ?? STANDS[n])[i], v, k));
  return goes;
};

/** From whatever they were doing, back to the chair: one script (idle.js). */
function returns(from, warm, level) {
  const s = script(from);
  const up = s.now.up > 0.5;
  const far = s.now.z < -0.9;
  const cup = s.now.held > 0.5;
  // That's it! With whatever is in that hand; the other one goes up.
  s.also(0, 0.25, { chin: 0, behind: 0, edge: 0, high: 0, press: 0, push: 0, pours: 0, gait: 0, tip: 0, sip: 0, wide: 0, free: 0, tilt: 0, roll: 0, look: 0, off: 1 });
  if (!cup) s.also(0, 0.3, { reach: 0, carry: 0 });
  else s.also(0, 0.3, { reach: 0, carry: 1 });
  s.to(0.12, { tall: 0.92, down: 0 }).also(0, 0.2, { tall: 1.14, lean: -0.35, down: -0.35, shout: 1 }, quick).wait(0.42);
  if (up || s.now.y < SEAT.y * 0.6) {
    // (Whoever was just stepping off the chair is on the floor by now.)
    s.key(s.t, s.t + 0.15, { up: 1, y: 0 });
    s.also(0, 0.25, { tall: 1, lean: 0.16, down: 0, shout: 0 });
    if (far || Math.hypot(s.now.x - 1.98, s.now.z + 0.22) > 0.35) s.back_to_desk(s.now.x < 0 ? 3.6 : far ? 2.8 : 2.0);
    s.sits_down(0.5);
  } else {
    s.key(s.t, s.t + 0.2, { up: 0 });
    s.also(0, 0.2, { shout: 0 });
    s.also(0, 0.3, { x: SEAT.x, z: SEAT.z, y: SEAT.y });
    s.to(0.5, { turn: s.way(SEAT.turn), tall: 0.98, lean: 0.1, down: 0.05, eyes: 1 }, ease.out);
  }
  // (From the cup straight on to that button: the hand need not come back first.)
  if (cup) s.also(0, 0.3, { lean: 0.35 }).lets_go(CUP.desk).also(-0.1, 0.35, { off: 0 }).also(0.08, 0.36, { reach: 0 }).wait(0.12);
  // And that stops.
  s.also(0, 0.3, { off: 0, down: 0.05, eyes: 1, lean: 0.2 });
  if (!cup) s.also(0, 0.3, { carry: 0, reach: 0 });
  s.wait(0.24).to(0.12, { push: 1 });
  const stop = s.t;
  s.to(0.14, { push: 0, lean: 0.06, tall: 1 });
  return { s, takes: s.t, stop, warm, level };
}

export default function notes({ scene }) {
  const group = new THREE.Group();
  const inner = headcam(scene);
  const [speeds, known] = [[[0, 1], [STOP[0], 0], [25.2, 1]], { n: 0 }]; // (it stands still as long as they are at it)
  const film = playback(inner, speeds);
  let way = returns({ ...REST }, () => 0);
  /** The piece's own second, `t` after setting off. */
  const own = (t) => t - way.takes + GO;
  const who = thinker(scene);
  const room = office(scene);
  if (!room.group.parent) room.take(group); // so that it can be made ready with the scene
  const lens = { ...inner, of: 'notes', on: false, whole: false };
  const photo = broll('notes', { h: 2.1 }); // on the window: a real hand that writes something down, while they draw it on the board
  group.add(photo);
  const slips = NOTES.map(({ tone }) => {
    const o = note(tone);
    group.add(o);
    return o;
  });
  const [spot, tip, pen, from] = [v3(), v3(), v3(), v3()];
  const flat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, BOARD.turn, 0));
  const [turned, roll] = [new THREE.Quaternion(), new THREE.Quaternion()];
  const ahead = v3(0, 0, 1);
  const across = v3(1, 0, 0);
  let gone = 0;

  return {
    group,
    lens,
    arrive: 1,
    /** Told to go: from what they are doing now. */
    ready(clock) {
      const was = leftBy(scene, clock);
      way = was ? returns(was.s, was.warm) : returns({ ...REST }, () => 0);
    },
    get journey() {
      return way.takes + LANDS;
    },
    get still() {
      return way.takes - GO + 9.9;
    },
    update({ t, entered: e, out, left, clock, hero, cam, away }) {
      const again = t - e > 0.5; // from the other side: they are done, and still there
      const now = again ? e + DONE : own(t);
      photo.plays(again ? e - AGAIN : own(t) - DRAW[0] - 0.1, 1 - clamp(out * 4), !!left);
      photo.position.set(0.4 + (left ? 0 : away), 3.62, WALL.z + 0.5);
      const there = left ? 0 : away; // (it is the same room; but if we were still on our way to it, they come along with it)
      const comes = !again && now < GO + 0.25; // on their way back to the chair
      const rest = now > DONE;
      const life = lives(now - DONE); // (as they rest, until then)
      const act = life.at.one;
      const settled = seg(now, DONE, DONE + 0.7);
      runs(now, speeds, known);
      const acts = !again && now > ACT[0] && now < ACT[1];
      const one = { x: SEAT.x, y: SEAT.y, z: SEAT.z, turn: SEAT.turn, tall: 1, lean: 0.06, roll: 0 };
      if (rest) {
        const { x, y, z, turn, tall, lean, roll } = act;
        // (Never more than half a turn off: whoever takes them over in the middle of a spin need not unwind it.)
        Object.assign(one, { x, y, z, turn: SEAT.turn + near(turn - SEAT.turn), tall, lean, roll });
      }
      Object.assign(hero, placed(MONITOR));
      hero.x += there; // (it stands on that desk: it was in the air by itself, in the corridor, for who scrolls on at once)

      // ── the room ──
      if (!left) room.take(group);
      const ink = again || now > DRAW[1] ? 1 : now > DRAW[0] ? lines(now).ink : 0;
      room.mark(ink, tip, true); // almost: see `peer`
      if (acts) {
        Object.assign(one, body(now));
        // The line, with all of them: along with it, up to it, down to it.
        const drawing = span(now, 7.05, 7.4, 10.9, 11.2);
        const [aside, high] = [clamp((tip.x - BOARD.x) / 0.8, -1, 1), clamp((tip.y - 1.68) / 0.42, -1, 1)];
        const goes = before(-0.95 + 0.5 * (aside + 1), 0.88 - 0.05 * high);
        one.x = mix(one.x, goes.x, drawing);
        one.z = mix(one.z, goes.z, drawing);
        one.y += drawing * 0.13 * Math.max(high, 0);
        one.tall = mix(one.tall, 1 + (high > 0 ? 0.13 : 0.17) * high, drawing);
        one.lean = mix(one.lean, 0.3 - 0.25 * high, drawing);
        one.roll = mix(one.roll, -0.13 * aside, drawing);
        const sees = near(Math.atan2(tip.x - one.x, tip.z - one.z) - one.turn);
        one.look = mix(one.look, clamp(sees, -1, 1), drawing);
        one.down = mix(one.down, -0.35 * high, drawing);
        // They walk on two feet, though nobody has ever seen them.
        const walks = Math.max(span(now, 13.15, 13.25, 13.4, 13.5), span(now, 14.42, 14.5, 14.65, 14.74), span(now, 15.62, 15.7, 15.85, 15.94), span(now, 20.05, 20.2, 20.4, 20.5), span(now, 21.2, 21.35, 21.7, 21.84), span(now, 11.25, 11.4, 11.7, 11.85));
        one.y += walks * 0.06 * Math.abs(Math.sin(now * 8));
        one.roll += walks * 0.05 * Math.sin(now * 8);
      }
      // The pen: from its ledge, and when they are done with it, through the air back to it.
      const line = life.more?.line;
      const traced = line ? seg(life.k, ...line, sine) : 0;
      const flies = seg(now, 11.12, 11.86, (k) => k);
      const grip = acts ? Math.min(seg(now, 6.98, 7.12), 1 - flies) : 0;
      if (now < 11.12) pen.copy(tip);
      const seat = acts && now > 5.95 ? chairs(now) : one;
      const back = comes ? stands(way.s.at(t), t, clock) : null;
      const cup = back ? { ...back.cup, warm: steams(way.warm(t)) } : null;
      if (room.holds(group)) room.draw({ at: there, chair: back && now < GO ? back.chair : seat, cup, pours: back ? back.pours : 0, ink: left && !again ? room.drawn() : ink, pen: grip > 0 && !left ? pen : null, grip, spin: flies > 0 && flies < 1 ? 4 * flies * (1 - flies) : 0, guest: again && e < 1.8 ? goesOff(e) : null, clock });

      // ── what is on ──
      const came = left ? 0 : inner.take(group);
      if (!left) gone = clock; // left without taking it along: it dissolves at once
      const melt = Math.max(came * (1 - seg(e, 0.4, 1.2)), seg(clock - gone, 0, 0.5));
      film.put(group, { e, now, left, clock });
      lens.on = inner.holds(group) && melt < 0.995 && out < 0.99;
      const stuck = again ? 3 : STUCK.filter((at) => now > at).length;
      if (lens.on) {
        const stops = Math.max(again ? 0 : span(now, STOP[0], STOP[0] + 0.15, STOP[1], STOP[1] + 0.2), rest && life.more?.stops ? span(life.k, life.more.stops[0], life.more.stops[0] + 0.15, life.more.stops[1], life.more.stops[1] + 0.2) : 0);
        const marks = MARKED.map((at, i) => (again || now > STUCK[i] ? at : -1));
        inner.show({ melt, lit: 0, says: 1 - stops, stops, bar: 1, marks, noted: stuck });
      }

      // ── their hands ──
      const click = rest ? act.push : 0;
      // At rest: one hand on the desk, at the thing that stops it.
      let [l, r] = [[-0.34, 0.62, 0.42], [0.34, 0.62, 0.42]];
      r = hold(r, [[0.98, reach(one, [DESK.x + 1.5, DESK.y + 0.08 - 0.05 * click, DESK.z + 0.42])]]);
      const onScreen = (i) => {
        spot.copy(inner.noteAt(i)).multiplyScalar(MONITOR.s / OPEN.s);
        return spot.set(spot.x + MONITOR.x, spot.y + MONITOR.y, MONITOR.z + 0.62 * MONITOR.s + 0.1);
      };
      if (rest) {
        const u = now * 2.5;
        // From note to note, and a push on every one of them.
        const [a, b] = [1.1, life.lasts - 1.3];
        const nth = clamp((life.k - a) / (b - a)) * 3;
        const which = Math.min(Math.floor(nth), 2);
        const goes = which && seg(nth - which, 0, 0.45);
        const pushes = Math.sin(Math.PI * clamp((nth - which - 0.5) / 0.4));
        const noted = act.taps > 0 ? onScreen(Math.max(which - 1, 0)).toArray().map((v, i, at) => mix(v, onScreen(which).getComponent(i), goes)) : null;
        const both = (x) => [
          [x > 0 ? act.off : Math.max(act.edge, act.wide, act.back, act.up, act.mimes), [x * 0.42, 0.56, 0.14]],
          [act.edge, act.edge ? grasp(one, [x > 0 ? 1.12 : 0.82, DESK.y + 0.07, -0.85]) : null],
          [act.wide, [x * 0.62, 1.08, -0.05]],
          [act.back, [x * 0.36, 1.16, -0.2]],
          [act.up, [x * 0.32, 1.68, 0.02]],
          [act.mimes, [x * 0.5 + 0.16 * Math.sin(u + (x < 0 ? 0.9 : 0)), 1.2 + 0.1 * Math.sin(u * 2 + (x < 0 ? 0.5 : 0)), 0.3]],
          [x < 0 ? act.chin : 0, [-0.05, 0.93, 0.4]],
          [x > 0 ? act.taps : 0, noted && grasp(one, [noted[0], noted[1], noted[2] + 0.1 - 0.07 * pushes])],
          [x > 0 ? act.traces : 0, act.traces ? grasp(one, room.mark(traced, spot, true).add(from.set(0, 0, 0.06)).toArray()) : null],
        ];
        [l, r] = [hold(l, both(-1)), hold(r, both(1))];
      }
      if (acts) {
        const it = (to, dx = 0, dy = 0, dz = 0.05) => grasp(one, [to.x + dx, to.y + dy, to.z + dz]);
        const board = (i, dx, dy) => it(room.onBoard(...SPOTS[i], from), dx, dy, 0.08);
        const [free, has] = [(x) => [x * 0.42, 0.56, 0.14], (x) => [x * 0.56, 0.98 + 0.03 * Math.sin(now * 5 + x), 0.24]];
        const loose = seg(now, 4.82, 4.92); // (from the button to the edge of the desk, without a detour)
        const wheels = span(now, 5.05, 5.25, 6.1, 6.4);
        // The pen in it, and what they write with it: small, and quick. (Every note by itself: the hand still goes on from the one when the next has begun.)
        const notes = NOTED.flatMap((s, n) => {
          const scribbles = span(now, s + 0.42, s + 0.55, s + 0.9, s + 1.0);
          return [
            [span(now, s - 0.3, s - 0.08, s, s + 0.14), [0.24, 0.55, -0.44]],
            [seg(now, s + 0.04, s + 0.32, falls) * (1 - seg(now, s + 0.92, s + 1.2)), board(n, 0.06 * scribbles * Math.sin(now * 14), 0.035 * scribbles * Math.sin(now * 7) - 0.03)],
          ];
        });
        const pats = Math.max(0, Math.sin((now - 23.8) * 14)) * span(now, 23.8, 23.85, 24.1, 24.15);
        r = hold(r, [
          [loose, free(1)],
          [span(now, GO, 4.82, 5.02, 5.12), grasp(one, [1.12, DESK.y + 0.07, -0.86])],
          [wheels, [0.62, 1.12 + 0.05 * Math.sin(now * 9), -0.1]],
          [span(now, 6.75, 6.98, 7.02, 7.24), it(room.ledge(from))],
          [span(now, 7.04, 7.25, 10.9, 11.08), it(tip, 0.02, -0.03, 0.1)],
          [span(now, 10.92, 11.12, 11.25, 11.7), [0.62, 1.5, 0.1]],
          ...notes,
          [span(now, 17.82, 18.06, 18.3, 18.42), board(1)],
          [span(now, 18.28, 18.45, 22.6, 22.75), has(1)],
          [seg(now, 22.68, 22.92, falls) * (1 - seg(now, 22.98, 23.12)), it(onScreen(1))],
          [span(now, 23.08, 23.28, 23.46, 23.58), [0.08, 1.35 + 0.05 * seg(now, 23.3, 23.44), 0.46 + 0.1 * seg(now, 23.3, 23.44)]],
          [seg(now, 23.5, 23.78) * (1 - seg(now, 24.14, 24.3)), it(onScreen(2), 0, 0, 0.05 + 0.09 * pats)],
          [seg(now, 24.85, 25.1), reach(one, [DESK.x + 1.5, DESK.y + 0.08, DESK.z + 0.42])],
        ]);
        l = hold(l, [
          [loose, free(-1)],
          [span(now, GO, 4.82, 5.02, 5.12), grasp(one, [0.82, DESK.y + 0.07, -0.84])],
          [wheels, [-0.62, 1.12 + 0.05 * Math.sin(now * 9 + 1), -0.1]],
          [span(now, 7.3, 7.6, 10.8, 11.1), [-0.5, 0.7 + 0.12 * Math.sin(now * 3), -0.05]], // for balance
          [span(now, 11.8, 12.1, 12.95, 13.2), [-0.05, 0.93, 0.4]], // hm
          [span(now, 17.02, 17.26, 17.5, 17.66), board(0)],
          [span(now, 17.48, 17.68, 21.95, 22.08), has(-1)],
          [seg(now, 21.98, 22.15, falls) * (1 - seg(now, 22.2, 22.36)), it(onScreen(0))],
          [seg(now, 24.85, 25.1), [-0.34, 0.62, 0.42]],
        ]);
      }
      const seated = { lx: l[0], ly: l[1], lz: l[2], rx: r[0], ry: r[1], rz: r[2] };

      // (Whoever comes from the day at the desk goes on from that very picture.)
      if (!left) who.take(group, clock, e < 0.1 && !again && leftBy(scene, clock) ? 0.01 : 0.6);
      if (who.holds(group)) {
        const hands = { ...seated };
        const eyes = near(Math.atan2(MONITOR.x - one.x, MONITOR.z - one.z) - one.turn);
        // The screen, mostly; the window behind it; what lies on the desk.
        const [glance, dip] = rest ? glances(now, [[0, 0.05], [0, 0.1], [-0.8, -0.1], [0, 0.05], [0.4, 0.4]], { seed: 9, every: [2.5, 6.5] }) : [0, 0.05];
        const idle = settled * (1 - life.busy.one);
        const [sees, low] = [clamp(act.look + act.eyes * near(eyes) + glance * idle, -1.25, 1.25), mix(act.down, dip, idle)];
        const how = { look: eyes, down: 0.05, ...one, ...(rest ? { look: sees, down: low } : {}), ...hands };
        if (back) {
          // In from the way back, into the piece.
          const k = seg(now, GO, GO + 0.25);
          for (const f in back.one) how[f] = f === 'turn' ? how[f] + near(back.one[f] - how[f]) * (1 - k) : mix(back.one[f], how[f] ?? 0, k);
          if (now < GO) how.turn = back.one.turn;
        }
        who.put({ ...how, x: how.x + there, size: 1 - clamp(out * 1.4), bubble: 0 }, clock);
        if (back) who.one.parts.head.rotation.z = back.tilt * (1 - seg(now, GO, GO + 0.2));
        if (rest) who.one.parts.head.rotation.z = act.tilt;
      }

      // ── three notes: out of nowhere, on the board, and then on the screen ──
      slips.forEach((o, i) => {
        o.visible = acts && !left && who.holds(group) && now > NOTED[i] - 0.06 && now < STUCK[i];
        if (!o.visible) return;
        const { left: lh, right: rh, head } = who.one.parts;
        const inHand = (h) => {
          h.getWorldPosition(o.position).sub(group.position);
          o.position.y += 0.04;
          turned.setFromAxisAngle(across, 0.25 * Math.sin(now * 5 + i));
          return o.quaternion.identity().premultiply(turned);
        };
        const [on, off] = [NOTED[i] + 0.32, PICKED[i]];
        if (now < on) {
          inHand(rh);
          room.onBoard(...SPOTS[i], from);
          const k = seg(now, on - 0.12, on);
          o.position.lerp(from, k);
          o.quaternion.slerp(flat, k);
        } else if (now < off) {
          room.onBoard(...SPOTS[i], o.position);
          roll.setFromAxisAngle(ahead, NOTES[i].roll);
          o.quaternion.copy(flat).multiply(roll);
          // It does not want to.
          const tug = seg(now, off - 0.16, off, falls);
          if (i < 2) o.position.addScaledVector(from.set(Math.sin(BOARD.turn), 0.25, Math.cos(BOARD.turn)), 0.16 * tug);
        } else if (i === 2 && now < 23.46) {
          // On the forehead, where the camera was.
          head.updateWorldMatrix(true, false);
          head.localToWorld(o.position.set(0.02, BROW.y - 0.03, BROW.z + 0.01)).sub(group.position);
          head.getWorldQuaternion(o.quaternion);
          o.quaternion.multiply(turned.setFromAxisAngle(across, -0.35)).multiply(roll.setFromAxisAngle(ahead, 0.12));
        } else {
          inHand(i ? rh : lh);
          const k = seg(now, STUCK[i] - 0.1, STUCK[i]);
          o.position.lerp(onScreen(i), k);
          o.quaternion.slerp(roll.setFromAxisAngle(ahead, NOTES[i].roll), k);
        }
        grow(o, seg(now, NOTED[i] - 0.06, NOTED[i] + 0.1), (NOTE.on * MONITOR.s) / OPEN.s);
        // What it says comes as they write it.
        o.children.slice(1).forEach((line, j) => {
          const k = seg(now, NOTED[i] + 0.45 + j * 0.17, NOTED[i] + 0.64 + j * 0.17);
          line.visible = k > 0.01;
          line.scale.x = Math.max(k, 0.01);
          line.position.x = -0.12 + (line.geometry.parameters.width * k) / 2;
        });
      });

      Object.assign(cam, ROOMS.desk);
    },
  };
}
