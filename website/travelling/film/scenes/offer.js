/**
 * An idea: "The next best thing is simple. 'Would you wear this?'"
 *
 * (The owner, 2026-12-22: "the story needs one beat where he puts it on his
 * head. That's the most important step"; and: "it shouldn't be found, the
 * character that can't see the operation at the start is the one who offers
 * it".)
 *
 * JOURNEY. Nobody goes anywhere. What the three had heard, out of focus,
 * dissolves. The one who is good at it lets their head hang. And over the
 * student comes a thought of their own, small and quite sharp: a camera.
 * It drops out of it into their hands, and they bring it.
 * PLACE. They hold it out. The other looks at it, at them, takes it, and
 * lifts it onto their own head; both hands press it on, all of the thought
 * goes in behind it, and its light goes on. The student steps back, gets up
 * on their toes, and looks straight into it. The others come and look too.
 * Behind them someone does the same: a doctor in Leiden, in the film's own
 * footage (broll.js).
 */
import * as THREE from 'three';
import { HEAD, clamp, ease, grow, mix, seg, span, v3 } from '../kit.js';
import { broll } from '../broll.js';
import { BESIDE, company } from '../company.js';
import { SCREEN_DEEP } from '../hero.js';
import { jumps, steps } from '../handheld.js';
import { BROW, headset, notion, reach, thinker } from '../thinker.js';
import { MIDDLE } from './beside.js';

const JOURNEY = 4.4;
const LOOP = 12;
/** In seconds from the place: they take it, it goes up, it is on, its light. */
const [TAKES, UP, ON, LIT] = [1.3, 1.8, 3.1, 3.7];
const DONE = 7;
/** Where the student brings it to, and where it is held out. */
const BEFORE = { x: -1.12, z: 0.62, turn: 1.75 };
const OUT = v3(-0.52, 0.98, 0.66);
/** The footage: over the shoulders of who stands before it. */
const REAL = { x: 2.4, y: 2.85, z: -2.6 };
const BIG = 1.7; // it is small, and it is what this is about
const FACING = -0.8; // the other, to the student
const CLOUD = { x: -2.1, y: 2.5, z: 1.0, s: 0.42 };

export default function offer({ scene }) {
  const group = new THREE.Group();
  const who = thinker(scene);
  const lens = who.lens('offer');
  const them = company(scene);
  const real = broll('glasses', { h: 6 });
  real.position.set(REAL.x, REAL.y, REAL.z);
  // The idea, and the thing.
  const mark = headset();
  mark.scale.setScalar(2.1);
  mark.rotation.set(0.15, 0.5, 0);
  const idea = notion(mark);
  mark.position.set(-0.1, -0.2, 0.15);
  const camera = headset();
  group.add(real, idea, camera);
  const held = v3();
  const brow = v3();
  const q = new THREE.Quaternion();
  const turned = new THREE.Quaternion();
  const e3 = new THREE.Euler();
  let had = false;

  return {
    group,
    lens,
    journey: JOURNEY,
    arrive: 1,
    still: JOURNEY + 2.4,
    update({ t, entered: e, out, left, clock, hero, cam, away }) {
      Object.assign(hero, { deep: SCREEN_DEEP, box: 0, doing: 0, hands: 0, glass: 0, light: 0, s: 1, y: 1.4 });
      Object.assign(cam, { x: 0.5 - 0.6 * seg(t, 0.5, 4.5), y: 2.1, z: 10.2, tx: 0.2, ty: 1.62, tz: 0 });
      const again = t - e > 0.5;
      const now = t - JOURNEY + (again ? DONE : 0);
      const there = left ? 0 : away;
      const beat = Math.max(now - DONE, 0) % LOOP;
      const gone = 1 - seg(out, 0, 0.7);

      if (!left) {
        if (!them.holds(group)) had = them.take(group, clock);
        who.take(group, clock);
      }
      real.show(0.92 * (again ? seg(e, 0.8, 2) : seg(t, 2.6, 4.2)) * (1 - clamp(out * 2)), clamp(now + 1.1, 0, 7.5));
      real.position.x = REAL.x + there;

      // ── the idea ──
      const has = again ? 0 : seg(t, 1.0, 1.6, ease.land);
      const drops = again ? 1 : seg(t, 2.2, 2.6, ease.in);
      idea.position.set(CLOUD.x, CLOUD.y + 0.03 * Math.sin(clock * 1.4), CLOUD.z);
      grow(idea, has * (1 - seg(t, 2.3, 2.75)) * (1 - clamp(out * 3)), CLOUD.s);
      mark.visible = drops < 0.02;

      // ── the student brings it ──
      const goes = again ? 1 : seg(t, 2.7, 4.2, ease.sine);
      const back = again ? 1 : seg(now, 3.3, 4.2);
      const [sx, sz] = [mix(BESIDE[0].x, BEFORE.x, goes) - 0.5 * back, mix(BESIDE[0].z, BEFORE.z, goes) + 0.3 * back];
      const walk = steps(t, 2.7, 4.1, { every: 0.36 });
      const on = again ? 0 : span(t, 2.7, 2.9, 3.9, 4.2);
      const toes = Math.max(again ? 0 : span(now, 4.6, 5.0, 6.4, 6.9), span(beat, 5, 5.4, 7.2, 7.7));
      const turn = mix(BESIDE[0].turn, BEFORE.turn, Math.max(goes, 0));
      const hands = again ? 0 : seg(t, 2.1, 2.5) * (1 - seg(now, TAKES + 0.25, TAKES + 0.8));
      // Before them, until they are there; and then held out.
      const far = seg(t, 3.7, 4.3);
      held.set(sx + Math.sin(turn) * 0.42, 0.86 + 0.03 * walk.y * on, sz + Math.cos(turn) * 0.42).lerp(OUT, far);
      const at = reach({ x: sx, z: sz, turn }, [held.x, held.y, held.z]);
      const looks = again ? 0 : jumps(t, [[0, 0], [1.0, -1.1], [2.2, 0.9], [3.0, 0.2]], { pace: 7 });
      const size = had ? 1 : seg(e, 0.2, 1);
      const shown = (i) => size * (1 - seg(out, i * 0.12, 0.76 + i * 0.12));
      if (them.holds(group)) {
        them.put(0, {
          size: shown(0), x: sx + there, z: sz, turn, y: 0.05 * Math.abs(walk.y) * on + 0.16 * toes, lean: 0.1 + 0.12 * far * (1 - back) + 0.2 * toes,
          look: 0.05, down: mix(looks, -0.15, Math.max(seg(now, 0, 0.5), again ? 1 : 0)), roll: 0.05 * walk.roll * on,
          lx: mix(-0.4, at[0] - 0.15, hands), ly: mix(0.55, at[1] - 0.02, hands), lz: mix(0.12, at[2] - 0.05, hands),
          rx: mix(0.4, at[0] + 0.15, hands), ry: mix(0.55, at[1] - 0.02, hands), rz: mix(0.12, at[2] - 0.05, hands),
        }, clock);
        // The other two look at the one with the idea; and then right into it.
        [1, 2].forEach((i) => {
          const near = again ? 1 : seg(now, 4.4 + i * 0.3, 5.4 + i * 0.3);
          const b = BESIDE[i];
          them.put(i, {
            size: shown(i), x: b.x - 0.35 * near + there, turn: b.turn - 0.3 * near, lean: 0.1 + 0.3 * near,
            look: jumps(now, [[-9, 0], [-3 + i * 0.3, -0.35], [LIT + 0.3, 0]], { pace: 6 }) + 0.1 * Math.sin(clock * 0.6 + i), down: 0,
            roll: 0.1 * (i - 1.5) * 2 * near * Math.sin(clock * 0.7),
          }, clock);
        });
        // What they had heard goes.
        them.heard.forEach((o) => {
          const { x } = o.scale;
          if (o.visible) grow(o, e > 0.75 ? 0 : x * (1 - seg(e, 0.1, 0.75)));
        });
      }

      // ── and the other puts it on ──
      if (!who.holds(group)) {
        camera.visible = false;
        lens.on = false;
        return;
      }
      const hangs = again ? 0 : seg(t, 0.3, 1.1) * (1 - seg(t, 3.3, 3.8));
      const faces = again ? 0 : seg(t, 3.3, 4.0) * (1 - seg(now, UP, UP + 0.9));
      const takes = again ? 0 : seg(now, 0.8, TAKES) * (1 - seg(now, LIT + 0.2, LIT + 0.9));
      const up = again ? 1 : seg(now, UP, ON, ease.io);
      const press = again ? 0 : span(now, ON + 0.15, ON + 0.35, ON + 0.45, LIT);
      const own = FACING * faces;
      const nods = again ? 0 : span(now, 0.55, 0.7, 0.75, 1.0);
      const [side, dip] = again || now > LIT + 0.6
        ? jumps(beat, [[0, [0, 0]], [2, [-0.75, 0]], [5.5, [0.75, 0]], [8.5, [0, 0]]], { pace: 5 })
        : [faces * -0.35, 0.75 * hangs + 0.35 * faces * (1 - up) + 0.35 * nods + 0.12 * press];
      const into = again ? 0 : 1 - seg(now, ON + 0.2, LIT, ease.in); // what was in their head goes where it can be seen
      const lit = again ? 1 : seg(now, LIT, LIT + 0.15);
      const pose = { ...MIDDLE, x: MIDDLE.x + there, size: gone, turn: own, look: side, down: dip, lean: 0.12 * hangs + 0.12 * faces * (1 - up), cam: up > 0.999 ? 1 : 0, lit, bx: MIDDLE.bx * into, by: mix(HEAD.y + 0.2, MIDDLE.by, into), bz: mix(0.3, MIDDLE.bz, into), bubble: MIDDLE.bubble * into * gone };
      // Where it is: in the student's hands, in theirs, on their head.
      const head = who.one.parts.head;
      e3.set(head.rotation.x, own + side, 0, 'YXZ');
      turned.setFromEuler(e3);
      brow.set(0, BROW.y, BROW.z).applyQuaternion(turned).add(brow2.set(Math.sin(side) * 0.05, HEAD.y - dip * 0.04, Math.cos(side) * 0.03 + dip * 0.09).applyAxisAngle(UPWARD, own));
      brow.x += MIDDLE.x;
      brow.z += MIDDLE.z;
      if (up > 0) {
        held.lerpVectors(OUT, brow, up);
        held.y += 0.28 * Math.sin(Math.PI * up);
        held.z += 0.35 * Math.sin(Math.PI * up);
      }
      if (!again && drops < 1) held.lerpVectors(brow2.set(CLOUD.x, CLOUD.y, CLOUD.z + 0.1), held, drops);
      const grip = reach({ x: MIDDLE.x, z: MIDDLE.z, turn: own }, [held.x, held.y, held.z]);
      const wide = mix(0.17, 0.3, up);
      for (const [f, s] of [['l', -1], ['r', 1]]) {
        pose[`${f}x`] = mix(0.4 * s, grip[0] + wide * s, takes);
        pose[`${f}y`] = mix(0.55, grip[1] + 0.02, takes);
        pose[`${f}z`] = mix(0.12, grip[2] - 0.16 * up - 0.05 * press, takes);
      }
      lens.on = who.put(pose, clock);

      camera.visible = !again && !left && drops > 0.02 && up <= 0.999;
      if (!camera.visible) return;
      const s = mix(BIG, 1, seg(up, 0.5, 1)) * mix(0.6, 1, drops);
      // It faces whoever is to wear it the right way round: away from them.
      q.setFromEuler(e3.set(0.1, mix(0.9, own * 0.4, takes), 0, 'YXZ')).slerp(turned, seg(up, 0.2, 1));
      camera.quaternion.copy(q);
      camera.scale.setScalar(s);
      camera.position.copy(held).sub(brow2.set(0, BROW.y, BROW.z).multiplyScalar(s).applyQuaternion(q));
      camera.lit(lit);
    },
  };
}
const brow2 = v3();
const UPWARD = v3(0, 1, 0);
