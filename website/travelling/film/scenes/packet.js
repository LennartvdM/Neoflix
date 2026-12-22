/**
 * Passed on: "Pack up what you learned. So others can use it too."
 *
 * (The owner, 2026-12-22: "What's more interesting is then how to
 * consolidate that stuff into a packet that can be shared amongst further
 * groups, community, documentation".)
 *
 * JOURNEY. Same table, same people. Two of them lift the screen off its
 * pole, turn round under it, and lay it on the table on its back. They pull
 * its edge up, and it is a box again; a lid comes up behind it. It is a
 * suitcase. In goes the film; in go the three notes; and everyone takes what
 * is over their head and puts it in, or throws it. The lid is pushed shut.
 * It will not stay shut. Again: no. Nobody moves; one looks at us. And then
 * the one who had to be convinced takes a leap and sits on it. From up there
 * they pull a ribbon round it, and tie a bow.
 * PLACE. It is set upright, and there is not one of it. It stays where it is,
 * and three leave: one is carried to another group, who bend over it at once;
 * one is thrown to the community, all round the world; and one is put into the
 * cabinet, with the rest, and pushed until it is in line.
 *   AFTER THAT they stay with it (`LIVES`, improv.js): they look where it all
 * went, and now and then one of them does something about it. The other group
 * turns theirs over to see what is under it. The one in the cabinet has slid
 * out a little.
 */
import * as THREE from 'three';
import { INK, ROLE, ball, clamp, clay, ease, grow, mesh, mix, person, rim, seg, slab, span, thread, v3 } from '../kit.js';
import { grasp, hold, poses } from '../acting.js';
import { BOX, SCREEN_DEEP, path } from '../hero.js';
import { NOTES, OPEN, SCREEN, headcam, note } from '../headcam.js';
import { FLAT } from '../carry.js';
import { STOOL, TABLE, meeting } from '../meeting.js';
import { thinker } from '../thinker.js';
import { LARGE, STANDS, above, facing } from './together.js';
import { glances, improv } from '../improv.js';
import { bump, cast, feels, near, strip, ways } from './round.js';

const JOURNEY = 8.4;
const DONE = 9.2;
/** The lid that will not shut takes its time: these seconds go by more slowly (all below is written as if they did not). */
const SLOW = [4.6, 6.2, 0.4];
const paced = (t) => (t < SLOW[0] ? t : t < SLOW[1] + SLOW[2] ? mix(SLOW[0], SLOW[1], (t - SLOW[0]) / (SLOW[1] - SLOW[0] + SLOW[2])) : t - SLOW[2]);
/** The box, once it stands on the table; `wider` takes it along. */
const S = 0.5;
export const SET = { x: -0.32, y: TABLE.y + (BOX.h * S) / 2, z: TABLE.z + 0.1, rx: 0, ry: 0, rz: 0, s: S };
/** Was it shut and tied when last seen? If not, `wider` has it come up. */
let tiedUp = true;
export const packed = () => tiedUp;
const SMALL = 0.2;
const GROUP = { x: -3.45, z: -2.3 };
const WORLD = { x: 0, y: 3.95, z: -3.2, r: 0.58 };
const CABINET = { x: 3.25, z: -1.9, w: 1.25, h: 2.5, d: 0.62, turn: -0.3 };
const FILED = SMALL * 1.25;
const ENDS = [[GROUP.x, 0.98, GROUP.z + 0.62], [WORLD.x, WORLD.y + 0.1, WORLD.z + WORLD.r], [CABINET.x, 0.9 + (BOX.h * FILED) / 2, CABINET.z + 0.12]];

/** The box, shut, as large as BOX: with a ribbon, and what is in it on its front. */
export function parcel() {
  const g = new THREE.Group();
  g.add(slab(BOX.w, BOX.h, BOX.d, clay(INK.porcelain), { r: 0.3 }));
  const b = band();
  g.add(b);
  return g;
}
const TAPE = { x: -1.05, w: 0.42 };
const [LOOP, KNOTTED] = [new THREE.TorusGeometry(0.2, 0.06, 8, 26), new THREE.SphereGeometry(0.12, 16, 12)];
function band() {
  const g = new THREE.Group();
  const teal = clay('#7fcfd4');
  const strap = slab(TAPE.w, BOX.h + 0.05, BOX.d + 0.12, teal, { r: 0.05, bevel: 0.02 });
  strap.position.set(TAPE.x, 0, 0.02);
  // Two loops, two ends, a knot.
  const bow = new THREE.Group();
  const deep = clay('#62bcc4');
  for (const side of [-1, 1]) {
    const loop = mesh(LOOP, deep);
    loop.scale.set(1.25, 0.72, 1);
    loop.position.set(side * 0.27, 0.07, 0.04);
    loop.rotation.z = side * 0.35;
    const end = slab(0.13, 0.42, 0.05, deep, { r: 0.03, bevel: 0.015 });
    end.position.set(side * 0.14, -0.24, 0.02);
    end.rotation.z = side * 0.42;
    bow.add(loop, end);
  }
  const knot = mesh(KNOTTED, deep);
  knot.scale.z = 0.8;
  knot.position.z = 0.05;
  bow.add(knot);
  bow.position.set(TAPE.x, 0.25, BOX.d / 2 + 0.12);
  const mark = thread({ r: 0.07, closed: true, steps: 80 });
  mark.run(Array.from({ length: 32 }, (_, i) => path(i / 32)).map((o) => o.set((o.x + 0.06) * 1.15, (o.y - 0.25) * 1.7, 0)));
  mark.position.set(0.4, 0, BOX.d / 2 + 0.12);
  mark.show(0, 1, 1, 0);
  g.add(strap, bow, mark);
  Object.assign(g, { strap, bow, mark });
  return g;
}

// ── the piece ──
const { out: quick, in: falls, io } = ease;
const [HEAVE, LAYS, LAID, PULL] = [[1.12, 1.5], [1.95, 2.5], 2.5, [2.78, 3.05]];
const [LID, SITS, KNOT, TIPS] = [[3.05, 3.4], 6.95, 8.05, [9.15, 9.6]];
/** On its back: as far back as it has to be to come to stand at SET when it is tipped up. */
const LIES = { x: SET.x, z: SET.z - ((BOX.h + BOX.d) / 2) * S };
const EDGE = { y: TABLE.y, z: LIES.z + (BOX.h * S) / 2 }; // what it is tipped over
const AJAR = 0.36; // the lid, standing up
const lids = poses([
  [LID[0], { lid: 0 }], [3.32, { lid: 0.3 }, quick], [LID[1], { lid: AJAR }],
  // Shut. Shut!
  [5.0, { lid: AJAR }], [5.25, { lid: 0.93 }, falls], [5.42, { lid: 0.5 }, quick], [5.5, { lid: 0.52 }], [5.7, { lid: 0.95 }, falls], [5.88, { lid: 0.46 }, quick], [6.02, { lid: 0.58 }], [6.14, { lid: 0.53 }], [6.25, { lid: 0.55 }],
  [SITS - 0.08, { lid: 0.55 }], [SITS + 0.02, { lid: 1 }],
]);
const deeps = poses([[PULL[0], { deep: SCREEN_DEEP }], [PULL[1], { deep: 1.08 }, quick], [3.22, { deep: 1 }], [SITS, { deep: 1 }], [SITS + 0.08, { deep: 0.86 }, quick], [SITS + 0.26, { deep: 1.02 }], [SITS + 0.4, { deep: 1 }], [KNOT - 0.2, { deep: 1 }], [KNOT, { deep: 0.95 }, quick], [KNOT + 0.2, { deep: 1 }]]);

const BACK = [{ x: 0.85, y: 0, z: -1.6 }, { x: -1.05, y: 0, z: -1.6 }]; // behind the table, right and left
const TOP = { x: -0.12, y: TABLE.y + BOX.d * S, z: LIES.z, turn: 5.05 }; // on the lid
/** When each lets go of what was over their head; and how it comes there. */
const GIVES = [null, [3.45, 3.85, 4.05], [3.25, 3.6, 3.8], [3.65, 4.0, 4.42], [3.9, 4.28, 4.68]];
/** The three that leave: taken, off, there. */
const TAKES = [[10.0, 11.75], [11.15, 11.95, 12.85], [12.1, 13.45]];
const SHELVED = [13.45, 13.75, 14.0, 14.2];
const HANDED = 11.6;
const LANDS = [HANDED, TAKES[1][2]];
const AT = { group: { x: -2.6, z: -1.5, turn: -1.9 }, cabinet: { x: 3.9, z: -0.72, turn: 4.03 } };
/** Who goes to the cabinet waits until the other one has come down on the world: their seconds run this much behind. */
const WAITS = 0.6;
const theirs = (i, t) => (i === 1 && t > 10 ? Math.max(10, t - WAITS) : t);
const acts = [
  // Whose film it was.
  poses([
    [0.1, { tall: 1, lean: 0.12, roll: 0 }], [0.35, { tall: 1.1, lean: 0.2 }, quick], [0.8, { tall: 1.06 }], [1.1, { tall: 1, lean: 0.12 }],
    [2.4, { tall: 1, lean: 0.2 }], [2.65, { tall: 1.12, lean: 1.45 }], [2.85, { tall: 1.12, lean: 1.45 }], [3.05, { tall: 1.02, lean: 0.5 }], [3.3, { tall: 1.1, lean: 1.3 }], [3.5, { lean: 1.2 }], [3.8, { tall: 1, lean: 0.15 }],
    [5.9, { tall: 1, lean: 0.1 }], [6.1, { tall: 1, lean: 0 }], [6.6, { lean: 0 }], [7.05, { lean: 0.1 }], [9.7, { lean: 0.15, tall: 1 }], [9.9, { lean: 0.1, tall: 1.05 }], [10.3, { tall: 1 }],
    [15.1, { lean: 0.15, tall: 1 }], [15.5, { lean: 1.4, tall: 1.12 }], [16.2, { lean: 1.4, tall: 1.12 }], [16.7, { lean: 0.12, tall: 1 }],
  ]),
  ...[1, 2].map((n) => poses([
    [0.85, { tall: 1, lean: 0 }], [1.05, { tall: 0.84, lean: 0.1 }], [1.35, { tall: 1.14, lean: -0.1 }, quick], [1.55, { tall: 1.02, lean: 0 }],
    [1.92, { tall: 1.06, lean: -0.05 }], [LAID, { tall: 0.94, lean: 1.3 }], [2.75, { tall: 0.86, lean: 1.25 }], [3.02, { tall: 1.13, lean: 0.4 }, quick],
    [GIVES[n][0], { tall: 1.12, lean: -0.1 }, quick], [GIVES[n][1], { tall: 1.02, lean: 1.0 }], [GIVES[n][2], { lean: 0.9 }], [4.3, { lean: 0.1, tall: 1 }],
    [4.72, { lean: 0, tall: 1 }], [4.95, { tall: 1.08, lean: 0.1 }], [5.25, { tall: 0.95, lean: 1.3 }, falls], [5.42, { tall: 1.06, lean: -0.5 }, quick], [5.7, { tall: 0.92, lean: 1.4 }, falls], [5.9, { tall: 1.08, lean: -0.75 }, quick], [6.25, { tall: 1, lean: -0.1 }],
    [8.75, { tall: 1, lean: 0 }], [9.1, { tall: 0.82, lean: 1.2 }], [9.6, { tall: 1.12, lean: 1.2 }, falls], [9.85, { tall: 1, lean: 0.1 }],
    // A copy comes out of it, with a pull.
    ...(n === 2 ? [[9.9, { tall: 1.05, lean: 1.0 }], [10.0, { tall: 1, lean: 1.0 }], [10.3, { tall: 1.12, lean: -0.25 }, quick], [10.55, { tall: 1, lean: -0.1 }], [11.4, { lean: 0 }], [11.6, { lean: 0.5 }], [11.8, { lean: 0.4 }], [12.1, { lean: 0 }], [13.6, { lean: 0 }], [14, { lean: 0.12 }]]
      : [[11.8, { tall: 1, lean: 0 }], [12.0, { tall: 1.05, lean: 1.0 }], [12.1, { tall: 1, lean: 1.0 }], [12.4, { tall: 1.12, lean: -0.25 }, quick], [12.65, { tall: 1, lean: -0.1 }], [13.4, { lean: 0 }], [13.75, { lean: 0.6 }], [13.95, { lean: 0.1 }], [14.02, { lean: 0 }], [14.2, { lean: 0.75, tall: 1.03 }, quick], [14.5, { lean: 0, tall: 1 }], [15.9, { lean: 0 }], [16.2, { lean: 0.12 }]]),
  ])),
  // Who had to be convinced.
  poses([
    [2.4, { tall: 1, lean: 0.12, roll: 0 }], [2.6, { lean: -0.3 }, quick], [3.1, { lean: 0.12 }], [3.45, { tall: 0.95, lean: 0.12 }], [3.65, { tall: 1.14, lean: -0.1 }, quick], [3.85, { tall: 0.9, lean: -0.5 }], [4.05, { tall: 1.12, lean: 0.6 }, quick], [4.4, { tall: 1, lean: 0.12 }],
    [6.05, { lean: 0.05, tall: 1 }], [6.3, { lean: 0.5, tall: 0.96 }], [6.5, { lean: 0.3, tall: 1 }], [SITS, { lean: 0 }],
    // Down on both sides; up with it; and tight.
    [7.15, { tall: 1, lean: 0, roll: 0 }], [7.45, { tall: 0.84, lean: 1.35 }], [7.5, { tall: 0.84, lean: 1.35 }], [7.78, { tall: 1.16, lean: 0.3 }, quick], [7.88, { tall: 0.84, lean: 0.95 }], [KNOT, { tall: 0.96, lean: 0.2 }, quick], [KNOT + 0.15, { tall: 1.1, lean: 0 }], [8.45, { tall: 1.05 }], [8.6, { tall: 1 }],
    [10.8, { tall: 1, lean: 0.12 }], [11.0, { lean: 1.3, tall: 1.05 }], [11.15, { lean: 1.3 }], [11.4, { lean: -0.3, tall: 1.1 }, quick], [11.7, { lean: 0.55, tall: 0.78 }], [11.85, { lean: 0.5, tall: 0.78 }], [12.0, { lean: -0.2, tall: 1.12 }, quick], [12.5, { lean: 0, tall: 1.06 }], [12.8, { tall: 1.08 }], [13.6, { tall: 1, lean: 0.12 }],
  ]),
  // Who is new: over the shoulder, off the board, and in.
  poses([[3.6, { tall: 1, lean: 0.12 }], [3.9, { tall: 1.12, lean: 0 }, quick], [4.15, { tall: 0.84, lean: -0.2 }], [4.3, { tall: 1.14, lean: 0.2 }, quick], [4.7, { tall: 1.02, lean: 0 }], [5.1, { tall: 1, lean: 0.12 }], [6.2, { lean: 0.12 }], [6.3, { lean: 0 }], [7.2, { lean: 0.12 }]]),
];
const focus = poses([
  [0.3, { x: STANDS.x, y: STANDS.y, z: STANDS.z }], [1.6, { x: 0, y: 2.6, z: -1.4 }], [LAID, { x: LIES.x, y: 1.0, z: LIES.z }], [5.0, { x: LIES.x, y: 1.4, z: LIES.z }], [6.45, { x: LIES.x, y: 1.8, z: LIES.z }], [SITS, { x: TOP.x, y: 2.3, z: TOP.z }], [8.6, { x: TOP.x, y: 2.3, z: TOP.z }], [9.1, { x: SET.x, y: 1.3, z: 0.4 }], [9.95, { x: SET.x, y: SET.y, z: SET.z }],
  [10.35, { x: -1.0, y: 1.6, z: -1.2 }], [11.0, { x: -1.8, y: 1.1, z: -1.7 }], [11.4, { x: -1.4, y: 1.2, z: 1.2 }], [11.95, { x: -1.6, y: 2.2, z: 0.8 }], [12.8, { x: 0, y: 3.9, z: -3 }], [13.2, { x: 0, y: 3.9, z: -3 }], [13.9, { x: 3.2, y: 1.2, z: -1.4 }], [15.0, { x: 3.2, y: 1.2, z: -1.4 }], [15.5, { x: SET.x, y: 1.4, z: SET.z }],
]);

const BEATS = [1.0, 2.5, 3.6, 5.2, 6.6, 7.8, 9.2, 10.2, 11.5, 12.8, 14.1, 15.5];
// ── and on it goes ──
const OVER = 17.4;
const LIVES = improv({
  pats: [3.6, 4.6], // well done, box
  waves: [4.8, 6.0], // to those who have it now; and one of them waves back
  throws: [4.4, 5.6], // once more, small, without anything in the hand
  slides: [6.0, 7.2], // the one in the cabinet has come out a little: back with it
  listens: [4.8, 6.4], // is there anything to be heard in it?
  turns: [6.0, 8.0], // the others turn theirs over: what is under it?
  travels: [5.0, 6.5], // on the world it goes on
}, { seed: 23, pause: [3, 7.5] });

export default function packet({ scene }) {
  const group = new THREE.Group();
  const inner = headcam(scene);
  const lens = { ...inner, of: 'packet', on: false, whole: false };
  const who = thinker(scene);
  const room = meeting(scene);
  const cast_ = cast(scene);
  if (!room.group.parent) room.take(group);
  const { people } = room;

  // The box is the hero; what belongs to it goes where it goes.
  const box = new THREE.Group();
  const seal = band();
  box.add(seal);
  group.add(box);
  const ribbon = clay('#7fcfd4');
  const ribbons = [0, 1, 2].map(() => {
    const o = slab(TAPE.w * S, 1, 0.03, ribbon, { r: 0.01, bevel: 0.008 });
    group.add(o);
    return o;
  });
  const slips = NOTES.map(({ tone }) => {
    const o = note(tone);
    group.add(o);
    return o;
  });
  // What they had over their heads.
  const gifts = people.slice(1).map(() => {
    const o = thread({ r: 0.052, closed: true, steps: 70 });
    o.run(Array.from({ length: 32 }, (_, i) => path(i / 32)).map((q) => q.set((q.x + 0.06) * 0.85, (q.y - 0.25) * 0.95, q.z * 0.2)));
    o.show(0, 1, 1, 0);
    group.add(o);
    return o;
  });
  // What is there to send it to stands with the place.
  const place = new THREE.Group();
  group.add(place);
  const copies = ENDS.map(() => {
    const o = parcel();
    place.add(o);
    return o;
  });

  // Another group.
  const others = [[-0.62, 0.1, ROLE.nurse], [0, -0.35, ROLE.guide], [0.62, 0.05, ROLE.other]].map(([x, z, tone]) => {
    const p = person({ tone, size: 0.86 });
    p.position.set(GROUP.x + x, 0, GROUP.z + z);
    place.add(p);
    return p;
  });
  // The community: the world, and who is in it.
  const globe = new THREE.Group();
  const turns = new THREE.Group();
  turns.add(ball(WORLD.r, clay('#b4c5f7')));
  const pins = Array.from({ length: 9 }, (_, i) => {
    const y = 0.75 - (i / 8) * 1.35;
    const a = i * 2.4;
    const r = Math.sqrt(1 - y * y);
    const o = v3(Math.cos(a) * r, y, Math.sin(a) * r);
    const pin = ball(0.06, clay([INK.iris, '#74bcc6', INK.slate][i % 3]));
    pin.position.copy(o).multiplyScalar(WORLD.r + 0.02);
    turns.add(pin);
    return { o, pin };
  });
  const arcs = [[0, 3], [3, 5], [5, 2], [2, 4], [4, 7], [1, 6]].map(([a, b]) => {
    const line = thread({ r: 0.014, steps: 40 });
    line.run([0, 0.25, 0.5, 0.75, 1].map((k) => pins[a].o.clone().lerp(pins[b].o, k).normalize().multiplyScalar(WORLD.r * (1.04 + 0.22 * Math.sin(Math.PI * k)))));
    turns.add(line);
    return line;
  });
  globe.add(turns);
  // Documentation.
  const cabinet = new THREE.Group();
  const { w, h, d } = CABINET;
  const back = slab(w - 0.04, h - 0.04, 0.06, clay(INK.mist), { r: 0.1 });
  back.position.z = -d / 2 + 0.03;
  cabinet.add(rim(w, h, d, 0.09, clay('#ffffff'), { r: 0.12 }), back);
  [-0.42, 0.36].forEach((y) => {
    const o = slab(w - 0.14, 0.06, d - 0.06, clay('#ffffff'), { r: 0.02, bevel: 0.01 });
    o.position.y = y;
    cabinet.add(o);
  });
  const file = (x, y, tall, tone) => {
    const o = slab(0.13, tall, d - 0.2, clay(tone), { r: 0.03, bevel: 0.012 });
    o.position.set(x, y + tall / 2, 0);
    cabinet.add(o);
  };
  ['#a5b4f5', INK.sky, '#9ad4d8', INK.sky, '#a5b4f5', '#9ad4d8'].forEach((tone, i) => file(-0.42 + i * 0.165, 0.4, 0.56 + 0.08 * (i % 3), tone));
  [INK.sky, '#9ad4d8', '#a5b4f5', INK.sky, INK.sky].forEach((tone, i) => file(-0.42 + i * 0.165, -1.13, 0.5 + 0.07 * ((i * 2) % 3), tone));
  cabinet.position.set(CABINET.x, h / 2, CABINET.z);
  cabinet.rotation.y = CABINET.turn;
  place.add(globe, cabinet);
  const out3 = [Math.sin(CABINET.turn), Math.cos(CABINET.turn)]; // straight out of the cabinet

  const seat = people.map(({ x, z, turn }) => ({ x, y: STOOL, z, turn }));
  const going = [
    ways(seat[0], [[5.92, 6.15, { turn: -1.25 }], [6.5, 6.75, { turn: seat[0].turn }], [9.75, 10.0, {}, { high: 0.12 }]]),
    ways(seat[1], [
      [0.5, 0.85, { ...BACK[0], turn: -Math.PI }, { high: 0.3 }], [1.6, 1.85, { turn: 0 }, { high: 0.05 }], [9.65, 9.8, { turn: -0.35 }], [12.4, 13.35, { ...AT.cabinet, y: 0 }, { steps: 2, via: { x: 2.4, z: -1.75 } }],
      [14.5, 15.15, { x: 2.5, z: -0.72, turn: 4.6 }, { steps: 1 }], [15.3, 15.62, { ...seat[1], turn: seat[1].turn + Math.PI * 2 }, { high: 0.32 }],
    ]),
    ways(seat[2], [
      [0.4, 0.75, { ...BACK[1], turn: Math.PI }, { high: 0.3 }], [1.6, 1.85, { turn: 0 }, { high: 0.05 }], [9.65, 9.8, { turn: 0.35 }], [10.5, 11.35, { ...AT.group, y: 0 }, { steps: 2, via: { x: -1.8, z: -2.15 } }],
      [11.95, 12.65, { x: -2.15, z: -1.15, turn: 1.2 }, { steps: 1 }], [12.95, 13.27, { ...seat[2] }, { high: 0.32 }],
    ]),
    ways(seat[3], [
      [6.5, SITS, TOP, { high: 0.95 }], [8.7, 9.1, seat[3], { high: 0.5 }], [10.75, 10.95, { turn: 1.75 }], [11.45, 11.7, { turn: 2.55 }], [11.9, 12.3, {}, { high: 0.18 }], [13.4, 13.7, { turn: seat[3].turn }],
    ]),
    ways(seat[4], [[4.22, 4.56, {}, { high: 0.3 }], [4.95, 5.2, {}, { high: 0.12 }]]),
  ];
  const stands = (i, sec) => {
    const t = theirs(i, sec);
    const s = going[i](t);
    const a = acts[i](t);
    s.tall *= a.tall ?? 1;
    s.lean += a.lean ?? 0;
    s.roll += a.roll ?? 0;
    // What comes down on the table makes everyone hop.
    s.y += bump(t, LAID + i * 0.012, 0.06) + (i === 3 ? 0 : bump(t, SITS + i * 0.015, 0.13)) + (i === 1 || i === 2 ? 0 : bump(t, TIPS[1] + i * 0.012, 0.07));
    if (i === 3 && t > SITS && t < 8.7) s.y += (deeps(t).deep - 1) * BOX.d * S; // it gives under them
    return s;
  };
  const middle = v3();
  /** Where the box is at that second: `hero`'s own words. */
  const boxAt = (t) => {
    const up = seg(t, ...HEAVE);
    const over = seg(t, LAYS[0], LAYS[1]);
    const { deep } = deeps(t);
    const s = mix(mix(STANDS.s, 0.82, up), S, over);
    const tips = seg(t, TIPS[0], TIPS[1], falls);
    const rx = (-Math.PI / 2) * Math.min(over, 1 - tips);
    const lies = TABLE.y + (BOX.d * deep * S) / 2 + 0.005;
    if (t < TIPS[0]) {
      middle.set(mix(STANDS.x, LIES.x, over), mix(mix(STANDS.y, 2.68, up) + 0.14 * span(t, 1.15, 1.35, 1.4, 1.7), lies, over), mix(mix(STANDS.z, -1.35, up), LIES.z, over));
      middle.y += 0.25 * Math.sin(Math.PI * over);
    } else {
      // Over its front edge, until it stands.
      const [y, z] = [(BOX.h * S) / 2, (BOX.d * S) / 2];
      middle.set(LIES.x, EDGE.y + y * Math.cos(rx) - z * Math.sin(rx), EDGE.z + y * Math.sin(rx) + z * Math.cos(rx));
    }
    const off = (BOX.d / 2) * (1 - deep) * s;
    // It rocks a little, with whoever is under it, and when it comes to stand.
    const since = t - TIPS[1];
    const rocks = since > 0 ? 0.05 * Math.exp(-since * 6) * Math.sin(since * 15) : 0;
    return { x: middle.x, y: middle.y + Math.sin(rx) * off, z: middle.z - Math.cos(rx) * off, rx: rx + rocks, ry: 0, rz: 0.045 * span(t, 1.15, 1.3, 1.6, 2.0) * Math.sin(t * 6), s, deep };
  };
  const [a, b, c, at, hand] = [v3(), v3(), v3(), v3(), v3()];
  const euler = new THREE.Euler();
  let gone = 0; // when we were last here

  return {
    group,
    lens,
    journey: JOURNEY,
    arrive: 1,
    still: JOURNEY + DONE + 0.6,
    update({ t: real, entered: e, out, left, clock, hero, cam, away }) {
      const again = real - e > 0.5;
      const here = 1 - out;
      const t = paced(real) + (again ? DONE : 0); // from the other side: it has all been done
      const there = left ? 0 : away;
      place.position.x = there;

      // ── the box ──
      const it = boxAt(t);
      const now = t;
      const life = Math.max(t - OVER, 0);
      const act = LIVES(life);
      const T = act.lasts;
      /** Of what they do now, if it is `is`: on from a to b, off from c to d. */
      const does = (is, ...when) => (life > 0 && act.is === is ? span(act.k, ...when) : 0);
      const slid = does('slides', 0.2, 1.4, 3.1, 3.45); // out of its place, and pushed back
      const over_ = does('turns', 0.8, 2.2, T - 2.4, T - 1.2);
      const { lid } = lids(t);
      const open = seg(t, 2.5, 2.9) * (1 - clamp((lid - 0.8) / 0.2));
      Object.assign(hero, FLAT, it, { lid, light: 0.8 * open });
      box.position.set(it.x, it.y, it.z);
      box.rotation.set(it.rx, 0, it.rz);
      box.scale.setScalar(it.s);
      box.updateMatrixWorld(true);
      /** Of the box, as large as BOX, a place in the room. */
      const of = (x, y, z) => a.set(x, y, z).applyMatrix4(box.matrix).toArray();
      if (!left) room.take(group);
      if (room.holds(group)) room.draw({ at: there, here });

      // ── the film goes in ──
      const came = left ? 0 : inner.take(group);
      const melt = again ? 1 : Math.max(came * (1 - seg(e, 0.2, 0.7)), seg(t, 2.45, 2.85), clamp(out * 2));
      lens.on = inner.holds(group) && melt < 0.995;
      const peeled = 2.66;
      if (inner.holds(group)) {
        if (!left) inner.on(clock);
        inner.show({ melt, lit: 0, says: 0, noted: t < peeled ? 3 : 0 });
      }

      // ── who does it ──
      if (!left) {
        who.take(group, clock, 0.6);
        cast_.take(group, clock);
      }
      const all = people.map((_, i) => stands(i, t));
      const looks = focus(t);
      const watched = [looks.x, looks.y, looks.z];
      const mouth = [LIES.x, TABLE.y + BOX.d * S, LIES.z]; // where it is open
      const g = (i, to) => grasp(all[i], to);

      // What everyone gives: from over their head, in their hand, and in.
      const given = GIVES.map((when, i) => {
        if (!when) return null;
        const [plucked, lets, inside] = when;
        const late = stands(i, t - 0.08);
        above(i, late, c);
        c.y += (late.y - STOOL) * 0.8;
        if (i < 3) c.x += (i === 1 ? -0.35 : 0.35) * seg(t, 0.5, 0.9); // nearer, as they stand
        const down = seg(t, plucked, lets, io);
        // In the hand: the two at the back hold it over the box; the others throw.
        const held = i === 1 ? [0.12, 1.95, -0.35] : i === 2 ? [-0.75, 1.95, -0.35] : i === 3 ? [-1.55, 2.0, 0.85] : [0.55, 2.3, 2.1];
        b.set(...held);
        const falls_ = clamp((t - lets) / (inside - lets));
        const pos = at.copy(c).lerp(b, down).clone();
        if (i > 2) pos.y += -0.55 * Math.sin(Math.PI * down) * (i === 3 ? 0.5 : 0.35);
        if (falls_ > 0) {
          if (i === 4) {
            // Against the lid, and in.
            const board = [-0.2, 2.1, LIES.z - 0.42];
            const k = clamp(falls_ / 0.68);
            const n = clamp((falls_ - 0.68) / 0.32);
            pos.set(mix(b.x, board[0], k), mix(b.y, board[1], k) + 0.7 * 4 * k * (1 - k), mix(b.z, board[2], k));
            pos.lerp(c.set(mouth[0], mouth[1] - 0.25, mouth[2]), n ** 1.6);
          } else pos.lerp(c.set(mouth[0] + (i === 1 ? 0.25 : i === 2 ? -0.35 : 0), mouth[1] - 0.25, mouth[2]), i === 3 ? falls_ : falls_ ** 2);
          if (i === 3) pos.y += 0.55 * 4 * falls_ * (1 - falls_);
        }
        const o = gifts[i - 1];
        o.visible = !again && !left && falls_ < 1;
        o.position.copy(pos);
        o.rotation.z = i > 2 ? falls_ * 5 : 0;
        o.scale.setScalar(Math.max(LARGE[i] * 1.12 * seg(e, 0.55, 0.95) * mix(1, 0.75, falls_), 0.001));
        return { pos, k: span(t, plucked - 0.28, plucked, lets, lets + 0.24) };
      });

      // The notes: peeled off the edge, held like a hand of cards, and in.
      const held = [mix(1.05, 0.55, seg(t, 3.05, 3.3)), mix(1.4, 1.75, seg(t, 2.8, 3.3)), 0.35];
      const k_ = it.s / OPEN.s;
      slips.forEach((o, i) => {
        const n = inner.noteAt(i);
        o.visible = !again && !left && t >= peeled && t < 3.62;
        if (!o.visible) return;
        const lifts = seg(t, peeled, 2.95);
        const drops = seg(t, 3.32 + i * 0.06, 3.5 + i * 0.06, falls);
        o.position.set(...of((n.x * k_) / it.s, (n.y * k_) / it.s, SCREEN.z / OPEN.s)).lerp(b.set(held[0] + (i - 1) * 0.12, held[1] + 0.03 * Math.abs(i - 1), held[2] + i * 0.02), lifts);
        o.position.lerp(b.set(mouth[0] + 0.2, mouth[1] - 0.3, mouth[2]), drops);
        o.rotation.set(mix(it.rx, -0.1, lifts), 0, mix(NOTES[i].roll, 0.3 * (1 - i), lifts) + drops * 1.5);
        o.scale.setScalar(mix(1.15 * k_, 0.62, lifts) * mix(1, 0.8, drops));
      });

      // The ribbon: up on both sides, over the lid, and tight.
      const tape = LIES.x + TAPE.x * S;
      const [front, rear] = [LIES.z + (BOX.h * S) / 2 + 0.02, LIES.z - (BOX.h * S) / 2 - 0.02];
      const lies = TABLE.y + BOX.d * S * it.deep;
      const lifts = seg(t, 7.5, 7.78, quick);
      const tight = seg(t, 7.88, KNOT, quick);
      const ends = [front, rear].map((z, n) => {
        const side = n ? -1 : 1;
        // Down at the table; up over the lid; crossed, and pulled apart.
        const y = mix(mix(TABLE.y + 0.12, lies + 0.5, lifts), lies + 0.1, seg(t, 7.86, KNOT));
        return [tape, y, mix(mix(z + side * 0.05, LIES.z + side * 0.12, lifts), LIES.z - side * 0.02 + side * 0.42 * tight, seg(t, 7.8, 7.95))];
      });
      const tied = again || t >= KNOT;
      if (!left) tiedUp = again || t >= KNOT + 0.3;
      const ties = !tied && !left && t > 7.48;
      if (ties) {
        // The one side we see, and the two over the lid.
        const up = Math.min(ends[0][1], lies);
        strip(ribbons[0], a.set(tape, TABLE.y, front), b.set(tape, up, front));
        const over = lifts > 0.3;
        [front, rear].forEach((z, n) => {
          if (over) strip(ribbons[n + 1], a.set(tape, lies + 0.015, z), b.set(...ends[n]));
          else ribbons[n + 1].visible = false;
        });
      } else ribbons.forEach((o) => (o.visible = false));
      seal.strap.visible = tied && out < 0.98;
      grow(seal.bow, again ? 1 : seg(t, KNOT - 0.02, KNOT + 0.3, ease.land));
      seal.mark.show(0, again ? 1 : seg(t, TIPS[1] - 0.05, TIPS[1] + 0.6, ease.sine), t > TIPS[1] - 0.05 ? 1 : 0, 0);
      // It is only there with the box, and that goes on without us; and comes back from where it was.
      if (!left) gone = clock;
      grow(seal, left ? 1 - seg(clock - gone, 0, 0.2) : again ? seg(e, 0.75, 1.05) : 1);

      // ── three leave ──
      const comes = again ? 1 : seg(t, 8.5, 9.6, ease.out);
      const dents = 1 - 0.16 * span(t, LANDS[1] - 0.02, LANDS[1] + 0.07, LANDS[1] + 0.08, LANDS[1] + 0.35) + 0.05 * span(t, LANDS[1] + 0.3, LANDS[1] + 0.42, LANDS[1] + 0.45, LANDS[1] + 0.7);
      const taken = copies.map((o, i) => {
        const t = theirs(i === 2 ? 1 : 0, now);
        const [from] = TAKES[i];
        const [end, s] = [ENDS[i], all[[2, 3, 1][i]]];
        const comesOut = seg(t, from, from + 0.3, quick);
        const [sin, cos] = [Math.sin(s.turn), Math.cos(s.turn)];
        // Before the one who has it.
        const [fore, high] = [0.62, 0.92];
        let size = mix(S * 0.96, i === 1 ? 0.24 : 0.25, seg(t, from, from + 0.4));
        let turned = 0;
        a.set(SET.x + (i === 2 ? 0.1 : -0.1), SET.y, SET.z - 0.02);
        if (i === 1) {
          // Out of its side, down behind them, and up it goes.
          b.set(-1.45, 1.35, 0.95);
          o.position.copy(a).lerp(b, comesOut);
          const winds = seg(t, 11.42, 11.72);
          const throws = seg(t, 11.84, TAKES[1][1], falls);
          b.set(-1.75, 0.98, 1.62);
          o.position.lerp(b, winds).lerp(b.set(-1.6, 2.35, 0.75), throws);
          const k = clamp((t - TAKES[1][1]) / (TAKES[1][2] - TAKES[1][1]));
          if (k > 0) {
            o.position.lerp(b.set(...end), k);
            o.position.y += 0.75 * 4 * k * (1 - k);
          }
          turned = 0.3 * winds * (1 - throws) + Math.PI * 2 * ease.sine(k);
          size = mix(size, SMALL, k) * (1 - seg(t, LANDS[1] + 0.1, LANDS[1] + 0.8));
        } else {
          // Up out of it, and before their chest.
          b.set(mix(SET.x, s.x, 0.4), 2.2, -0.1);
          o.position.copy(a).lerp(b, comesOut);
          const holds = seg(t, from + 0.2, from + 0.5);
          b.set(s.x + sin * fore, s.y * 0.7 + high, s.z + cos * fore);
          o.position.lerp(b, holds);
          turned = holds * (i ? s.turn * seg(t, 12.45, 12.8) * (1 - seg(t, 13.0, 13.35)) : s.turn * seg(t, 10.5, 10.8) * (1 - seg(t, 11.1, 11.5)));
          if (!i) {
            const k = seg(t, 11.3, LANDS[0]);
            o.position.lerp(c.set(...end), k);
            turned = mix(turned, 0.25, k);
            size = mix(size, SMALL, k);
          } else {
            // Before the shelf; in; and the last bit with one push.
            const k = seg(t, 13.1, 13.42);
            const outside = 0.62 * (1 - 0.68 * seg(t, SHELVED[0], SHELVED[1])) * (1 - seg(t, 14.08, SHELVED[3], quick));
            o.position.lerp(c.set(end[0] + out3[0] * outside, end[1] + 0.04 * (1 - seg(t, SHELVED[0], SHELVED[1])), end[2] + out3[1] * outside), k);
            turned = mix(turned, CABINET.turn, k);
          }
        }
        if (again) {
          o.position.set(...end);
          turned = [0.25, 0, CABINET.turn][i];
          size = [SMALL, 0, FILED][i];
        }
        o.rotation.set(0, turned, 0);
        if (i === 0 && over_) {
          o.rotation.z = -Math.PI * 0.5 * over_;
          o.position.y += 0.12 * over_;
        }
        if (i === 2 && slid) o.position.add(b.set(out3[0], 0, out3[1]).multiplyScalar(0.13 * slid));
        grow(o, t > from ? here : 0, size);
        // Where one takes hold of it: `side` −1 its left, 1 its right.
        return (side, y = 0) => {
          euler.set(0, turned, 0);
          return hand.set(side * (BOX.w / 2) * size, y * BOX.h * size, 0).applyEuler(euler).add(o.position).toArray();
        };
      });

      people.forEach(({ own }, i) => {
        const s = all[i];
        let [l, r] = [[-0.38, 0.6, 0.2], [0.38, 0.6, 0.2]];
        const sees = [[1 - seg(t, 16.1, 16.9), watched], [life ? 0 : seg(t, 16.1, 16.9), [SET.x, 1.7, SET.z - 0.6]]];
        let nods = 0;
        const u = theirs(i, t);
        if (own) {
          sees.push([span(t, 5.95, 6.12, 6.5, 6.7), [0.4, 3.2, 12]], [span(t, 2.4, 2.6, 2.85, 3.0), [0.6, 1.1, -0.1]]);
          const fan = g(i, [held[0] + 0.05, held[1] - 0.1, held[2] + 0.05]);
          r = hold(r, [
            [span(t, 0.12, 0.32, 0.75, 1.05), [0.36, 1.35, 0.45]], // that one, please
            [span(t, 2.36, peeled, 3.36, 3.6), g(i, of(1.72, -0.1, BOX.d / 2 + 0.1)).map((v, n) => mix(v, fan[n], seg(t, peeled, 2.95)))],
            [span(t, 15.1, 15.5, 16.2, 16.6), g(i, [SET.x + 0.7, SET.y + 0.6 + 0.1 * Math.abs(Math.sin((t - 15.5) * 8)) * span(t, 15.45, 15.55, 16.05, 16.15), SET.z])], // well done
          ]);
          l = hold(l, [[span(t, 9.85, 10.0, 10.2, 10.4), [-0.42, 1.45, 0.1]]]);
          r = hold(r, [[span(t, 9.85, 10.0, 10.2, 10.4), [0.42, 1.45, 0.1]]]);
        }
        if (i === 1 || i === 2) {
          const side = i === 1 ? 1 : -1;
          // Under it, at its end; and then, once they have turned round, at its end only.
          const turnsRound = seg(t, 1.62, 1.83);
          const laying = seg(t, 1.9, 2.35);
          const z = BOX.d / 2 - 0.06;
          const outer = of(side * mix(BOX.w * 0.46, BOX.w / 2 + 0.03, laying), mix(-BOX.h / 2 - 0.03, -0.05 * BOX.h, laying), z);
          const inside = of(side * mix(BOX.w * 0.24, BOX.w / 2 + 0.03, laying), mix(-BOX.h / 2 - 0.03, 0.36 * BOX.h, laying), z);
          const has = span(t, 0.82, 1.02, PULL[1], PULL[1] + 0.2);
          // Which hand is which changes as they turn round.
          const [one, two] = i === 1 ? [inside, outer] : [outer, inside];
          const cross = (p, q) => p.map((v, n) => mix(q[n], v, turnsRound));
          l = hold(l, [[has, g(i, cross(one, two))]]);
          r = hold(r, [[has, g(i, cross(two, one))]]);
          // What is over their head.
          if (i === 1) l = hold(l, [[given[i].k, g(i, [given[i].pos.x, given[i].pos.y - 0.05, given[i].pos.z + 0.02])]]);
          else r = hold(r, [[given[i].k, g(i, [given[i].pos.x, given[i].pos.y - 0.05, given[i].pos.z + 0.02])]]);
          // The lid, from behind.
          const open_ = (1 - lid) * 1.9;
          const pushes = Math.max(span(t, 4.7, 4.97, 5.23, 5.42), span(t, 5.4, 5.58, 5.69, 5.88));
          const far = 0.86 * BOX.h;
          const tip = (x) => g(i, of(x, BOX.h / 2 - far * Math.cos(open_) + 0.1 * Math.sin(open_), BOX.d / 2 + far * Math.sin(open_) + 0.1 * Math.cos(open_) + 0.02));
          const flung = Math.max(span(t, 5.25, 5.42, 5.43, 5.6), span(t, 5.72, 5.9, 6.0, 6.3));
          const under = span(t, 8.8, 9.08, TIPS[1] - 0.02, 9.8);
          const lifts_ = (x) => g(i, of(x, BOX.h / 2 + 0.03, mix(-BOX.d / 2 + 0.1, 0, seg(t, ...TIPS))));
          l = hold(l, [[pushes, tip(side * 0.75 - 0.4)], [flung, [-0.62, 1.2, -0.05]], [under, lifts_(side * 0.95 - 0.35)]]);
          r = hold(r, [[pushes, tip(side * 0.75 + 0.4)], [flung, [0.62, 1.2, -0.05]], [under, lifts_(side * 0.95 + 0.35)]]);
          // And one to take along.
          const [n, from, lets] = i === 2 ? [0, 10.0, 11.72] : [2, 12.1, 13.8];
          const takes = span(u, from - 0.25, from, lets, lets + 0.2);
          const still = 1 - seg(u, from, from + 0.3); // behind the box first, over its edge
          const firm = [-1, 1].map((side_) => taken[n](side_).map((v, m) => v + [0, 0.3, -0.3][m] * still));
          const swaps = i === 2 ? seg(t, 10.95, 11.55) : seg(u, 13.0, 13.3); // turned away from us, their left is its right
          const either = (n) => firm[n].map((v, m) => mix(v, firm[1 - n][m], swaps));
          l = hold(l, [[takes, g(i, either(0))]]);
          r = hold(r, [[takes, g(i, either(1))]]);
          if (i === 1) {
            const push = span(u, 13.92, 14.08, 14.25, 14.45);
            r = hold(r, [[push, g(i, hand.set(ENDS[2][0], 0, ENDS[2][2]).add(b.set(out3[0], 0, out3[1]).multiplyScalar(0.3 + 0.62 * 0.32 * (1 - seg(u, 14.08, SHELVED[3], quick)))).setY(ENDS[2][1]).toArray())]]);
            sees.push([span(u, 12.4, 12.8, 14.5, 14.8), ENDS[2]]);
          } else {
            sees.push([span(t, 10.4, 10.8, 12.0, 12.4), [GROUP.x, 1.1, GROUP.z]]);
            nods = 0.7 * span(t, 11.8, 11.9, 11.92, 12.05);
          }
        }
        if (i === 3) {
          sees.push([span(t, 6.0, 6.15, 6.85, 6.95), [LIES.x, 1.7, LIES.z]], [span(t, 7.1, 7.35, 8.0, 8.15), [tape, lies + 0.1, LIES.z + 0.1]], [span(t, 8.15, 8.25, 8.55, 8.75), [0.2, 3.4, 12]]);
          // By the end of the box at first, both of them; and then one on either side of what comes out.
          const grabs = (side, dz) => {
            const free = seg(t, 11.18, 11.4);
            const whole = taken[1](side);
            return g(i, [SET.x - 0.8, SET.y + 0.1, SET.z + dz].map((v, n) => mix(v - (n ? 0 : 0.5 * seg(t, 11.15, 11.4, quick)), whole[n], free)));
          };
          const [front_, rear_] = ends.map((p) => g(i, p));
          const ropes = span(t, 7.2, 7.48, KNOT + 0.02, KNOT + 0.16);
          const flies = span(t, 6.5, 6.62, SITS - 0.05, SITS + 0.12);
          const proud = span(t, KNOT + 0.08, KNOT + 0.25, 8.5, 8.7);
          l = hold(l, [
            [given[i].k, g(i, [given[i].pos.x, given[i].pos.y - 0.05, given[i].pos.z + 0.03])],
            [flies, [-0.5, 1.4, 0]], [ropes, front_], [proud, [-0.46, 0.74, 0.02]],
            [span(t, 10.9, 11.15, TAKES[1][1], 12.05), grabs(1, 0.2)],
            [span(t, TAKES[1][1], 12.05, 12.35, 12.7), [-0.3, 1.65, 0.3]],
          ]);
          r = hold(r, [
            [flies, [0.5, 1.4, 0]], [ropes, rear_], [proud, [0.46, 0.74, 0.02]],
            [span(t, 10.9, 11.15, TAKES[1][1], 12.05), grabs(-1, -0.2)],
            [span(t, TAKES[1][1], 12.05, 12.35, 12.7), [0.3, 1.65, 0.3]],
            [span(t, 12.8, 12.95, 13.2, 13.5), [0.4, 1.5, 0.12]], // yes!
          ]);
        }
        if (i === 4) {
          l = hold(l, [[span(t, 4.7, 4.85, 5.15, 5.4), [-0.42, 1.5, 0.1]]]);
          r = hold(r, [[given[i].k, g(i, [given[i].pos.x, given[i].pos.y - 0.05, given[i].pos.z + 0.03])], [span(t, 4.7, 4.85, 5.15, 5.4), [0.42, 1.5, 0.1]]]);
        }
        if (life) {
          const eye = (n) => [all[n].x, all[n].y + 1.2, all[n].z];
          if (own) {
            const k = does('pats', 0.4, 0.95, T - 1.2, T - 0.5);
            s.lean += 1.28 * k;
            s.tall *= 1 + 0.12 * k;
            r = hold(r, [[k, grasp(s, [SET.x + 0.7, SET.y + 0.6 + 0.09 * Math.sin(act.k * 7) ** 2, SET.z])]]);
            sees.push([k, [SET.x, SET.y + 0.4, SET.z]]);
          }
          if (i === 1) {
            // With one finger, from where they sit.
            const k = does('slides', 2.0, 2.9, 3.6, 4.4);
            s.lean += 1.1 * k;
            s.tall *= 1 + 0.08 * k;
            s.turn += near(2.05 - s.turn) * does('slides', 1.5, 2.4, T - 1.6, T - 0.5);
            const front = 0.28 + 0.13 * slid;
            r = hold(r, [[k, grasp(s, [ENDS[2][0] + out3[0] * front - 0.28, ENDS[2][1], ENDS[2][2] + out3[1] * front])]]);
            sees.push([does('slides', 0.9, 1.4, T - 1.4, T - 0.6), ENDS[2]]);
          }
          if (i === 2) {
            const k = does('waves', 0.8, 1.3, T - 2.0, T - 1.4);
            s.turn += near(-1.9 - s.turn) * 0.6 * does('waves', 0.2, 0.9, T - 1.1, T - 0.2);
            r = hold(r, [[k, [0.46 + 0.09 * Math.sin(act.k * 8), 1.45, 0.15]]]);
            sees.push([does('waves', 0.1, 0.6, T - 0.9, T - 0.2), [GROUP.x, 1.1, GROUP.z]]);
          }
          if (i === 3) {
            // Down with it, and up it goes; and they look after it, as if there were anything.
            const [down_, up] = [does('throws', 0.6, 1.1, 1.3, 1.6), does('throws', 1.3, 1.6, 2.3, 3.0)];
            s.tall *= 1 - 0.13 * down_ + 0.09 * up;
            s.lean += 0.4 * down_ - 0.2 * up;
            const both = (x) => [[down_, [0.2 * x, 0.55, 0.45]], [up, [0.3 * x, 1.6, 0.28]]];
            l = hold(l, both(-1));
            r = hold(r, both(1));
            sees.push([does('throws', 0.2, 0.7, T - 1.2, T - 0.5), [WORLD.x, WORLD.y, WORLD.z]]);
          }
          if (i === 4) {
            const k = does('listens', 0.5, 1.4, T - 1.6, T - 0.7);
            const knocks = does('listens', 1.5, 1.7, 2.7, 2.9);
            s.lean += 1.25 * k;
            s.roll += 0.1 * k;
            l = hold(l, [[k, grasp(s, [SET.x + 0.62, SET.y + 0.1, SET.z + BOX.d * S * 0.5 + 0.1 + 0.07 * knocks * Math.sin(act.k * 8) ** 2])]]);
            sees.push([k, [SET.x + 1.6, 1.2, SET.z]], [does('listens', T - 0.9, T - 0.6, T - 0.4, T - 0.1), eye(0)]);
          }
          sees.push([(i ? 0.8 : 1) * does('travels', 0.5 + i * 0.25, 1.1 + i * 0.25, T - 1.0 - i * 0.12, T - 0.3 - i * 0.12), [WORLD.x, WORLD.y, WORLD.z]]);
        }
        const free = life ? glances(life, [feels(s, [[1, [SET.x, 1.7, SET.z - 0.6]]]), feels(s, [[1, [GROUP.x, 1.0, GROUP.z]]]), feels(s, [[1, [all[(i + 1) % 5].x, 1.4, all[(i + 1) % 5].z]]]), feels(s, [[1, [WORLD.x, WORLD.y, WORLD.z]]]), feels(s, [[1, [SET.x, 1.3, SET.z]]]), feels(s, [[1, [all[(i + 3) % 5].x, 1.4, all[(i + 3) % 5].z]]])], { seed: 60 + i, every: [3.5, 10], takes: 0.7 }) : undefined;
        const [look, down] = feels(s, sees, free);
        const how = { ...s, look, down: down + 0.6 * nods, lean: s.lean + 0.04 * Math.sin(clock * 0.45 + i * 2) };
        if (own) {
          if (who.holds(group)) who.put({ ...how, x: how.x + there, lx: l[0], ly: l[1], lz: l[2], rx: r[0], ry: r[1], rz: r[2], size: 1 - clamp(out * 1.4), bubble: 0 }, clock);
        } else if (room.holds(group)) cast_.put(i, { ...how, l, r, size: 1 - clamp(out * 1.3) }, clock); // `together` goes on with them
      });

      // ── who gets it ──
      others.forEach((p, i) => {
        const has = again ? 1 : seg(t, LANDS[0] - 0.3, LANDS[0] + 0.25 + i * 0.15);
        const sees = again ? 1 : seg(t, 10.7 + i * 0.12, 11.1 + i * 0.12); // someone comes, with something
        p.rotation.y = mix(facing([p.position.x, p.position.z], [0, 0.6]), facing([p.position.x, p.position.z], [GROUP.x, GROUP.z + 0.75]), has);
        const waits = mix(0.05, 0.55, has);
        const [look3, down3] = glances(life, [[0, 0.55], [(1 - i) * 0.7, 0.2], [0, 0.6], [0.35, 0.05]], { seed: 70 + i, every: [3, 9], takes: 0.6 });
        const under = does('turns', 0.6 + i * 0.3, 1.4 + i * 0.3, T - 1.8, T - 0.9 - i * 0.15);
        p.look(mix((1 - has) * 0.1, look3, life ? 1 - under : 0), mix(life ? down3 : waits, 0.55, under)).lean(0.1 + 0.15 * sees + 0.15 * has).bob(clock, i + 3);
        p.parts.head.rotation.z = i === 1 ? 0 : -0.5 * over_ * under;
        if (i === 1) {
          const reaches = again ? 1 : seg(t, 11.15, LANDS[0] - 0.02);
          // At its ends, also when they turn it.
          const [wx, wy, y] = [0.42 * Math.cos(Math.PI * 0.5 * over_), 0.42 * Math.sin(Math.PI * 0.5 * over_), 0.98 + 0.14 * over_];
          p.hands([mix(-0.4, -wx, reaches), mix(0.55, y + wy, reaches), mix(0.12, 0.98, reaches)], [mix(0.4, wx, reaches), mix(0.55, y - wy, reaches), mix(0.12, 0.98, reaches)]);
        }
        p.position.y = again ? 0 : bump(t, LANDS[0] + 0.12 + i * 0.1, 0.08);
        grow(p, seg(comes, i * 0.12, 0.7 + i * 0.12) * here, 0.86);
      });
      const swings = again || t < LANDS[1] ? 0 : Math.exp(-(t - LANDS[1]) * 2.4) * Math.sin((t - LANDS[1]) * 9);
      globe.position.set(WORLD.x, WORLD.y - 0.07 * swings, WORLD.z - 0.12 * swings);
      grow(globe, comes * here);
      globe.scale.z *= dents;
      turns.rotation.y = clock * 0.16;
      turns.rotation.x = 0.25;
      const spreads = t - LANDS[1] - 0.1;
      arcs.forEach((o, i) => o.show(0, again ? 1 : seg(spreads, i * 0.3, 0.9 + i * 0.3, ease.sine), again || spreads > i * 0.3 ? here : 0, 0.1));
      pins.forEach(({ pin }, i) => pin.scale.setScalar(1 + 0.5 * span(spreads, 0.3 + i * 0.2, 0.6 + i * 0.2, 0.8 + i * 0.2, 1.4 + i * 0.2) + 0.6 * does('travels', 0.6 + i * 0.35, 0.95 + i * 0.35, T - 1.6 - (8 - i) * 0.06, T - 0.9 - (8 - i) * 0.06)));
      grow(cabinet, comes * here);

      const wide = again ? 1 : seg(t, 0.4, 2.4) * 0.35 + seg(t, 8.0, 10) * 0.65;
      Object.assign(cam, { x: 0.15, y: mix(3.55, 3.6, wide), z: mix(12.6, 13.8, wide), tx: 0, ty: mix(1.95, 2.05, wide), tz: 0, beat: life > 0 ? 40 + act.n : BEATS.filter((at) => t > at).length });
    },
  };
}
