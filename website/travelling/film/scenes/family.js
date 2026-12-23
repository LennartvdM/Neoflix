/**
 * The family's say: "Does the family have to agree?"
 *
 * JOURNEY. From the child's breath a thread goes out of the picture and
 * finds who it belongs to: two parents, in white, who come out of the
 * void close together. It ends as a small light they hold between them,
 * breathing with the child. The recording wants to go on; before it a
 * gate rises.
 * PLACE. Whose hand is on it?
 *   Leiden: none for hands only, it goes on. With the mother in the picture
 *     (headcam.js, `kin`) there is a gate, and it turns to them first.
 *   Vienna: it stands open. A slip of paper comes to them; every other
 *     round they draw the curtain, and that recording is let go of.
 *   Philadelphia: one great arch; they go in through it, and the small
 *     gate is part of it. 28 beads run out: it comes back and asks again.
 *   Melbourne: laid down flat, the recording floats over it. Two smaller
 *     ones, aside, stay shut until each is asked for on its own.
 * It happens again and again there, but not by the clock: now this, now that
 * (`KINDS`), and in between for a while nothing, but for two people who wait
 * and have each other (`LIFE`).
 */
import * as THREE from 'three';
import { HAIR, INK, ROLE, ball, breath, clamp, clay, ease, glow, grow, mix, motes, person, rnd, seg, slab, span, thread, v3 } from '../kit.js';
import { BOX } from '../hero.js';
import { headcam } from '../headcam.js';
import { plays } from '../carry.js';
import { GATE, ONE, SMALL, TURN, arch, back, blend, blendGate, drawOne, inBox, leaving, left, makeDust, makeGate, ring, round, touch } from './gate.js';
import { settles } from '../improv.js';
import { acted } from './repertoire.js';

const JOURNEY = 5;
const EVERY = 14; // one round of a place, at most
const X = -0.55; // the way it goes: a little left of the middle, the parents on the right
const [BEFORE, AFTER] = [-1.0, 1.5];
const BEADS = 28;

const MUM = { ...ONE, x: 1.85, z: 1.15, ry: -0.8, side: -0.1 };
const DAD = { ...ONE, x: 2.7, z: 0.85, ry: -0.75, side: -0.1 };
const BOX0 = { x: X, y: SMALL.y, z: BEFORE, s: SMALL.s, ry: 0, doing: 1, keep: 1 };
const CAM = { x: -2.8, y: 2.95, z: 12.0, tx: 0.15, ty: 1.22, tz: 0.2 };
const LITTLE = { ...GATE, s: 0.47, light: 1 };
const SIDE = [{ x: -2.75, z: -1.5, ry: 0.3 }, { x: -3.05, z: 1.0, ry: 0.5 }];
const TALL = [1.12, 1.2];

/** Everything there is, at second `p` of round `n`, in one unit. */
const PLACES = [
  // Leiden
  (p, n, kind) => {
    if (kind === 'bare') {
      // Hands only: it goes on, and nobody is asked. They look after it.
      const go = seg(p, 0.6, 3.0) - seg(p, 5.0, 7.4);
      const after = span(p, 1.4, 2.2, 5.0, 6.0);
      return {
        ...PLACES[0](0, 0),
        box: { ...BOX0, z: mix(BEFORE - 0.1, AFTER - 0.2, go) },
        mum: { ...MUM, side: mix(0.35, -0.2, after) }, dad: { ...DAD, side: mix(-0.5, -0.15, after) },
      };
    }
    const face = seg(p, 4.6, 5.8) - seg(p, 12.6, 13.6);
    const go = seg(p, 0.6, 2.8) - seg(p, 4.1, 6.2) + seg(p, 9.3, 11.3) - seg(p, 12.0, 14);
    const ask = span(p, 6.8, 7.7, 9.0, 9.9);
    const yes = span(p, 7.8, 8.5, 9.5, 10.2);
    const box = { ...BOX0, z: mix(BEFORE - 0.1, AFTER - 0.2, go), ry: 0.42 * ask };
    const mum = touch({ ...MUM, x: MUM.x - 0.3 * yes, side: mix(0.35, -0.1, ask), lean: 0.35 * ask, down: 0.25 * yes }, 'l', X + 1.05, 1.15, 0.75, yes, TALL[0]);
    return {
      box, face,
      gate: { ...GATE, x: X, up: seg(p, 5.4, 6.9) - seg(p, 11.0, 12.1), open: seg(p, 8.5, 9.6) - seg(p, 12.3, 13.7), a: ring(p, 8.2, 1.05, 1.15) },
      mum, dad: { ...DAD, side: mix(-0.5, -0.1, ask), lean: 0.3 * ask, down: 0.25 * yes },
      cam: CAM, great: 0, beads: 0, count: 0, slip: 0, more: 0, slipAt: [X, 2.5, 0.6], slipTurn: 0, gone: 0,
      ones: [{ ...LITTLE, ...SIDE[0] }, { ...LITTLE, ...SIDE[1] }],
    };
  },
  // Vienna
  (p, n, kind) => {
    const no = kind === 'no' ? 1 : 0;
    const read = span(p, 2.4, 3.4, 8.2, 9.2);
    const gone = no * clamp((p - 6.6) / 5);
    const back = seg(p, 11.6, 13.4);
    const go = (1 - no) * (seg(p, 4.4, 6.9) - seg(p, 9.0, 11.5)) + no * 0.12 * (seg(p, 4.0, 5.0) - seg(p, 11, 11.4));
    const box = { ...BOX0, z: mix(BEFORE, AFTER, go), s: SMALL.s * (no ? Math.max(left(gone), back) : 1) };
    const hold = { l: [-0.2, 0.72, 0.42], r: [0.2, 0.72, 0.42] };
    let mum = { ...MUM, ...blend({ l: ONE.l, r: ONE.r }, hold, read), down: 0.8 * read * (1 - 0.8 * no * seg(p, 4, 4.8)), lean: 0.12 * read };
    const hand = no * span(p, 4.0, 4.9, 6.2, 7.2);
    mum = touch({ ...mum, x: MUM.x - 0.3 * hand }, 'l', X + 1.15, 1.2, 0.72, hand, TALL[0]);
    const f = seg(p, 0.7, 3.0);
    const palm = [MUM.x - 0.33, 0.8, MUM.z + 0.3];
    return {
      box, face: 0,
      gate: { ...GATE, x: X, up: 1 - (1 - no) * (seg(p, 7.8, 9.1) - seg(p, 11.4, 13.0)), open: no ? 1 - seg(p, 4.7, 6.3) + seg(p, 11.8, 13.2) : 1, a: ring(p, 4.8, 1.15, 1.2, no ? 2.2 : 0) },
      mum, dad: { ...DAD, side: mix(-0.1, -0.45, read), down: 0.6 * read, lean: 0.2 * read },
      cam: CAM, great: 0, beads: 0, count: 0,
      more: (1 - no) * (seg(p, 4.0, 4.7) + seg(p, 6.2, 6.9)), // it turns out to have a second page; and a third
      slip: Math.min(seg(p, 0.2, 1.0), 1 - seg(p, no ? 6.6 : 8, no ? 7.6 : 9)),
      slipAt: [mix(X + 0.2, palm[0], f) - 0.3 * hand, mix(1.7, palm[1], f) + 0.75 * Math.sin(Math.PI * f) + (1 - f) * 0.3, mix(0.75, palm[2], f)],
      slipTurn: Math.sin(f * Math.PI * 2) * 0.35 * (1 - f),
      gone,
      ones: [{ ...LITTLE, ...SIDE[0] }, { ...LITTLE, ...SIDE[1] }],
    };
  },
  // Philadelphia
  (p) => {
    const go = seg(p, 2.8, 5.4) - seg(p, 10.6, 13.0);
    const yes = span(p, 1.0, 1.8, 2.6, 3.3);
    const again = span(p, 8.8, 9.7, 10.2, 11.1);
    const z = mix(-0.75, MUM.z, go);
    const box = { ...BOX0, z: mix(BEFORE, AFTER, go), ry: 0.4 * again };
    const mum = touch({ ...MUM, x: 1.98, z, ry: mix(-0.35, -0.8, go), lean: 0.2 * again }, 'l', X + 1.15, 1.15, 0.02, yes);
    return {
      box, face: 0,
      gate: { ...GATE, x: X, up: 1, open: seg(p, 1.7, 2.9) - seg(p, 12.9, 13.9), a: ring(p, 1.4, 1.1, 1.15) },
      mum, dad: { ...DAD, x: 2.76, z: z - 0.25, ry: mix(-0.3, -0.75, go), lean: 0.2 * again },
      cam: { ...CAM, x: -3.0, y: 3.2, z: 14.4, ty: 1.55 }, great: 1,
      beads: span(p, 4.9, 6.0, 10.4, 11.4), count: clamp((p - 6.0) / 3.6) * BEADS,
      slip: 0, more: 0, slipAt: [X, 2.5, 0.6], slipTurn: 0, gone: 0,
      ones: [{ ...LITTLE, ...SIDE[0] }, { ...LITTLE, ...SIDE[1] }],
    };
  },
  // Melbourne
  (p, n, kind) => {
    const go = seg(p, 0.8, 3.6) - seg(p, 10.8, 13.6);
    const box = { ...BOX0, z: mix(BEFORE, AFTER, go) };
    return {
      box, face: 0,
      gate: { ...GATE, x: X, up: 1, fall: 1, light: 0, open: 1 },
      mum: { ...MUM, side: -0.1 }, dad: DAD,
      cam: { ...CAM, x: -1.6, y: 3.9, z: 12.6, tx: -0.35, ty: 1.05 }, great: 0, beads: 0, count: 0,
      slip: 0, more: 0, slipAt: [X, 2.5, 0.6], slipTurn: 0, gone: 0,
      ones: [
        { ...LITTLE, ...SIDE[0], up: 1, open: span(p, 5.7, 6.7, 9.2, 10.2), a: ring(p, 5.0, 0.2, 2) },
        { ...LITTLE, ...SIDE[1], up: 1, open: kind === 'one' ? 0 : span(p, 8.9, 9.9, 11.8, 12.8), a: kind === 'one' ? ring(0, 8.4, 0.2, 2) : ring(p, 8.4, 0.2, 2) },
      ],
    };
  },
];

/** What may happen there, and how long that takes: the first is what one sees first. Never the rare one twice in a row. */
const KINDS = [
  [['face', EVERY], ['bare', 7.6]],
  [['yes', EVERY], ['no', EVERY]],
  [['again', EVERY]],
  [['both', EVERY], ['one', EVERY]],
];
/** How the two of them stand besides: added to what they do. */
const AS = { side: 0, down: 0, lean: 0, turn: 0, roll: 0, x: 0, lays: 0 };
const LIFE = [
  // To one another. Yes?  Yes.
  [4.6, () => ({
    mum: [[0.2, { turn: 1.05, side: 0.75 }, 0.7], [1.9, { down: 0.4 }, 0.26], [2.2, { down: 0 }, 0.3]],
    dad: [[0.5, { turn: -0.25, side: -0.4 }, 0.6], [2.5, { down: 0.4 }, 0.26], [2.8, { down: 0 }, 0.3]],
  })],
  // A hand on her shoulder.
  [5.6, () => ({
    dad: [[0.2, { x: -0.03, side: -0.35, down: 0.12 }, 0.7], [0.5, { lays: 1 }, 0.7], [3.8, { lays: 0 }, 0.7]],
    mum: [[1.4, { side: 0.55, lean: -0.1 }, 0.6], [2.9, { side: 0 }, 0.6]],
  })],
  // At what they hold between them.
  [5.4, () => ({
    mum: [[0.2, { down: 0.75, lean: 0.25, side: 0.3 }, 0.9]],
    dad: [[1.0, { down: 0.7, lean: 0.25, side: -0.25 }, 0.9]],
  })],
  // Closer together.
  [5.2, () => ({
    mum: [[0.2, { x: 0.02, roll: -0.07, down: 0.1 }, 1.0]],
    dad: [[0.6, { x: -0.02, roll: 0.07, down: 0.15 }, 1.0]],
  })],
  // Where is it now?
  [4.8, () => ({
    mum: [[0.6, { lean: 0.5, turn: -0.45, side: -0.2 }, 0.8]],
    dad: [[0.2, { lean: 0.65, turn: -0.5, side: -0.15 }, 0.8]],
  })],
];
/** Round after round in unit `u`: which, what for, how long; and then for a while only the two of them. */
const rounds = PLACES.map(() => []);
const roundAt = (u, t) => {
  const row = rounds[u];
  while (!row.length || row.at(-1).until <= t) {
    const n = row.length;
    const was = row.at(-1);
    const r = (j) => rnd(u * 23.3 + n * 5.9 + j * 2.7 + 4);
    const other = n > 0 && KINDS[u].length > 1 && was.i !== 1 && (n === 1 || r(0) > 0.35);
    const [kind, lasts] = KINDS[u][other ? 1 : 0];
    const act = (Math.floor(r(1) * (LIFE.length - 1)) + 1 + (was?.act ?? 0)) % LIFE.length;
    const at = lasts + mix(0.6, 1.8, r(2));
    const [long, how] = LIFE[act];
    const T = long * mix(0.95, 1.3, r(3));
    const rows = how();
    row.push({ n, i: other ? 1 : 0, kind, lasts, act, from: was?.until ?? 0, at, T, until: (was?.until ?? 0) + at + T + mix(0.8, 3.5, r(4)), mum: acted(AS, rows.mum || [], T), dad: acted(AS, rows.dad || [], T) });
  }
  let i = row.length - 1;
  while (row[i].from > t) i -= 1;
  const it = row[i];
  const s = t - it.from;
  return { ...it, s, p: Math.min(s, it.lasts) % it.lasts, k: s - it.at, mum: it.mum(s - it.at), dad: it.dad(s - it.at) };
};
/** Its beats, for whoever holds the camera. */
const BEATS = [0.6, 4.6, 8.8, 11.8];

/** Before anyone has answered: the gate stands there, shut, the parents beside it. */
const ASKED = { ...PLACES[1](0, 0, 'yes'), gate: { ...GATE, x: X, up: 1 } };

export default function family({ scene }) {
  const group = new THREE.Group();
  const film = headcam(scene);
  const wanted = { need: [true, false], first: false };
  const lens = { ...film, of: 'family', on: false, whole: false, record: (...all) => film.record(...all, wanted) };
  const gate = makeGate();
  const ones = SIDE.map(() => makeGate({ count: 26 }));
  const great = arch({ a: 2.84, foot: 1.7, b: 1.75, n: 2.9 }, 0.17, 0.52);
  const parents = [person({ tone: '#e6ecf7', hair: HAIR.dark, bun: true }), person({ tone: '#c6d4ec', hair: HAIR.fair })];
  const kin = thread({ r: 0.022, from: INK.mint, to: INK.mint, steps: 90 });
  const word = thread({ r: 0.02, from: INK.mint, to: INK.iris, steps: 70 });
  const heart = ball(0.09, glow(INK.mint, 0.9));
  heart.castShadow = false;
  const dust = makeDust();
  const beads = motes(BEADS, INK.iris, 0.062);
  // A slip of paper, and two more leaves that hang folded behind it.
  const slip = new THREE.Group();
  const [paper, line] = [clay('#cddaf1'), clay(INK.iris)];
  const leaves = [0, 1, 2].map((n) => {
    const leaf = new THREE.Group();
    const sheet = slab(0.64, 0.5, 0.025, paper, { r: 0.05, bevel: 0.009 });
    sheet.position.y = -0.25;
    leaf.add(sheet);
    [0.4, 0.3, 0.36].forEach((w, i) => {
      const s = slab(w - (n % 2) * 0.06, 0.045, 0.02, line, { r: 0.02, bevel: 0.006 });
      s.position.set(w / 2 - 0.22, -0.12 - i * 0.13, 0.014);
      s.castShadow = false;
      leaf.add(s);
    });
    leaf.position.y = n ? -0.5 : 0.32;
    return leaf;
  });
  slip.add(leaves[0]);
  leaves[0].add(leaves[1]);
  leaves[1].add(leaves[2]);
  group.add(gate, ...ones, great, ...parents, kin, word, heart, dust, beads, slip);

  /** Bead i of 28 round the edge of the recording. */
  const frame = (i, box, p) => {
    const [w, h] = [BOX.w / 2 + 0.16, BOX.h / 2 + 0.14];
    const r = 0.4;
    const [sw, sh, q] = [2 * (w - r), 2 * (h - r), (r * Math.PI) / 2];
    const all = 2 * (sw + sh) + 4 * q;
    let d = (((i + 0.5) / BEADS) * all + sw / 2) % all; // from the middle of the top, clockwise
    const sides = [[sw, -sw / 2, h, 0], [sh, w, sh / 2, 1], [sw, sw / 2, -h, 2], [sh, -w, -sh / 2, 3]];
    const go = [[1, 0], [0, -1], [-1, 0], [0, 1]];
    for (const [long, x, y, k] of sides) {
      if (d <= long) return inBox(box, x + go[k][0] * d, y + go[k][1] * d, BOX.d / 2 - 0.12, p);
      d -= long;
      if (d <= q) {
        const a = Math.PI / 2 - k * (Math.PI / 2) - d / r;
        const [cx, cy] = [[w - r, h - r], [w - r, r - h], [r - w, r - h], [r - w, h - r]][k];
        return inBox(box, cx + r * Math.cos(a), cy + r * Math.sin(a), BOX.d / 2 - 0.12, p);
      }
      d -= q;
    }
    return p;
  };

  const look = v3();
  return {
    group,
    lens,
    rides: true,
    journey: JOURNEY,
    turn: TURN,
    still: 12.7,
    update({ t, entered, unit, prev, since, prevSince, out, left: behind, clock, hero, cam }) {
      const now = roundAt(unit, round(t, since, JOURNEY, Infinity)[0]);
      const then = prev === null ? now : roundAt(prev, round(t, prevSince, JOURNEY, Infinity)[0]);
      const own = (u) => (unit === u ? now : then); // each unit in its own round
      const k = prev === null ? 1 : seg(since, 0, TURN, ease.sine);
      const to = PLACES[unit](now.p, now.n, now.kind);
      const from = prev === null ? to : PLACES[prev](then.p, then.n, then.kind);
      let s = blend(from, to, k);
      if (prev !== null) {
        s.gate = blendGate(from.gate, to.gate, k);
        // Nothing goes through a curtain that is shut: on the way from one unit to another it parts.
        if (k < 1) s.gate = { ...s.gate, open: Math.max(s.gate.open, Math.sin(Math.PI * k)) };
      }
      const gone = leaving(out);
      const again = back(t, entered);
      const here = seg(again, 0.35, 1.7);
      const stay = here * (1 - seg(gone, 0, 1, ease.sine));

      // The journey: the way from HOME to here.
      const come = seg(t, 1.5, 3.6);
      const settle = seg(t, 3.7, JOURNEY);
      if (settle < 1) {
        s = { ...blend(ASKED, s, settle) };
        s.gate = { ...s.gate, up: s.gate.up * seg(t, 2.7, 4.0) * mix(prev === 0 ? 0 : 1, unit === 0 ? 0 : 1, prev === null ? 1 : k) }; // none in Leiden: hands only
        s.box = blend({ ...BOX0, x: 0, y: 1.42, z: 0, s: 1 }, s.box, come);
        s.cam = blend({ x: 0, y: 2.5, z: 12.4, tx: 0, ty: 1.32, tz: 0 }, s.cam, seg(t, 1.0, 4.4));
      }
      Object.assign(hero, s.box);
      // Hands and child only; and now and then a parent beside the bed.
      Object.assign(hero, plays(film, lens, group, { t, entered, out, left: behind, clock }, { says: 0, alone: 1, kin: s.face > 0.3 ? 1 : 0 }));
      Object.assign(cam, s.cam);
      cam.beat = 100 * unit + 6 * now.n + (t < JOURNEY ? 0 : BEATS.filter((at) => now.s > at && at < now.lasts).length + (now.k > 0 ? 1 : 0));

      gate.draw({ ...s.gate, up: s.gate.up * stay, light: s.gate.light * (1 - seg(gone, 0, 0.8, ease.sine)) }, clock);
      ones.forEach((g, i) => g.draw({ ...s.ones[i], up: s.ones[i].up * stay, light: 1 - seg(gone, 0, 0.8, ease.sine) }, clock));
      great.visible = s.great * stay > 0.003;
      great.position.set(X + 1.08, (s.great * stay - 1) * 3.75, GATE.z);

      // The parents come close together, he a little after her.
      const people = [s.mum, s.dad].map((one, i) => {
        // And what they do besides; in between units a little of the one, a little of the other.
        const o = { ...one };
        const add = (from_, much) => {
          const as = from_[i ? 'dad' : 'mum'];
          o.side += as.side * much;
          o.down += as.down * much;
          o.lean += as.lean * much;
          o.ry += as.turn * much;
          o.x += as.x * much;
          o.roll = (o.roll || 0) + as.roll * much;
          o.lays = (o.lays || 0) + as.lays * much;
        };
        add(now, prev === null ? settle : k);
        if (prev !== null && k < 1) add(then, 1 - k);
        const [turns, nods, bends] = settles(clock, { seed: 70 + i, every: [2.2, 6], takes: 0.9, many: 3 });
        o.side += 0.1 * turns;
        o.down += 0.08 * nods;
        o.lean += 0.06 * bends;
        return o;
      });
      const [mum, dad] = people;
      if (dad.lays > 0.001) people[1] = touch(dad, 'l', mum.x + 0.27, 0.92, mum.z + 0.14, dad.lays, TALL[1]); // on her shoulder
      parents.forEach((one, i) => {
        const k1 = seg(t, 1.5 + i * 0.35, 2.7 + i * 0.35) * seg(again, 0.1 + i * 0.2, 1.3 + i * 0.2);
        drawOne(one, { ...people[i], k: k1, z: people[i].z - (1 - k1) * 0.8 }, TALL[i], clock, i + 4, clamp((gone - i * 0.1) / 0.9));
        one.rotation.z = people[i].roll;
      });

      // From the child's breath to them, and there it stays, a small light.
      const b = breath(clock);
      const held = v3((s.mum.x + s.dad.x) / 2 - 0.12, 0.72, Math.max(s.mum.z, s.dad.z) + 0.28);
      const reach = seg(t, 0.3, 2.9);
      const draw = (1 - seg(t, 3.4, 4.8)) * stay;
      const born = inBox(s.box, 0.1, -0.08, BOX.d / 2 + 0.02);
      if (draw > 0) {
        kin.run([born, inBox(s.box, 0.45, 0.12, 0.85), inBox(s.box, 1.1, 0.2, 1.05), v3(held.x - 0.75, 1.98, 1.35), v3(held.x - 0.06, 1.72, 1.35), held]);
      }
      kin.show(seg(t, 3.4, 4.6), reach, draw * (0.7 + 0.3 * b), 0.3);
      grow(heart, seg(t, 2.6, 3.3) * stay, 0.7 + 0.45 * b);
      heart.position.copy(held);
      heart.material.emissiveIntensity = 0.4 + 0.6 * b;

      // Leave to use it, asked for at each small gate apart.
      const { p: w, kind } = own(3);
      const asked = [clamp((w - 3.6) / 2.4), kind === 'one' ? 0 : clamp((w - 7.0) / 2.4)];
      const which = asked[1] > 0.001 ? 1 : 0;
      const said = asked[which];
      const heard = ((unit === 3 ? k : 0) + (prev === 3 ? 1 - k : 0)) * stay;
      if (heard > 0.004 && said > 0.001 && said < 0.999) {
        const g = SIDE[which];
        look.set(g.x + Math.sin(g.ry) * 0.12, 0.95, g.z + Math.cos(g.ry) * 0.12);
        word.run([held, v3(held.x - 0.06, 1.75, held.z), v3(held.x - 0.8, 2.3, held.z), v3(X, 2.75, Math.max(1.2, g.z)), v3(mix(X, g.x, 0.65), 2.1, g.z + 0.5), look]);
      }
      word.show(seg(said, 0.5, 1, ease.sine), seg(said, 0, 0.6, ease.sine), said > 0.001 && said < 0.999 ? heard : 0, 0.3);

      grow(slip, s.slip * stay * seg(t, 4, 5), 0.8);
      [1, 2].forEach((n) => {
        const k1 = clamp(s.more - n + 1);
        leaves[n].rotation.x = (1 - k1) * 3.0;
      });
      slip.position.set(...s.slipAt);
      slip.rotation.set(-0.5 + s.slipTurn, -0.55, s.slipTurn * 0.8);

      dust.draw(s.box, s.gone, stay);

      // The days, running out from the middle of the top.
      beads.set((i, at) => {
        frame(i, s.box, at);
        return s.beads * (1 - seg(gone, 0, 0.4)) * seg(s.beads * 1.6 - (i / BEADS) * 0.6, 0, 1) * (1 - seg(s.count, i, i + 1.4));
      });
    },
  };
}
