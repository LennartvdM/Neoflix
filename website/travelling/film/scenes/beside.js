/**
 * Beside you: "Those beside you see that it goes well. Not how."
 *
 * JOURNEY. While the hands go on, unaware, walls come from wide and close
 * round them, and a lid comes down. The skill is in a black box.
 * PLACE. A student, a resident, a colleague stand round it. A soft ring of
 * light goes out from the box: it goes well. They look for how: a line of
 * sight goes to the wall, and stops there. Then another ring, and all
 * three nod, slowly, at the same time. Nothing happens. The student looks
 * at the resident. The resident looks at the colleague. The colleague
 * looks at us.
 */
import * as THREE from 'three';
import { HEAD, INK, ROLE, clamp, ease, hoop, veil, person, thread, seg, span, grow, mix, v3 } from '../kit.js';

/** Student, colleague, resident: where they stand, turned a little to us, and where the box is from there. `onfilm` finds them here. */
export const BESIDE = [
  { x: -3.15, z: 0.75, turn: 0.85, tone: ROLE.other, box: 0.9, hit: [-1.88, 1.35, 0.35] },
  { x: 3.35, z: 1.2, turn: -0.95, tone: ROLE.nurse, box: -0.6, hit: [1.88, 1.15, 0.4] },
  { x: 2.72, z: -0.45, turn: -0.85, tone: ROLE.doctor, box: -0.8, hit: [1.88, 1.6, -0.2] },
];
const [STUDENT, COLLEAGUE, RESIDENT] = [0, 1, 2];
const JOURNEY = 4.6;
const LOOP = 14;
/** When it shows that it goes well. */
const SIGNS = [0, 4.1];
/** Who looks at whom, and when; `x` how far the head turns for it. Each waits a little for the one before. */
const LOOKS = [
  { who: STUDENT, x: 0.95, from: 8.6 },
  { who: RESIDENT, x: 1.2, from: 9.9 },
  { who: COLLEAGUE, x: 0.79, from: 11.2 }, // at us
];

export default function beside() {
  const group = new THREE.Group();
  const line = (points) => {
    const l = thread({ r: 0.014, from: INK.teal, to: INK.teal, steps: 30 });
    l.run(points);
    group.add(l);
    return l;
  };
  const people = BESIDE.map(({ x, z, turn, tone, box, hit }, i) => {
    const p = person({ tone });
    p.position.set(x, 0, z);
    p.rotation.y = turn;
    const eye = v3(x, HEAD.y, z);
    const end = v3(...hit);
    const sight = line([eye, eye.clone().lerp(end, 0.5).add(v3(0, 0.06, 0)), end]);
    const stop = hoop(0.09, 0.016, veil(INK.teal, 0.9));
    stop.castShadow = false;
    stop.position.copy(end);
    stop.lookAt(eye);
    group.add(p, stop);
    return { p, box, sight, stop, look: LOOKS.find((l) => l.who === i), i };
  });
  // The look that crosses the black front, and the one next door.
  const goes = [
    line([v3(-2.8, 1.22, 0.75), v3(-1.7, 1.42, 1.1), v3(1.5, 1.46, 1.1), v3(2.42, 1.26, -0.2)]),
    line([v3(2.86, 1.2, -0.12), v3(3.02, 1.24, 0.35), v3(3.22, 1.2, 0.86)]),
  ];
  const well = [0, 1].map(() => {
    const ring = hoop(1, 0.02, veil(INK.mint, 0.9));
    ring.rotation.x = Math.PI / 2;
    ring.castShadow = false;
    group.add(ring);
    return ring;
  });
  return {
    group,
    journey: JOURNEY,
    still: JOURNEY + 12.2,
    update({ t, entered, out, clock, hero, cam }) {
      const shut = seg(t, 0.5, 2.5);
      const down = seg(t, 0, 2.4);
      Object.assign(hero, { s: mix(1.45, 1.12, down), y: mix(1.62, 1.26, down), tone: 0, box: shut, lid: seg(t, 2.0, 3.2), keep: 0, glass: 0, light: 0.9 });
      Object.assign(cam, { x: 1.5 * seg(t, 0.5, 6), y: 2.7, tx: 0.1 });

      const there = t > JOURNEY ? 1 : 0;
      const beat = Math.max(t - JOURNEY, 0) % LOOP;
      const sign = beat - (beat < SIGNS[1] ? SIGNS[0] : SIGNS[1]);
      well.forEach((ring, i) => {
        const k = clamp((sign - i * 0.35) / 2.2);
        const on = there * Math.sin(Math.PI * k) * (1 - out);
        ring.visible = on > 0.01;
        ring.position.y = 0.06;
        ring.scale.set(1.9 + k * 2.2, 1.2 + k * 1.7, 1);
        ring.material.opacity = on * 0.8;
      });

      // Two slow nods, all three at once: yes. Quite.
      const nod = there * (span(beat, 5.0, 5.55, 5.65, 6.25) + 0.7 * span(beat, 6.2, 6.65, 6.7, 7.2));
      const home = 1 - seg(beat, 13.0, 13.9);
      const calm = 1 - clamp(out * 6); // who goes on, takes them over as they stand
      people.forEach(({ p, box, sight, stop, look, i }) => {
        const come = seg(t, 2.5 + i * 0.35, 3.5 + i * 0.35) * seg(entered, 0.35 + i * 0.12, 1.2 + i * 0.12);
        grow(p, come * (1 - seg(out, i * 0.12, 0.76 + i * 0.12)));
        // One after another they lean in to see how.
        const tries = span(beat, 1.4 + i * 0.4, 2.1 + i * 0.4, 3.4, 4.1) * there * calm;
        const looks = seg(beat, look.from, look.from + 0.6) * home * there * calm;
        // In between, their eyes are on the box; for the nod and the silence after it, on nothing.
        const eyes = mix(1, seg(t, 3.4 + i * 0.35, 4.2 + i * 0.35) * (1 - there * seg(beat, 4.2, 5.0)) + there * seg(beat, 13.1, 13.95), calm);
        p.look(box * eyes + look.x * looks, nod * calm * 0.95).lean(tries * 0.5 + nod * calm * 0.3).bob(clock, i);

        sight.show(0, tries * 1.02, tries > 0.01 ? 0.75 : 0, 0.5);
        const hit = seg(tries, 0.9, 1);
        stop.visible = hit > 0.01;
        stop.scale.setScalar(0.6 + hit * 0.9);
        stop.material.opacity = 0.8 * hit;
      });
      // A look goes over, and is let go of before the next one begins.
      goes.forEach((l, i) => {
        const { from } = LOOKS[i];
        const go = there * seg(beat, from + 0.15, from + 0.75, ease.sine);
        l.show(0, go * 1.02, go > 0.01 ? 0.75 * (1 - seg(beat, from + 0.95, from + 1.45)) * (1 - clamp(out * 3)) : 0, 0.4);
      });
    },
  };
}
