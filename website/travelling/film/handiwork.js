/**
 * handiwork.js — what the two hands in the recording do (hands.js is what
 * they are). Not fast: sure of themselves, and unlike anyone else's.
 *
 * The right one leads the thread, with an instrument between two fingers
 * and the little one up; where the way turns it lingers, and lets the
 * instrument go round once between its fingers. The left one looks after
 * the child: it lies there and feels it breathe, drums a little, walks
 * across the blanket on two fingers, counts, and now and then it comes up
 * to say to whoever stands across: all right.
 *
 * Every one of the four has their own ways (`HABITS`): the same work, by
 * other hands.
 *
 *   const work = handiwork(cloth); parent.add(work.group)
 *   work.draw({ n, on, u, clock, comes, path, quiet, breath })
 *   lingers(on, much)       the round they are in, slower where they linger
 */
import * as THREE from 'three';
import { INK, clamp, clay, ease, mix, pill, seg, span, v3 } from './kit.js';
import { POSES, blend, gloved, sleeve } from './hands.js';

const TURN = Math.PI * 2;
export const lingers = (on, much = 0.72) => on - (much / (TURN * 2)) * Math.sin(on * TURN * 2);

/** What someone does with their hands: how they hold it, how far the wrist rolls and dips, how the instrument turns, and in what order the left one goes about it. */
const HABITS = [
  { hold: POSES.fine, roll: 0.32, dip: 0.3, twirls: 1, waves: 0.2, shifts: 0, fan: 1 },
  { hold: POSES.dial, roll: 0.6, dip: 0.42, twirls: -2, waves: 0.08, shifts: 4.1, fan: 0.4 },
  { hold: blend(POSES.fine, POSES.wide, 0.35), roll: 0.25, dip: 0.2, twirls: 2, waves: 0.34, shifts: 8.2, fan: 1.2 },
  { hold: blend(POSES.dial, POSES.fine, 0.5), roll: 0.45, dip: 0.36, twirls: -1, waves: 0.14, shifts: 10.6, fan: 0.8 },
];
const EVERY = 13; // the left one goes round with the recording

/** Fingers one after the other: `k` how much, `at` how far the wave is. */
const ripple = (p, k, at, thumb = 0) => p.map((v, i) => {
  const f = Math.floor(i / 4);
  if (i % 4 === 3 || (f === 3 && !thumb)) return v;
  return v + k * (i % 4 ? 0.6 : 1) * Math.sin(at - f * 1.05);
});

export function handiwork(cloth) {
  const group = new THREE.Group();
  const [left, right] = [-1, 1].map((side) => gloved({ side, size: 1.5 }));
  const arms = [left, right].map(() => sleeve(cloth));
  // The instrument: slim, with a grip.
  const tool = new THREE.Group();
  const [stem, grip, end] = [pill(0.024, 0.86, clay(INK.sky, { roughness: 0.3 })), pill(0.042, 0.26, clay(INK.indigo)), pill(0.034, 0.04, clay(INK.mint))];
  grip.position.y = 0.06;
  end.position.y = 0.47;
  stem.position.y = 0.02;
  tool.add(stem, grip, end);
  group.add(left, right, tool, ...arms);

  const [at, was, next, wrist, back, shoulder, out, low, a, b, axis] = Array.from({ length: 11 }, () => v3());
  const [spin, stand] = [new THREE.Quaternion(), new THREE.Quaternion()];
  const UP = v3(0, 1, 0);
  /** Which way a hand points when it simply goes on from its arm. */
  const along = (i, to, low = 0) => {
    shoulder.set((i ? 1 : -1) * 1.12, 0.55 - low * 0.6, 2.5);
    back.copy(to).sub(shoulder);
    return [Math.atan2(-back.x, -back.z), Math.atan2(-back.y, Math.hypot(back.x, back.z))];
  };
  const arm = (i, h) => arms[i].reach(shoulder, h.wrist(wrist), h.back(back));

  const mind = (n, u, clock, quiet, breath) => {
    // The left one. What it does in turn: each with a place, a way to hold it, and how it comes in.
    const s = (u + HABITS[n].shifts) % EVERY;
    const says = quiet ? 0 : span(u, 4.55, 5.05, 6.05, 6.55);
    const free = 1 - says;
    const drums = span(s, 0.2, 0.5, 1.5, 1.8);
    const walks = span(s, 2.0, 2.4, 6.6, 7.0) * free;
    const counts = span(s, 8.4, 8.9, 11.6, 12.1) * free;
    // It lies on the child, and goes up and down with it.
    at.set(-0.13, 0.36 + 0.035 * breath, 0.13);
    let p = ripple(POSES.flat, 0.05 + 0.24 * drums, clock * (drums ? 7.5 : 1.3));
    let [turn, dip, roll, by, drop] = [-0.12, 0.1, 0.1, 0, 0];
    // On two legs: to the head, a look, and back.
    if (walks) {
      const way = seg(s, 2.3, 4.0, ease.sine) - seg(s, 4.9, 6.5, ease.sine);
      const goes = span(s, 2.25, 2.4, 3.9, 4.05) + span(s, 4.85, 5.0, 6.4, 6.55);
      const step = Math.sin(clock * 9) * goes;
      const legs = [...POSES.legs];
      legs[0] += 0.42 * step;
      legs[1] += 0.3 * Math.max(-step, 0);
      legs[4] -= 0.42 * step;
      legs[5] += 0.3 * Math.max(step, 0);
      p = blend(p, legs, walks);
      const nods = 0.16 * span(s, 4.1, 4.25, 4.35, 4.5) + 0.16 * span(s, 4.45, 4.6, 4.7, 4.85);
      b.set(mix(0.22, -0.24, way), 0.44 + 0.03 * Math.abs(step) + 0.035 * breath, 0.1);
      at.lerp(b, walks);
      at.y += 0.24 * Math.sin(Math.PI * walks) * (walks < 1 ? 1 : 0);
      turn = mix(turn, -0.2, walks);
      dip = mix(dip, 0.46 + nods, walks);
      roll = mix(roll, 0.1 * step, walks);
    }
    // One … two … three: a finger, with every breath.
    if (counts) {
      const beat = Math.sin(clock * 2.4);
      p = blend(p, ripple(POSES.one, 0.05, clock), counts);
      b.set(-0.05 + 0.05 * Math.cos(clock * 1.2), 0.62 + 0.09 * beat, 0.08);
      at.lerp(b, counts);
      dip = mix(dip, 0.2 - 0.22 * beat, counts);
      turn = mix(turn, 0, counts);
      roll = mix(roll, -0.25, counts);
    }
    // All right.
    if (says) {
      const shakes = Math.sin((u - 5.05) * 13) * span(u, 5.05, 5.2, 5.75, 6.0);
      p = blend(p, POSES.up, says);
      b.set(-0.34, 0.98 + 0.05 * shakes, 0.15);
      at.lerp(b, says);
      at.y += 0.12 * Math.sin(Math.PI * says) * (u < 5.5 ? 1 : 0);
      dip = mix(dip, -0.12 + 0.1 * shakes, says);
      drop = 0.7 * says;
      turn = mix(turn, 0.1, says);
      roll = mix(roll, 1.25, says);
    }
    return { p, turn, dip, roll, by, drop };
  };

  return {
    group,
    draw({ n, on, u, clock, comes, path, quiet, breath }) {
      group.visible = comes > 0.01;
      if (!group.visible) return;
      const h = HABITS[n];
      const goes = (k, o) => {
        path(k * TURN, o);
        o.y += 0.62;
        return o;
      };
      // They come up open, fingers first: let me see.
      const ready = seg(comes, 0.55, 1);
      const arrives = (o, side) => o.lerp(low.set(side * 0.75, -0.6, 1.7), 1 - comes);

      // ── right ──
      // Where the way turns it lingers: there the instrument goes round.
      const k = ((on % 0.5) + 0.5) % 0.5; // since the last of those
      const slow = 1 - clamp(Math.min(k, 0.5 - k) / 0.11);
      const round = ease.io(clamp((k < 0.25 ? k + 0.06 : k - 0.44) / 0.13)) * TURN * h.twirls;
      goes(on, next);
      goes(on - 0.035, was);
      const [vx, vy] = [(next.x - was.x) / 0.035, (next.y - was.y) / 0.035]; // the wrist comes after
      at.copy(next);
      arrives(at, 1);
      const show = ripple(blend(h.hold, POSES.wide, 0.16 * h.fan * slow), h.waves * (0.35 + slow), clock * (1.6 + 2 * slow));
      right.shape(blend(ripple(POSES.wide, 0.3, clock * 9, 1), show, ready));
      let [turns, dips] = along(1, at);
      right.place(at, turns + 0.1 + 0.02 * vx, dips + h.dip - 0.03 * vy + 0.08 * slow, -h.roll * (0.35 + 0.65 * Math.sin(on * TURN)) - 0.03 * vx);
      arm(1, right);

      // What it holds turns about the line from thumb to finger.
      right.tip(0, a);
      right.thumb(b);
      axis.copy(a).sub(b).normalize();
      out.set(0.16, -0.72, -0.62).addScaledVector(axis, -out.dot(axis)).normalize().negate(); // (its point is ahead, and down)
      stand.setFromUnitVectors(UP, out);
      spin.setFromAxisAngle(axis, round);
      tool.quaternion.copy(right.quaternion).multiply(spin).multiply(stand);
      tool.position.copy(a).add(b).multiplyScalar(0.5 * right.scale.x).applyQuaternion(right.quaternion).add(right.position);

      // ── left ──
      const m = mind(n, u < 0 ? 1.9 - HABITS[n].shifts + EVERY : u, clock, quiet || u < 0, breath);
      // Two hands, one child: it makes room when the other comes over to its side.
      const yields = ease.sine(clamp(1 - (next.x - at.x - 0.12) / 0.62));
      at.x -= 0.28 * yields;
      at.y += 0.06 * Math.sin(Math.PI * yields);
      at.z += 0.2 * yields;
      arrives(at, -1);
      left.shape(blend(ripple(POSES.wide, 0.3, clock * 9 + 1, 1), m.p, ready));
      [turns, dips] = along(0, at, m.drop);
      left.place(at, turns + m.turn, dips + m.dip, m.roll, m.by);
      arm(0, left);
    },
  };
}
