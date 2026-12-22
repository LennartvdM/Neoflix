/**
 * On film: "Explain what you do. Now it's out of your head."
 *
 * JOURNEY (the owner, 2026-12-22: "until the user scrolls forwards, then the
 * doctor finds the closest door where miraculously the operating floor is
 * and he can start"). From wherever they are in the corridors (`rounds`)
 * they take the nearest door: a light goes on over it, it slides aside.
 * A colleague, a child, our own two hands, all of it as unsteady as a head
 * is, and a voice that tells what they do. Then the picture lets go of our
 * eyes: it has an edge, it is a thing, and someone is holding it. They
 * hoist it over their head.
 * PLACE. There it is, exactly where the thought was. Only now everybody
 * can see it. It has a weight: they shift their feet, it leans over, and
 * they go after it with three quick steps.
 */
import * as THREE from 'three';
import { clamp, mix, seg, span } from '../kit.js';
import { SCREEN_DEEP } from '../hero.js';
import { CLOSE, OPEN, SCREEN, TAKE, headcam } from '../headcam.js';
import { DRESSES } from '../handiwork.js';
import { blend, grips, overhead, placed } from '../carry.js';
import { steps, sway } from '../handheld.js';
import { thinker } from '../thinker.js';

/** They are at the table; from there on the seconds below count. How long the door takes them is another matter (`ready`). */
const THERE = 5.55;
/** When: the picture gets an edge, we step back, it goes up. */
const G = DRESSES - 0.6; // first the gloves
const FRAME = [8.95 + G, 9.4 + G];
const BACK = [9.2 + G, 10.9 + G];
const HOIST = [10.5 + G, 11.6 + G];
const JOURNEY = 11.8 + G;
const LOOP = 9;
/** Where they stand with it; `desk` goes on from here. */
export const STAND = { x: 0.1, z: 0.35 };

export default function onfilm({ scene }) {
  const group = new THREE.Group();
  const inner = headcam(scene);
  const who = thinker(scene);
  const lens = { ...inner, of: 'onfilm', on: false, whole: false };
  let walks = 4;
  const before = { x: 0, y: OPEN.y, z: 0.69, rx: 0, ry: 0, rz: 0, s: OPEN.s };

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
      return JOURNEY - THERE + walks + 1.5;
    },
    update({ t: since, entered: e, out, left, clock, hero, cam }) {
      const t = since - walks + THERE;
      const again = since - e > 0.5; // from the other side
      const now = Math.max(t - JOURNEY, 0);
      const beat = now % LOOP;

      // ── what it records ──
      const came = left ? 0 : inner.take(group);
      const melt = Math.max(came * (1 - (again ? seg(e, 0.4, 1.2) : seg(e, 0.8, 1.15))), clamp(out * 1.6));
      const edge = seg(t, ...FRAME);
      lens.on = inner.holds(group) && melt < 0.995;
      lens.whole = lens.on && t < FRAME[0] && melt < 0.005;
      if (lens.on) {
        if (left || again) inner.on(clock);
        else inner.at(t - THERE + TAKE.there, clock);
        inner.show({ all: again ? 0 : 1 - Math.max(edge, clamp(out * 4)), melt, lit: (0.5 + 0.5 * Math.sin(clock * 3.6)) * (1 - melt), says: seg(t, THERE + G + 0.8, THERE + G + 1.4) });
      }

      // ── who holds it ──
      const up = again ? 1 : seg(t, ...HOIST);
      // It leans over, and they go after it.
      const tips = span(beat, 4.6, 5.3, 5.7, 6.4);
      const after = seg(beat, 5.1, 6.0) - seg(beat, 7.2, 8.4);
      const feet = steps(beat, 5.1, 6.1, { every: 0.3 });
      const calm = steps(beat, 7.2, 8.5, { every: 0.42 });
      const one = { x: STAND.x + 0.55 * after, y: Math.max(feet.y + calm.y, 0) * 0.05, z: STAND.z, turn: 0 };
      const heft = span(t, HOIST[0] - 0.3, HOIST[0], HOIST[0] + 0.1, HOIST[0] + 0.5);
      const screen = blend(before, overhead(one, { tilt: -0.13 * tips + sway(clock, 3) * 0.022, dip: sway(clock, 4) * 0.015 }), up);
      screen.y -= 0.16 * heft;
      const there = again || t > FRAME[0] - 0.6;
      Object.assign(hero, placed(screen), { deep: SCREEN_DEEP, box: there ? 1 : 0 });
      if (!there) Object.assign(hero, OPEN, { x: 0, z: 0 });
      if (!left) who.take(group, clock, again ? 0.7 : 0.01);
      if (who.holds(group)) {
        who.put({
          ...one, ...grips(one, screen, 1 - up), size: there ? 1 - clamp(out * 1.4) : 0, bubble: 0, cam: 1,
          lean: -0.05 + 0.12 * heft - 0.1 * tips, roll: 0.06 * tips, look: 0.12 * Math.sin(clock * 0.5) + 0.3 * tips,
          down: mix(0.1, -0.75, up * Math.max(span(beat, 0.6, 1.2, 3.2, 3.9), tips)),
        }, clock);
      }

      const back = again ? 1 : seg(t, ...BACK);
      Object.assign(cam, {
        x: 0.3 * back,
        y: mix(OPEN.y, 2.2, back),
        z: mix(SCREEN.z + CLOSE.reach, 10.9, back),
        tx: 0.2 * back,
        ty: mix(OPEN.y, 1.85, back),
        tz: 0,
        fov: CLOSE.fov,
      });
    },
  };
}
