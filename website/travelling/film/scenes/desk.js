/**
 * Their own desk: "You see it first. What goes further is up to you."
 *
 * (The owner, 2026-12-22: "the doctor who 'owns' his own recording is free
 * to first evaluate it himself. Before sharing. But then he still has to do
 * the act of taking the footage to his own secluded and comfortable desk
 * (overlooking the city)"; and later that day: the board should be empty,
 * "this is an opportunity where he can draw on the white board, write notes
 * and then stick to the screen which he takes further".)
 *
 * JOURNEY. With the screen over their head they walk through the building,
 * and it is still on. Who is about looks up at it. Where the wall opens
 * this time there is a window, a city, and it is day. They put it on the
 * desk, take the camera off, sit down.
 * PLACE. They watch, alone. Stop it; run it back; watch that again, slowly.
 * And then they have it. (The owner: "He should physically draw his practice
 * curve on the white board, and physically pick the notes and place them
 * from the whiteboard on the screen … sophisticated pixar manoeuvres".)
 * They kick off from the desk, whirl across the room on their chair, hop
 * off; the chair rolls away. They take the pen and draw it with all of them:
 * on their toes for what is high, down on their knees for what is low. The
 * pen flies back to its ledge. A step back, head to one side: yes. Three
 * notes, slapped on beside it, where the questions are. Then they want them
 * on the screen: one in the one hand, one in the other, and there is a
 * third. It goes on the forehead, where the camera was. They look at us with
 * it. A jump for the highest, and they drop into the chair they pull up.
 * AND ON IT GOES (`ACTS`), one thing at a time, and nothing leaves this room
 * until they say so. They stop it once more, run it back, and watch that
 * slowly. They do it after it with their hands in the air. They roll over to
 * the board and go along the line with a finger. They press on the notes: they
 * stick. They look out of the window, stretch, hop their chair a bit nearer,
 * and once in a while, as nobody is looking, they go all the way round on it.
 */
import * as THREE from 'three';
import { clamp, ease, grow, mix, seg, span, v3 } from '../kit.js';
import { grasp, hold, poses } from '../acting.js';
import { NOTE, NOTES, OPEN, headcam, note } from '../headcam.js';
import { blend, grips, overhead, placed, strides } from '../carry.js';
import { playback } from '../playback.js';
import { BOARD, DESK, MONITOR, SEAT, office } from '../office.js';
import { BROW, reach, thinker } from '../thinker.js';
import { STAND } from './onfilm.js';
import { glances } from '../improv.js';
import { lived } from './lives.js';
import { enters } from './peer.js';

const WALK = [0.45, 4.9];
const DOWN = [5.0, 6.1];
const JOURNEY = 7.6;
/** How fast it runs, from which second after sitting down on. */
const SPEEDS = [[0, 1], [1.5, 0], [1.9, -1.7], [2.7, 0], [2.9, 0.5], [4.0, 0], [25.2, 1]];
const STOPS = [[1.5, 1.7], [4.0, 25.0]];
const MARKED = [0.24, 0.46, 0.71]; // of the way along it: where the three questions are

// ── the piece ──
const ACT = [4.0, 25.1];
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
const SPOTS = [[-0.68, 0.5], [0.6, 0.5], [-0.34, -0.45]];
const { out: quick, in: falls, io, sine } = ease;
const body = poses([
  [4.0, { x: SEAT.x, y: SEAT.y, z: SEAT.z, turn: SEAT.turn, lean: 0.06, roll: 0, tall: 1, look: 0.03, down: 0.05 }],
  // That's it!
  [4.3, { tall: 1.12, lean: -0.35, down: -0.4 }, quick], [4.6, { tall: 1.08, lean: -0.3, down: -0.35, x: SEAT.x, z: SEAT.z, turn: SEAT.turn }],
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
const near = (a) => Math.atan2(Math.sin(a), Math.cos(a));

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
  // Nobody is looking? All the way round. Well, once more, then.
  spins: [[4.8, 5.8], (r, T) => {
    const rounds = Math.PI * 2 * (r(1) > 0.6 ? 2 : 1);
    return { one: [[0.35, { eyes: 0, look: 0.5 }], [0.8, { look: -0.5 }], [1.1, { look: 0, off: 1 }], [1.4, { turn: SEAT.turn - 0.2, tall: 0.92, lean: 0.35, edge: 1 }], [1.55, { edge: 1 }], [1.8, { edge: 0, wide: 1, tall: 1.05, lean: -0.3 }], [T - 1.5, { turn: SEAT.turn + rounds + 0.12, wide: 1, lean: -0.25, tall: 1.05 }, (k) => 1 - (1 - (k - 0.1 * (1 - Math.exp(-k / 0.1))) / 0.9) ** 2], [T - 1.1, { turn: SEAT.turn + rounds, tall: 0.95, lean: 0.1, wide: 0, eyes: 0 }], [T - 0.9, { roll: 0.09 }], [T - 0.55, { roll: -0.05 }]], ends: { one: { turn: SEAT.turn + rounds } } };
  }],
  // A bit nearer. Hop, hop.
  hops: [[5.0, 6.4], (r, T) => ({ one: [[0.4, { off: 0.4, tall: 0.9, lean: 0.35 }], [0.6, { x: SEAT.x, z: SEAT.z, y: SEAT.y + 0.07, tall: 1.06 }, quick], [0.8, { x: SEAT.x - 0.08, z: SEAT.z - 0.05, y: SEAT.y, tall: 0.9 }, falls], [1.1, { tall: 0.93, y: SEAT.y }], [1.3, { y: SEAT.y + 0.07, tall: 1.06 }, quick], [1.5, { x: SEAT.x - 0.16, z: SEAT.z - 0.1, y: SEAT.y, tall: 0.9 }, falls], [1.9, { tall: 1, lean: 0.5, off: 0 }], [T - 1.8, { lean: 0.5, x: SEAT.x - 0.16, z: SEAT.z - 0.1, tall: 1 }], [T - 1.4, { tall: 0.95, lean: 0.6 }], [T - 0.7, { x: SEAT.x + 0.02, z: SEAT.z + 0.01, lean: -0.1, tall: 1.02 }]] })],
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
/** How fast it runs, also from then on: whatever they still stop, as far as it is known. (They only add what is yet to come.) */
const speeds = [...SPEEDS];
let known = 0;
const ran = (now) => {
  const row = lives.until(Math.max(now - DONE, 0) + 12).filter((o) => o.is === 'again');
  for (; known < row.length; known += 1) {
    const { from: a, lasts, r } = row[known];
    ACTS.again[1](r, lasts).more.runs.forEach(([k, fast]) => speeds.push([DONE + a + k, fast]));
  }
};

export default function desk({ scene }) {
  const group = new THREE.Group();
  const inner = headcam(scene);
  const film = playback(inner, speeds);
  const who = thinker(scene);
  const room = office(scene);
  if (!room.group.parent) room.take(group); // so that it can be made ready with the scene
  const lens = { ...inner, of: 'desk', on: false, whole: false };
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
    waits: 0.25,
    arrive: WALK[1] - 0.25,
    journey: JOURNEY,
    still: JOURNEY + 9.9,
    update({ t, entered: e, out, left, clock, hero, cam, away }) {
      const again = t - e > 0.5; // from the other side: they are done, and still there
      const now = t - JOURNEY + (again ? DONE : 0);
      const walked = again ? 1 : 0;

      // ── the way there ──
      const f = strides(t, WALK[0], WALK[1] + 0.5, clock);
      const desk = walked || seg(t, 4.3, 5.4);
      const down = walked || seg(t, ...DOWN);
      const sits = walked || seg(t, 6.1, 7.2);
      const rest = now > DONE;
      const life = lives(now - DONE); // (as they rest, until then)
      const act = life.at.one;
      const settled = seg(now, DONE, DONE + 0.7);
      ran(now);
      const acts = !again && now > ACT[0] && now < ACT[1];
      const one = {
        x: mix(mix(STAND.x, MONITOR.x, desk), SEAT.x, sits),
        y: f.y * (1 - down) + SEAT.y * seg(sits, 0.55, 1),
        z: mix(mix(mix(STAND.z, 1.0, seg(t, 0.2, 1.2)), -0.3, desk), SEAT.z, sits),
        turn: mix(mix(mix(0, Math.PI / 2, seg(t, 0.1, 0.8)), Math.PI, seg(t, 4.3, 5.1)), SEAT.turn, sits),
      };
      if (walked) one.turn = SEAT.turn;
      if (rest) {
        const { x, y, z, turn, tall, lean, roll } = act;
        // (Never more than half a turn off: whoever takes them over in the middle of a spin need not unwind it.)
        Object.assign(one, { x, y, z, turn: SEAT.turn + near(turn - SEAT.turn), tall, lean, roll });
      }
      const screen = blend(overhead(one, { tilt: f.tilt }), MONITOR, down);
      Object.assign(hero, placed(screen));

      // ── the room comes up ──
      if (!left) room.take(group);
      const offset = left ? 0 : away; // (left behind, the stage moves all of it)
      const ink = again || now > DRAW[1] ? 1 : now > DRAW[0] ? lines(now).ink : 0;
      room.mark(ink, tip);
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
      const seat = acts && now > 5.95 ? chairs(now) : sits > 0.6 ? one : SEAT;
      if (room.holds(group)) room.draw({ at: offset, chair: seat, ink: left && !again ? room.drawn() : ink, pen: grip > 0 && !left ? pen : null, grip, spin: flies > 0 && flies < 1 ? 4 * flies * (1 - flies) : 0, guest: again && e < 1.8 ? enters(1 - seg(e, 0, 1.8), true) : null, clock });

      // ── what is on ──
      const came = left ? 0 : inner.take(group);
      if (!left) gone = clock; // left without taking it along: it dissolves at once
      const melt = Math.max(came * (1 - seg(e, 0.4, 1.2)), seg(clock - gone, 0, 0.5));
      film.put(group, { e, now, left, clock });
      lens.on = inner.holds(group) && melt < 0.995 && out < 0.99;
      const stuck = again ? 3 : STUCK.filter((at) => now > at).length;
      if (lens.on) {
        const stops = Math.max(rest && life.more?.stops ? span(life.k, life.more.stops[0], life.more.stops[0] + 0.15, life.more.stops[1], life.more.stops[1] + 0.2) : 0, ...STOPS.map(([a, b]) => span(now, a, a + 0.15, b, b + 0.2)));
        const marks = MARKED.map((at, i) => (again || now > STUCK[i] ? at : -1));
        inner.show({ melt, lit: 0, says: 1 - stops, stops, bar: seg(t, 6.6, 7.4), marks, noted: stuck });
      }

      // ── their hands ──
      const click = Math.max(rest ? act.push : 0, ...STOPS.map(([a]) => span(now, a - 0.35, a - 0.15, a, a + 0.3)));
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
          [x > 0 ? act.traces : 0, act.traces ? grasp(one, room.mark(traced, spot).add(from.set(0, 0, 0.06)).toArray()) : null],
        ];
        [l, r] = [hold(l, both(-1)), hold(r, both(1))];
      }
      if (acts) {
        const it = (to, dx = 0, dy = 0, dz = 0.05) => grasp(one, [to.x + dx, to.y + dy, to.z + dz]);
        const board = (i, dx, dy) => it(room.onBoard(...SPOTS[i], from), dx, dy, 0.08);
        const [free, has] = [(x) => [x * 0.42, 0.56, 0.14], (x) => [x * 0.56, 0.98 + 0.03 * Math.sin(now * 5 + x), 0.24]];
        const loose = seg(now, 4.1, 4.4);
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
          [span(now, 4.2, 4.35, 4.55, 4.75), [0.32, 1.52, 0.2]], // that's it
          [span(now, 4.68, 4.9, 5.02, 5.12), grasp(one, [1.12, DESK.y + 0.07, -0.86])],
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
          [span(now, 4.68, 4.9, 5.02, 5.12), grasp(one, [0.82, DESK.y + 0.07, -0.84])],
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

      if (!left) who.take(group, clock, 0.6);
      if (who.holds(group)) {
        // They turn round under it: their hands change places there.
        const at = grips(one, screen, down);
        const sides = walked || seg(t, 4.2, 4.8);
        const was = Math.cos(one.turn) < -0.01 ? ['r', 'l'] : ['l', 'r'];
        const h = {};
        for (const k of 'xyz') [h[`l${k}`], h[`r${k}`]] = [mix(at[was[0] + k], at[was[1] + k], sides), mix(at[was[1] + k], at[was[0] + k], sides)];
        const g = walked ? 0 : 1 - seg(t, 6.0, 6.35);
        const hands = {};
        for (const k in h) hands[k] = mix(mix({ lx: -0.4, ly: 0.55, lz: 0.12, rx: 0.4, ry: 0.55, rz: 0.12 }[k], seated[k], seg(sits, 0.6, 1)), h[k], g);
        const eyes = near(Math.atan2(MONITOR.x - one.x, MONITOR.z - one.z) - one.turn) * sits;
        const close = span(now, 2.7, 3.1, 3.7, 4.0);
        // The screen, mostly; the window behind it; what lies on the desk.
        const [glance, dip] = rest ? glances(now, [[0, 0.05], [0, 0.1], [-0.8, -0.1], [0, 0.05], [0.4, 0.4]], { seed: 9, every: [2.5, 6.5] }) : [0, 0.05];
        const idle = settled * (1 - life.busy.one);
        const [sees, low] = [clamp(act.look + act.eyes * near(eyes) + glance * idle, -1.25, 1.25), mix(act.down, dip, idle)];
        who.put({
          look: eyes, down: 0.05 * sits, lean: 0.06 + 0.3 * close - 0.1 * sits * (1 - seg(now, 2.7, 3.1)), roll: f.roll * (1 - down),
          ...one, ...(rest ? { look: sees, down: low } : {}), ...hands, size: 1 - clamp(out * 1.4), bubble: 0, cam: walked ? 0 : 1 - seg(t, 6.2, 6.6),
        }, clock);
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

      const near_ = walked || seg(t, 5.0, 5.3);
      // The camera goes along to the board, and back to the screen.
      const along = rest ? (life.is === 'traces' ? 0.7 * span(life.k, 1.0, 1.3, life.lasts - 1.2, life.lasts - 0.9) : 0) : span(now, 5.2, 5.5, 21.3, 21.6);
      cam.beat = rest ? 40 + life.beat : [0.1, 1.5, 4.2, 6.5, 8.6, 11.1, 12.3, 13.5, 14.7, 15.9, 17.3, 18.6, 19.6, 20.6, 22.2, 23.7, 24.6].filter((at) => now > at).length;
      Object.assign(cam, {
        x: mix(0.3, 1.1, near_) + 0.62 * along,
        y: mix(2.2, 3.0, near_),
        z: mix(10.9, 10.2, near_) - 0.5 * along,
        tx: mix(0.2, 0.25, near_) + 0.62 * along,
        ty: mix(1.85, 1.75, near_),
        tz: mix(0, -1, near_),
      });
    },
  };
}
