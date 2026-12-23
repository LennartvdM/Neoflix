/**
 * handiwork.js — what the two hands in the recording do (hands.js is what
 * they are). Not fast: sure of themselves, and unlike anyone else's.
 *
 * FIRST the gloves (`DRESSES`; the owner, 2026-12-22: "those latex gloves
 * always have their own ritual given how tight and elastic they are"). One is
 * on; the other sits bunched up in the palm. A tug, and it gives a little. The
 * fingers find their way. Another, far past where it has to be, longer than is
 * needed, and let go. Everyone in the room jumps. Then a look at the hand, back
 * and front, every finger.
 *
 * THEN the work. The right one leads the thread, with an instrument between
 * two fingers; where the way turns it lingers, and sometimes lets the
 * instrument go round once between its fingers. The left one looks after the
 * child, and does now this, now that (improv.js): it feels it breathe, drums,
 * walks across the blanket on two fingers, counts, strokes a head, tucks
 * something in; and now and then it comes up to say to whoever stands across:
 * all right.
 *
 * Nothing in here goes to and fro at a changing tempo, and nothing begins or
 * ends at once: see improv.js, and look with scripts/travelling-motion.mjs.
 *
 * Every one of the four has their own ways (`HABITS`): the same work, by
 * other hands.
 *
 *   const work = handiwork(cloth); parent.add(work.group)
 *   work.draw({ n, on, act, clock, comes, dress, path, quiet, breath })     `dress`: seconds into putting them on, or null
 *   lingers(on, much)       the round they are in, slower where they linger
 *   minds(n)(t)             what the left one is at (`asks`: it says "all right")
 */
import * as THREE from 'three';
import { INK, clamp, clay, ease, mix, pill, rnd, seg, span, v3 } from './kit.js';
import { improv, whole } from './improv.js';
import { POSES, blend, elbow, gloved, sleeve } from './hands.js';

const TURN = Math.PI * 2;
/** The one that works comes in from below: its elbow this low, and the hand lifted from the wrist. Coming in from above it hung there, like a claw. */
const FROM_BELOW = { elbow: 1.7, lifts: 0.25 };
export const lingers = (on, much = 0.72) => on - (much / (TURN * 2)) * Math.sin(on * TURN * 2);

/** What someone does with their hands: how they hold it, how far the wrist rolls and dips, how often the instrument goes round. */
const HABITS = [
  { hold: POSES.fine, roll: 0.32, dip: 0.3, twirls: 1, waves: 0.12, fan: 1 },
  { hold: POSES.dial, roll: 0.6, dip: 0.42, twirls: -2, waves: 0.05, fan: 0.4 },
  { hold: blend(POSES.fine, POSES.wide, 0.35), roll: 0.25, dip: 0.2, twirls: 2, waves: 0.18, fan: 1.2 },
  { hold: blend(POSES.dial, POSES.fine, 0.5), roll: 0.45, dip: 0.36, twirls: -1, waves: 0.09, fan: 0.8 },
];
/** What the left one does, and for how long. */
const MINDS = { drums: [2.0, 3.2], walks: [5.4, 6.6], counts: [3.8, 4.4], strokes: [3.6, 5], tucks: [2.6, 3.2], asks: [2.9, 3.3] };
export const minds = (n) => improv(MINDS, { seed: 3 + n * 11, pause: [0.7, 2.6] });

/** Putting them on: this long, and when what happens. */
export const DRESSES = 5.2;
const PULL = { takes: 0.75, first: [1.0, 1.55], slips: 1.62, next: [2.15, 2.95], lets: 3.12, looks: [3.5, 4.5], down: 4.35 };
/** A spring let go of: 1 at first, and it dies out. */
const rings = (t, fast, dies) => (t < 0 ? 0 : Math.exp(-t * dies) * Math.cos(t * fast));

const THUMB = 4;
/** Fingers one after the other: `k` how much, `at` how far the wave is. */
const ripple = (p, k, at, thumb = 0) => p.map((v, i) => {
  const f = Math.floor(i / 4);
  if (i % 4 === 3 || (f === THUMB && !thumb)) return v;
  return v + k * (i % 4 ? 0.6 : 1) * Math.sin(at - f * 0.85);
});
/** Only finger `f`, that much more bent. */
const bent = (p, f, k) => p.map((v, i) => (Math.floor(i / 4) === f && i % 4 !== 3 ? v + k * (i % 4 ? 0.7 : 1) : v));
/** Up and down once, soft at both ends. */
const tap = (t, long) => (t <= 0 || t >= long ? 0 : Math.sin((Math.PI * t) / long) ** 2);

export function handiwork(cloth) {
  const group = new THREE.Group();
  const [left, right] = [-1, 1].map((side) => gloved({ side, size: 1.4 }));
  const arms = [-1, 1].map((side) => sleeve(cloth, side));
  // The instrument: slim, with a grip.
  const tool = new THREE.Group();
  tool.name = 'instrument';
  const [stem, grip, end] = [pill(0.024, 0.86, clay(INK.sky, { roughness: 0.3 })), pill(0.042, 0.26, clay(INK.indigo)), pill(0.034, 0.04, clay(INK.mint))];
  grip.position.y = 0.06;
  end.position.y = 0.47;
  stem.position.y = 0.02;
  tool.add(stem, grip, end);
  group.add(left, right, tool, ...arms);

  const [bend, at, was, next, wrist, back, shoulder, out, low, a, b, axis] = Array.from({ length: 12 }, () => v3());
  const [spin, stand] = [new THREE.Quaternion(), new THREE.Quaternion()];
  const UP = v3(0, 1, 0);
  /** Which way a hand points when it simply goes on from its arm. */
  let under = 0; // how low the elbow of the one that works is
  const along = (i, to, low = 0) => {
    shoulder.set((i ? 1 : -1) * 0.86, 1.12 - low * 0.25, 2.2);
    back.copy(to).sub(elbow(i ? 1 : -1, shoulder, to, null, bend, i * under));
    return [Math.atan2(-back.x, -back.z), Math.atan2(-back.y, Math.hypot(back.x, back.z))];
  };
  const arm = (i, h) => arms[i].reach(shoulder, h.wrist(wrist), h.back(back), i * under);

  /** The left one: how it lies there, and what it does on top of that. */
  const mind = (it, clock, breath) => {
    // It lies on the child, and goes up and down with it.
    at.set(-0.13, 0.36 + 0.035 * breath, 0.13);
    const how = { p: ripple(POSES.flat, 0.04, clock * 1.3), turn: -0.12, dip: 0.1, roll: 0.1, drop: 0 };
    if (!it.is) return how;
    const { k, lasts, r } = it;
    const on = whole(it, 0.65);
    const to = (p, x, y, z, more, arc = 0.12) => {
      how.p = blend(how.p, p, on);
      at.lerp(b.set(x, y, z), on);
      at.y += arc * Math.sin(Math.PI * on);
      for (const f in more) how[f] = mix(how[f], more[f], on);
    };
    if (it.is === 'drums') {
      // Little finger first, and round again; not as hard every time.
      const every = 1.05;
      const s = k - 0.5;
      const beat = Math.floor(s / every);
      let p = POSES.flat;
      if (s > 0 && (beat + 1) * every < lasts - 0.5) for (let f = 0; f < THUMB; f += 1) p = bent(p, f, -(0.3 + 0.16 * r(beat + 3)) * tap(s - beat * every - (3 - f) * 0.14, 0.52));
      to(p, -0.13, 0.39 + 0.035 * breath, 0.12, { dip: 0.05 }, 0);
    } else if (it.is === 'walks') {
      // On two legs: to the head, a look, and back.
      const [there, stays] = [0.36 * lasts, 0.62 * lasts];
      const way = seg(k, 0.6, there, ease.sine) - seg(k, stays, lasts - 0.6, ease.sine);
      const goes = span(k, 0.55, 0.85, there - 0.2, there + 0.1) + span(k, stays, stays + 0.3, lasts - 0.9, lasts - 0.6);
      const step = Math.sin(k * 7) * goes;
      const legs = [...POSES.legs];
      legs[0] += 0.4 * step;
      legs[1] += 0.28 * Math.max(-step, 0);
      legs[4] -= 0.4 * step;
      legs[5] += 0.28 * Math.max(step, 0);
      const bows = 0.24 * tap(k - there - 0.15, 0.55) + (r(1) > 0.5 ? 0.18 * tap(k - there - 0.7, 0.5) : 0);
      to(legs, mix(0.22, -0.24, way), 0.44 + 0.025 * step * step + 0.035 * breath, 0.1, { turn: -0.2, dip: 0.46 + bows, roll: 0.07 * step }, 0.2);
    } else if (it.is === 'counts') {
      // One … two … three: a finger more, each with a small nod.
      const [two, three] = [seg(k, 1.35, 1.75, ease.sine), seg(k, 2.25, 2.65, ease.sine)];
      const p = POSES.one.map((v, i) => (i > 3 && i < 8 ? mix(v, POSES.one[i - 4], two) : i > 7 && i < 12 ? mix(v, POSES.one[i - 8] - (i === 11 ? 0.1 : 0), three) : v));
      const nods = tap(k - 0.55, 0.5) + tap(k - 1.4, 0.5) + tap(k - 2.3, 0.5);
      to(p, -0.1, 0.66 + 0.05 * nods, 0.1, { dip: 0.14 - 0.24 * nods, turn: 0, roll: -0.22 });
    } else if (it.is === 'strokes') {
      // With the backs of its fingers, along a cheek: down slowly, back through the air.
      const every = (lasts - 1.2) / 2;
      const s = clamp((k - 0.6) / every, 0, 2);
      const u = s >= 2 ? 0 : s % 1;
      const down = u < 0.65 ? ease.sine(u / 0.65) : 1 - ease.sine((u - 0.65) / 0.35);
      const lifts = s < 2 && u > 0.65 ? Math.sin((Math.PI * (u - 0.65)) / 0.35) ** 2 : 0;
      to(POSES.soft, -0.3 + 0.17 * down, 0.5 - 0.03 * down + 0.08 * lifts + 0.02 * breath, 0.04 + 0.05 * down, { turn: 0.24 - 0.2 * down, dip: 0.12, roll: 0.55 - 0.15 * down });
    } else if (it.is === 'tucks') {
      // Something is not quite straight. Now it is.
      const pinches = span(k, 0.55, 0.9, lasts - 1.0, lasts - 0.7);
      const draws = seg(k, 0.95, 1.5, ease.sine) - 0.3 * seg(k, 1.5, 1.9, ease.sine);
      to(blend(POSES.wide, POSES.dial, 0.35 + 0.65 * pinches), 0.02 - 0.16 * draws, 0.4 + 0.05 * tap(k - 0.95, 0.8), 0.24 + 0.05 * draws, { turn: -0.1, dip: 0.34, roll: 0.1 - 0.25 * draws });
    } else if (it.is === 'asks') {
      // All right.
      const shakes = tap(k - 0.75, 0.5) + 0.7 * tap(k - 1.3, 0.5);
      to(POSES.up, -0.34, 0.98 + 0.045 * shakes, 0.15, { dip: -0.12 + 0.12 * shakes, drop: 0.7, turn: 0.1, roll: 1.25 }, 0.14);
    }
    return how;
  };

  // ── putting them on ──
  const [p0, p1, q0, q1] = [v3(), v3(), new THREE.Quaternion(), new THREE.Quaternion()];
  /** How far the edge is drawn out at second `k`, and how far the glove is on. */
  const rubber = (k) => {
    const one = seg(k, ...PULL.first, ease.sine) * (1 - seg(k, PULL.slips, PULL.slips + 0.16, ease.out));
    const two = seg(k, ...PULL.next, ease.out) * (k < PULL.lets ? 1 + 0.06 * seg(k, PULL.next[1], PULL.lets, ease.sine) : 0);
    const back = rings(k - PULL.lets, 34, 11);
    const on = 0.55 * seg(k, PULL.slips - 0.3, PULL.slips + 0.16, ease.sine) + 0.45 * seg(k, PULL.next[0], PULL.next[1] - 0.2, ease.sine);
    const far = 0.13 * one + 0.36 * two + (k >= PULL.lets ? 0.1 * back : 0);
    return { on, pull: [0.12 * far, 0.5 * far, far], wave: k >= PULL.lets ? 0.2 * Math.exp(-(k - PULL.lets) * 5) : 0, one, two };
  };
  /** The one it goes onto: upright before our eyes, its back to us; it is drawn along, and stands firm. */
  const wears = (k, flesh) => {
    const { on, pull, wave, one, two } = rubber(k);
    const jolt = rings(k - PULL.lets, 11, 5) * seg(k, PULL.lets, PULL.lets + 0.12);
    const looks = span(k, PULL.looks[0], PULL.looks[0] + 0.4, PULL.looks[1] - 0.35, PULL.looks[1]);
    let p = ripple(blend(POSES.wide, POSES.rest, 0.45), 0.22 * (1 - seg(k, 2.0, 2.3)), k * 4.2, 1);
    p = blend(p, POSES.wide, Math.max(two, seg(k, PULL.lets - 0.1, PULL.lets)));
    // Every finger once, from the little one on.
    for (let f = 0; f <= THUMB; f += 1) p = bent(p, f, 0.75 * tap(k - PULL.looks[0] - 0.1 - (THUMB - f) * 0.13, 0.5));
    left.shape(p).rubber({ on, pull, wave, clock: k * 30, flesh });
    p0.set(-0.3 + 0.03 * one, 1.24 - 0.05 * one - 0.1 * two + 0.07 * jolt + 0.05 * looks, 0.72 + 0.04 * two);
    left.place(p0, -0.12 + 0.75 * looks, -1.12 + 0.1 * one + 0.16 * two - 0.12 * jolt, -0.1 - 0.35 * looks, 'palm');
    left.edge(p1).multiplyScalar(left.scale.x).applyQuaternion(q0.setFromEuler(left.rotation)).add(left.position);
    return { looks, two, p };
  };
  const dressing = (k, flesh) => {
    wears(Math.min(k, PULL.lets), flesh);
    const { x, y, z } = p1; // where the edge is, as long as it is held; and where it was let go of
    const { looks, two, p } = wears(k, flesh);
    p1.set(x, y, z);
    // The one that pulls: it takes hold, goes along with the edge, and flies off.
    const has = seg(k, PULL.takes, PULL.first[0], ease.sine) * (1 - seg(k, PULL.lets, PULL.lets + 0.6, ease.sine));
    p0.set(0.44, 1.02 + 0.1 * looks, 0.82).lerp(p1, has);
    const flings = tap(k - PULL.lets, 0.7);
    p0.x += 0.2 * flings;
    p0.y -= 0.06 * flings;
    let q = blend(blend(POSES.rest, POSES.wide, 0.5), POSES.dial, seg(k, PULL.takes - 0.2, PULL.first[0], ease.sine) * (1 - seg(k, PULL.lets - 0.02, PULL.lets + 0.14, ease.out)));
    q = ripple(q, 0.12 * looks, k * 4.2);
    right.shape(q);
    right.place(p0, 0.62 - 0.1 * looks - 0.2 * flings, -0.62 + 0.1 * two, -0.5 + 0.35 * flings);
    return [p, q];
  };

  return {
    group,
    draw({ n, on, act, clock, comes, dress = null, path, breath, flesh }) {
      group.visible = comes > 0.01;
      if (!group.visible) return;
      const h = HABITS[n];
      const goes = (k, o) => {
        path(k * TURN, o);
        o.y += 0.62;
        return o;
      };
      const ready = seg(comes, 0.55, 1, ease.sine);
      const arrives = (o, side) => o.lerp(low.set(side * 0.75, -0.6, 1.7), 1 - comes);
      /** From how they are while they dress into how they work. */
      const works = dress == null ? 1 : seg(dress, PULL.down, DRESSES, ease.sine);
      left.rubber({});
      under = FROM_BELOW.elbow * works;

      // ── right ──
      // Where the way turns it lingers: there the instrument may go round; once like this, once like that, and often not.
      const turn = Math.round(on * 2);
      const k = on - turn / 2; // before or after that
      const slow = ease.sine(1 - clamp(Math.abs(k) / 0.13));
      const luck = rnd(turn * 3.1 + n * 17);
      const round = ease.sine(clamp((k + 0.07) / 0.15)) * TURN * (luck < 0.3 ? 0 : luck < 0.8 ? h.twirls : -Math.sign(h.twirls));
      goes(on, next);
      goes(on - 0.035, was);
      const [vx, vy] = [(next.x - was.x) / 0.035, (next.y - was.y) / 0.035]; // the wrist comes after
      at.copy(next);
      arrives(at, 1);
      const show = ripple(blend(h.hold, POSES.wide, 0.12 * h.fan * slow), h.waves, clock * 1.7);
      right.shape(blend(POSES.wide, show, ready));
      let [turns, dips] = along(1, at);
      right.place(at, turns + 0.1 + 0.02 * vx, dips + h.dip - FROM_BELOW.lifts - 0.03 * vy + 0.08 * slow, -h.roll * (0.35 + 0.65 * Math.sin(on * TURN)) - 0.03 * vx);

      // ── left ──
      const m = mind(act, clock, breath);
      // Two hands, one child: it makes room when the other comes over to its side.
      const yields = ease.sine(clamp(1 - (next.x + 0.01) / 0.62));
      at.x -= 0.28 * yields;
      at.y += 0.06 * Math.sin(Math.PI * yields);
      at.z += 0.2 * yields;
      arrives(at, -1);
      left.shape(blend(POSES.wide, m.p, ready));
      [turns, dips] = along(0, at, m.drop);
      left.place(at, turns + m.turn, dips + m.dip, m.roll);

      tool.visible = true;
      if (works < 1) {
        [[left, p0, q0], [right, p1, q1]].forEach(([o]) => (o.userData.to = { p: o.position.clone(), q: o.quaternion.clone() }));
        const [lp, rp] = dressing(dress, flesh);
        if (works > 0) {
          left.shape(blend(lp, m.p, works));
          right.shape(blend(rp, show, works));
        }
        for (const o of [left, right]) {
          o.position.lerp(o.userData.to.p, works);
          o.quaternion.slerp(o.userData.to.q, works);
          // Up from below; they come after each other.
          const up = seg(dress, o === left ? 0 : 0.2, o === left ? 0.75 : 1.0, ease.out);
          o.position.y -= 1.3 * (1 - up);
          o.position.z += 0.5 * (1 - up);
        }
        tool.visible = works > 0.6;
      }
      along(1, right.position);
      arm(1, right);
      along(0, left.position, m.drop);
      arm(0, left);

      // What it holds turns about the line from thumb to finger.
      right.tip(0, a);
      right.thumb(b);
      axis.copy(a).sub(b).normalize();
      out.set(0.16, -0.72, -0.62).addScaledVector(axis, -out.dot(axis)).normalize().negate(); // (its point is ahead, and down)
      stand.setFromUnitVectors(UP, out);
      spin.setFromAxisAngle(axis, round);
      tool.quaternion.copy(right.quaternion).multiply(spin).multiply(stand);
      tool.position.copy(a).add(b).multiplyScalar(0.5 * right.scale.x).applyQuaternion(right.quaternion).add(right.position);
      tool.scale.setScalar(clamp(works < 1 ? (works - 0.6) / 0.4 : 1, 0.001, 1));
    },
  };
}
/** When the edge is let go of: for whoever is there and jumps. */
export const SNAPS = PULL.lets;
