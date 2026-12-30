/**
 * Passed on: "Pack up what you learned. So others can use it too."
 *
 * (The owner, 2026-12-22: "What's more interesting is then how to
 * consolidate that stuff into a packet that can be shared amongst further
 * groups, community, documentation".)
 *
 * JOURNEY. Same table, same people. Two of them lift the screen off its pole, turn
 * round under it, and stand it on the table; the one who had to be convinced pulls a
 * ribbon round it, and there is a bow on it. That is all: what you pass on is the recording,
 * and it goes on playing. (Until 2026-12-23 they made a case of it, put everything in and could
 * not shut it. The owner: "takes too long at the start (putting it into a coffer is
 * confusing, it's like they're stowing it) and that it doesn't quite close is funny and I like
 * that but it's eating a lot of time".)
 * PLACE. There is not one of it. It stays where it is, and three leave, each a small screen with a
 * ribbon: one is carried to another group, who bend over it at once; one is thrown to the community,
 * all round the world; and one is put into the cabinet, and pushed until it is in line. Each of the three is only there when it is its turn
 * (they all came before there was a bow on it, with the case beside them: "a gift, a suitcase, a bookshelf and a globe", said somebody who saw it without the words, 2026-12-30).
 *   AFTER THAT they stay with it (`LIVES`, improv.js): first of all someone packs one to take along
 * (`packs`; "it's fun as an idle animation"), and the case comes in for that. It does not fit. Pushed shut: no. Again: no. So they sit on it.
 * It holds. They get off. And then they look where it all went, and now and then do something about it.
 */
import * as THREE from 'three';
import { ROOMS } from '../operator.js';
import { globe as earth, overhead } from '../globe.js';
import { INK, ROLE, clamp, clay, ease, grow, mesh, mix, person, rim, seg, slab, span, v3 } from '../kit.js';
import { gives } from '../notice.js';
import { leads } from '../pointing.js';
import { grasp, hold, poses } from '../acting.js';
import { BOX, SCREEN_DEEP } from '../hero.js';
import { NOTES, OPEN, SCREEN, headcam, note } from '../headcam.js';
import { placed, screenOf } from '../carry.js';
import { STOOL, TABLE, meeting } from '../meeting.js';
import { steps } from '../handheld.js';
import { thinker } from '../thinker.js';
import { STANDS, facing } from './together.js';
import { glances, improv } from '../improv.js';
import { bump, cast, feels, near, ways } from './round.js';

const JOURNEY = 3.4;
const DONE = 9.2;
/** The seconds below begin here. */
const FROM = 6;
/** The screen, once it stands on the table; `wider` takes it along. */
const S = 0.5;
export const SET = { x: -0.32, y: TABLE.y + (BOX.h * S) / 2, z: TABLE.z + 0.1, rx: 0, ry: 0, rz: 0, s: S };
/** Was it shut and tied when last seen? If not, `wider` has it come up. */
let tiedUp = true;
export const packed = () => tiedUp;
const SMALL = 0.2;
/** What is behind the table is seen over it, and those are large heads: the others stand on something, and it goes on the shelf above the books. */
const GROUP = { x: -3.45, z: -2.3, r: 1.08, up: 0.86 };
const WORLD = { x: 0, y: 3.95, z: -3.2, r: 0.8 };
/** Once it has the packet it swells, over the packet, and stays so large: hanging by its top, down into the empty wall. */
const SWELLS = 1.55;
const CABINET = { x: 3.25, z: -1.9, w: 1.25, h: 2.4, d: 0.62, turn: -0.3, shelves: [0.09, 0.74, 1.42] };
const FILED = SMALL * 1.25;
const ENDS = [[GROUP.x, GROUP.up + 0.46, GROUP.z + 0.7], [WORLD.x, WORLD.y + 0.1, WORLD.z + WORLD.r], [CABINET.x, CABINET.shelves[2] + 0.05 + (BOX.h * FILED) / 2, CABINET.z + 0.12]];

/** The recording as it is passed on: a screen as large as BOX is wide and high, its middle at 0, with a ribbon round it. `.follow()` every frame. */
export function parcel(film) {
  const g = new THREE.Group();
  const screen = screenOf(film, 0);
  NOTES.forEach(({ tone, roll }, i) => {
    const o = note(tone);
    o.position.copy(film.noteAt(i)).multiplyScalar(1 / OPEN.s).setZ(SCREEN.z / OPEN.s + 0.01);
    o.rotation.z = roll;
    o.scale.setScalar(1.15 / OPEN.s);
    screen.add(o);
  });
  screen.position.z = -MIDDLE;
  g.add(screen, band());
  g.follow = screen.follow;
  return g;
}
/** How far before the middle of BOX the middle of a screen is. */
const MIDDLE = (BOX.d / 2) * (1 - SCREEN_DEEP);
const TAPE = { x: -1.24, w: 0.26 };
const [LOOP, KNOTTED] = [new THREE.TorusGeometry(0.2, 0.06, 8, 26), new THREE.SphereGeometry(0.12, 16, 12)];
function band() {
  const g = new THREE.Group();
  const strap = slab(TAPE.w, BOX.h + 0.06, BOX.d * SCREEN_DEEP + 0.2, clay('#7fcfd4'), { r: 0.05, bevel: 0.02 });
  strap.position.set(TAPE.x, 0, 0.01);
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
  bow.position.set(TAPE.x, BOW, 0.22);
  g.add(strap, bow);
  return Object.assign(g, { strap, bow });
}
const BOW = 0.62;

/** A small case to take one along in: it stands on its long side, or lies open. */
const CASE = { w: 1.0, h: 0.28, d: 0.7 };
function valise() {
  const g = new THREE.Group();
  const { w, h, d } = CASE;
  const [out, inside, dark] = [clay('#aebcf4'), clay('#dfe7fb'), clay(INK.iris)];
  const body = slab(w, h, d, out, { r: 0.08 });
  body.position.y = h / 2;
  const lining = slab(w - 0.12, 0.02, d - 0.12, inside, { r: 0.01, bevel: 0.004 });
  lining.position.y = h + 0.006;
  const lid = new THREE.Group();
  const top = slab(w, 0.1, d, out, { r: 0.045 });
  top.position.set(0, 0.05, d / 2);
  const under = slab(w - 0.12, 0.02, d - 0.12, inside, { r: 0.01, bevel: 0.004 });
  under.position.set(0, -0.004, d / 2);
  lid.add(top, under);
  lid.position.set(0, h, -d / 2);
  const grip = mesh(new THREE.TorusGeometry(0.12, 0.026, 8, 20, Math.PI), dark);
  grip.rotation.x = Math.PI / 2;
  grip.position.set(0, h * 0.6, d / 2);
  g.add(body, lining, lid, grip);
  /** `k` 1: shut. */
  g.shuts = (k) => {
    lid.rotation.x = -(1 - k) * 1.9;
    lining.visible = k < 0.99;
  };
  return g;
}

// ── the piece ──
const { out: quick, in: falls, io } = ease;
const [HEAVE, SETS, KNOT] = [[6.95, 7.3], [7.62, 8.15], 9.0];
const LAID = SETS[1];
const WRAPS = [8.42, 8.85];

const BACK = [{ x: 0.85, y: 0, z: -1.6 }, { x: -1.05, y: 0, z: -1.6 }]; // behind the table, right and left

/** The case: where it stands, where it lies, and what becomes of it (seconds of `packs`). */
const CASE_AT = [v3(-3.0, CASE.d / 2 + 0.01, 1.95), v3(-0.72, TABLE.y, 1.78)];
const ONTO = { x: -0.72, y: TABLE.y + CASE.h + 0.1, z: 1.78, turn: 0.12 };
const PACKS = 11.6;
const lids = poses([
  [1.85, { lid: 1 }], [2.05, { lid: 0.3 }, quick], [2.25, { lid: 0.36 }], [3.1, { lid: 0.36 }],
  // Shut. Shut!
  [3.35, { lid: 0.93 }, falls], [3.52, { lid: 0.5 }, quick], [3.64, { lid: 0.57 }], [3.88, { lid: 0.55 }], [4.1, { lid: 0.95 }, falls], [4.28, { lid: 0.46 }, quick], [4.42, { lid: 0.58 }], [4.56, { lid: 0.54 }],
  // With all of them. And as soon as they are off it …
  [5.52, { lid: 0.54 }], [5.62, { lid: 1 }], [7.28, { lid: 1 }], [7.46, { lid: 0.4 }, quick], [7.62, { lid: 0.56 }], [7.78, { lid: 0.5 }], [8.5, { lid: 0.5 }], [8.65, { lid: 0.36 }],
  // Without anything in it, it shuts very well.
  [9.3, { lid: 0.36 }], [9.55, { lid: 1 }, falls],
]);
/** The three that leave: taken, off, there. */
const TAKES = [[10.0, 11.75], [11.15, 11.95, 12.85], [12.1, 13.45]];
const SHELVED = [13.45, 13.75, 14.0, 14.2];
const HANDED = 11.6;
const LANDS = [HANDED, TAKES[1][2]];
const AT = { group: { x: -2.34, z: -1.24, turn: -1.9 }, cabinet: { x: 3.9, z: -0.72, turn: 4.03 } };
/** Who goes to the cabinet waits until the other one has come down on the world: their seconds run this much behind. */
const WAITS = 0.6;
const theirs = (i, t) => (i === 1 && t > 10 ? Math.max(10, t - WAITS) : t);
const acts = [
  // Whose film it was.
  poses([
    [6.1, { tall: 1, lean: 0.12, roll: 0 }], [6.35, { tall: 1.1, lean: 0.2 }, quick], [6.9, { tall: 1, lean: 0.12 }], [9.7, { lean: 0.15, tall: 1 }], [9.9, { lean: 0.1, tall: 1.05 }], [10.3, { tall: 1 }],
    [15.1, { lean: 0.15, tall: 1 }], [15.5, { lean: 1.4, tall: 1.12 }], [16.2, { lean: 1.4, tall: 1.12 }], [16.7, { lean: 0.12, tall: 1 }],
  ]),
  ...[1, 2].map((n) => poses([
    [6.68, { tall: 1, lean: 0 }], [6.88, { tall: 0.84, lean: 0.1 }], [7.15, { tall: 1.14, lean: -0.1 }, quick], [7.35, { tall: 1.02, lean: 0 }],
    [7.6, { tall: 1.06, lean: -0.05 }], [LAID, { tall: 0.95, lean: 1.0 }], [8.3, { tall: 0.95, lean: 1.0 }], [8.6, { tall: 1.05, lean: 0 }, quick], [8.9, { tall: 1, lean: 0 }],
    // A copy comes out of it, with a pull.
    ...(n === 2 ? [[9.9, { tall: 1.05, lean: 1.0 }], [10.0, { tall: 1, lean: 1.0 }], [10.3, { tall: 1.12, lean: -0.25 }, quick], [10.55, { tall: 1, lean: -0.1 }], [11.4, { lean: 0 }], [11.6, { lean: 0.5 }], [11.8, { lean: 0.4 }], [12.1, { lean: 0 }], [13.6, { lean: 0 }], [14, { lean: 0.12 }]]
      : [[11.8, { tall: 1, lean: 0 }], [12.0, { tall: 1.05, lean: 1.0 }], [12.1, { tall: 1, lean: 1.0 }], [12.4, { tall: 1.12, lean: -0.25 }, quick], [12.65, { tall: 1, lean: -0.1 }], [13.4, { lean: 0 }], [13.75, { lean: 0.6 }], [13.95, { lean: 0.1 }], [14.02, { lean: 0 }], [14.2, { lean: 0.75, tall: 1.03 }, quick], [14.5, { lean: 0, tall: 1 }], [15.9, { lean: 0 }], [16.2, { lean: 0.12 }]]),
  ])),
  // Who had to be convinced: the ribbon up, and tight.
  poses([
    [8.05, { tall: 1, lean: 0.12, roll: 0 }], [8.32, { tall: 0.96, lean: 1.25 }], [WRAPS[0], { tall: 0.96, lean: 1.25 }], [WRAPS[1], { tall: 1.12, lean: 0.7 }, quick], [KNOT, { tall: 0.96, lean: 0.85 }], [KNOT + 0.16, { tall: 1.08, lean: 0.4 }, quick], [9.45, { tall: 1, lean: 0.12 }],
    [10.8, { tall: 1, lean: 0.12 }], [11.0, { lean: 1.3, tall: 1.05 }], [11.15, { lean: 1.3 }], [11.4, { lean: -0.3, tall: 1.1 }, quick], [11.7, { lean: 0.55, tall: 0.78 }], [11.85, { lean: 0.5, tall: 0.78 }], [12.0, { lean: -0.2, tall: 1.12 }, quick], [12.5, { lean: 0, tall: 1.06 }], [12.8, { tall: 1.08 }], [13.6, { tall: 1, lean: 0.12 }],
  ]),
  // Who is new.
  poses([[8.9, { tall: 1, lean: 0.12 }], [9.1, { tall: 1.06, lean: 0 }, quick], [9.6, { tall: 1, lean: 0.12 }]]),
];
const focus = poses([
  [6.4, { x: STANDS.x, y: STANDS.y, z: STANDS.z }], [7.5, { x: 0, y: 2.6, z: -1.4 }], [LAID, { x: SET.x, y: SET.y, z: SET.z }], [9.95, { x: SET.x, y: SET.y, z: SET.z }],
  [10.35, { x: -1.0, y: 1.6, z: -1.2 }], [11.0, { x: -1.8, y: 1.6, z: -1.7 }], [11.4, { x: -1.4, y: 1.2, z: 1.2 }], [11.95, { x: -1.6, y: 2.2, z: 0.8 }], [12.8, { x: 0, y: 3.9, z: -3 }], [13.2, { x: 0, y: 3.9, z: -3 }], [13.9, { x: 3.2, y: 1.7, z: -1.4 }], [15.0, { x: 3.2, y: 1.7, z: -1.4 }], [15.5, { x: SET.x, y: 1.4, z: SET.z }],
]);

// ── and on it goes ──
const OVER = 17.4;
const LIVES = improv({
  packs: [PACKS, PACKS], // one to take along
  pats: [3.6, 4.6], // well done, box
  waves: [4.8, 6.0], // to those who have it now; and one of them waves back
  throws: [4.4, 5.6], // once more, small, without anything in the hand
  slides: [6.0, 7.2], // the one in the cabinet has come out a little: back with it
  listens: [4.8, 6.4], // is there anything to be heard in it?
  turns: [6.0, 8.0], // the others turn theirs over: what is under it?
  travels: [5.0, 6.5], // on the world it goes on
}, { seed: 23, pause: [3, 7.5], first: 'packs' });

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
  const box = gives(new THREE.Group(), 'rocks');
  const seal = band();
  box.add(seal);

  // What is there to send it to stands with the place.
  const place = new THREE.Group();
  place.add(box); // (it comes with the room)
  group.add(place);
  const copies = ENDS.map(() => {
    const o = parcel(inner);
    place.add(o);
    return o;
  });

  const valise_ = valise();
  const along = parcel(inner); // what is to go in it
  place.add(valise_, along);

  // Another group.
  const others3 = [-0.7, 0, 0.7];
  const others = [[-0.7, 0.14, ROLE.nurse], [0, -0.4, ROLE.guide], [0.7, 0.1, ROLE.other]].map(([x, z, tone]) => {
    const p = person({ tone, size: 0.86 });
    p.position.set(GROUP.x + x, 0, GROUP.z + z);
    place.add(leads(p, 'group', { whole: true }));
    return p;
  });
  // It comes up out of the floor with them on it.
  const step_ = mesh(new THREE.CylinderGeometry(GROUP.r, GROUP.r + 0.04, GROUP.up, 64), clay('#dbe4f6')); // (as the floor: white it was a podium)
  place.add(step_);
  // The community: the world, and who is in it.
  const globe = leads(gives(new THREE.Group(), 'spins'), 'globe', { ball: WORLD.r });
  const { group: turns, places: pins, arcs } = earth(WORLD.r);
  globe.add(turns);
  // Documentation.
  const { w, h, d } = CABINET;
  const cabinet = leads(gives(new THREE.Group(), 'stands', { foot: -h / 2 }), 'cabinet');
  const back = slab(w - 0.04, h - 0.04, 0.06, clay(INK.mist), { r: 0.1 });
  back.position.z = -d / 2 + 0.03;
  cabinet.add(rim(w, h, d, 0.09, clay('#ffffff'), { r: 0.12 }), back);
  CABINET.shelves.slice(1).forEach((y) => {
    const o = slab(w - 0.14, 0.06, d - 0.06, clay('#ffffff'), { r: 0.02, bevel: 0.01 });
    o.position.y = y - h / 2;
    cabinet.add(o);
  });
  const file = (x, y, tall, tone) => {
    const o = slab(0.13, tall, d - 0.2, clay(tone), { r: 0.03, bevel: 0.012 });
    o.position.set(x, y + 0.03 + tall / 2 - h / 2, 0);
    cabinet.add(o);
  };
  ['#a5b4f5', INK.sky, '#9ad4d8', INK.sky, '#a5b4f5', '#9ad4d8'].forEach((tone, i) => file(-0.42 + i * 0.165, CABINET.shelves[1], 0.46 + 0.06 * (i % 3), tone));
  [INK.sky, '#9ad4d8', '#a5b4f5', INK.sky, INK.sky].forEach((tone, i) => file(-0.42 + i * 0.165, CABINET.shelves[0], 0.44 + 0.055 * ((i * 2) % 3), tone));
  cabinet.position.set(CABINET.x, h / 2, CABINET.z);
  cabinet.rotation.y = CABINET.turn;
  place.add(globe, cabinet);
  const out3 = [Math.sin(CABINET.turn), Math.cos(CABINET.turn)]; // straight out of the cabinet

  const seat = people.map(({ x, z, turn }) => ({ x, y: STOOL, z, turn }));
  const going = [
    ways(seat[0], [[9.75, 10.0, {}, { high: 0.12 }]]),
    ways(seat[1], [
      [6.35, 6.68, { ...BACK[0], turn: -Math.PI }, { high: 0.3 }], [7.35, 7.6, { turn: 0 }, { high: 0.05 }], [9.65, 9.8, { turn: -0.35 }], [12.4, 13.35, { ...AT.cabinet, y: 0 }, { steps: 2, via: { x: 2.4, z: -1.75 } }],
      [14.5, 15.15, { x: 2.5, z: -0.72, turn: 4.6 }, { steps: 1 }], [15.3, 15.62, { ...seat[1], turn: seat[1].turn + Math.PI * 2 }, { high: 0.32 }],
    ]),
    ways(seat[2], [
      [6.28, 6.61, { ...BACK[1], turn: Math.PI }, { high: 0.3 }], [7.35, 7.6, { turn: 0 }, { high: 0.05 }], [9.65, 9.8, { turn: 0.35 }], [10.5, 11.35, { ...AT.group, y: 0 }, { steps: 2, via: { x: -1.8, z: -2.15 } }],
      [11.95, 12.65, { x: -2.15, z: -1.15, turn: 1.2 }, { steps: 1 }], [12.95, 13.27, { ...seat[2] }, { high: 0.32 }],
    ]),
    ways(seat[3], [
      [10.75, 10.95, { turn: 1.75 }], [11.45, 11.7, { turn: 2.55 }], [11.9, 12.3, {}, { high: 0.18 }], [13.4, 13.7, { turn: seat[3].turn }],
    ]),
    ways(seat[4], [[9.05, 9.3, {}, { high: 0.12 }]]),
  ];
  const stands = (i, sec) => {
    const t = theirs(i, sec);
    const s = going[i](t);
    const a = acts[i](t);
    s.tall *= a.tall ?? 1;
    s.lean += a.lean ?? 0;
    s.roll += a.roll ?? 0;
    // What comes down on the table makes everyone hop.
    s.y += i === 1 || i === 2 ? 0 : bump(t, LAID + i * 0.012, 0.07);
    return s;
  };
  const middle = v3();
  /** Where the screen is at that second (its own middle: carry.js, `placed`). */
  const boxAt = (t) => {
    const up = seg(t, ...HEAVE);
    const over = seg(t, ...SETS);
    middle.set(mix(STANDS.x, SET.x, over), mix(mix(STANDS.y, 2.68, up) + 0.14 * span(t, 6.97, 7.17, 7.2, 7.5), SET.y, over), mix(mix(STANDS.z, -1.35, up), SET.z, over));
    middle.y += 0.3 * Math.sin(Math.PI * over);
    // It rocks a little, with whoever is under it, and when it comes to stand.
    const since = t - LAID;
    const rocks = since > 0 ? 0.05 * Math.exp(-since * 6) * Math.sin(since * 15) : 0;
    return { x: middle.x, y: middle.y, z: middle.z, rx: rocks - 0.22 * Math.sin(Math.PI * over), ry: 0, rz: 0.045 * span(t, 6.97, 7.12, 7.4, 7.7) * Math.sin(t * 6), s: mix(mix(STANDS.s, 0.82, up), S, over) };
  };
  const [a, b, c, hand] = [v3(), v3(), v3(), v3()];
  const euler = new THREE.Euler();
  let gone = 0; // when we were last here

  return {
    group,
    lens,
    journey: JOURNEY,
    arrive: 1,
    alone: 'back',
    along: 'together', // the same room: what they thought there goes with it
    still: OVER - FROM - 0.2, // (before the case)
    update({ t: real, entered: e, out, left, clock, hero, cam, away }) {
      const again = real - e > 0.5;
      const here = 1 - out;
      const t = FROM + real + (again ? DONE : 0); // from the other side: it has all been done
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
      Object.assign(hero, placed({ ...it, x: it.x + there }));
      box.position.set(it.x, it.y, it.z);
      box.rotation.set(it.rx, 0, it.rz);
      box.scale.setScalar(it.s);
      box.updateMatrixWorld(true);
      /** Of the screen, as large as BOX, a place in the room. */
      const of = (x, y, z) => a.set(x, y, z).applyMatrix4(box.matrix).toArray();
      if (!left) room.take(group);
      if (room.holds(group)) room.draw({ at: there, here });

      // ── it goes on playing ──
      const came = left ? 0 : inner.take(group);
      const melt = Math.max(came * (1 - seg(e, 0.2, 0.7)), clamp(out * 2));
      lens.on = inner.holds(group) && melt < 0.995;
      if (inner.holds(group)) {
        if (!left) inner.on(clock);
        inner.show({ melt, lit: 0, says: 0, noted: 3 });
      }

      // ── who does it ──
      if (!left) {
        who.take(group, clock, 0.6);
        cast_.take(group, clock);
      }
      const all = people.map((_, i) => stands(i, t));
      const looks = focus(t);
      const watched = [looks.x, looks.y, looks.z];
      const g = (i, to) => grasp(all[i], to);

      // The ribbon: up from the table, over the top, and tight.
      const wraps = again ? 1 : seg(t, ...WRAPS, quick);
      const tape = [SET.x + TAPE.x * S, mix(TABLE.y + 0.08, SET.y + (BOX.h / 2) * S, wraps), SET.z + 0.16];
      if (!left) tiedUp = again || t >= KNOT + 0.3;
      seal.strap.visible = wraps > 0.01 && out < 0.98;
      seal.strap.scale.y = Math.max(wraps, 0.01);
      seal.strap.position.y = (-BOX.h / 2) * (1 - wraps);
      grow(seal.bow, again ? 1 : seg(t, KNOT - 0.02, KNOT + 0.3, ease.land));
      // It is only there with the screen, and that goes on without us; and comes back from where it was.
      if (!left) gone = clock;
      grow(seal, left ? 1 - seg(clock - gone, 0, 0.05) : 1);

      // ── three leave ──
      const comes = again ? 1 : seg(t, 11.9, 13.0, ease.out);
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
          b.set(-1.35, 0.9, 1.0);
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
        // Those who have it look down at it.
        o.rotation.set(i === 0 ? -0.75 * (again ? 1 : seg(t, 11.3, LANDS[0] + 0.3)) : 0, turned, 0);
        o.follow();
        if (i === 0 && over_) {
          o.rotation.z = -Math.PI * 0.5 * over_;
          o.position.y += 0.26 * over_;
        }
        if (i === 2 && slid) o.position.add(b.set(out3[0], 0, out3[1]).multiplyScalar(0.13 * slid));
        grow(o, t > from ? here : 0, size);
        // Where one takes hold of it: `side` −1 its left, 1 its right.
        return (side, y = 0) => {
          euler.set(0, turned, 0);
          return hand.set(side * (BOX.w / 2) * size, y * BOX.h * size, 0).applyEuler(euler).add(o.position).toArray();
        };
      });

      // ── one to take along ──
      const p = life > 0 && act.is === 'packs' ? act.k : -1;
      const lying = seg(p, 0.95, 1.75) * (1 - seg(p, 10.0, 10.8));
      const { lid } = lids(p);
      // Rolled in when they are done, and only then: until then it says nothing. Past them on the table side, not through them.
      const rolls = seg(life, 0.3, 2.3, ease.sine);
      valise_.position.copy(CASE_AT[0]).lerp(CASE_AT[1], lying);
      valise_.position.x -= 5 * (1 - rolls);
      valise_.position.y += 0.5 * 4 * lying * (1 - lying);
      valise_.position.z += 0.9 * 4 * lying * (1 - lying);
      valise_.rotation.set((lying - 1) * (Math.PI / 2), 0, 0); // (its grip on top)
      valise_.shuts(lid);
      grow(valise_, rolls > 0 ? here : 0);
      valise_.updateMatrixWorld(true);
      const ofCase = (x, y, z) => c.set(x, y, z).applyMatrix4(valise_.matrix).toArray();
      const inIt = seg(p, 2.3, 2.95) * (1 - seg(p, 8.7, 9.25));
      const squeezed = clamp((lid - 0.5) / 0.5) * seg(p, 2.95, 3.1);
      along.position.set(SET.x - 0.1, SET.y, SET.z - 0.02).lerp(b.set(...ofCase(0.02, CASE.h + mix(0.12, -0.12, squeezed), 0.04)), inIt);
      along.position.y += 0.55 * 4 * inIt * (1 - inIt);
      along.rotation.set(-0.5 * inIt - 0.9 * squeezed, 0, 0.16 * inIt);
      along.follow();
      grow(along, inIt > 0.001 ? here : 0, mix(S * 0.9, 0.21, clamp(inIt * 2.5)));
      const upon = clamp((p - 5.1) / 0.5) * (1 - clamp((p - 6.95) / 0.4));

      people.forEach(({ own }, i) => {
        const s = all[i];
        let [l, r] = [[-0.38, 0.6, 0.2], [0.38, 0.6, 0.2]];
        const sees = [[1 - seg(t, 16.1, 16.9), watched], [life ? 0 : seg(t, 16.1, 16.9), [SET.x, 1.7, SET.z - 0.6]]];
        let nods = 0;
        const u = theirs(i, t);
        if (own) {
          r = hold(r, [
            [span(t, 6.1, 6.3, 6.75, 7.05), [0.36, 1.35, 0.45]], // that one, please
            [span(t, 15.1, 15.5, 16.2, 16.6), g(i, [SET.x + 0.7, SET.y + 0.6 + 0.1 * Math.abs(Math.sin((t - 15.5) * 8)) * span(t, 15.45, 15.55, 16.05, 16.15), SET.z])], // well done
          ]);
          l = hold(l, [[span(t, 9.85, 10.0, 10.2, 10.4), [-0.42, 1.45, 0.1]]]);
          r = hold(r, [[span(t, 9.85, 10.0, 10.2, 10.4), [0.42, 1.45, 0.1]]]);
        }
        if (i === 1 || i === 2) {
          const side = i === 1 ? 1 : -1;
          // Under it, at its end; and then, once they have turned round, at its end only.
          const turnsRound = seg(t, 7.37, 7.58);
          const laying = seg(t, 7.6, 8.05);
          const z = 0;
          const outer = of(side * mix(BOX.w * 0.46, BOX.w / 2 + 0.03, laying), mix(-BOX.h / 2 - 0.03, -0.05 * BOX.h, laying), z);
          const inside = of(side * mix(BOX.w * 0.24, BOX.w / 2 + 0.03, laying), mix(-BOX.h / 2 - 0.03, 0.3 * BOX.h, laying), z);
          const has = span(t, 6.66, 6.86, LAID + 0.06, LAID + 0.3);
          // Which hand is which changes as they turn round.
          const [one, two] = i === 1 ? [inside, outer] : [outer, inside];
          const cross = (p, q) => p.map((v, n) => mix(q[n], v, turnsRound));
          l = hold(l, [[has, g(i, cross(one, two))]]);
          r = hold(r, [[has, g(i, cross(two, one))]]);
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
            sees.push([span(t, 10.4, 10.8, 12.0, 12.4), [GROUP.x, GROUP.up + 1.1, GROUP.z]]);
            nods = 0.7 * span(t, 11.8, 11.9, 11.92, 12.05);
          }
        }
        if (i === 3) {
          sees.push([span(t, 8.15, 8.35, KNOT + 0.2, 9.4), tape]);
          // By the end of it at first, both of them; and then one on either side of what comes out.
          const grabs = (side, dz) => {
            const free = seg(t, 11.18, 11.4);
            const whole = taken[1](side);
            return g(i, [SET.x - 0.8, SET.y + 0.1, SET.z + dz].map((v, n) => mix(v - (n ? 0 : 0.5 * seg(t, 11.15, 11.4, quick)), whole[n], free)));
          };
          const wrapping = span(t, 8.2, WRAPS[0] - 0.02, KNOT + 0.02, KNOT + 0.22);
          const knots = seg(t, WRAPS[1] - 0.05, KNOT - 0.05);
          const pulls = 0.16 * seg(t, KNOT - 0.05, KNOT + 0.08, quick);
          const atBow = (side) => tape.map((v, n) => mix(v, [tape[0] + side * (0.06 + pulls), SET.y + BOW * S, SET.z + 0.22][n], knots));
          l = hold(l, [
            [wrapping, g(i, atBow(1))],
            [span(t, 10.9, 11.15, TAKES[1][1], 12.05), grabs(1, 0.2)],
            [span(t, TAKES[1][1], 12.05, 12.35, 12.7), [-0.3, 1.65, 0.3]],
          ]);
          r = hold(r, [
            [wrapping, g(i, atBow(-1))],
            [span(t, 10.9, 11.15, TAKES[1][1], 12.05), grabs(-1, -0.2)],
            [span(t, TAKES[1][1], 12.05, 12.95, 13.35), [0.36, 1.6, 0.22]], // and it stays up: yes!
          ]);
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
            sees.push([does('waves', 0.1, 0.6, T - 0.9, T - 0.2), [GROUP.x, GROUP.up + 1.1, GROUP.z]]);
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
            if (p >= 0) {
              // Fetches it, as it is on the floor beside them, and puts it back there.
              const turned = Math.max(span(p, 0.15, 0.8, 0.95, 1.7), span(p, 10.0, 10.75, 10.9, PACKS - 0.05));
              s.turn = mix(s.turn, -0.95, turned);
              s.lean += 1.1 * Math.max(span(p, 0.5, 0.9, 1.0, 1.4), span(p, 10.4, 10.75, 10.85, 11.2)) + 0.8 * Math.max(span(p, 1.4, 1.7, 4.2, 4.5), span(p, 8.3, 8.7, 10.0, 10.3));
              const shoves = Math.max(span(p, 3.08, 3.34, 3.36, 3.6), span(p, 3.85, 4.09, 4.12, 4.35));
              s.lean += 0.5 * shoves;
              s.tall *= 1 - 0.08 * shoves + 0.1 * span(p, 3.36, 3.52, 3.56, 3.8);
              // Then with all of them.
              s.tall *= 1 - 0.18 * span(p, 4.85, 5.06, 5.08, 5.16) + 0.14 * span(p, 5.1, 5.22, 5.42, 5.56) - 0.22 * span(p, 5.58, 5.67, 5.69, 5.95) - 0.16 * span(p, 6.7, 6.9, 6.92, 7.0) + 0.1 * span(p, 6.95, 7.05, 7.2, 7.32) - 0.15 * span(p, 7.34, 7.42, 7.44, 7.65);
              const from = { x: s.x, z: s.z, turn: s.turn };
              for (const f of ['x', 'z', 'turn']) s[f] = mix(from[f], ONTO[f], upon);
              s.y = mix(s.y, ONTO.y, upon) + 0.75 * 4 * upon * (1 - upon);
              const holds = Math.max(span(p, 0.62, 0.92, 1.75, 1.92), span(p, 9.75, 9.98, 10.8, 11.0));
              const minds = Math.max(span(p, 2.02, 2.28, 2.95, 3.08), span(p, 8.45, 8.68, 9.22, 9.34)); // the small one
              const presses = Math.max(span(p, 3.06, 3.16, 3.36, 3.46), span(p, 3.84, 3.94, 4.12, 4.22), span(p, 9.26, 9.36, 9.56, 9.72));
              const angle = (1 - lid) * 1.9;
              const flap = (x) => ofCase(x, CASE.h + 0.12 * Math.cos(angle) + (CASE.d - 0.08) * Math.sin(angle), -CASE.d / 2 + (CASE.d - 0.08) * Math.cos(angle) - 0.12 * Math.sin(angle));
              const wings = Math.max(span(p, 5.1, 5.22, 5.5, 5.75), span(p, 6.95, 7.05, 7.25, 7.5));
              const proud = span(p, 5.8, 6.05, 6.6, 6.85);
              const both = (x) => [
                [holds, grasp(s, ofCase(x * (CASE.w / 2 + 0.03), CASE.h / 2, 0))],
                [minds, grasp(s, [along.position.x + x * 0.36, along.position.y + 0.02, along.position.z + 0.04])],
                [presses, grasp(s, flap(x * 0.26))], [wings, [x * 0.52, 1.35, 0]], [proud, [x * 0.46, 0.74, 0.02]],
              ];
              l = hold(l, both(1 - 2 * seg(p, 5.0, 5.3) * (1 - seg(p, 7.0, 7.3))));
              r = hold(r, both(-1 + 2 * seg(p, 5.0, 5.3) * (1 - seg(p, 7.0, 7.3))));
              const us = [0.2, 3.4, 12];
              sees.push([span(p, 0.2, 0.5, 10.9, 11.4), ofCase(0, CASE.h, 0)], [Math.max(span(p, 4.45, 4.62, 4.86, 5.0), span(p, 5.9, 6.1, 6.6, 6.8), span(p, 7.95, 8.1, 8.35, 8.5)), us]);
            }
          }
          if (i === 4) {
            const k = does('listens', 0.5, 1.4, T - 1.6, T - 0.7);
            const knocks = does('listens', 1.5, 1.7, 2.7, 2.9);
            s.lean += 1.25 * k;
            s.roll += 0.1 * k;
            l = hold(l, [[k, grasp(s, [SET.x + 0.62, SET.y + 0.1, SET.z + 0.17 + 0.07 * knocks * Math.sin(act.k * 8) ** 2])]]);
            sees.push([k, [SET.x + 1.6, 1.2, SET.z]], [does('listens', T - 0.9, T - 0.6, T - 0.4, T - 0.1), eye(0)]);
          }
          if (i !== 3) sees.push([0.9 * does('packs', 1.0 + i * 0.22, 1.5 + i * 0.22, 9.9 - i * 0.12, 10.5 - i * 0.12), ofCase(0, CASE.h + 0.1 + 0.9 * upon, 0)]);
          sees.push([(i ? 0.8 : 1) * does('travels', 0.5 + i * 0.25, 1.1 + i * 0.25, T - 1.0 - i * 0.12, T - 0.3 - i * 0.12), [WORLD.x, WORLD.y, WORLD.z]]);
        }
        const free = life ? glances(life, [feels(s, [[1, [SET.x, 1.7, SET.z - 0.6]]]), feels(s, [[1, [GROUP.x, GROUP.up + 1, GROUP.z]]]), feels(s, [[1, [all[(i + 1) % 5].x, 1.4, all[(i + 1) % 5].z]]]), feels(s, [[1, [WORLD.x, WORLD.y - 0.4, WORLD.z]]]), feels(s, [[1, [SET.x, 1.3, SET.z]]]), feels(s, [[1, [all[(i + 3) % 5].x, 1.4, all[(i + 3) % 5].z]]])], { seed: 60 + i, every: [3.5, 10], takes: 0.7 }) : undefined;
        const [look, down] = feels(s, sees, free);
        const how = { ...s, look, down: down + 0.6 * nods, lean: s.lean + 0.04 * Math.sin(clock * 0.45 + i * 2) };
        if (own) {
          if (who.holds(group)) who.put({ ...how, x: how.x + there + (again ? 0 : 1.0 * Math.sin(Math.PI * seg(e, 0, 0.9))), z: how.z - (again ? 0 : 2.4 * Math.sin(Math.PI * seg(e, 0, 0.7))), /* round the back of who sits next to them, from where they stood before the screen */ lx: l[0], ly: l[1], lz: l[2], rx: r[0], ry: r[1], rz: r[2], size: 1 - clamp(out * 1.4), bubble: 0 }, clock);
        } else if (room.holds(group)) cast_.put(i, { ...how, l, r, size: 1 - clamp(out * 1.3) }, clock); // `together` goes on with them
      });

      // ── who gets it ──
      const lifts = again ? 1 : seg(t, 9.75, 10.75, ease.sine);
      step_.position.set(GROUP.x, GROUP.up * (lifts - 0.5) - 0.02 * (1 - lifts), GROUP.z);
      grow(step_, lifts > 0 ? here : 0);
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
          const [wx, wy, y] = [0.42 * Math.cos(Math.PI * 0.5 * over_), 0.42 * Math.sin(Math.PI * 0.5 * over_), 0.46 + 0.3 * over_];
          p.hands([mix(-0.4, -wx, reaches), mix(0.55, y + wy, reaches), mix(0.12, 1.05, reaches)], [mix(0.4, wx, reaches), mix(0.55, y - wy, reaches), mix(0.12, 1.05, reaches)]);
        }
        // Whoever stands furthest in goes first, or the others walk into them.
        const from = 7.7 + (2 - i) * 0.14;
        const walk = steps(t, from, from + 2.2, { every: 0.4 });
        const come = again ? 1 : seg(t, from, from + 2.1, ease.sine);
        p.position.x = GROUP.x + others3[i] - 5 * (1 - come);
        p.position.y = GROUP.up * lifts + (again ? 0 : bump(t, LANDS[0] + 0.12 + i * 0.1, 0.08) + Math.max(walk.y, -0.2) * 0.08);
        p.rotation.y = mix(Math.PI / 2, p.rotation.y, again ? 1 : seg(t, from + 1.7, from + 2.2));
        grow(p, come > 0 ? here : 0, 0.86);
      });
      const swings = again || t < LANDS[1] ? 0 : Math.exp(-(t - LANDS[1]) * 2.4) * Math.sin((t - LANDS[1]) * 9);
      // From where such things come from: down, in, and on foot. (Nothing grows out of nothing.)
      const down_ = again ? 1 : seg(t, 10.2, 11.5, ease.out);
      const large = mix(1, SWELLS, again ? 1 : seg(t, LANDS[1] + 0.06, LANDS[1] + 1.1, ease.land));
      globe.position.set(WORLD.x, WORLD.y - WORLD.r * (large - 1) + 3.4 * (1 - down_) - 0.07 * swings, WORLD.z - 0.12 * swings);
      grow(globe, down_ > 0 ? here : 0, large);
      globe.scale.z *= dents;
      turns.rotation.y = overhead(2) + (t - LANDS[1]) * 0.12; // (we are here when it comes down)
      turns.rotation.x = 0.25;
      const spreads = t - LANDS[1] - 0.1;
      arcs.forEach((o, i) => o.show(0, again ? 1 : seg(spreads, i * 0.25, 0.9 + i * 0.25, ease.sine), again || spreads > i * 0.25 ? here : 0, 0.1));
      pins.forEach(({ pin }, i) => pin.scale.setScalar(1 + 0.5 * span(spreads, 0.3 + i * 0.2, 0.6 + i * 0.2, 0.8 + i * 0.2, 1.4 + i * 0.2) + 0.6 * does('travels', 0.6 + i * 0.35, 0.95 + i * 0.35, T - 1.6 - (8 - i) * 0.06, T - 0.9 - (8 - i) * 0.06)));
      cabinet.position.x = CABINET.x + 5.2 * (1 - comes);
      cabinet.rotation.z = -0.035 * span(t, 12.0, 12.4, 12.6, 13.0) * (again ? 0 : 1);
      grow(cabinet, comes > 0 ? here : 0);

      Object.assign(cam, ROOMS.together);
    },
  };
}
