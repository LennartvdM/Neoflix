/**
 * Beside you: "If only they could read your mind. They can't. Not yet."
 *
 * JOURNEY. They walk on through the building with the thought still over
 * their head, as sharp as ever. Three who work with them are waiting.
 * PLACE. They tell them. (The owner, 2026-12-22: "Or the thought is sharp
 * but when he tries to vocalize it's blurred".) Hands go along with the
 * words, and out of the mouth comes a small white cloud with the very same
 * picture in it; and on its way over it goes out of focus. That is what the
 * three have over their heads then. They tilt theirs, look at each other.
 * The one in the middle looks up at the real one: it was so clear. And
 * then tries again.
 */
import * as THREE from 'three';
import { HEAD, ROLE, clamp, ease, grow, mix, person, seg, span } from '../kit.js';
import { SCREEN_DEEP } from '../hero.js';
import { jumps, steps } from '../handheld.js';
import { thinker } from '../thinker.js';

/** Student, colleague, resident: where they stand, turned a little to us. `onfilm` knows them by their colours. */
export const BESIDE = [
  { x: -2.45, z: 1.0, turn: 1.15, tone: ROLE.other },
  { x: 1.95, z: 1.35, turn: -0.95, tone: ROLE.nurse },
  { x: 3.15, z: 0.3, turn: -1.05, tone: ROLE.doctor },
];
const JOURNEY = 4.6;
const LOOP = 13;
/** Where what they hear ends up, how large it is there, and when it is said. */
const HEARD = [[-2.5, 2.3, 1.0], [2.0, 2.02, 1.35], [3.3, 2.32, 0.3]];
const SMALL = 0.36;
const SAID = [0.8, 2.3, 3.0];
/** Where the one in the middle stands; `onfilm` begins from there. */
export const MIDDLE = { x: 0, z: 0.3, bx: 0.1, by: 2.92, bz: -0.5, bubble: 0.8 };

export default function beside({ scene }) {
  const group = new THREE.Group();
  const who = thinker(scene);
  const lens = who.lens('beside');
  const people = BESIDE.map(({ x, z, turn, tone }, i) => {
    const p = person({ tone });
    p.position.set(x, 0, z);
    p.rotation.y = turn;
    const heard = who.same();
    group.add(p, heard);
    return { p, heard };
  });
  return {
    group,
    lens,
    journey: JOURNEY,
    still: JOURNEY + 5.4,
    update({ t, entered: e, out, left, clock, hero, cam }) {
      Object.assign(hero, { deep: SCREEN_DEEP, box: 0, doing: 0, hands: 0, glass: 0, light: 0, s: 1, y: 1.4 });
      Object.assign(cam, { x: 0.5 * seg(t, 0.5, 6), y: 2.2, z: 10.6, tx: 0.2, ty: 1.62, tz: 0 });
      const again = t - e > 0.5;
      const there = t > JOURNEY ? 1 : 0;
      const beat = Math.max(t - JOURNEY, 0) % LOOP;

      // ── they walk there, thinking ──
      const walk = steps(t, 0.5, 3.4, { every: 0.42 });
      const strides = again ? 0 : seg(t, 0.4, 0.9) * (1 - seg(t, 3.0, 3.6));
      const tells = there * Math.max(span(beat, 0.5, 0.9, 1.7, 2.1), span(beat, 2.1, 2.5, 4.0, 4.6));
      const sighs = there * span(beat, 8.9, 9.4, 10.2, 11.2);
      const [look, down] = jumps(beat, [[0, [0, 0.05]], [0.5, [-0.95, 0.05]], [2.0, [0.9, 0.05]], [4.7, [-0.8, 0.1]], [5.9, [0.85, 0.1]], [7.0, [0.1, -1.0]], [8.9, [0, 0.9]], [11.0, [0, 0]]], { pace: 6 });
      if (!left) who.take(group, clock);
      if (who.holds(group)) {
        const swing = walk.x * 0.2 * strides;
        const gone = 1 - seg(out, 0, 0.7);
        // They draw it in the air as they say it.
        const u = clock * 4.2;
        const [ax, ay] = [0.13 * Math.sin(u), 0.1 * Math.sin(u * 2 + 0.6)];
        const on = who.put({
          x: MIDDLE.x, z: MIDDLE.z, y: Math.max(walk.y, -0.2) * 0.07 * strides, roll: walk.roll * 0.035 * strides, size: gone,
          turn: 1.45 * strides, look: there * look, down: there * down, lean: 0.12 * strides + 0.2 * tells + 0.35 * sighs,
          lx: -0.4 + (0.1 + ax) * tells, ly: 0.55 + (0.33 + ay) * tells, lz: 0.12 + swing + 0.42 * tells,
          rx: 0.4 - (0.1 - ax) * tells, ry: 0.55 + (0.36 - ay) * tells, rz: 0.12 - swing + 0.42 * tells,
          bx: MIDDLE.bx - 0.3 * strides, by: MIDDLE.by, bz: MIDDLE.bz, bubble: MIDDLE.bubble * gone,
        }, clock);
        lens.on = on;
      } else lens.on = false;

      // ── and this is what comes out ──
      people.forEach(({ p, heard }, i) => {
        const come = (again ? 1 : seg(t, 2.3 + i * 0.25, 3.3 + i * 0.25)) * seg(e, 0.2 + i * 0.1, 1.0 + i * 0.1);
        grow(p, come * (1 - seg(out, i * 0.12, 0.76 + i * 0.12)));
        const eyes = i ? -1 : 1;
        const said = there * seg(beat, SAID[i], SAID[i] + 1.9, ease.sine);
        // At who speaks; at what they got; at each other.
        const [side, dip] = jumps(beat, [[0, [0.1 * eyes, 0]], [SAID[i] + 1.6, [0.05 * eyes, -0.95]], [5.6 + i * 0.3, [[0.35, -0.9, 0.7][i], 0]], [8.0 + i * 0.2, [0.1 * eyes, 0]]], { pace: 6 });
        p.look(there * side, there * dip).lean(0.1).bob(clock, i);
        p.rotation.z = there * [0.13, -0.12, 0.12][i] * span(beat, SAID[i] + 2.2, SAID[i] + 2.7, 7.6, 8.2);
        // Out of the mouth, up in a bow, and on the way it loses its edges.
        const [hx, hy, hz] = HEARD[i];
        const lets = seg(beat, 9.8 + i * 0.15, 10.4 + i * 0.15);
        const way = Math.sign(hx);
        heard.position.set(mix(MIDDLE.x + way * 0.42, hx, said), mix(HEAD.y + 0.05, hy, said) + 0.35 * Math.sin(Math.PI * said) + 0.03 * said * Math.sin(clock * 1.3 + i * 2), mix(MIDDLE.z + 0.3, hz, said));
        grow(heard, there * seg(beat, SAID[i], SAID[i] + 1.1, ease.out) * (1 - lets) * (1 - clamp(out * 3)), mix(0.16, SMALL, said));
        heard.blur(0.72 * seg(said, 0.12, 0.75));
      });
    },
  };
}
