/**
 * On film: "Explain what you do. Now they see it too."
 *
 * JOURNEY (the owner, 2026-12-22: "until the user scrolls forwards, then the
 * doctor finds the closest door where miraculously the operating floor is
 * and he can start"). From wherever they are in the corridors (`rounds`)
 * they take the nearest door: a light goes on over it, it slides aside.
 * A colleague, a child, our own two hands, all of it as unsteady as a head
 * is, and a voice that tells what they do. Then the picture lets go of our
 * eyes: it has an edge, it is on a screen, it goes on shaking there, and we
 * stand still.
 * PLACE. They have come round to the front, the one who made it too, with
 * the camera still on. Their eyes go to the hand in the picture and go along
 * with it; and in their heads is now the same thread. The one whose hands
 * they are looks, and starts back; looks down at their own two; at the film;
 * at their own again; and carefully tries it.
 */
import * as THREE from 'three';
import { HEAD, INK, ROLE, ball, clamp, ease, glow, grow, mix, person, seg, span, thread, v3 } from '../kit.js';
import { ROUND, path } from '../hero.js';
import { CLOSE, OPEN, SCREEN, TAKE, headcam } from '../headcam.js';
import { notion, worn } from '../thinker.js';
import { BESIDE } from './beside.js';

const LOOP = ROUND * 2; // two rounds of the work, so the beats fall in with the hands
/** They are at the table; from there on the seconds below count. How long the door takes them is another matter (`ready`). */
const THERE = 5.55;
/** When: the picture gets an edge, we step back. */
const FRAME = [8.95, 9.4];
const BACK = [9.2, 10.85];
const JOURNEY = 10.85;
/** Who stands where at the end of this scene; `units` takes them over from here. */
export const WATCHERS = [
  { from: [-5.4, 1.9], to: [-3.0, 1.35], tone: BESIDE[0].tone, think: [-0.12, 2.12], start: 9.45 },
  { from: [4.6, 3.6], to: [2.0, 2.6], tone: BESIDE[1].tone, think: [0.02, 1.96], start: 9.35 },
  { from: [5.9, 2.1], to: [3.05, 1.55], tone: BESIDE[2].tone, think: [0.1, 2.42], start: 9.65 },
  { from: [-4.6, 4.2], to: [-1.9, 2.55], tone: ROLE.doctor, start: 9.95, own: true },
];
export const facing = ([x, z], [tx, tz] = [0, 0.3]) => Math.atan2(tx - x, tz - z);

/** The same round of the work, small, before the one who does it along (from that person's own middle). */
const small = (k, out) => {
  path(((k % 1) + 1) % 1, out);
  return out.set(0.1 - out.z * 0.3, 0.98 + (out.y - 0.28) * 0.62, 0.78 + out.x * 0.5);
};

export default function onfilm({ scene }) {
  const group = new THREE.Group();

  const inner = headcam(scene);
  const lens = { ...inner, of: 'onfilm', on: false, whole: false };

  const people = WATCHERS.map((w) => {
    const p = person({ tone: w.tone });
    const wears = w.own ? worn(p) : null;
    const sight = thread({ r: 0.013, from: INK.teal, to: INK.teal, steps: 36 });
    group.add(p, sight);
    // What the others have in their heads now: the same thread.
    let got = null;
    if (w.think) {
      const mark = thread({ r: 0.05, closed: true, steps: 70 });
      mark.run(Array.from({ length: 32 }, (_, i) => path(i / 32)).map((o) => o.set(o.x * 0.85, (o.y - 0.3) * 0.85, o.z * 0.2)));
      got = notion(mark);
      group.add(got);
    }
    return { ...w, got, p, wears, sight, line: [v3(), v3(), v3()] };
  });
  // Where all those eyes meet.
  const meet = ball(0.062, glow(INK.teal, 0.5));
  meet.castShadow = false;
  // The one whose hands they are does it along, small, in the air.
  const also = thread({ r: 0.018, steps: 90 });
  also.points = Array.from({ length: 30 }, () => v3());
  group.add(meet, also);
  const [at, eye, own, spot, hand] = [v3(), v3(), v3(), v3(), v3()];
  let walks = 4;
  const FRONT = v3(0, OPEN.y, SCREEN.z + 0.03);

  return {
    group,
    lens,
    arrive: 4,
    /** Told to go: they take the nearest door, however far that is. */
    ready: (clock) => (walks = inner.door(clock)),
    get journey() {
      return JOURNEY - THERE + walks;
    },
    get still() {
      return JOURNEY - THERE + walks + 4.4;
    },
    update({ t: since, entered: e, out, left, clock, hero, cam }) {
      const t = since - walks + THERE;
      const again = since - e > 0.5; // from the other side
      const here = 1 - out;
      const settled = seg(e, 1.3, 2.3) * (1 - clamp(out * 1.4));
      const now = t - JOURNEY;
      const beat = now > 0 ? now % LOOP : 0;
      const round = now > 0 ? 1 : 0;

      // ── what it records ──
      const came = left ? 0 : inner.take(group);
      const melt = Math.max(came * (1 - (again ? seg(e, 0.4, 1.2) : seg(e, 0.8, 1.15))), clamp(out * 1.6));
      const edge = seg(t, ...FRAME);
      lens.on = inner.holds(group) && melt < 0.995;
      lens.whole = lens.on && t < FRAME[0] && melt < 0.005;
      if (lens.on) {
        if (again) inner.on(clock);
        else inner.at(t - THERE + TAKE.there, clock);
        inner.show({ all: again ? 0 : 1 - Math.max(edge, clamp(out * 4)), melt, lit: (0.5 + 0.5 * Math.sin(clock * 3.6)) * (1 - melt), says: seg(t, THERE + 0.8, THERE + 1.4) });
      }

      // ── what the picture is in ──
      const back = seg(t, ...BACK);
      Object.assign(hero, OPEN, { box: again || t > FRAME[0] - 0.6 ? 1 : 0, doing: again || t > FRAME[0] - 0.6 ? 1 : 0, lid: 0, tone: 0, rec: 0, keep: 1, hands: 0, glass: 0, light: 0.35 });

      {
        // And then it stands still.
        const drift = now > 7.6 ? clamp(((now - 7.6) % LOOP) / 7.8) : 0;
        Object.assign(cam, {
          x: -0.5 * back + Math.sin(drift * Math.PI) ** 2 * 0.45,
          y: mix(OPEN.y, 2.55, back),
          z: mix(SCREEN.z + CLOSE.reach, 11.7, back),
          tx: 0,
          ty: mix(OPEN.y, 1.4, back),
          tz: 0,
          fov: CLOSE.fov,
        });
      }

      // ── who looks ──
      const head = (((clock / ROUND) % 1) + 1) % 1;
      // The hand, where it is in the picture.
      if (lens.on) inner.spot(spot);
      hand.copy(spot).add(FRONT);
      let met = 0;
      let mirror = 0;
      people.forEach(({ p, got, think, wears, from, to, turn, start, own: mine, box: side = 0, sight, line: pts }, i) => {
        const go = seg(t, start, start + 1.7, ease.sine);
        const step = Math.sin(Math.PI * go);
        const [x, z] = [mix(from[0], to[0], go), mix(from[1], to[1], go)];
        const there = again ? seg(e, 0.55 + i * 0.12, 1.4 + i * 0.12) : t > FRAME[0] ? 1 : 0;
        wears?.scale.setScalar(Math.max(1 - clamp(out * 3), 0.001));
        grow(p, there * (1 - seg(out, 0.02 + i * 0.04, 0.5 + i * 0.04)));
        const face = facing(to, mine ? [0.2, 1.5] : [0, 0.2]);
        const begin = turn ?? face;
        p.position.set(x, 0.035 * Math.abs(Math.sin(go * Math.PI * 4)) * step, z);
        p.rotation.y = mix(begin, face, seg(t, start - 0.2, start + 1.5));

        const drawn = 0.25;
        let lean = drawn;
        let eyes = 0; // the owner's, on their own hands
        let [l, r] = [[-0.4, 0.55, 0.12], [0.4, 0.55, 0.12]];
        if (mine) {
          // Looks, and starts back a little.
          const oh = span(now, 1.7, 2.1, 2.25, 2.7);
          // Their own two hands. The film. Their own two hands.
          const hold = span(beat, 2.6, 3.3, 9.0, 10.0) * round * settled;
          eyes = (span(beat, 3.3, 3.75, 4.8, 5.25) + span(beat, 6.05, 6.5, 8.7, 9.4)) * round;
          // And then, carefully, the right one tries.
          const tries = span(beat, 7.3, 7.9, 8.9, 9.6) * round * settled;
          lean = 0.15 * go - 0.5 * oh + 0.3 * seg(now, 2.7, 3.4);
          small(head, own);
          r = [mix(mix(0.4, 0.17, hold), own.x, tries), mix(mix(0.55, 0.78, hold), own.y, tries) + 0.12 * oh, mix(mix(0.12, 0.62, hold), own.z, tries)];
          l = [mix(-0.4, -0.2, hold), mix(0.55, 0.74, hold) + 0.12 * oh, mix(0.12, 0.6, hold)];
          mirror = tries;
        } else {
          lean = mix(drawn, 0.35, go) + 0.12 * Math.sin(clock * 0.45 + i * 2);
        }
        const follow = Math.sin(head * Math.PI * 2 - 0.4) * 0.3;
        lean = mix(lean, 0.3, clamp(out * 6));
        const [sideways, down] = mine ? [0.5 * (1 - eyes), mix(-0.15 + 0.1, 1.5, eyes)] : [side * (1 - go) - go * follow, mix(0, 0.12, go)];
        p.look(sideways, down).lean(lean).hands(l, r).bob(clock, i);

        if (got) {
          got.position.set(x + think[0], think[1] + 0.03 * Math.sin(clock * 1.3 + i), z);
          got.rotation.z = 0.04 * Math.sin(clock + i);
          grow(got, seg(now, 3.2 + i * 0.5, 3.8 + i * 0.5, ease.out) * settled * (1 - clamp(out * 4)), 0.36);
        }

        // Their eyes go in, and go along the thread behind the hand.
        const sees = mine ? span(beat, 0.6, 1.5, 2.3, 3.0) * (now > LOOP ? 1 : 0) + (now < LOOP ? span(now, 1.3, 1.9, 2.4, 3.0) : 0) : span(beat, 0.2 + i * 0.3, 1.2 + i * 0.3, 2.4, 3.1) * round;
        const k = sees * settled;
        at.copy(hand);
        eye.set(x, HEAD.y + 0.02, z).addScaledVector(own.set(at.x - x, 0, at.z - z).normalize(), 0.36);
        pts[0].copy(eye);
        pts[1].copy(eye).lerp(at, 0.5).y += 0.1;
        pts[2].copy(at);
        sight.visible = k > 0.004;
        if (sight.visible) sight.run(pts);
        sight.show(0, k * 1.02, k > 0.01 ? 0.8 : 0, 0.5);
        met = Math.max(met, seg(k, 0.85, 1));
        if (!mine) return;
        also.visible = mirror > 0.01;
        if (!also.visible) return;
        p.updateMatrixWorld(true);
        also.points.forEach((o, n) => small(head - 0.86 * (1 - n / 29), o).applyMatrix4(p.matrixWorld));
        also.run(also.points).show(0, 1, seg(mirror, 0.5, 1) * here, 0.4);
      });
      at.copy(hand);
      meet.position.copy(at);
      grow(meet, met);
    },
  };
}
