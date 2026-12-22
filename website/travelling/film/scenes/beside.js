/**
 * Beside you: "If only they could read your mind. They can't. Not yet."
 *
 * JOURNEY. They walk on through the building with the thought still over
 * their head. Three who work with them are waiting. And as they come up
 * to them the thought goes dark: that is how it looks to anyone else.
 * PLACE. They try it all the same. Hands to the temples, and rings go out
 * from their head, over to the three. It flickers in there; it was so
 * clear. The three get: a thought of their own, with a question mark.
 * They look at each other. The one in the middle lets the hands drop.
 * And then tries again.
 */
import * as THREE from 'three';
import { HEAD, INK, ROLE, ball, clamp, clay, ease, grow, hoop, mesh, person, pill, seg, span, veil } from '../kit.js';
import { jumps, steps } from '../handheld.js';
import { notion, thinker } from '../thinker.js';

/** Student, colleague, resident: where they stand, turned a little to us. `onfilm` knows them by their colours. */
export const BESIDE = [
  { x: -2.45, z: 1.0, turn: 1.15, tone: ROLE.other },
  { x: 2.3, z: 1.35, turn: -1.0, tone: ROLE.nurse },
  { x: 2.98, z: 0.2, turn: -1.05, tone: ROLE.doctor },
];
const JOURNEY = 4.6;
const LOOP = 13;
/** Where the one in the middle stands; `onfilm` begins from there. */
export const MIDDLE = { x: 0, z: 0.3, bx: 0.95, by: 2.55, bz: -0.5, bubble: 0.92 };

/** What they make of it. */
function question() {
  const ink = clay(INK.teal);
  const mark = new THREE.Group();
  const hook = mesh(new THREE.TorusGeometry(0.25, 0.078, 14, 40, Math.PI * 1.35), ink);
  hook.rotation.z = -Math.PI * 0.42;
  hook.position.y = 0.27;
  const stem = pill(0.078, 0.15, ink);
  stem.position.set(0.02, -0.1, 0);
  const dot = ball(0.098, ink);
  dot.position.set(0.02, -0.45, 0);
  mark.add(hook, stem, dot);
  return notion(mark);
}

export default function beside({ scene }) {
  const group = new THREE.Group();
  const who = thinker(scene);
  const lens = who.lens('beside');
  const people = BESIDE.map(({ x, z, turn, tone }, i) => {
    const p = person({ tone });
    p.position.set(x, 0, z);
    p.rotation.y = turn;
    const huh = question();
    huh.position.set(x + [0.12, -0.14, 0.1][i], 2.12, z);
    group.add(p, huh);
    return { p, huh };
  });
  const rings = Array.from({ length: 5 }, () => {
    const ring = hoop(1, 0.016, veil(INK.teal, 0.9));
    ring.rotation.x = Math.PI / 2;
    ring.castShadow = false;
    group.add(ring);
    return ring;
  });
  return {
    group,
    lens,
    journey: JOURNEY,
    still: JOURNEY + 4.6,
    update({ t, entered: e, out, left, clock, hero, cam }) {
      Object.assign(hero, { box: 0, tone: 0, doing: 0, hands: 0, glass: 0, light: 0, s: 1, y: 1.4 });
      Object.assign(cam, { x: 0.5 * seg(t, 0.5, 6), y: 2.2, z: 10.6, tx: 0.2, ty: 1.62, tz: 0 });
      const again = t - e > 0.5;
      const there = t > JOURNEY ? 1 : 0;
      const beat = Math.max(t - JOURNEY, 0) % LOOP;

      // ── they walk there, thinking ──
      const walk = steps(t, 0.5, 3.4, { every: 0.42 });
      const strides = again ? 0 : seg(t, 0.4, 0.9) * (1 - seg(t, 3.0, 3.6));
      const tries = there * span(beat, 0.7, 1.3, 5.2, 5.8);
      const sighs = there * span(beat, 8.0, 8.5, 9.4, 10.4);
      const [look, down] = jumps(beat, [[0, [0, 0.05]], [5.5, [-0.75, 0.1]], [6.7, [0.8, 0.1]], [8.0, [0, 0.9]], [10.2, [0, 0]]], { pace: 6 });
      if (!left) who.take(group, clock);
      if (who.holds(group)) {
        const swing = walk.x * 0.2 * strides;
        const gone = 1 - seg(out, 0, 0.7);
        const flicker = tries * (0.42 + 0.16 * Math.sin(clock * 9) * Math.sin(clock * 5.3));
        const up = tries;
        const on = who.put({
          x: MIDDLE.x, z: MIDDLE.z, y: Math.max(walk.y, -0.2) * 0.07 * strides, roll: walk.roll * 0.035 * strides, size: gone,
          turn: 1.45 * strides, look: there * look, down: there * down, lean: 0.12 * strides + 0.12 * up + 0.35 * sighs,
          lx: -0.4 + 0.02 * up, ly: 0.55 + 0.72 * up, lz: 0.12 + swing + 0.06 * up,
          rx: 0.4 - 0.02 * up, ry: 0.55 + 0.72 * up, rz: 0.12 - swing + 0.06 * up,
          bx: MIDDLE.bx - 0.5 * strides, by: MIDDLE.by, bz: MIDDLE.bz, bubble: MIDDLE.bubble * gone * (1 + 0.05 * up),
          dark: again && e < 0.9 ? 1 : seg(t, 3.1, 4.3) * (1 - flicker),
        }, clock);
        lens.on = on;
      } else lens.on = false;

      // ── it goes out to them ──
      rings.forEach((ring, i) => {
        const k = clamp((beat - 1.2 - i * 0.62) / 2.3);
        const on = there * Math.sin(Math.PI * k) * (1 - out);
        ring.visible = on > 0.01;
        ring.position.set(MIDDLE.x, HEAD.y + 0.12, MIDDLE.z);
        ring.scale.set(0.4 + k * 2.5, 0.4 + k * 1.7, 1);
        ring.material.opacity = on * 0.85;
      });

      // ── and this is what they get ──
      people.forEach(({ p, huh }, i) => {
        const come = (again ? 1 : seg(t, 2.3 + i * 0.25, 3.3 + i * 0.25)) * seg(e, 0.2 + i * 0.1, 1.0 + i * 0.1);
        grow(p, come * (1 - seg(out, i * 0.12, 0.76 + i * 0.12)));
        const eyes = i ? -1 : 1;
        // At the head, not the bubble: they don't know there is one. Then at each other.
        const [side, dip] = jumps(beat, [[0, [0.1 * eyes, 0]], [3.9 + i * 0.2, [0.1 * eyes, -0.25]], [6.3 + i * 0.35, [[0.35, -0.9, 0.7][i], 0]], [8.4 + i * 0.2, [0.1 * eyes, 0]]], { pace: 6 });
        p.look(there * side, there * dip).lean(0.1 + there * 0.25 * span(beat, 2.2, 3.2, 4.2, 5)).bob(clock, i);
        const pop = there * seg(beat, 3.9 + i * 0.28, 4.35 + i * 0.28, ease.out) * (1 - seg(beat, 9.4 + i * 0.15, 9.7 + i * 0.15)) * (1 - clamp(out * 3));
        grow(huh, pop, 0.36);
        huh.position.y = [2.12, 2.0, 2.42][i] + 0.03 * Math.sin(clock * 1.4 + i * 2);
        huh.rotation.z = 0.05 * Math.sin(clock * 1.1 + i);
      });
    },
  };
}
