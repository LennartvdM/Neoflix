/**
 * Beside you: "If only they could read your mind. They can't. Not yet."
 *
 * JOURNEY. The mask off, round the table, and on through the building, with the thought still
 * over their head, as sharp as ever: this has to be told. It swings along
 * behind them, and goes on a little when they stop.
 * PLACE, in seconds after arriving. They tell it. (The owner, 2026-12-22: "Or
 * the thought is sharp but when he tries to vocalize it's blurred".)
 * 0 to 5. A deep breath, and out of the mouth comes a small white cloud with
 * the very same picture in it. They take it in both hands and throw it over;
 * and on its way it goes out of focus. One for each of the three, who catch it.
 * 5 to 9.6. Is it clear? The pale one turns theirs upside down, and back. The
 * second holds it far off, and very near. The third looks whether the
 * neighbour's is any better. Then three heads, to one side. They put it up
 * over their heads: this is what they have.
 * 9.6 to 15.4. It was so clear. There it is! They will just take it down and
 * give it to them. They jump, and it jumps. They jump higher. On their toes,
 * with one hand: it stays just out of reach, for it is in their head. They
 * look at us.
 */
import * as THREE from 'three';
import { ease, grow, mix, seg, span, v3 } from '../kit.js';
import { grasp, hold, poses } from '../acting.js';
import { SCREEN_DEEP } from '../hero.js';
import { jumps, steps } from '../handheld.js';
import { BESIDE, company } from '../company.js';
import { thinker } from '../thinker.js';
import { EASY, from, since, springs, stretched, toward } from './troupe.js';

const JOURNEY = 4.6;
const DONE = 15.6;
const LOOP = 13;
/** Where what they hear ends up, and how large it is there; and how large in somebody's hands. */
const HEARD = [[-2.5, 2.3, 1.0], [2.0, 2.02, 1.35], [3.3, 2.32, 0.3]];
const SMALL = 0.36;
const [SAID, HELD] = [0.22, 0.29];
const EDGE = 1.72; // from the middle of such a cloud to where a hand has it, at size 1
/** Out of the mouth, thrown, caught, and up over the head. */
const GOES = [[0.75, 1.5, 2.3, 9.0], [2.62, 3.25, 4.02, 9.18], [3.78, 4.38, 5.2, 9.34]];
/** Where the one in the middle stands; `offer` and `rounds` begin from there. */
export const MIDDLE = { x: 0, z: 0.3, bx: 0.1, by: 2.92, bz: -0.5, bubble: 0.8 };

const { out: quick, in: falls } = ease;
const line = (k) => k;
const body = poses([
  [0, { y: 0, turn: 0, look: 0, down: 0.05, tall: 1, lean: 0, roll: 0 }],
  // To the first: a deep breath …
  [0.3, { turn: -0.55, look: -0.35, tall: 0.95 }], [0.7, { tall: 1.13, lean: -0.5, down: -0.25 }, quick], [0.98, { tall: 0.94, lean: 0.4, down: 0.1 }],
  // … they take it, and there it goes.
  [1.3, { turn: -0.1, tall: 0.86, lean: 0.2, look: -0.75 }], [1.52, { turn: -1.0, look: -0.15, tall: 1.12, lean: 0.75, down: 0 }, quick], [2.1, { tall: 1, lean: 0.25 }], [2.2, { turn: -0.95, look: -0.2 }],
  [2.45, { turn: 0.6, look: 0.4, tall: 0.96, lean: 0 }], [2.6, { tall: 1.12, lean: -0.4, down: -0.2 }, quick], [2.82, { tall: 0.94, lean: 0.4, down: 0.1 }],
  [3.05, { turn: 0.15, tall: 0.84, lean: 0.2, look: 0.7 }], [3.27, { turn: 1.05, look: 0.1, tall: 1.13, lean: 0.75, down: 0 }, quick],
  // The last is furthest: with a hop.
  [3.62, { tall: 1, lean: 0, turn: 0.85, look: 0.4 }], [3.76, { tall: 1.12, lean: -0.4, down: -0.2 }, quick], [3.96, { tall: 0.93, lean: 0.4, down: 0.1 }], [4.12, { y: 0 }],
  [4.18, { turn: 0.3, tall: 0.76, lean: 0.1, look: 0.7 }], [4.4, { turn: 1.3, look: 0.1, y: 0.24, tall: 1.18, lean: 0.5, down: -0.2 }, quick], [4.58, { y: 0, tall: 1.06 }, falls], [4.67, { tall: 0.82, down: 0 }, quick], [4.95, { tall: 1.03, lean: 0.1 }],
  // Well?
  [5.25, { turn: -0.55, look: -0.45, lean: 0.45, tall: 1.02 }], [6.5, { turn: -0.55, look: -0.45, lean: 0.4 }], [6.85, { turn: 0.55, look: 0.45, lean: 0.45 }], [8.2, { turn: 0.55, look: 0.45, lean: 0.35 }], [8.6, { turn: 0, look: 0, lean: 0.1, tall: 1 }],
  [9.3, { tall: 1, lean: 0, down: 0.05 }],
  // But there it is.
  [9.75, { down: -0.85, tall: 1.05, lean: -0.15 }], [10.15, { down: -0.85, tall: 1.05 }],
  [10.42, { tall: 0.8, lean: 0.15, down: -0.6 }], [10.64, { y: 0.34, tall: 1.18, lean: -0.05, down: -1 }, quick], [10.72, { y: 0.34, tall: 1.16 }], [10.92, { y: 0, tall: 1.06 }, falls], [11.0, { tall: 0.8, down: -0.5 }, quick],
  [11.24, { tall: 0.72, lean: 0.2, down: -0.6 }], [11.5, { y: 0.52, tall: 1.22, lean: -0.05, down: -1.05 }, quick], [11.61, { y: 0.52, tall: 1.18 }], [11.87, { y: 0, tall: 1.08 }, falls], [11.95, { tall: 0.74, down: -0.4 }, quick], [12.2, { tall: 1.03, roll: 0 }],
  // On their toes; just … not.
  [12.6, { tall: 1.2, y: 0.09, roll: 0.09, down: -1 }], [13.1, { tall: 1.23, y: 0.11, roll: 0.13 }],
  [13.4, { tall: 0.86, y: 0, roll: 0, lean: 0.5, down: 0.7 }], [13.95, { tall: 0.9, lean: 0.45, down: 0.8 }],
  // They look at us.
  [14.35, { tall: 1, lean: 0, down: 0 }], [14.55, { tall: 1.06, roll: -0.05 }, quick], [15.0, { tall: 1.06, roll: -0.05 }], [15.4, { tall: 1, roll: 0, down: 0.05 }],
]);
const all = { turn: 0, dx: 0, tall: 1, lean: 0.1, roll: 0, tilt: 0, far: 0.62, high: 0.84, round: 0 };
/** What each does with it: `far` how far off they hold it, `round` how far they have turned it. */
const gets = [
  poses([
    [1.5, all], [1.9, { tall: 0.94, lean: 0.25 }], [2.2, { tall: 1.05, lean: 0.35 }], [2.38, { tall: 0.9, lean: -0.5, dx: -0.07, far: 0.5 }, quick], [2.75, { tall: 1.02, lean: 0.15, dx: 0, far: 0.62 }], [2.95, { tall: 1 }],
    [3.3, { tilt: 0 }], [3.6, { tilt: 0.3 }], [4.7, { tilt: 0.3 }], [5.0, { tilt: 0, lean: 0.15 }],
    // The other way up?
    [5.2, { round: 0, tall: 0.95 }], [5.62, { round: Math.PI, tall: 1.05, tilt: -0.32 }], [6.15, { round: Math.PI, tilt: -0.32, tall: 1 }], [6.3, { tilt: 0.32 }], [6.5, { round: Math.PI, tilt: 0.32 }], [6.95, { round: Math.PI * 2, tilt: 0 }],
  ]),
  poses([
    [3.2, all], [3.6, { tall: 0.94, lean: 0.25 }], [3.9, { tall: 1.06, lean: 0.35 }], [4.1, { tall: 0.88, lean: -0.55, dx: 0.07, far: 0.5 }, quick], [4.5, { tall: 1.02, lean: 0.15, dx: 0, far: 0.62 }], [4.7, { tall: 1 }],
    // Far off. Very near.
    [6.7, { far: 0.62, lean: 0.15, high: 0.84 }], [7.05, { far: 0.98, lean: -0.65, high: 1.0, tall: 1.06 }], [7.45, { far: 0.98, lean: -0.65, tall: 1.06 }], [7.8, { far: 0.5, lean: 0.5, high: 0.98, tall: 0.94 }], [8.15, { far: 0.5, lean: 0.55, tall: 0.94 }], [8.45, { far: 0.62, lean: 0.1, high: 0.84, tall: 1 }],
  ]),
  poses([
    [4.4, all], [4.8, { tall: 0.94, lean: 0.2 }], [5.08, { tall: 1.12, lean: 0.25, high: 1.1 }], [5.3, { tall: 0.86, lean: -0.5, far: 0.5, high: 0.84 }, quick], [5.7, { tall: 1.02, lean: 0.15, far: 0.62 }], [5.9, { tall: 1 }],
    // Is theirs any better?
    [7.3, { turn: 0, dx: 0, lean: 0.1 }], [7.7, { turn: 0.35, dx: -0.16, lean: 0.75, tall: 1.08 }], [8.3, { turn: 0.35, dx: -0.16, lean: 0.75, tall: 1.08 }], [8.6, { turn: 0, dx: 0, lean: 0.1, tall: 1 }],
  ]),
];

export default function beside({ scene }) {
  const group = new THREE.Group();
  const who = thinker(scene);
  const lens = who.lens('beside');
  const them = stretched(company(scene));
  const [mouth, held, there3, over, spot] = Array.from({ length: 5 }, () => v3());
  let had = false;

  /** Where cloud `i` is at second `b`, how large, how far out of focus; `k` of the way over. */
  const cloud = (i, b, doc, one, o) => {
    const [says, throws, caught, up] = GOES[i];
    const small = seg(b, says, says + 0.36, quick);
    from(doc, [Math.sin(doc.look) * 0.36, 1.1, Math.cos(doc.look) * 0.38], mouth);
    from(doc, [0, 0.94, 0.56], held);
    mouth.lerp(held, seg(b, says + 0.12, says + 0.46));
    const k = seg(b, throws, caught, line);
    from(one, [0, one.high, one.far], there3);
    const [hx, hy, hz] = HEARD[i];
    const lifts = seg(b, up, up + 0.55);
    o.position.lerpVectors(mouth, there3, k);
    o.position.y += (0.55 + 0.12 * i) * Math.sin(Math.PI * k);
    o.position.lerp(over.set(hx, hy + 0.03 * Math.sin(b * 1.3 + i * 2), hz), lifts);
    return { size: mix(SAID * small, mix(HELD, SMALL, lifts), k), k, lifts, round: one.round + (k > 0 && k < 1 ? 0.35 * Math.sin(Math.PI * 2 * k) * (i ? -1 : 1) : 0) };
  };

  return {
    group,
    lens,
    waits: 0.4, // until they are round the table
    arrive: 3,
    journey: JOURNEY,
    still: JOURNEY + 10.1,
    update({ t, entered: e, out, left, clock, hero, cam }) {
      Object.assign(hero, { deep: SCREEN_DEEP, box: 0, doing: 0, hands: 0, glass: 0, light: 0, s: 1, y: 1.4 });
      Object.assign(cam, { x: 0.5 * seg(t, 0.5, 6), y: 2.2, z: 10.6, tx: 0.2, ty: 1.62, tz: 0 });
      const again = t - e > 0.5;
      const now = t - JOURNEY + (again ? DONE : 0);
      const rest = now > DONE;
      const beat = Math.max(now - DONE, 0) % LOOP;

      // ── they walk there, thinking; and there they tell it ──
      const walk = steps(t, 0.7, 3.4, { every: 0.42 });
      const strides = again ? 0 : seg(t, 0.55, 1.0) * (1 - seg(t, 3.0, 3.6));
      const stops = again ? 0 : span(t, 3.1, 3.4, 3.5, 3.85);
      const settles = again ? 0 : span(t, 3.5, 3.75, 3.8, 4.15);
      const doc = { x: MIDDLE.x, z: MIDDLE.z, ...body(now) };
      if (now < 0) {
        // Away from the table, round the front of it.
        const round = again ? 0 : span(t, 0, 0.3, 0.95, 1.9);
        doc.z += 1.45 * round;
        doc.x -= 0.5 * (again ? 0 : span(t, 0, 0.1, 0.35, 0.9));
        const off = span(t, 0.1, 0.35, 0.5, 0.75);
        Object.assign(doc, {
          y: Math.max(walk.y, -0.2) * 0.09 * strides, roll: walk.roll * 0.04 * strides, turn: 1.45 * strides,
          tall: 1 + 0.05 * strides * walk.y + 0.07 * off + 0.06 * stops - 0.13 * settles, lean: 0.16 * strides - 0.3 * off - 0.65 * stops + 0.3 * settles,
          down: 0.05 - 0.3 * off,
        });
      } else if (rest) {
        const [look, down] = jumps(beat, [[0, [0, 0.05]], [2.0, [-0.75, 0.05]], [4.6, [0.75, 0.05]], [7.2, [0.1, -0.9]], [9.4, [0, 0.45]], [11.2, [0, 0.05]]], { pace: 5 });
        const sighs = span(beat, 9.3, 9.9, 10.5, 11.4);
        Object.assign(doc, { look, down, tall: 1 - 0.05 * sighs, lean: 0.3 * sighs });
      }
      if (!left) who.take(group, since(e, clock), again ? undefined : 0.45);
      const takes = who.holds(group);

      // ── what comes out, who gets it ──
      if (!left && !them.holds(group)) had = them.take(group, since(e, clock));
      const mine = them.holds(group); // else the next scene has them
      const hands = { l: EASY.l, r: EASY.r };
      const wave = 0.05 * Math.sin(now * 9);
      if (now > 0 && !rest) {
        const both = (x) => hold(x < 0 ? EASY.l : EASY.r, [
          [span(now, 0.3, 0.6, 0.75, 0.95), [x * 0.2, 0.82, 0.32]],
          [span(now, 2.35, 2.55, 2.64, 2.8), [x * 0.2, 0.82, 0.32]],
          [span(now, 3.55, 3.72, 3.8, 3.95), [x * 0.2, 0.82, 0.32]],
          // Well?
          [span(now, 5.0, 5.4, 8.2, 8.7), [x * 0.46, 0.78 + (x < 0 ? wave : -wave) * span(now, 5.4, 5.7, 7.9, 8.2), 0.4]],
          [span(now, 9.8, 10.1, 10.2, 10.36), [x * 0.3, 1.05, 0.32]],
          [Math.max(span(now, 10.34, 10.44, 10.46, 10.58), span(now, 11.1, 11.24, 11.28, 11.42)), [x * 0.44, 0.42, -0.34]],
          [Math.max(span(now, 10.46, 10.62, 10.76, 10.98), span(now, 11.3, 11.48, 11.66, 11.94)), [x * 0.24, 1.66, 0.05]],
          [span(now, 12.2, 12.55, 13.12, 13.38), x > 0 ? [0.14 + 0.05 * Math.sin(now * 13), 1.74, 0.04] : [-0.46, 0.5, -0.12]],
          [span(now, 13.2, 13.5, 14.0, 14.4), [x * 0.36, 0.42, 0.24]],
          [span(now, 14.3, 14.55, 15.0, 15.4), [x * 0.58, 0.86, 0.26]],
        ]);
        [hands.l, hands.r] = [both(-1), both(1)];
      }
      const heads = rest ? 0 : -(doc.y * 1.1 + 0.9 * Math.max(doc.tall - 1, 0)); // they follow who jumps
      if (mine) them.heard.forEach((heard, i) => {
        const base = BESIDE[i];
        const act = gets[i](now);
        const grown = had ? { size: 1, tall: 1 } : again ? { size: seg(e, 0.2 + i * 0.1, 1.0 + i * 0.1), tall: 1 } : springs(seg(t, 2.3 + i * 0.22, 3.3 + i * 0.22, line));
        const one = { ...base, ...act, x: base.x + act.dx, turn: base.turn + act.turn, tall: act.tall * grown.tall };
        const c = cloud(i, now, doc, one, heard);
        const [says, throws, caught, up] = GOES[i];
        // Seen, from where they stand: who speaks, what comes, what it is, the others, and that jumping.
        const eyes = toward(one, MIDDLE.x, MIDDLE.z);
        const comes = toward(one, heard.position.x, heard.position.z);
        const next = [0.35, 0.95, -0.75][i];
        const [side, dip] = rest
          ? jumps((beat + i * 0.4) % LOOP, [[0, [eyes, 0]], [3.2, [eyes * 0.6, -0.85]], [5.4, [next, 0]], [8.2, [eyes, 0]]], { pace: 5 })
          : jumps(now, [[-9, [eyes, 0]], [throws + 0.1, [comes, -0.25]], [caught - 0.05, [0, 0.5]], ...(i === 1 ? [[7.0, [0, 0.15]], [7.75, [0, 0.4]]] : []), ...(i === 2 ? [[7.65, [-0.1, 0.35]], [8.35, [0, 0.55]]] : []), [8.62 + i * 0.05, [eyes, 0]], [up + 0.1, [0.1, -0.8]], [up + 0.75, [eyes, 0]]], { pace: 9, loose: 0.7 });
        const tilts = rest ? 0.2 * [1, -1, 1][i] * span(beat, 3.6 + i * 0.3, 4.2 + i * 0.3, 7.4, 8.0) : 0.3 * span(now, 8.7, 8.86, 9.02, 9.22);
        // Their hands: up for it, on it, and with it over their heads.
        const w = EDGE * c.size * 0.97;
        const has = now > 0 && !rest ? span(now, caught - 0.12, caught, up + 0.5, up + 0.85) : 0;
        const [cos, sin] = [Math.cos(act.round) * w, Math.sin(act.round) * w];
        const { x, y, z } = heard.position;
        const grip = (s) => hold(s < 0 ? EASY.l : EASY.r, [
          [now > 0 && !rest ? span(now, throws + 0.15, caught - 0.2, caught, caught + 0.1) : 0, [s * 0.4, 1.2, 0.5]],
          // (Whoever looks to the left has their left hand on the side towards us.)
          [has, grasp(one, [x + s * cos, y + s * sin, z])],
        ]);
        them.put(i, {
          ...one, size: grown.size * (1 - seg(out, i * 0.12, 0.76 + i * 0.12)),
          look: side, down: dip + (now > 10.2 ? 1.0 * heads : 0), tilt: act.tilt + tilts, l: grip(-1), r: grip(1),
        }, clock);

        // Out of the mouth, thrown, and on the way it loses its edges.
        const shows = again ? seg(e, 0.45, 1.1) /* (once there is a picture in it) */ : now > says ? 1 : 0;
        grow(heard, shows * (1 - Math.min(out * 3, 1)), c.size);
        const lands = span(now, caught - 0.02, caught + 0.08, caught + 0.1, caught + 0.4);
        const flies = c.k > 0 && c.k < 1 ? Math.sin(Math.PI * c.k) : 0;
        const pops = span(now, says, says + 0.12, says + 0.18, says + 0.42);
        heard.scale.x *= 1 - 0.14 * lands + 0.1 * flies - 0.35 * pops;
        heard.scale.y *= 1 + 0.12 * lands - 0.08 * flies + 0.25 * pops;
        heard.rotation.z = c.round;
        heard.children.slice(2).forEach((dot) => (dot.visible = c.lifts > 0.6)); // it is a thought once it is over a head
        heard.blur(0.72 * seg(c.k, 0.12, 0.75));

        // The one who says it has it in their hands until it goes.
        if (now > 0 && !rest) {
          const on = span(now, says + 0.22, says + 0.42, throws, throws + 0.12);
          const lets = seg(now, throws, throws + 0.12) * (1 - seg(now, throws + 0.3, throws + 0.6));
          const wide = EDGE * SAID * 0.97;
          for (const [f, s] of [['l', -1], ['r', 1]]) hands[f] = hold(hands[f], [[lets, [s * 0.3, 1.1, 0.62]], [on * (1 - lets), grasp(doc, spot.set(x + s * wide, y, z).toArray())]]);
        }
      });

      if (!takes) {
        lens.on = false;
        return;
      }
      const gone = 1 - seg(out, 0, 0.7);
      if (now < 0) {
        const swing = walk.x * 0.24 * strides;
        // The mask: down, and off.
        const pulls = again ? 0 : span(t, 0.02, 0.22, 0.52, 0.8);
        hands.l = hold([-0.4, 0.55, 0.12 + swing], [[stops, [-0.6, 0.72, 0.05]]]);
        hands.r = hold([0.4, 0.55, 0.12 - swing], [[stops, [0.6, 0.72, 0.05]], [pulls, [0.1, mix(1.12, 0.8, seg(t, 0.28, 0.55)), 0.4]]]);
      }
      // The thought comes after them: later than they do, and then a little further.
      const late = now > 0.1 && !rest ? body(now - 0.09) : doc;
      const drags = again ? 0 : jumps(t, [[0, 0], [0.8, -0.34], [3.25, 0.2], [3.7, 0]], { pace: 6, loose: 0.45 });
      const rises = 1.9 * Math.max((late.tall ?? 1) - 1, 0) * seg(now, 10, 10.4) + (late.y - doc.y);
      lens.on = who.put({
        ...doc, size: gone, mask: again ? 0 : 1 - seg(t, 0.28, 0.6),
        lx: hands.l[0], ly: hands.l[1], lz: hands.l[2], rx: hands.r[0], ry: hands.r[1], rz: hands.r[2],
        bx: MIDDLE.bx + drags, by: MIDDLE.by + rises, bz: MIDDLE.bz, bubble: MIDDLE.bubble * gone,
      }, clock);
    },
  };
}
