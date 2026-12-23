/**
 * What changed: "What changed because of it?"
 *
 * JOURNEY. What they said rises from the seats, strand by strand, winds
 * into one and goes into the recording (the one they were watching). It
 * lights up. And then the thread does what it never did before: it comes
 * out of the picture, down to the floor, into the world.
 *
 * Leiden         It runs through three things and each of them changes: the
 *                gloves move away from the water, three shapes of a word
 *                become one, all hands halt for one breath. After each a new
 *                recording comes and closes round it: seen. Then they go
 *                back into the big one, and it goes round again.
 * Vienna         Two recordings that see each other, five threads between
 *                them (five sessions). Over them come, one after another:
 *                detectors that light up with the breath, the fan that finds
 *                the tip of a line, a sheet that opens in the right order.
 * Philadelphia   Not said. The thread comes out, lies on the floor and ends
 * Melbourne      there, open, its end breathing.
 *
 * The dry beats (late, and quiet). Leiden: the breath is over and everybody
 * still stands still; one looks sideways: are we done? In the recording of
 * the gloves a hand reaches for where the box always was, pats the wet
 * shelf, waits, and moves over. Not said: somebody follows the thread to
 * its end, looks at it, and then at us.
 *
 * Every unit runs on its own time: `since`, or `prevSince` while it is on its
 * way out. It is told again, but not on the beat (`reel` in life.js); in between
 * all of it is there to be looked at.
 */
import * as THREE from 'three';
import { INK, ROLE, ball, breath, clamp, clay, ease, glow, grow, hand, hoop, infant, mesh, mix, motes, person, pill, rim, rnd, seg, slab, span, thread, v3, veil, wave } from '../kit.js';
import { path } from '../hero.js';
import { headcam } from '../headcam.js';
import { FLAT, screenOf } from '../carry.js';
import { hold } from '../acting.js';
import { improv, whole } from '../improv.js';
import { life, reel } from '../life.js';
import { bake, figure, reach, together } from './changed-bits.js';

const JOURNEY = 5.2;
const BEGINS = 2; // seconds after a unit was chosen its loop starts: everything is there then
const COMES = JOURNEY * 0.6; // when `since` starts to run on arrival
const N = 30; // points of the thread

// ── where everything stands, per unit ────────────────────────────────
const HERO = [
  { x: 0, y: 2.45, z: -1.5, ry: 0, s: 0.62 },
  { x: 2.2, y: 1.5, z: 0, ry: -0.72, s: 0.74 },
  { x: 0.1, y: 1.72, z: -0.9, ry: 0.14, s: 0.94 },
  { x: -0.85, y: 1.72, z: -0.9, ry: 0.5, s: 0.94 },
];
const CAM = [
  { x: 0, y: 3.0, z: 12.1, tx: 0, ty: 1.4, tz: 0 },
  { x: 0, y: 2.7, z: 12.7, tx: 0, ty: 1.46, tz: 0 },
  { x: -1.4, y: 3.6, z: 12.6, tx: 0, ty: 1.05, tz: 0.4 },
  { x: 1.8, y: 3.4, z: 12.6, tx: 0.1, ty: 1.05, tz: 0.4 },
];
const START = { x: 0, y: 1.95, z: 0, ry: 0, s: 1.4 };

const AT = [-2.12, 0, 2.12]; // Leiden's three
const DEEP = 0.85; // and how far to the front they stand
const UP = 0.1; // they stand a little off the floor: the new recording closes round them
const FRAME = { w: 1.86, h: 1.42, d: 0.95 };

/** Where the thread comes loose from the round the hands draw, in the box. */
const LOOSE = path(0.2).add(v3(0, -0.335, -0.2)).toArray();
/** A point in the box of unit `u`, in the world. */
const inBox = (u, x, y, z) => {
  const h = HERO[u];
  return v3(x, y, z).multiplyScalar(h.s).applyAxisAngle(v3(0, 1, 0), h.ry).add(v3(h.x, h.y, h.z));
};
/** From the work in the box, over its edge and out. */
const outOf = (u, side = 0) => [inBox(u, ...LOOSE), inBox(u, 0.49 + side * 0.12, -0.42, 0.42), inBox(u, 0.33 + side * 0.4, -0.75, 0.72), inBox(u, 0.15 + side * 0.72, -1.0, 0.96)];
const even = (points) => new THREE.CatmullRomCurve3(points, false, 'centripetal').getSpacedPoints(N - 1);

const THREADS = [
  even([
    ...outOf(0, -0.8), v3(-1.75, 1.78, 0.55), v3(-2.8, 1.52, 1.15), v3(-3.12, 0.85, 1.6), v3(-2.75, 0.36, 1.6),
    v3(AT[0], 0.3, 1.25), v3(-1.25, 0.24, 1.62), v3(-0.9, 0.24, 1.62), v3(AT[1], 0.3, 1.25), v3(0.9, 0.24, 1.62), v3(1.25, 0.24, 1.62), v3(AT[2], 0.3, 1.25), v3(2.95, 0.26, 1.7),
  ]),
  even([inBox(1, ...LOOSE), inBox(1, 0.3, -0.35, 0.45), inBox(1, 0, -0.55, 0.85), v3(0.75, 0.62, 0.85), v3(0, 0.5, 0.95), v3(-0.75, 0.62, 0.85), inBox(1, 0, -0.55, 0.85).multiply(v3(-1, 1, 1)), inBox(1, 0.1, -0.35, 0.4).multiply(v3(-1, 1, 1)), inBox(1, -0.2, 0, 0.05).multiply(v3(-1, 1, 1))]),
  even([...outOf(2, -0.1), v3(0.02, 0.36, 0.45), v3(-0.4, 0.06, 0.95), v3(-1.5, 0.05, 1.15), v3(-2.45, 0.05, 1.7), v3(-1.95, 0.05, 2.5), v3(-0.5, 0.05, 2.45), v3(0.8, 0.05, 1.9), v3(1.8, 0.06, 1.75), v3(2.4, 0.2, 1.8), v3(2.6, 0.52, 1.75), v3(2.4, 0.82, 1.65)]),
  even([...outOf(3, 0.2), v3(-0.12, 0.34, 0.5), v3(0.12, 0.05, 1.05), v3(0.95, 0.05, 1.8), v3(1.95, 0.05, 1.8), v3(2.65, 0.07, 1.3), v3(2.75, 0.3, 0.75), v3(2.4, 0.68, 0.5), v3(1.9, 0.86, 0.55), v3(1.58, 0.72, 0.7)]),
];
/** The first way out: over the edge of the great screen, down and towards us. */
const FIRST = even([v3(...LOOSE).multiplyScalar(START.s).add(v3(0, START.y, 0)), v3(0.66, 1.3, 0.55), v3(0.42, 0.88, 0.95), v3(0.26, 0.64, 1.25), v3(0.02, 0.2, 1.6), v3(-0.7, 0.05, 1.95), v3(-1.7, 0.05, 2.1), v3(-2.1, 0.05, 2.7), v3(-1.0, 0.05, 3.05), v3(0.6, 0.05, 2.8), v3(1.7, 0.06, 2.6)]);
/** How far along unit `u`'s thread the point nearest to `x`, `z` is. */
const along = (u, x, z, from = 0) => {
  let best = 1e9;
  let at = 0;
  THREADS[u].forEach((p, i) => {
    const d = Math.hypot(p.x - x, p.z - z);
    if (i >= from && d < best) [best, at] = [d, i];
  });
  return at / (N - 1);
};

// ── Leiden: gloves, words, a time-out ────────────────────────────────
const FROM = [0, 3.4, 6.7]; // when the thread sets out for each
const SEEN = [2.3, 5.9, 11.6]; // when a recording comes for it
const HABIT = 13.1; // when the hand comes for the gloves
const BACK = 18.1; // when the recordings go home
const LEIDEN = 20.4; // seconds in which it is told
const AGAIN = reel((n, r) => [[0, BACK - 0.35, mix(10, 18, r(1))], [BACK - 0.35, LEIDEN, mix(1.5, 3.5, r(2))]], { seed: 41 });
/** That hand keeps coming for where the box always was. */
const HABITS = improv({ comes: [4.7, 4.7] }, { seed: 42, pause: [4, 11] });
const lift = (v, i) => seg(v, BACK + i * 0.12, BACK + 1.1 + i * 0.12);
/** Where the camera is along the three (-1..1), and how near: it goes along, and stands still while something happens. */
const walkBy = (v) => -seg(v, 0, 1.2) + seg(v, FROM[1] - 0.2, FROM[1] + 1.1) + seg(v, FROM[2] - 0.2, FROM[2] + 1.1) - 2 * seg(v, 12.2, 13.8) + seg(v, BACK - 0.3, BACK + 1);
const nearBy = (v) => seg(v, 0, 1.2) - seg(v, BACK - 0.3, BACK + 1); // the recordings go back into the big one

function gloves() {
  const g = new THREE.Group();
  const bowl = mesh(new THREE.LatheGeometry(new THREE.SplineCurve([[0, 0.4], [0.2, 0.42], [0.33, 0.52], [0.36, 0.62], [0.33, 0.625], [0.27, 0.54], [0.14, 0.48], [0, 0.47]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(40), 40), clay('#ffffff'));
  const foot = mesh(new THREE.CylinderGeometry(0.09, 0.17, 0.42, 28), clay(INK.sky));
  foot.position.y = 0.21;
  const pipe = pill(0.034, 0.52, clay(INK.slate));
  pipe.position.set(0, 0.72, -0.34);
  const bend = mesh(new THREE.TorusGeometry(0.13, 0.034, 12, 24, Math.PI), clay(INK.slate));
  bend.rotation.y = Math.PI / 2;
  bend.position.set(0, 0.98, -0.21);
  const basin = bake(together(bowl, foot, pipe, bend));
  basin.position.x = -0.48;
  const shelf = slab(0.96, 0.42, 0.06, clay(INK.sky), { r: 0.1 });
  shelf.rotation.x = -Math.PI / 2;
  shelf.position.set(0.32, 0.38, -0.02);
  const legs = [0.1, 0.66].map((x) => {
    const leg = pill(0.028, 0.3, clay(INK.sky));
    leg.position.set(x, 0.18, -0.02);
    return leg;
  });
  const table = bake(together(shelf, ...legs));
  const pack = slab(0.42, 0.3, 0.3, clay(INK.teal), { r: 0.07 });
  pack.position.y = 0.15;
  const slot = slab(0.26, 0.12, 0.02, clay('#ffffff'), { r: 0.055 });
  slot.rotation.x = -Math.PI / 2;
  slot.position.y = 0.302;
  const glove = hand({ side: 1, cuff: INK.porcelain, size: 0.5 }).pose({ curl: 0.12, spread: 0.75, pinch: 0 });
  glove.parts.sleeve.visible = false;
  glove.remove(glove.parts.sleeve);
  glove.rotation.x = Math.PI / 2;
  glove.position.y = 0.36;
  const box = bake(together(pack, slot, glove));
  g.add(basin, table, box);
  // The one who has always taken them from there.
  const used = bake(hand({ side: -1, cuff: ROLE.doctor }).pose({ curl: 0.3, spread: 0.35, pinch: 0.2 }));
  g.add(used);
  const at = v3();
  const drops = motes(22, INK.iris, 0.032);
  g.add(drops);
  g.draw = (v, clock, habit = 0) => {
    const k = seg(v, 0.9, 2.2);
    box.position.set(mix(0.06, 0.57, k), 0.41 + 0.02 * Math.sin(Math.PI * k), -0.02);
    box.rotation.z = -0.07 * Math.sin(Math.PI * k) - 0.03 * (1 - k) * Math.sin(clock * 2.6);
    // Comes, pats where the box was, once more; nothing; and over to where it is.
    const h = habit || v - HABIT;
    const pat = span(h, 0.75, 0.95, 1.0, 1.2) + span(h, 1.25, 1.45, 2.5, 2.8);
    const over = seg(h, 2.65, 3.35);
    const gone = seg(h, 3.9, 4.6);
    const near = seg(h, 0, 0.8);
    grow(used, seg(h, 0, 0.55) * (1 - seg(h, 4.0, 4.6)), 0.62);
    at.set(mix(0.1, 0.5, over) - 0.35 * (1 - near) - 0.1 * gone, mix(0.66, 0.94, over) - 0.19 * pat - 0.05 * span(h, 3.35, 3.55, 3.7, 3.9) + 0.3 * (1 - near) + 0.25 * gone, 0.12 + 0.9 * (1 - near) + 0.9 * gone);
    reach(used, at, -0.35, 0.62, 0, 0.42);
    drops.set((i, p) => {
      const c = (((clock / 1.7 + (i < 4 ? i / 4 : (i % 2) / 4 + 0.13 + (i % 3) * 0.02)) % 1) + 1) % 1;
      if (i < 4) {
        // From the tap into the bowl.
        p.set(-0.48, mix(0.94, 0.54, ease.in(clamp(c * 2.2))), -0.08);
        return c < 0.45 ? Math.min(1, c * 12) : 0;
      }
      // And over the edge, to where the box was (or still is).
      const a = clamp(c * 1.5);
      p.set(mix(-0.4, 0.02 + rnd(i) * 0.2, a), 0.54 + 0.34 * Math.sin(Math.PI * a) - 0.12 * a, -0.08 + (rnd(i + 7) - 0.5) * 0.36 * a + 0.05);
      return a < 1 ? Math.sin(Math.PI * clamp(a * 1.05)) * (0.6 + 0.5 * rnd(i + 2)) : 0;
    });
  };
  return g;
}

/** A ball that can also be something else: the same facets, pushed out to another shape. */
function shape(tone, to) {
  const geo = new THREE.SphereGeometry(0.155, 36, 26);
  const [pos, nor] = [geo.attributes.position.clone(), geo.attributes.normal.clone()];
  const p = v3();
  for (let i = 0; i < pos.count; i += 1) {
    p.fromBufferAttribute(geo.attributes.normal, i);
    const { at, n } = to(p);
    pos.setXYZ(i, at.x * 0.155, at.y * 0.155, at.z * 0.155);
    nor.setXYZ(i, n.x, n.y, n.z);
  }
  geo.morphAttributes.position = [pos];
  geo.morphAttributes.normal = [nor];
  const m = mesh(geo, clay(tone));
  m.updateMorphTargets();
  return m;
}
const sup = (e, size) => (p) => {
  const pow = (x) => Math.abs(x) ** e;
  const r = (pow(p.x) + pow(p.y) + pow(p.z)) ** (-1 / e) * size;
  const d = (x) => Math.sign(x) * Math.abs(x) ** (e - 1);
  return { at: p.clone().multiplyScalar(r), n: v3(d(p.x), d(p.y), d(p.z)).normalize() };
};
const tall = (p) => ({ at: v3(p.x * 0.5, p.y * 1.45, p.z * 0.5), n: v3(p.x / 0.5, p.y / 1.45, p.z / 0.5).normalize() });

function words() {
  const g = new THREE.Group();
  const one = new THREE.Color(INK.mint);
  const all = [
    { x: -0.56, z: 0.05, tone: ROLE.doctor, to: sup(7, 0.86) },
    { x: 0, z: -0.12, tone: ROLE.nurse, to: tall },
    { x: 0.56, z: 0.05, tone: ROLE.other, to: sup(1.12, 1.3) },
  ].map(({ x, z, tone, to }) => {
    const who = figure({ tone, size: 0.52 });
    who.position.set(x, 0, z);
    who.rotation.y = -x * 0.7;
    const said = shape(tone, to);
    g.add(who, said);
    return { who, said, x, z, tone: new THREE.Color(tone) };
  });
  g.draw = (v, clock, habit, rest = 0) => {
    all.forEach(({ who, said, x, z, tone }, i) => {
      const a = v - FROM[1];
      // First they lean to each other; then the first becomes it, and the next, and the last.
      const k = seg(a, 1.0 + i * 0.3, 1.9 + i * 0.3, ease.sine);
      const same = seg(a, 1.6, 2.6);
      said.position.set(x, 0.985 + 0.035 * mix(Math.sin(clock * (1.1 + i * 0.35) + i * 2), Math.sin(clock * 1.3), same) + 0.05 * Math.sin(Math.PI * k), z + 0.02);
      said.rotation.set(0, mix(0.5 * Math.sin(clock * 0.6 + i), 0, k), i === 1 ? mix(0.5, 0, k) : 0);
      said.morphTargetInfluences[0] = 1 - k;
      said.material.color.copy(tone).lerp(one, k);
      const yes = span(a, 2.1 + i * 0.05, 2.35 + i * 0.05, 2.45 + i * 0.05, 2.8 + i * 0.05);
      const own = life(clock, 600 + i, { at: [[0, 0], [(1 - i) * 0.6, 0], [0, -0.3], [(1 - i) * 0.3 || 0.4, 0.05], [0, 0.1]], every: [2.2, 6] });
      who.look((1 - i) * 0.55 * span(a, 0.6, 1.1, 2.0, 2.4) + own.look * rest, yes * 0.9 + own.down * rest).lean(yes * 0.3);
      who.rotation.z = own.roll * rest;
    });
  };
  return g;
}

function timeout() {
  const g = new THREE.Group();
  const bed = slab(0.98, 0.5, 0.1, clay(INK.sky), { r: 0.2, bevel: 0.035 });
  bed.rotation.x = -Math.PI / 2;
  bed.position.y = 0.06;
  const child = infant({ size: 0.62 });
  child.position.set(0, 0.1, 0);
  const calm = hoop(1, 0.034, veil(INK.teal, 0.8));
  calm.castShadow = false;
  calm.rotation.x = Math.PI / 2;
  calm.position.set(0, 0.36, 0.08);
  const two = [ROLE.nurse, ROLE.doctor].map((tone, i) => {
    const s = i ? 1 : -1;
    const who = figure({ tone, size: 0.72, hands: false });
    who.position.set(s * 0.52, 0, -0.2);
    who.rotation.y = -s * 0.5;
    const skin = clay(new THREE.Color(tone).lerp(new THREE.Color('#ffffff'), 0.72));
    const hands = [-1, 1].map((n) => ball(0.075, skin));
    g.add(who, ...hands);
    return { who, hands, s };
  });
  g.add(bed, child, calm);
  const p = v3();
  g.draw = (v, clock, habit, rest = 0) => {
    const a = v - FROM[2];
    const halt = span(a, 0.9, 1.4, 4.75, 5.4);
    // Everybody waits. One of them looks: is it over?
    const asks = span(a, 3.5, 3.75, 4.3, 4.55);
    two.forEach(({ who, hands, s: side }, i) => {
      // At work, and they look up now and then: at each other, or only up.
      const own = life(clock, 610 + i, { at: [[0, 0], [-side * 0.25, -0.75], [0, 0.05], [side * 0.1, 0], [0, -0.5]], every: [2.4, 6] });
      who.look(-side * 0.2 - 0.85 * asks * i + own.look * rest, 0.85 - 0.75 * halt + own.down * rest).lean(0.35 * (1 - halt));
      hands.forEach((hand, n) => {
        // At work over the child; and then up, and off.
        const c = clock * (1.5 + n * 0.4 + i * 0.25) + i * 2 + n * 1.7;
        p.set(side * (0.12 + n * 0.16) + 0.07 * Math.sin(c), 0.5 + 0.06 * Math.sin(c * 1.3), 0.16 - n * 0.14 + 0.05 * Math.cos(c));
        hand.position.set(side * (n ? 0.74 : 0.22), 0.62, n ? 0.14 : 0.06).lerp(p, 1 - halt);
      });
    });
    child.breathe(breath(clock));
    // One breath goes round, while everything is still.
    const k = clamp((a - 1.3) / 1.6);
    calm.visible = k > 0 && k < 1;
    calm.scale.setScalar(0.18 + 0.36 * ease.sine(k));
    calm.material.opacity = 0.85 * Math.sin(Math.PI * k);
  };
  return g;
}

function leiden() {
  const g = new THREE.Group();
  const stages = [gloves(), words(), timeout()].map((what, i) => {
    const place = new THREE.Group();
    const back = slab(FRAME.w - 0.02, FRAME.h - 0.02, 0.05, clay(INK.mist), { r: 0.2 });
    back.position.z = -FRAME.d / 2 + 0.03;
    const frame = bake(together(rim(FRAME.w, FRAME.h, FRAME.d, 0.07, clay('#eef3fb'), { r: 0.2, bevel: 0.022 }), back));
    const light = ball(0.03, glow(INK.indigo, 1));
    light.position.set(FRAME.w / 2 - 0.19, FRAME.h / 2 - 0.17, FRAME.d / 2 - 0.1);
    what.position.y = -FRAME.h / 2 + UP;
    place.add(what, frame, light);
    g.add(place);
    return { place, what, frame, light, i };
  });
  const from = v3(HERO[0].x, HERO[0].y, HERO[0].z + 0.3);
  /** `k` how far it is there, `u` seconds in its round, `clock` for the rest. */
  g.draw = (k, u, clock) => {
    g.visible = k > 0.002;
    if (!g.visible) return;
    const { p: v, rest } = AGAIN(u);
    const comes = HABITS(u);
    const habit = rest > 0.99 && comes.is && comes.lasts > comes.k ? comes.k : 0;
    stages.forEach(({ place, what, frame, light, i }) => {
      const seen = seg(v, SEEN[i], SEEN[i] + 1.3, ease.sine);
      const home = lift(v, i);
      const next = v > BACK + 1.45; // the same place, ready for the next round
      const again = next ? seg(v, BACK + 1.4 + i * 0.1, BACK + 2.1 + i * 0.1) : 1;
      const y = FRAME.h / 2 + 0.02;
      // It goes back up with what it has seen, into the big one.
      place.position.set(mix(AT[i], from.x, home), mix(y, from.y, ease.out(home)), mix(DEEP, from.z, home));
      place.rotation.y = -AT[i] * 0.055 * (1 - home);
      const size = next ? again : 1 - home;
      grow(place, size * k * (k < 1 ? seg(k, i * 0.12, 0.76 + i * 0.12) : 1));
      if (next) place.position.set(AT[i], y * again, DEEP), (place.rotation.y = -AT[i] * 0.055);
      what.draw(next ? 0 : v, clock, habit, next ? 0 : rest);
      // The new recording comes from the big one, down behind it, and closes round it from the back.
      const [down, round] = [seg(seen, 0, 0.66, ease.sine), seg(seen, 0.5, 1, ease.sine)];
      const there = next ? 0 : 1;
      grow(frame, seen > 0 ? there * mix(0.12, 1, ease.out(down)) : 0);
      frame.position.set((from.x - AT[i]) * (1 - down), (from.y - y) * (1 - ease.sine(down)), mix(from.z - 0.2 - DEEP, -1.15, down) + 1.15 * round);
      grow(light, there * seg(seen, 0.92, 1) * (0.8 + 0.2 * wave(clock, 1.6)));
      light.material.emissiveIntensity = 1;
    });
  };
  return g;
}

// ── Vienna: what it saw in Leiden ────────────────────────────────────
const VIENNA = 13.5;
const TURN = VIENNA / 3;
/** What it saw comes over in another order each time, and in between nothing does. */
const ORDERS = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [1, 0, 2], [0, 2, 1], [2, 1, 0]];
const OVER = reel((n, r) => [[0, VIENNA, mix(3, 8, r(1))]], { seed: 43 });
/** Where it is, and when it is the turn of each of the three. */
const told = (u) => {
  const { p: v, n, r } = OVER(u);
  return { v, order: ORDERS[n ? Math.floor(r(3) * 6) % 6 : 0] };
};

function detectors() {
  const g = new THREE.Group();
  const lamp = glow(INK.mint, 0.5);
  const all = [0, -1, 1].map((n) => {
    const one = new THREE.Group();
    const body = slab(0.5, 0.46, 0.2, clay('#ffffff'), { r: 0.17, bevel: 0.05 });
    const neck = mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.16, 24), clay(INK.sky));
    neck.position.y = -0.29;
    // A soft tube of rings under it, that the breath comes through.
    const tube = [0, 1, 2, 3, 4].map((j) => {
      const r = mesh(new THREE.TorusGeometry(0.062, 0.03, 12, 26), clay(j % 2 ? INK.porcelain : INK.sky));
      r.rotation.set(Math.PI / 2, -j * 0.13, 0);
      r.position.set(j * j * 0.014, -0.38 - j * 0.052, 0);
      return r;
    });
    const spout = mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.16, 24), clay(INK.sky));
    spout.position.set(0.15, 0.27, 0);
    spout.rotation.z = -0.5;
    const ring = hoop(0.16, 0.02, clay(INK.sky));
    ring.position.z = 0.1;
    const window = mesh(new THREE.SphereGeometry(0.15, 32, 16), lamp);
    window.scale.z = 0.24;
    window.position.z = 0.08;
    one.add(bake(together(body, neck, ...tube, spout, ring)), window);
    g.add(one);
    return { one, n };
  });
  const pale = new THREE.Color(INK.mist);
  const lit = new THREE.Color(INK.mint);
  g.draw = (a, clock) => {
    const b = breath(clock);
    lamp.color.copy(pale).lerp(lit, b);
    lamp.emissive.copy(lit);
    lamp.emissiveIntensity = 0.1 + 0.6 * b;
    // One, and then more.
    const more = seg(a, 1.5, 2.5) * (1 - seg(a, 3.3, 4.0));
    all.forEach(({ one, n }) => {
      one.position.set(n * 0.52 * more, 0.16 - Math.abs(n) * 0.05 * more, -Math.abs(n) * 0.1);
      grow(one, n ? 0.86 * seg(more, 0, 0.5) : 1);
    });
  };
  return g;
}

function ultrasound() {
  const g = new THREE.Group();
  const probe = bake(
    (() => {
      const head = slab(0.4, 0.2, 0.2, clay(INK.porcelain), { r: 0.09, bevel: 0.05 });
      const grip = slab(0.24, 0.42, 0.18, clay('#ffffff'), { r: 0.1, bevel: 0.05 });
      grip.position.y = 0.26;
      const foot = slab(0.34, 0.05, 0.13, clay(INK.slate), { r: 0.02 });
      foot.position.y = -0.1;
      return together(head, grip, foot);
    })()
  );
  const swing = new THREE.Group();
  const span0 = 0.62;
  const fanMat = veil(INK.mint, 0.42);
  fanMat.side = THREE.DoubleSide;
  const fan = mesh(new THREE.RingGeometry(0.16, 1.0, 48, 1, -Math.PI / 2 - span0 / 2, span0), fanMat, { cast: false, take: false });
  fan.position.y = 0.06;
  const marks = veil('#ffffff', 0.75);
  const bars = [0.42, 0.62, 0.82, 0.98].map((r) => {
    const m = mesh(new THREE.TorusGeometry(r, 0.007, 6, 30, span0), marks, { cast: false, take: false });
    m.rotation.z = -Math.PI / 2 - span0 / 2;
    m.position.set(0, 0.06, 0.004);
    return m;
  });
  swing.add(probe, fan, ...bars);
  swing.position.y = 0.5;
  // Through what you cannot see through, runs a line; where does it end?
  const limb = pill(0.24, 0.86, veil(INK.sky, 0.36));
  limb.castShadow = false;
  limb.rotation.z = Math.PI / 2;
  limb.position.y = -0.2;
  const way = new THREE.CatmullRomCurve3([v3(0.6, 0.26, 0.2), v3(0.54, 0.02, 0.14), v3(0.4, -0.2, 0.02), v3(0.2, -0.25, 0), v3(-0.14, -0.16, 0)]);
  const line = mesh(new THREE.TubeGeometry(way, 40, 0.02, 10), clay(INK.slate));
  const tip = ball(0.05, glow(INK.mint, 0.2));
  tip.position.copy(way.getPoint(1));
  const found = hoop(0.13, 0.013, veil(INK.teal, 0.95));
  found.castShadow = false;
  found.position.copy(tip.position).setZ(0.05);
  g.add(swing, line, tip, limb, found);
  const aim = Math.atan2(tip.position.x, 0.56 - tip.position.y); // the swing that points at it
  g.draw = (a) => {
    // It looks one way, the other, and there it is.
    const look = mix(mix(0.42, -0.72, seg(a, 0.9, 1.75, ease.sine)), aim, seg(a, 1.85, 2.5, ease.sine));
    swing.rotation.z = look;
    const k = seg(a, 2.35, 2.75);
    tip.scale.setScalar(1 + 0.5 * k);
    tip.material.emissiveIntensity = 0.15 + 0.85 * k;
    found.visible = k > 0.01;
    found.scale.setScalar(mix(1.9, 1, k));
    found.material.opacity = 0.95 * k;
  };
  return g;
}

function drape() {
  const g = new THREE.Group();
  const [w, h, d] = [0.56, 0.4, 0.05];
  const cloth = clay('#a9c3ea');
  const inside = clay(INK.porcelain);
  /** A quarter of it: only the corner that is a corner of the whole is round. */
  const leaf = (x, y, w2, h2, deep, stuff) => {
    const soft = 0.014;
    const [a, b, c] = [w2 / 2 - soft, h2 / 2 - soft, 0.11];
    const shape = new THREE.Shape();
    shape.moveTo(-a, -b);
    shape.lineTo(a, -b);
    shape.lineTo(a, b - c);
    shape.absarc(a - c, b - c, c, 0, Math.PI / 2);
    shape.lineTo(-a, b);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: Math.max(deep - 2 * soft, 0.001), bevelEnabled: true, bevelSize: soft, bevelThickness: Math.min(soft, deep / 2), bevelSegments: 4, curveSegments: 16 });
    geo.center();
    const m = mesh(geo, stuff);
    m.rotation.set(y < 0 ? Math.PI : 0, x < 0 ? Math.PI : 0, 0);
    return m;
  };
  const quarter = (x, y) => {
    const q = new THREE.Group();
    const lining = leaf(x, y, w - 0.05, h - 0.05, 0.006, inside);
    lining.position.z = -d / 2 - 0.002;
    q.add(leaf(x, y, w, h, d, cloth), lining);
    q.position.set(w / 2, (y * h) / 2, 0);
    return q;
  };
  const half = (x) => {
    const s = new THREE.Group();
    const low = new THREE.Group();
    low.position.z = 0.0275;
    const q = quarter(x, -1);
    q.position.z = -0.0275;
    low.add(q);
    s.add(quarter(x, 1), low);
    return { s, low };
  };
  const [left, right] = [half(-1), half(1)];
  left.s.position.x = -w;
  const hinge = new THREE.Group();
  right.s.position.z = -0.085;
  hinge.position.z = 0.085;
  hinge.add(right.s);
  const sheet = new THREE.Group();
  sheet.add(left.s, hinge);
  // The opening in the middle, for the hands.
  const gap = new THREE.Group();
  const hole = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.012, 40), clay('#ffffff'));
  hole.rotation.x = Math.PI / 2;
  gap.add(hole, hoop(0.17, 0.022, clay(INK.teal)));
  gap.position.z = d / 2 + 0.006;
  sheet.add(gap);
  sheet.position.y = 0.12;
  g.add(sheet);
  const steps = [0, 1, 2].map((i) => {
    const m = ball(0.055, glow(INK.mint, 0));
    m.position.set((i - 1) * 0.24, -0.5, 0.1);
    g.add(m);
    return m;
  });
  const [pale, lit] = [new THREE.Color(INK.sky), new THREE.Color(INK.mint)];
  g.draw = (a) => {
    // Side, down, opening: always in that order; and folded again to travel.
    const shut = seg(a, 3.25, 3.95);
    const k = [seg(a, 0.95, 1.55), seg(a, 1.6, 2.2), seg(a, 2.25, 2.7)].map((x) => x * (1 - shut));
    hinge.rotation.y = -Math.PI * (1 - k[0]);
    left.low.rotation.x = right.low.rotation.x = -Math.PI * 0.995 * (1 - k[1]);
    sheet.position.x = (w / 2) * (1 - k[0]);
    sheet.position.y = mix(0.12 - h / 2, 0.12, k[1]);
    grow(gap, k[2]);
    steps.forEach((m, i) => {
      m.material.color.copy(pale).lerp(lit, k[i]);
      m.material.emissive.copy(lit);
      m.material.emissiveIntensity = 0.75 * k[i];
      grow(m, seg(a, 0.6 + i * 0.1, 1.0 + i * 0.1) * (1 - seg(a, 3.3, 3.8)) * (1 + 0.25 * k[i]));
    });
    sheet.rotation.x = -0.12 - 0.42 * k[2]; // and it lies down
  };
  return g;
}

function vienna(film) {
  const g = new THREE.Group();
  const theirs = screenOf(film, 1); // the same work, by others
  g.add(theirs);
  const things = [detectors(), ultrasound(), drape()];
  g.add(...things);
  const mirror = v3(-1, 1, 1);
  // Five sessions: the thread itself, and four more beside it.
  const ties = [[-0.35, 2.0, 0.1], [0.05, 2.32, -0.15], [0.35, 2.64, -0.4], [0.6, 2.96, -0.65]].map(([y, high, z], i) => {
    const tie = thread({ r: 0.013, from: INK.mint, to: INK.iris, steps: 90 });
    const a = inBox(1, 0.1, y - 0.1, 0.0);
    const b = inBox(1, 0, y, 0.8);
    tie.run([a.clone().multiply(mirror), b.clone().multiply(mirror), v3(-0.62, mix(b.y, high, 0.82), z), v3(0, high, z), v3(0.62, mix(b.y, high, 0.82), z), b, a]);
    g.add(tie);
    return { tie, i };
  });
  const [A, B, C] = [inBox(1, 0, 0, 1.0).multiply(mirror), v3(0, 1.3, 1.1), inBox(1, 0, 0, 1.0)];
  g.draw = (k, u, clock) => {
    g.visible = k > 0.002;
    if (!g.visible) return;
    const h = HERO[1];
    theirs.position.set(-h.x, h.y, h.z);
    theirs.rotation.y = -h.ry;
    grow(theirs, h.s * seg(k, 0, 0.8, ease.out));
    ties.forEach(({ tie, i }) => {
      const on = seg(k, 0.35 + i * 0.1, 0.7 + i * 0.1);
      tie.show(0, on, 0.62 + 0.25 * wave(clock, 7, i / 5), 0.02);
    });
    const { v, order } = told(u);
    things.forEach((it, i) => {
      const a = v - order[i] * TURN;
      it.visible = a > 0.05 && a < TURN + 0.4 && k > 0.3;
      if (!it.visible) return;
      const [come, go] = [seg(a, 0.1, 1.2, ease.sine), seg(a, 3.7, TURN + 0.1, ease.sine)];
      it.position.lerpVectors(A, B, come);
      if (go > 0) it.position.lerpVectors(B, C, go);
      it.position.y += 0.22 * Math.sin(Math.PI * (go > 0 ? go : come)) + 0.015 * Math.sin(clock * 1.2);
      it.rotation.y = 0.5 * (1 - come) - 0.5 * go;
      it.scale.setScalar(Math.max(0.001, seg(k, 0.5, 1) * mix(0.02, 1.2, Math.min(ease.sine(come), 1 - go))));
      it.draw(a, clock);
    });
  };
  return g;
}

// ── not said: somebody who wants to know ─────────────────────────────
const WALKS = 2.8; // they were on their way that long when second 0 comes
const ASKS = 17.6;
/** They stay with it for a good while; then they go, and for some time there is nobody. */
const VISITS = [44, 45].map((seed) => reel((n, r) => [[-WALKS, 8.6, mix(11, 20, r(1))], [8.6, ASKS, mix(3, 8, r(2))]], { seed }));
const WONDERS = [46, 47].map((seed) => improv({ bends: [2.6, 4], points: [2.4, 3.4], crouches: [3, 4.6], shrugs: [1.8, 2.4] }, { seed, pause: [2, 6] }));
/** `from`: where they come from, and `to`: where they go; `walk`: their way along the thread; `see`: what he follows with his eyes, if he stands; `us`: which way we are. */
function curious({ from, to, walk, see, us, tone }, i) {
  const p = person({ tone, size: 0.86 });
  const way = new THREE.CatmullRomCurve3(walk, false, 'centripetal');
  const gaze = see && new THREE.CatmullRomCurve3(see, false, 'centripetal');
  const [here, look, ahead] = [v3(), v3(), v3()];
  // In, to where they pick it up (not always at the very beginning); and out again.
  const ways = [];
  const roads = (n, r) => (ways[n] ??= (() => {
    const start = n ? 0.3 + 0.45 * r(3) : 0;
    const road = (...points) => new THREE.CatmullRomCurve3(points, false, 'centripetal');
    return { start, comes: road(...from, way.getPoint(start)), goes: road(way.getPoint(1), ...to) };
  })());
  const turned = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
  p.draw = (k, u, clock, tip) => {
    const { p: v, rest, n, r } = VISITS[i](u);
    const it = WONDERS[i](u);
    const w = rest * whole(it, 0.6, 0.7);
    const is = (name) => (it.is === name ? w : 0);
    const own = life(u, 620 + i, { at: [[0, 0.5], [0.3, 0.3], [0, 0.4], [-0.5, 0], [0, 0.55], [0.1, -0.2]], pause: [5, 12] });
    const { start, comes, goes } = roads(n, r);
    const [came, went] = [seg(v, -WALKS, 1.4, ease.sine), seg(v, 12.3, ASKS, ease.sine)];
    grow(p, came > 0 && went < 1 ? k : 0, 0.86);
    if (!p.visible) return;
    const on = mix(start, 1, seg(v, 1.3, 5.4, ease.sine));
    way.getPoint(on, here);
    if (gaze) gaze.getPoint(on, look).sub(here);
    else way.getTangent(on, look);
    // Along the thread, to its end.
    let body = turned(Math.atan2(look.x, look.z), Math.atan2(tip.x - here.x, tip.z - here.z), seg(v, 4.6, 5.7));
    const [road, far] = went > 0 ? [goes, went] : [comes, came];
    if (road === goes || far < 1) {
      road.getPointAt(far, here);
      road.getTangentAt(far, ahead);
      body = turned(body, Math.atan2(ahead.x, ahead.z), went > 0 ? seg(v, 12.0, 12.9) : 1 - seg(v, 0.4, 1.4));
    } else body = turned(body, Math.atan2(goes.getTangentAt(0, ahead).x, ahead.z), seg(v, 12.0, 12.9));
    // On foot: they rock a little, and more the faster they go.
    const foot = (far * road.getLength() + (road === goes ? 0 : on * way.getLength())) * 2.5;
    const pace = Math.max(span(v, -WALKS, -WALKS + 0.5, 0.6, 1.4), 0.5 * span(v, 1.4, 2, 4.6, 5.4) * (gaze ? 0 : 1), span(v, 12.4, 13, ASKS - 0.4, ASKS));
    p.position.set(here.x, 0.02 * Math.sin(foot) ** 2 * pace, here.z);
    p.rotation.y = body;
    // A good look at it. Nothing. And then at us.
    const bend = span(v, 5.8, 6.5, 7.7, 8.3) + 0.6 * span(v, 11.0, 11.5, 12.0, 12.5) + rest * (0.8 * is('bends') + 0.9 * is('crouches'));
    const asks = span(v, 9.2, 9.5, 10.9, 11.2);
    const free = rest * (1 - w);
    p.look(turned(0, us - body, 0.92 * Math.max(asks, is('shrugs'))) + own.look * free, 0.45 * (seg(v, 0.2, 1.2) - seg(v, 5.4, 5.8)) + bend * 0.8 + own.down * free + 0.4 * is('points')).lean(bend * 0.6 + on * (1 - on) * 0.5 * seg(v, 1.3, 2) + 0.15 * is('points')).bob(clock, 5);
    p.rotation.z = 0.05 * Math.sin(foot) * pace + own.roll * free + 0.05 * is('shrugs');
    p.scale.y *= 1 - 0.14 * is('crouches') + 0.03 * is('shrugs') + (own.tall - 1) * free;
    // A hand out to it, and not quite touching. Or both, to us: nobody knows.
    p.hands(hold([-0.4, 0.55, 0.12], [...own.l.map(([a, to]) => [a * free, to]), [is('shrugs'), [-0.56, 0.86, 0.24]]]), hold([0.4, 0.55, 0.12], [...own.r.map(([a, to]) => [a * free, to]), [is('shrugs'), [0.56, 0.86, 0.24]], [Math.max(is('points'), 0.7 * is('crouches')), [0.16, 0.62, 0.62]]]));
  };
  return p;
}

const PULSE = improv({ goes: [4.4, 5.8] }, { seed: 48, pause: [0.8, 5] });
/** For the camera: what there is to see, per unit. */
const SIGHTS = [[0.4, 3.4, 6.7, 9.5, 12.6, 15], [1.2, TURN + 1.2, 2 * TURN + 1.2], [0, 1.4, 5.6, 9.3], [0, 1.4, 5.6, 9.3]];

// ── together ─────────────────────────────────────────────────────────
export default function changed({ scene }) {
  const group = new THREE.Group();
  const film = headcam(scene);
  const wanted = { need: [true, false, false, false], first: false };
  const lens = { ...film, of: 'changed', on: false, whole: false, record: (...all) => film.record(...all, wanted) };
  const places = [leiden(), vienna(film)];
  // They come and go on the side where the words are not (captions.js); he round the thread, and over it where it lies.
  const someone = [
    curious({ tone: ROLE.other, us: -0.26, from: [v3(5.6, 0, 3.5), v3(1.6, 0, 3.3), v3(-1.5, 0, 2.7)], to: [v3(3.4, 0, 0.5), v3(8.4, 0, 0.2)], walk: [v3(-1.7, 0, 1.85), v3(-0.5, 0, 1.75), v3(0.7, 0, 1.25), v3(1.55, 0, 0.98)] }, 0),
    curious({ tone: ROLE.doctor, us: 0.08, from: [v3(-6.4, 0, 3), v3(-3.4, 0, 2.8), v3(-0.5, 0, 2.3), v3(0.75, 0, 1.4)], to: [v3(0.75, 0, 1.4), v3(-0.5, 0, 2.3), v3(-3.4, 0, 2.8), v3(-7.8, 0, 3.2)], walk: [v3(0.86, 0, 0.2), v3(0.9, 0, 0.32)], see: [v3(-0.1, 0.3, 0.7), v3(0.4, 0, 1.4), v3(1.9, 0, 1.8), v3(2.7, 0, 1.2), v3(2.4, 0, 0.6), v3(1.6, 0, 0.7)] }, 1),
  ];
  group.add(...places, ...someone);

  // What they said: from seven seats, winding into one, into the box.
  const SEATS = [-2.9, 2.2, -1.1, 3.0, 0.4, -2.0, 1.3];
  const said = SEATS.map((x, i) => {
    const line = thread({ r: 0.022, from: i % 2 ? INK.teal : INK.indigo, to: INK.mint, steps: 110 });
    const z = [1.7, 2.9, 3.0, 1.5, 2.0, 2.6, 1.4][i];
    const points = [v3(x, 1.0, z), v3(x, 1.3, z), v3(x * 0.8, 1.68, mix(z, 2.2, 0.5))];
    for (let j = 0; j <= 9; j += 1) {
      const k = j / 9;
      const w = x > 0 ? -0.1 + k * 6.6 : Math.PI + 0.1 - k * 6.6; // two ways round: they braid
      const r = mix(Math.min(0.95, 0.25 + Math.abs(x) * 0.36), 0.05, ease.sine(k));
      points.push(v3(Math.cos(w) * r, 1.98 + Math.sin(w) * r * 0.75 - k * 0.12, mix(2.3, 0.15, k)));
    }
    line.run(points);
    group.add(line);
    return line;
  });

  const line = thread({ r: 0.034, steps: 240 });
  const now = Array.from({ length: N }, () => v3());
  const head = ball(0.075, glow(INK.mint, 0.8));
  head.castShadow = false;
  const feel = hoop(1, 0.014, veil(INK.teal, 0.8));
  feel.castShadow = false;
  feel.rotation.x = Math.PI / 2;
  group.add(line, head, feel);

  const stops = AT.map((x, i) => along(0, x, 1.25, 9 + i));
  const edge = THREADS.map((_, u) => (u === 0 ? along(0, -3.12, 1.6) : 0.4));

  /** How far Leiden's thread has come, `u` seconds in its round. */
  const reached = (u) => {
    const v = AGAIN(u).p;
    let b = edge[0];
    stops.forEach((s, i) => {
      b = mix(b, s, seg(v, FROM[i] + 0.05, FROM[i] + 1.15, ease.sine));
    });
    b = mix(b, 1, seg(v, 11.8, 12.8, ease.sine));
    return mix(b, edge[0], seg(v, BACK + 0.1, BACK + 1.9, ease.sine));
  };

  return {
    group,
    lens,
    rides: true,
    journey: JOURNEY,
    still: 12.4,
    turn: 1.75,
    update({ t, entered, unit, prev, since, prevSince, out, left, clock, hero, cam, tells = {} }) {
      // Back from the other side it is there at once; it then comes up softly.
      const enter = t - entered > 0.01 ? seg(entered, 0.1, 1.4) : 1;
      const turn = prev === null ? 1 : seg(since, 0, 1.6);
      const W = HERO.map((_, u) => (u === unit ? turn : 0) + (u === prev ? 1 - turn : 0));
      const first = seg(t - COMES, 0.5, 1.7) * enter * (1 - clamp(out / 0.95));
      const here = (u) => (u === unit ? (prev === null ? 1 : seg(since, 0.65, 1.75)) : u === prev ? 1 - seg(since, 0, 0.8) : 0) * first;
      // Seconds in the loop of unit `u`. (Who comes back from the other side was, says the stage, here a minute.)
      const own = (u) => {
        const s = u === unit ? since : u === prev ? prevSince : 0;
        return Math.max(t - s < 0 ? s - 60 - 1.2 : s - BEGINS, 0);
      };

      // The hero: the screen they were watching.
      const g = seg(t, 2.9, 4.8);
      const of = (list, f) => list.reduce((sum, h, i) => sum + h[f] * W[i], 0);
      for (const f of ['x', 'y', 'z', 'ry', 's']) hero[f] = mix(START[f], of(HERO, f), g);
      const full = span(t, 1.0, 2.1, 2.6, 4.2);
      hero.s *= 1 + 0.03 * full;
      Object.assign(hero, { ...FLAT, glass: 0, light: 0 });
      const came = left ? 0 : film.take(group);
      const melt = Math.max(came * (1 - seg(entered, 0.2, 0.9)), clamp(out * 3));
      lens.on = film.holds(group) && melt < 0.995;
      if (film.holds(group)) {
        if (!left) film.on(clock);
        film.show({ melt, lit: 0, ink: 0.2 * full, pale: true });
      }
      wanted.need[1] = here(1) > 0.002;
      for (const f of ['x', 'y', 'z', 'tx', 'ty', 'tz']) cam[f] = mix(cam[f], of(CAM, f), g);
      // In Leiden the picture goes along with what happens, and close.
      // And when all three are done it steps back, to have them all.
      const { p: v, rest, beat } = AGAIN(own(0));
      const by = W[0] * g * walkBy(v) * 1.12 * (1 - rest);
      cam.x += by;
      cam.tx += by;
      const close = W[0] * g * nearBy(v) * (1 - 0.8 * rest);
      cam.z -= close * 2.5;
      cam.y -= close * 0.3;
      cam.ty -= close * 0.12;
      const it = unit === 1 ? OVER(own(1)) : unit > 1 ? VISITS[unit - 2](own(unit)) : { p: v, beat };
      if (unit === 1 && here(1) > 0.9) {
        const { v: at, order } = told(own(1));
        tells.now = order.findIndex((k) => at - k * TURN > 0.5 && at - k * TURN < 4.2);
      }
      cam.beat = 1000 * unit + it.beat * 10 + SIGHTS[unit].filter((at) => it.p > at).length;

      said.forEach((s, i) => {
        const a = 0.02 + i * 0.08;
        s.show(seg(t, a + 0.8, a + 2.1, ease.sine) * 1.02, seg(t, a, a + 1.7, ease.sine), t < 3.2 ? 1 - out : 0, 0.18);
      });

      // The thread: out, over the edge, down, and on.
      const open = W[2] + W[3];
      now.forEach((p, i) => {
        p.set(0, 0, 0);
        W.forEach((w, n) => w && p.addScaledVector(THREADS[n][i], w));
        p.lerpVectors(FIRST[i], p, g);
        // Its open end lifts its head and breathes.
        const k = clamp((i - (N - 6)) / 5);
        const b = breath(clock, 5);
        p.y += open * k * k * (0.12 + 0.16 * b);
        p.x += open * k * k * 0.08 * Math.sin(clock * 0.5);
      });
      line.run(now);
      const far = W[0] * reached(own(0)) + W[1] + W[2] + W[3];
      const outward = mix(0.62, of(edge.map((e) => ({ e })), 'e'), g) * seg(t, 2.1, 3.7, ease.sine) + (far - of(edge.map((e) => ({ e })), 'e')) * seg(t, 4.4, JOURNEY + 0.8, ease.sine);
      const b = outward * enter;
      const a = out * 1.1;
      line.show(a > 0 ? a : 0, Math.min(b, 0.999), t > 2.05 ? 1 : 0, 0.05);
      const at = clamp(b) * (N - 1);
      const n = Math.min(Math.floor(at), N - 2);
      head.position.lerpVectors(now[n], now[n + 1], at - n);
      const breathing = breath(clock, 5);
      grow(head, seg(b, 0.02, 0.12) * (1 - seg(out, 0, 0.6)) * (1 - W[1] * seg(b, 0.7, 0.95)) * (1 + open * 0.35 * breathing));
      head.material.emissiveIntensity = 0.55 + 0.35 * breathing;

      // Now and then something goes out from it over the floor, and nothing answers.
      // (Not while somebody stands there and looks: then all is still.)
      const hush = (u) => span(VISITS[u - 2](own(u)).p, 7.6, 8.2, 11, 11.6);
      const quiet = (W[2] * (1 - hush(2)) + W[3] * (1 - hush(3))) * seg(t, JOURNEY, JOURNEY + 0.8) * (1 - out) * seg(b, 0.9, 0.99);
      const goes = PULSE(clock);
      const k = goes.is ? goes.k / goes.lasts : 0;
      const r = Math.sin(Math.PI * k) * quiet;
      feel.visible = r > 0.01;
      feel.position.set(now[N - 1].x, 0.03, now[N - 1].z);
      feel.scale.setScalar(0.12 + k * 0.75);
      feel.material.opacity = 0.6 * r;

      places[0].draw(here(0), own(0), clock);
      places[1].draw(here(1), own(1), clock);
      someone[0].draw(here(2), own(2), clock, now[N - 1]);
      someone[1].draw(here(3), own(3), clock, now[N - 1]);
    },
  };
}
