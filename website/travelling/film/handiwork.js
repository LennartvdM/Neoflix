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
 * THEN the work. The right one leads the thread with the point of an
 * instrument, held as one holds a pen (`POSES.long`, `HELD` in hands.js); where
 * the way turns it lingers, and there the fingers do it by themselves. All of
 * it is worked out from the body: the shoulder stays where it is, the elbow
 * hangs from it (out of the picture), the forearm swings about the elbow, the
 * wrist takes up what is left (`works_`). Look at it from the side and from
 * above with scripts/hands-bench.mjs, not only from the eye. The left one
 * does one thing: it holds the loop, between thumb and forefinger, where that
 * comes to a point furthest from the other hand, and keeps still. (It drummed,
 * walked about on two fingers, counted, stroked, tucked in, put its thumb up;
 * the owner, 2026-12-23: "His left hand needs to do less and his fingers
 * shouldn't curl outward. Maybe simply carefully holding the loop he's drawing
 * is enough".)
 *
 * Nothing in here goes to and fro at a changing tempo, and nothing begins or
 * ends at once: see improv.js, and look with scripts/travelling-motion.mjs.
 *
 * Every one of the four has their own ways (`HABITS`): the same work, by
 * other hands.
 *
 *   const work = handiwork(cloth); parent.add(work.group)
 *   work.draw({ n, on, holds, clock, comes, dress, path, flesh })     `dress`: seconds into putting them on, or null; `holds`: 1 when there is a loop to hold
 *   lingers(on, much)       the round they are in, slower where they linger
 */
import * as THREE from 'three';
import { INK, clamp, clay, ease, mix, pill, seg, span, v3 } from './kit.js';
import { POSES, blend, elbow, gloved, sleeve } from './hands.js';

const TURN = Math.PI * 2;
/** Where their shoulders are, on either side of the eyes, below and a little behind; and how far each elbow is out. */
const SHOULDER = { x: 0.95, y: 1.42, z: 2.35 };
const WINGS = [0.55, 0.38];
const TIP = 0.52; // from where it is held to the point of the instrument
export const lingers = (on, much = 0.72) => on - (much / (TURN * 2)) * Math.sin(on * TURN * 2);

/** What someone does with their hands: how far it is turned onto its side (a pen lies in a hand whose palm looks at the other hand), how the wrist is bent, and how much the fingers do by themselves. */
const HABITS = [
  { rolls: 0.55, bends: -0.4, fingers: 1, tilt: -0.3 },
  { rolls: 0.5, bends: -0.3, fingers: 0.6, tilt: -0.2 },
  { rolls: 0.7, bends: -0.45, fingers: 1.2, tilt: -0.38 },
  { rolls: 0.42, bends: -0.36, fingers: 0.8, tilt: -0.25 },
];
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
  // Held at its 0: the grip under the fingers, its tail past the web of the thumb.
  const [stem, grip, end] = [pill(0.024, 1.08, clay(INK.sky, { roughness: 0.3 })), pill(0.041, 0.42, clay(INK.indigo)), pill(0.032, 0.05, clay(INK.mint))];
  grip.position.y = -0.1;
  end.position.y = TIP - 0.05;
  stem.position.y = TIP - 0.6;
  tool.add(stem, grip, end);
  group.add(left, right, tool, ...arms);

  const [bend, at, at0, next, wrist, back, shoulder, low, b] = Array.from({ length: 9 }, () => v3());
  const from = (i) => shoulder.set((i ? 1 : -1) * SHOULDER.x, SHOULDER.y, SHOULDER.z);
  /** Which way a hand points when it simply goes on from its arm: how far round, and how far down. */
  const along = (i, to) => {
    back.copy(to).sub(elbow(i ? 1 : -1, from(i), to, bend, WINGS[i]));
    return [Math.atan2(-back.x, -back.z), Math.atan2(-back.y, Math.hypot(back.x, back.z))];
  };
  const arm = (i, h) => arms[i].reach(from(i), h.wrist(wrist), h.back(back), WINGS[i]);
  /**
   * The one that works, so that the point of what it holds is at `to`. From the
   * shoulder down: where the elbow hangs, where the forearm goes from there, and
   * the hand on the end of it, bent and turned no further than a wrist can.
   */
  const works_ = (to, k, bends, turns, rolls) => {
    const { at: held, way } = right.lays(k);
    at0.copy(held).addScaledVector(way, TIP / right.scale.x);
    wrist.set(to.x + 0.35, to.y + 0.3, to.z + 0.8);
    for (let i = 0; i < 5; i += 1) {
      const [round, down] = along(1, wrist);
      right.rotation.set(-down + bends, round + turns, -rolls);
      right.position.copy(at0).multiplyScalar(-right.scale.x).applyQuaternion(right.quaternion).add(to);
      right.wrist(wrist);
    }
  };

  /** Where a loop is best held: far to the left, out of the way of who draws it; low; and where it goes across, so that thumb and forefinger can be on either side. */
  const ends = new WeakMap();
  const endOf = (path) => {
    if (!ends.has(path)) {
      const all = Array.from({ length: 120 }, (_, i) => path((i / 120) * TURN, v3()));
      const [l, r] = [Math.min(...all.map((o) => o.x)), Math.max(...all.map((o) => o.x))];
      const worst = (o, i) => (1.6 * (o.x - l)) / (r - l) + 0.7 * (1 - Math.abs(b.copy(all[(i + 1) % 120]).sub(all[(i + 119) % 120]).normalize().x)) + 0.5 * o.y - 0.5 * o.z;
      const best = all.reduce((has, o, i) => (worst(o, i) < has[1] ? [o, worst(o, i)] : has), [null, 9])[0];
      ends.set(path, best.clone().setY(best.y + 0.62));
    }
    return ends.get(path);
  };
  /** The one that holds, so that what is between its fingers is at `to`: from the shoulder down, as `works_`. */
  const holds_ = (to, turns, bends, rolls) => {
    wrist.set(to.x - 0.3, to.y - 0.05, to.z + 0.8);
    for (let i = 0; i < 5; i += 1) {
      const [round, down] = along(0, wrist);
      left.place(to, round + turns, down + bends, rolls);
      left.wrist(wrist);
    }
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
    thin: (tone) => [left, right].forEach((h) => h.thin(tone)),
    draw({ n, on, holds, clock, comes, dress = null, path, flesh }) {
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

      // ── right ──
      // Where the way turns it lingers, and there the fingers do it by themselves.
      const turn = Math.round(on * 2);
      const slow = ease.sine(1 - clamp(Math.abs(on - turn / 2) / 0.13));
      goes(on, next);
      at.copy(next);
      arrives(at, 1);
      const own = h.fingers * (0.5 * Math.sin(on * TURN * 2 + 0.6) + 0.32 * slow * Math.sin(clock * 2.6));
      const short = clamp(0.5 + own * 0.5);
      const show = blend(POSES.long, POSES.short, short);
      right.shape(blend(POSES.wide, show, ready));
      // The wrist takes up part of the way, so that the arm has less to do.
      works_(at, short, h.bends + 0.12 * (next.y - 0.87), h.tilt - 0.3 * next.x, h.rolls + 0.12 * Math.sin(on * TURN));

      // ── left ──
      // First beside it, open; then it has it, and stays. Only the other three are alive.
      const has = ease.sine(clamp(holds));
      at.copy(endOf(path));
      at.x -= 0.1 * (1 - has);
      at.y -= 0.12 * (1 - has);
      at.z += 0.12 * (1 - has);
      arrives(at, -1);
      const held = blend(POSES.nears, POSES.holds, has);
      const keeps = ripple(held, 0.03, clock * 0.9).map((v, i) => (i < 4 ? held[i] : v));
      left.shape(blend(POSES.wide, keeps, ready));
      holds_(at, -0.5, -0.4, 0.95);

      tool.visible = true;
      if (works < 1) {
        [[left, p0, q0], [right, p1, q1]].forEach(([o]) => (o.userData.to = { p: o.position.clone(), q: o.quaternion.clone() }));
        const [lp, rp] = dressing(dress, flesh);
        if (works > 0) {
          left.shape(blend(lp, keeps, works));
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
      arm(1, right);
      arm(0, left);

      right.lays(short, tool);
      tool.scale.setScalar(clamp(works < 1 ? (works - 0.6) / 0.4 : 1, 0.001, 1));
    },
  };
}
/** When the edge is let go of: for whoever is there and jumps. */
export const SNAPS = PULL.lets;
