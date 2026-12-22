/**
 * Beside you: "Those beside you see that it goes well. Not how."
 *
 * JOURNEY. While the hands go on, unaware, walls come from wide and close
 * round them, and a lid comes down. The skill is in a black box.
 * PLACE. A student, a resident, a colleague stand round it. Now and then a
 * soft ring of light goes out from the box: it goes well, and they nod.
 * They look for how: a line of sight goes to the wall, and stops there.
 */
import * as THREE from 'three';
import { INK, ROLE, clamp, hoop, veil, person, thread, seg, span, grow, mix, v3 } from '../kit.js';

const PEOPLE = [
  { x: -3.15, z: 0.75, turn: 0.95, tone: ROLE.other, hit: [-1.72, 1.35, 0.35] },
  { x: 3.1, z: 0.85, turn: -0.95, tone: ROLE.nurse, hit: [1.72, 1.2, 0.35] },
  { x: 2.75, z: -1.5, turn: -0.9, tone: ROLE.doctor, hit: [1.5, 1.75, -0.7] },
];
const EVERY = 6; // seconds between two signs that it goes well

export default function beside() {
  const group = new THREE.Group();
  const people = PEOPLE.map(({ x, z, turn, tone, hit }, i) => {
    const p = person({ tone });
    p.position.set(x, 0, z);
    p.rotation.y = turn;
    const sight = thread({ r: 0.014, from: INK.teal, to: INK.teal, steps: 30 });
    const eye = v3(x, 1.3, z);
    const end = v3(...hit);
    sight.run([eye, eye.clone().lerp(end, 0.5).add(v3(0, 0.06, 0)), end]);
    const stop = hoop(0.09, 0.016, veil(INK.teal, 0.9));
    stop.castShadow = false;
    stop.position.copy(end);
    stop.lookAt(eye);
    group.add(p, sight, stop);
    return { p, sight, stop, i };
  });
  const well = [0, 1].map(() => {
    const ring = hoop(1, 0.02, veil(INK.mint, 0.9));
    ring.rotation.x = Math.PI / 2;
    ring.castShadow = false;
    group.add(ring);
    return ring;
  });
  return {
    group,
    journey: 4.6,
    still: 9,
    update({ t, out, hero, cam }) {
      const shut = seg(t, 0.5, 2.5);
      const down = seg(t, 0, 2.4);
      Object.assign(hero, { s: mix(1.45, 1.12, down), y: mix(1.62, 1.26, down), tone: 0, box: shut, lid: seg(t, 2.0, 3.2), keep: 0, glass: 0, light: 0.9 });
      Object.assign(cam, { x: 1.5 * seg(t, 0.5, 6), y: 2.7, tx: 0.1 });

      const beat = Math.max(t - 4.6, 0) % EVERY;
      well.forEach((ring, i) => {
        const k = clamp((beat - i * 0.35) / 2.2);
        const on = t > 4.6 ? Math.sin(Math.PI * k) * (1 - out) : 0;
        ring.visible = on > 0.01;
        ring.position.y = 0.06;
        ring.scale.set(1.9 + k * 2.2, 1.2 + k * 1.7, 1);
        ring.material.opacity = on * 0.8;
      });
      people.forEach(({ p, sight, stop, i }) => {
        grow(p, seg(t, 2.5 + i * 0.35, 3.5 + i * 0.35) * (1 - seg(out, i * 0.12, 0.76 + i * 0.12)));
        const nod = span(beat, 1.1 + i * 0.2, 1.4 + i * 0.2, 1.5 + i * 0.2, 1.9 + i * 0.2) * (t > 4.6 ? 1 : 0);
        // One after another they lean in to see how.
        const try1 = span(beat, 3 + i * 0.5, 3.6 + i * 0.5, 4.9, 5.5) * (t > 4.6 ? 1 : 0) * (1 - out);
        p.look(0.12 * Math.sin(t * 0.5 + i * 2), nod * 0.9).lean(try1 * 0.55).bob(t, i);
        sight.show(0, try1 * 1.02, try1 > 0.01 ? 0.75 : 0, 0.5);
        const hit = seg(try1, 0.9, 1);
        stop.visible = hit > 0.01;
        stop.scale.setScalar(0.6 + hit * 0.9);
        stop.material.opacity = 0.8 * hit;
      });
    },
  };
}
