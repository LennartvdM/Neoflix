/**
 * In your head: "The best of what you know happens in your head. Nobody
 * else can see it."
 *
 * The first thing anyone sees. Someone at work, bent over a child; the
 * hand draws a thread, and it is gone as it goes. Above them, in a
 * thought, is all of it: what they see, where the hand goes, and there
 * the thread stays. Across the table stands someone who wants to learn it:
 * looks at the hands, looks at the face, looks at the hands.
 */
import * as THREE from 'three';
import { ROLE, ease, grow, person, seg } from '../kit.js';
import { SCREEN_DEEP } from '../hero.js';
import { jumps } from '../handheld.js';
import { thinker } from '../thinker.js';
import { work } from '../work.js';

export default function moment({ scene }) {
  const group = new THREE.Group();
  const who = thinker(scene);
  const table = work();
  const learner = person({ tone: ROLE.other });
  learner.position.set(1.2, 0, 0.35);
  learner.rotation.y = -1.0;
  group.add(table.group, learner);
  const lens = who.lens('moment');
  return {
    group,
    lens,
    journey: 2.4,
    still: 4,
    update({ t, entered: e, out, left, clock, hero, cam }) {
      Object.assign(hero, { deep: SCREEN_DEEP, box: 0, doing: 0, hands: 0, glass: 0, light: 0, s: 1, y: 1.4 });
      Object.assign(cam, { x: -0.5 + 0.5 * Math.sin(clock * 0.25), y: 2.05, z: 9.6, tx: 0.1, ty: 1.72, tz: 0 });
      const here = seg(e, 0, 1) * (1 - out);
      if (!left) who.take(group, clock);
      lens.on = who.holds(group) && who.put({ ...table.pose(clock), size: here, bx: 1.35, by: 2.66, bz: -0.5, bubble: seg(t, 0.5, 1.7, ease.out) * (1 - out) }, clock) && out < 0.99;
      table.show({ here, ink: seg(t, 1.2, 2.2) * (1 - out) }, clock);

      // They look for it in the hands, and in the face. It is in neither.
      const beat = clock % 9;
      const [side, down] = jumps(beat, [[0, [0, 0.75]], [3.2, [0.12, -0.35]], [5.0, [0, 0.8]], [6.6, [0.1, -0.3]], [7.8, [0, 0.75]]], { pace: 6 });
      learner.look(side, down).lean(0.3 + 0.12 * Math.sin(clock * 0.5)).bob(clock, 1);
      grow(learner, seg(t, 0.4, 1.4) * here);
    },
  };
}
