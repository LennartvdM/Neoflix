/**
 * The staff's say: "Do the staff have to agree?"
 *
 * JOURNEY. A thread is drawn in from where the parents stood and winds
 * round the hands in the recording. Whose are they? It runs on, out to
 * both sides, and there their owners come on: a doctor, a nurse.
 * PLACE. How often does it have to be yes?
 *   Leiden: three gates in depth, at each two who open it together. In
 *     one round of three somebody does not, and the recording is let go of.
 *   Vienna: two voices; where their rings meet, the curtain parts.
 *   Philadelphia: no gate. A light goes along the staff, and the recording
 *     goes on. Only where the ground of the unit ends stands one, shut.
 *   Melbourne: a voice opens the first; at the second the thread writes.
 * And, late in each: the one who is asked for the third time; two who both
 * begin to speak, and both stop; the last to be told, who looks round; a
 * signature that turns out not to be finished.
 * It is told again, but not on the beat (`reel` in life.js): in between it stays
 * where the answer is to be seen, and those who stand there only stand there.
 */
import * as THREE from 'three';
import { HEAD, INK, ROLE, clamp, clay, ease, mesh, mix, person, seg, span, thread, v3, voice } from '../kit.js';
import { BOX } from '../hero.js';
import { headcam } from '../headcam.js';
import { plays } from '../carry.js';
import { idly, life, offstage, onFoot, reel } from '../life.js';
import { GATE, ONE, SMALL, TURN, back, blend, blendGate, drawOne, inBox, leaving, left, makeDust, makeGate, ring, round, touch } from './gate.js';

const JOURNEY = 5.2;
const EVERY = 14;
/** Vienna asks two; the other four walk off, or in: that takes a little longer, and the round waits for them. */
const WALK = 2.6;
const four = (u) => u !== 1;
const onWay = (a, b) => four(a) !== four(b);
/** Where it stays for a while, per unit: all three open; through; past everybody; past the second. */
const TOLD_AGAIN = [
  reel((n, r) => (isNo(n, r) ? [[0, EVERY, mix(3, 6, r(1))]] : [[0, 9.65, mix(7, 13, r(1))], [9.65, EVERY, mix(2, 5, r(2))]]), { seed: 3 }),
  reel((n, r) => [[0, 8.2, mix(8, 15, r(1))], [8.2, EVERY, mix(2, 5, r(2))]], { seed: 4 }),
  reel((n, r) => [[0, 7.7, mix(7, 13, r(1))], [7.7, EVERY, mix(2, 5, r(2))]], { seed: 5 }),
  reel((n, r) => [[0, 13.55, mix(8, 14, r(1))], [13.55, EVERY + 2.2, mix(2, 5, r(2))]], { seed: 6 }),
];
/** In some rounds somebody in Leiden does not. */
const isNo = (n, r) => n === 1 || (n > 2 && r(5) < 0.33);
/** For the camera: what there is to see in a round. */
const BEATS = [[0.4, 2.7, 5.6, 7.4, 9.7], [0.6, 2.2, 4.8, 7.8, 9.3, 10.9], [0.6, 2.6, 4.6, 7.6, 9.4], [0.4, 2.3, 4.2, 7.4, 9.4, 11.8]];
const DEPTHS = [-4.3, -1.95, 0.4]; // the three gates
const WAY = [-5.5, -3.1, -0.8, 1.65]; // where the recording waits, between them
const BOX0 = { x: 0, y: SMALL.y, z: WAY[2], s: SMALL.s, ry: 0, doing: 1, keep: 1 };
const CAM = { x: -2.2, y: 3.5, z: 12.6, tx: 0, ty: 1.12, tz: 0 };

/** Six people: a doctor and a nurse at each depth, the front pair first. */
const TONES = [ROLE.doctor, ROLE.nurse, ROLE.nurse, ROLE.doctor, ROLE.doctor, ROLE.nurse];
const TALL = [1.12, 1.06, 1.08, 1.14, 1.05, 1.12];
const beside = (i, more = {}) => {
  const s = i % 2 ? 1 : -1;
  return { ...ONE, x: s * 2.3, z: DEPTHS[2 - (i >> 1)] + 0.5, ry: -s * 0.75, ...more };
};
/** A pair at a gate: hands on the curtain in the middle, drawing it aside (`open`). */
const pair = (at, k, open, no = 0) =>
  [0, 1].map((j) => {
    const i = (2 - at) * 2 + j;
    const s = j ? 1 : -1;
    const who = beside(i);
    const yes = k * (j ? 1 : 1 - no);
    return touch({ ...who, x: who.x - s * 0.2 * yes, lean: 0.25 * yes, side: s * 0.7 * no * (1 - j), down: 0.5 * no * (1 - j) }, j ? 'l' : 'r', s * mix(0.75, 1.3, open), 1.12, DEPTHS[at] + 0.3, yes, TALL[i]);
  });
const gateAt = (i, more = {}) => ({ ...GATE, z: DEPTHS[i], ...more });
/** In Philadelphia: where they stand (x, z, turned), in the order in which they are told. */
const AROUND = [[-2.3, 1.95, 0.8], [2.02, 2.05, -0.8], [-3.15, 0.2, 0.7], [3.12, 0.35, -0.7], [-2.3, -1.2, 0.4], [1.9, -1.5, -0.35]];
const TOLD = [0, 2, 4, 5, 3, 1];
const NONE = { word: 0, wrote: 0, wash: 0, told: 0, ground: 0, gone: 0, from: 0, speak: [0, 0] };

const PLACES = [
  // Leiden: three times
  ({ p, n, r }) => {
    const no = isNo(n, r);
    const stop = no ? (n === 1 || r(6) < 0.5 ? 2 : 1) : 3; // at which of the three it ends (3: at none)
    const at = [0.4, 2.7, no ? 5.6 : 7.0];
    const way = [...WAY.slice(0, 3), 1.45];
    const asked = at[stop] ?? 99;
    const gone = no ? clamp((p - asked - 1.3) / 4.6) : 0;
    const anew = asked + 5.95; // the next one, behind the first gate again
    const came = at.reduce((sum, s, i) => sum + (i < stop ? way[i + 1] - way[i] : 0) * seg(p, s + 0.8, s + 2.7), way[0]);
    const z = mix(came, way[0], no ? seg(p, asked + 3.1, anew, ease.sine) : seg(p, 10.5, 13.3, ease.sine));
    const down = (i) => (no ? 0 : seg(p, 9.6 + (2 - i) * 0.2, 10.8 + (2 - i) * 0.2) - seg(p, 12.2 + i * 0.3, 13.4 + i * 0.3));
    const shut = 1 - (no ? seg(p, asked + 4.6, asked + 6) : seg(p, 11.3, 12.1));
    const open = at.map((s, i) => (i < stop ? seg(p, s + 0.4, s + 1.5) * shut : 0));
    const people = at.map((s, i) => {
      const [late, until] = i === stop ? [1.6, 2.8] : [1.4, 2.4];
      return pair(i, i <= stop ? span(p, s - 0.3, s + 0.4, s + late, s + until) : 0, open[i], i === stop ? span(p, s - 0.3, s + 0.6, s + 4, s + 5) : 0);
    });
    // Those further on say yes each time as well, a hand up. By the third time the one in front
    // looks at the gate, looks at us, and then does it once more.
    const hand = (who, j, k) => (k > 0 ? { ...who, [j ? 'l' : 'r']: blend(who[j ? 'l' : 'r'], [j ? -0.44 : 0.44, 1.2, 0.22], k) } : who);
    const up = (i) => (i < stop ? span(p, at[i], at[i] + 0.7, at[i] + 1.1, at[i] + 1.9) : 0);
    people[1] = people[1].map((who, j) => hand(who, j, up(0)));
    people[2] = people[2].map((who, j) => hand(who, j, up(0) + up(1) * 0.8));
    const [gaze, us, sigh] = no ? [0, 0, 0] : [span(p, 4.4, 5.1, 5.5, 6.0), span(p, 5.5, 6.0, 6.7, 7.3), span(p, 6.35, 6.6, 6.75, 7.1)];
    const front = people[2][0];
    people[2][0] = { ...front, ry: front.ry + 0.25 * gaze - 0.2 * us, side: front.side + 0.75 * gaze - 0.95 * us, down: front.down + 0.35 * sigh, lean: front.lean + 0.12 * gaze, l: blend(front.l, [-0.47, 0.68, 0.2], sigh), r: blend(front.r, [0.47, 0.68, 0.2], sigh) };
    const nurse = people[2][1];
    return {
      ...NONE,
      box: { ...BOX0, z, s: SMALL.s * (no ? Math.max(p < anew ? left(gone) : 0, seg(p, anew, Math.min(anew + 2, 13.9))) : 1) },
      gates: at.map((s, i) => gateAt(i, {
        up: 1 - down(i),
        open: open[i],
        light: mix(0.45, 1, i ? span(p, s - 1.2, s, s + (i === stop ? 1.4 : 3), s + (i === stop ? 2.6 : 4)) : 1 - seg(p, 3.5, 4.5) + seg(p, 12.7, 13.9)),
        a: ring(p, i < stop ? s + 0.1 : 99, -0.75, 1.1),
        b: ring(p, i <= stop ? s + 0.1 : 99, 0.75, 1.1),
      })),
      staff: [people[2][0], { ...nurse, x: nurse.x + 0.25, z: nurse.z + 0.4 }, ...people[1], ...people[0]],
      gone, from: came,
      says: p < asked + 3.4 && p < at[2] + 3.4 ? at.filter((s, i) => i <= stop && p > (i ? Math.min(s - 0.4, at[i - 1] + 2) : s - 0.4)).length - 1 : -1,
      cam: { ...CAM, x: -6.6, y: 4.6, z: 11.9, tx: 0.05, ty: 1.0, tz: -0.9 },
    };
  },
  // Vienna: two voices
  ({ p }) => {
    const go = seg(p, 5.0, 7.6) - seg(p, 9.6, 12.2);
    const [one, two] = [span(p, 0.6, 1.1, 2.6, 3.4), span(p, 2.2, 2.7, 4.2, 5.0)];
    // Afterwards both begin at once, and both stop. After you. No, after you.
    const both = span(p, 9.2, 9.5, 9.7, 10.2);
    const after = span(p, 10.7, 11.4, 12.0, 12.9);
    return {
      ...NONE,
      box: { ...BOX0, z: mix(WAY[2], WAY[3], go) },
      gates: [gateAt(0), gateAt(1), gateAt(2, { up: 1 - seg(p, 8.4, 9.7) + seg(p, 12.1, 13.7), open: seg(p, 4.5, 5.8) * (1 - seg(p, 10, 11.5)), a: ring(p, 1.2, -1.7, 1.45, 5.4), b: ring(p, 2.4, 1.7, 1.4, 4.2) })],
      staff: [
        beside(0, { x: -2.35, ry: 0.95, lean: 0.35 * Math.max(one, both) - 0.1 * after, side: 0.55 * after, down: 0.4 * after, r: [0.36 + 0.16 * after, 0.55 + 0.25 * Math.max(one, both, after), 0.12 + 0.3 * Math.max(one, both, 0.6 * after)] }),
        beside(1, { x: 2.35, ry: -0.95, lean: 0.35 * Math.max(two, both) - 0.1 * after, side: -0.55 * after, down: 0.4 * after, l: [-0.36 - 0.16 * after, 0.55 + 0.25 * Math.max(two, both, after), 0.12 + 0.3 * Math.max(two, both, 0.6 * after)] }),
        beside(2, { x: -3.2, z: -0.5, ry: 0.6, k: 0 }), beside(3, { x: 3.2, z: -0.5, ry: -0.6, k: 0 }),
        beside(4, { k: 0 }), beside(5, { k: 0 }),
      ],
      speak: [Math.max(one, both), Math.max(two, both)],
      cam: { ...CAM, x: 0.6, y: 3.0, z: 12.4 },
    };
  },
  // Philadelphia: told
  ({ p }) => {
    const go = seg(p, 4.4, 7.2) - seg(p, 10.8, 13.4);
    const told = clamp((p - 0.6) / 4.2);
    const hear = (i) => ((k) => span(p, k, k + 0.5, k + 0.9, k + 1.6))(0.75 + TOLD.indexOf(i) * 0.6);
    // And the last one looks after it, and then at the one beside: what was that about? Who knows.
    const [after, ask, turns, shrug] = [span(p, 7.8, 8.5, 9.2, 9.9), span(p, 9.2, 9.9, 12.0, 13.0), span(p, 10.4, 10.9, 12.0, 12.8), span(p, 11.0, 11.3, 11.6, 12.0)];
    const does = (i) => (i === 1 ? { ry: -0.8 + 0.9 * after + 1.7 * ask, side: 0.9 * after + 1.2 * ask } : i === 3 ? { side: mix(-0.4, 0.35, turns), l: [-0.42 - 0.12 * shrug, 0.55 + 0.35 * shrug, 0.12 + 0.12 * shrug], r: [0.42 + 0.12 * shrug, 0.55 + 0.35 * shrug, 0.12 + 0.12 * shrug] } : {});
    return {
      ...NONE,
      box: { ...BOX0, z: mix(-0.5, 1.3, go) },
      gates: [gateAt(0), gateAt(1), { ...GATE, x: 2.75, z: -3.3, ry: -0.4, s: 0.8, up: 1, a: ring(p, 5.6, 0, 1.2, 2.8) }],
      staff: AROUND.map(([x, z, ry], i) => beside(i, { x, z, ry, down: 0.7 * hear(i), lean: 0.15 * hear(i), ...does(i) })),
      told, ground: 1,
      cam: { ...CAM, x: 1.2, y: 4.3, z: 14.0, ty: 1.05, tz: -0.4 },
    };
  },
  // Melbourne: a word, then a signature (written at half the speed: a hand is no engine)
  ({ p: q }) => {
    const p = q < 4.2 ? q : q < 8.6 ? 4.2 + (q - 4.2) / 2 : q - 2.2;
    const say = span(p, 0.4, 0.9, 2.0, 2.8);
    // Written. The other one is about to draw the curtain aside. No: there is more.
    const wrote = 0.724 * clamp((p - 4.2) / 2.2) + 0.276 * seg(p, 7.4, 9.3, ease.sine);
    const pen = span(p, 3.4, 4.2, 9.2, 10.9);
    const ready = span(p, 6.4, 7.1, 7.5, 8.1);
    const helps = Math.max(ready, span(p, 8.8, 9.3, 9.9, 10.8));
    const open2 = 0.07 * ready + seg(p, 9.4, 10.4) - seg(p, 11.9, 12.5);
    const z = mix(mix(WAY[1], WAY[2], seg(p, 2.3, 4.0)), 1.45, seg(p, 9.7, 11.3));
    const front = beside(0, { lean: 0.2 * pen });
    const tip = sign(wrote);
    return {
      ...NONE,
      box: { ...BOX0, z: mix(z, WAY[1], seg(p, 11.7, 13.8, ease.sine)) },
      gates: [
        gateAt(0),
        gateAt(1, { up: 1 - seg(p, 11.4, 12.2) + seg(p, 12.7, 14), open: seg(p, 1.7, 2.8) - seg(p, 11.9, 12.5), light: mix(0.45, 1, 1 - seg(p, 3.2, 4.2) + seg(p, 12.9, 14)), a: ring(p, 0.9, -1.7, 1.4, 2.6) }),
        gateAt(2, { up: 1 - seg(p, 11.4, 12.2) + seg(p, 12.7, 14), open: open2, light: mix(0.45, 1, seg(p, 3.2, 4.2) - seg(p, 12.9, 14)), a: ring(p, 9.0, 0.9, 1, 2) }),
      ],
      staff: [
        touch({ ...front, x: front.x + 0.15 * pen }, 'r', tip.x, tip.y, tip.z + 0.06, pen, TALL[0]), touch(beside(1, { x: 2.55 - 0.25 * helps, z: DEPTHS[2] + 0.9, lean: 0.2 * helps }), 'l', mix(1.0, 1.4, seg(p, 9.4, 10.4)), 1.25, DEPTHS[2] + 0.32, helps, TALL[1]),
        beside(2, { ry: 0.95, lean: 0.35 * say, r: [0.36, 0.55 + 0.25 * say, 0.12 + 0.3 * say] }), beside(3),
        beside(4, { k: 0 }), beside(5, { k: 0 }),
      ],
      word: say, wrote, wash: seg(p, 9.2, 10.1),
      cam: { ...CAM, x: -5.4, y: 4.2, z: 11.9, tx: 0.1, ty: 1.05, tz: -0.4 },
    };
  },
];

/** What the thread writes at the second gate: a flowing hand, no letters. */
// A wave of the pen, not letters: one sweep, and then it runs out.
const SIGNED = [[-1.2, 1.0], [-1.02, 1.46], [-0.82, 1.64], [-0.72, 1.24], [-0.62, 0.95], [-0.5, 1.3], [-0.4, 1.38], [-0.3, 1.0], [-0.18, 1.24], [-0.06, 1.02], [0.06, 1.27], [0.16, 1.04], [0.28, 1.21], [0.4, 1.05], [0.54, 1.18], [0.66, 1.07], [0.8, 1.15], [0.94, 1.06], [1.04, 1.12], [1.14, 1.08], [1.24, 1.13], [1.32, 1.02], [0.8, 0.74], [-0.3, 0.62], [-1.15, 0.66], [-1.2, 0.78], [-0.4, 0.76], [0.7, 0.6], [1.36, 0.66]].map(([x, y]) => v3(x, y, DEPTHS[2] + 0.34));
const written = new THREE.CatmullRomCurve3(SIGNED, false, 'centripetal');
function sign(k) {
  return written.getPoint(clamp(k));
}

const NOTHING = { p: 0, n: 0, r: () => 0, rest: 0, k: 0, beat: 0 };
/** The recording, the one across from them, the gate, us; to the left and to the right. */
const LOOKS = [1, -1].map((s) => [[0, 0.1], [0.35 * s, 0], [0, 0.25], [-0.5 * s, 0.05], [0.15 * s, -0.12]]);

export default function staff({ scene }) {
  const group = new THREE.Group();
  const film = headcam(scene);
  const wanted = { need: [true, false], first: false };
  const lens = { ...film, of: 'staff', on: false, whole: false, record: (...all) => film.record(...all, wanted) };
  const gates = DEPTHS.map(() => makeGate());
  const people = TONES.map((tone) => person({ tone }));
  people.forEach(({ parts }) => { parts.left.castShadow = parts.right.castShadow = false; }); // six people, three gates: spare what nobody sees
  const dust = makeDust();
  const voices = [voice({ rings: 3, r: 0.55 }), voice({ rings: 3, r: 0.55 }), voice({ rings: 3, r: 0.55 })];
  const wind = thread({ r: 0.024, from: INK.mint, to: INK.mint, steps: 220 });
  const owners = [0, 1].map(() => thread({ r: 0.02, from: INK.mint, to: INK.iris, steps: 60 }));
  const pen = thread({ r: 0.026, steps: 260 }).run(SIGNED);
  const light = thread({ r: 0.036, from: INK.indigo, to: INK.indigo, steps: 160 });
  // From head to head.
  const heads = TOLD.map((i) => v3(AROUND[i][0], (HEAD.y + HEAD.r * 1.1) * TALL[i] + 0.1, AROUND[i][1]));
  light.run([v3(-3.3, 0.1, 2.1), v3(-3.25, 1.3, 2.0), ...heads.flatMap((h, i) => (i ? [heads[i - 1].clone().lerp(h, 0.5).add(v3(0, i === 3 ? 0.75 : 0.28, 0)), h] : [h])), v3(3.1, 1.3, 2.2), v3(3.15, 0.1, 2.3)]);
  const ground = mesh(new THREE.CylinderGeometry(4.05, 3.9, 0.2, 96), clay('#bfcee8'), { cast: false });
  group.add(...gates, ...people, dust, ...voices, wind, ...owners, pen, light, ground);

  /** Where the two arms come into the picture. What goes round them there goes behind the screen too. */
  const cuffs = (box) => [[-1.18, -0.36, 1, 0.3], [1.2, -0.14, -1, 0.42]].map(([x, y, ...to]) => ({ at: inBox(box, x, y, BOX.d / 2 + 0.04), way: v3(...to, 0).normalize() }));
  /** A coil round a cuff. */
  const coil = ({ at, way }, r, rounds, n, turn) => {
    const u = v3(0, 1, 0).cross(way).normalize();
    const w = v3().crossVectors(way, u);
    return Array.from({ length: n }, (_, i) => {
      const k = i / (n - 1);
      const a = turn + k * rounds * Math.PI * 2;
      return at.clone().addScaledVector(u, Math.cos(a) * r).addScaledVector(w, Math.sin(a) * r).addScaledVector(way, (k - 0.5) * 0.3);
    });
  };

  return {
    group,
    lens,
    rides: true,
    journey: JOURNEY,
    turn: (a, b) => (onWay(a, b) ? WALK + 0.2 : TURN),
    still: 13,
    update({ t, entered, unit, prev, since, prevSince, out, left: behind, clock, hero, cam, tells = {} }) {
      const lead = prev !== null && onWay(prev, unit) && four(unit) ? 2.2 : undefined;
      const run = (u, s) => (([p, n]) => TOLD_AGAIN[u](p + n * EVERY))(round(t, s, JOURNEY, EVERY, u === unit ? lead : undefined));
      const now = run(unit, since);
      const old = prev === null ? now : run(prev, prevSince);
      const own = (u) => (unit === u ? now : prev === u ? old : NOTHING); // each unit in its own round
      const k = prev === null ? 1 : seg(since, 0, TURN, ease.sine);
      const to = PLACES[unit](now);
      const from = prev === null ? to : PLACES[prev](old);
      let s = blend(from, to, k);
      if (k < 1) s = { ...s, gates: s.gates.map((_, i) => {
        const g = blendGate(from.gates[i], to.gates[i], k);
        return { ...g, open: Math.max(g.open, Math.sin(Math.PI * k)) };
      }) };
      const gone = leaving(out);
      const again = back(t, entered);
      const here = seg(again, 0.35, 1.7);
      const stay = here * (1 - seg(gone, 0, 1, ease.sine));

      const settle = seg(t, 2.9, JOURNEY);
      if (settle < 1) {
        s = {
          ...s,
          box: blend({ ...BOX0, y: 1.42, z: 0, s: 1 }, s.box, settle),
          cam: blend({ x: 0, y: 2.5, z: 12.4, tx: 0, ty: 1.32, tz: 0 }, s.cam, seg(t, 1.8, JOURNEY)),
          gates: s.gates.map((g, i) => ({ ...g, up: g.up * seg(t, 3.3 + i * 0.3, 4.5 + i * 0.3) })),
          ground: s.ground * settle,
          staff: s.staff.map((who, i) => (i < 2 ? blend({ ...beside(i), x: i ? 2.45 : -2.45 }, who, settle) : who)),
        };
      }
      Object.assign(hero, s.box);
      Object.assign(hero, plays(film, lens, group, { t, entered, out, left: behind, clock }, { says: 0, alone: 1 }));
      Object.assign(cam, s.cam);
      tells.now = settle < 1 || k < 1 ? -1 : (to.says ?? -1);
      cam.beat = 40 * unit + now.beat * 10 + BEATS[unit].filter((at) => now.p > at).length;

      gates.forEach((g, i) => g.draw({ ...s.gates[i], up: s.gates[i].up * stay, light: s.gates[i].light * (1 - seg(gone, 0, 0.8, ease.sine)) }, clock));
      people.forEach((one, i) => {
        // Whoever has nothing to do has a life of their own; whoever has, does that.
        const [off, comes] = offstage({ t, entered, unit, prev, since }, i < 2 ? () => true : four, { t0: i < 2 ? 0.2 : 2.7, takes: i < 2 ? 2.4 : 2.3, late: (i >> 1) * 0.12 + (i % 2) * 0.1 });
        const walks = seg(off, 0, 0.3, ease.sine);
        let who = i < 2 || prev === null || !onWay(prev, unit) ? s.staff[i] : (four(unit) ? to : from).staff[i];
        if (walks > 0) who = { ...who, ...blend({ side: who.side, down: who.down, lean: who.lean, l: who.l, r: who.r }, { side: 0, down: 0, lean: 0, l: ONE.l, r: ONE.r }, walks) };
        const busy = Math.abs(who.side) + Math.abs(who.down) + Math.abs(who.lean) + [0, 1, 2].reduce((sum, d) => sum + Math.abs(who.l[d] - ONE.l[d]) + Math.abs(who.r[d] - ONE.r[d]), 0);
        const free = (1 - clamp(busy * 2.5)) * settle * (1 - walks);
        const own_ = life(t, 300 + i, { at: LOOKS[i % 2], pause: [4, 12], every: [2.5, 7] });
        const [l, r] = idly(who.l, who.r, own_, free);
        drawOne(one, { ...who, side: who.side + own_.look * free, down: who.down + own_.down * free, lean: who.lean + own_.lean * free, l, r, k: 1 }, TALL[i], clock, i + 11, clamp((gone - (i % 3) * 0.08) / 0.84));
        one.rotation.z = own_.roll * free;
        one.scale.y *= 1 + (own_.tall - 1) * free;
        onFoot(one, off, i % 2 ? 1 : -1, comes);
      });

      // Round the hands, and on to whose they are.
      const wound = (1 - seg(t, 3.0, 4.0)) * stay;
      if (wound > 0.004) {
        const [l, r] = cuffs(s.box);
        wind.run([v3(2.28, 0.72, 1.43), v3(2.38, 1.3, 1.45), v3(2.1, 1.72, 1.4), ...coil(r, 0.27 * s.box.s, 2.5, 21, 0), inBox(s.box, 0.1, 0.35, 0.95), ...coil(l, 0.27 * s.box.s, 2.5, 21, 0)]);
        [[l, s.staff[0], -1], [r, s.staff[1], 1]].forEach(([c, who, side], i) => {
          const end = v3(who.x, 1.05, who.z + 0.42);
          owners[i].run([c.at.clone(), c.at.clone().add(v3(side * 0.35, 0.25, 0.45)), v3(side * 1.95, 1.75, 1.2), end]);
        });
      }
      wind.show(seg(t, 1.0, 2.5, ease.sine) * 0.26, seg(t, 0.2, 2.4, ease.sine), wound, 0.12);
      owners.forEach((o) => o.show(0, seg(t, 1.7, 2.9), wound, 0.2));

      // Voices: left, right, and at the first of two gates.
      const mouths = [[s.staff[0], s.speak[0], 1, 1.15], [s.staff[1], s.speak[1], -1, -1.15], [s.staff[2], s.word, 1, 0.45]];
      voices.forEach((v, i) => {
        const [who, much, side, turn] = mouths[i];
        v.position.set(who.x + side * 0.48, 1.3, who.z + (i === 2 ? 0.3 : 0.12));
        v.rotation.y = turn;
        v.say(clock, much * stay);
      });

      const k3 = (unit === 3 ? k : 0) + (prev === 3 ? 1 - k : 0);
      pen.show(0, PLACES[3](own(3)).wrote, s.wrote > 0.001 ? k3 * stay * (1 - s.wash) : 0, 0.02);
      const k2 = ((unit === 2 ? k : 0) + (prev === 2 ? 1 - k : 0)) * stay;
      const told = PLACES[2](own(2)).told;
      light.show(told * 1.3 - 0.3, told * 1.05, told > 0.001 && told < 0.999 ? k2 : 0, 0.22);

      ground.visible = s.ground * stay > 0.004;
      ground.scale.set(Math.max(s.ground * stay, 0.001), 1, Math.max(s.ground * stay, 0.001) * 0.92);
      ground.position.set(0, -0.085, -0.6);
      dust.draw({ x: 0, y: SMALL.y, z: PLACES[0](own(0)).from }, s.gone, stay);
    },
  };
}
