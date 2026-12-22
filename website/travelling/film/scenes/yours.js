/**
 * Yours: "Film something you do well. Watch it with those beside you."
 *
 * JOURNEY. The great recording lets go of the hands: its back sinks, its
 * walls come forward off them, grow thin, and it is a phone. It comes to
 * stand on the floor, looking at the hands. What is left is what it began
 * with: your hands, the child, a thread that is gone as soon as it is
 * drawn. Those beside you come and stand round,
 * and nod, one after another: agreed. Everybody is ready.
 * PLACE. And the phone, set up with such care, slowly tips over. Nobody
 * moves. A hand comes, sets it upright, lets go, and gives it one more
 * small nudge. Then its light comes on, and it begins.
 * Now the thread stays; and it goes on, through the phone, to the
 * first, the second, the third. In front of each a thread of their own
 * begins to draw itself. It stays like that: the last picture.
 *
 * It does not loop: what has been passed on is not taken back. After about
 * second 12 only the breathing, the drawing and the light along the
 * thread go on.
 */
import * as THREE from 'three';
import { INK, ROLE, ball, breath, clamp, clay, ease, glow, grow, hand, infant, mesh, mix, motes, person, pill, rim, seg, slab, span, thread, v3, wave } from '../kit.js';
import { BOX, ROUND, path } from '../hero.js';
import { LEAVE } from '../stage.js';
import { bake, reach as put, ringed, together } from './changed-bits.js';

const JOURNEY = 4.2;
const SWAP = 1.1; // from here the walls are ours, not the hero's (the same walls, in the same place)
const SIZE = 1.18;
const HANDS = 0.2 + 0.955 * SIZE; // how high the hero is, with the bed just off the floor
const PHONE = { x: -0.42, y: 0.66, z: 2.6, rx: -0.12, ry: -0.16, w: 0.36, h: 0.3, d: 0.07 }; // w, h, d: of the box

// Where they stand, and where the thread of their own will be.
const PEOPLE = [
  { x: 3.12, z: 1.0, at: [2.2, 1.06, 1.5], tone: ROLE.nurse },
  { x: 2.12, z: -2.2, at: [1.78, 0.86, -1.6], tone: ROLE.doctor },
  { x: -3.05, z: 0.35, at: [-2.22, 1.08, 0.8], tone: ROLE.other },
];
const FOOT = 0.17;
const OVER = 0.67; // how far it tips: until its corner is on the floor
const ON = 7.2; // the second its light comes on
/** Their own way of doing it: not the same figure as yours. */
const OWN = [
  (a) => v3(Math.sin(a) * 0.4, 0.2 * Math.sin(a * 2 + 0.4), Math.cos(a) * 0.08),
  (a) => v3(Math.sin(a) * 0.33, 0.21 * Math.cos(a) + 0.09 * Math.cos(a * 2 + 0.7), Math.sin(a) * 0.08),
  (a) => v3((0.17 + 0.23 * Math.cos(a)) * Math.cos(a) - 0.12, (0.17 + 0.23 * Math.cos(a)) * Math.sin(a) * 1.25, Math.sin(a) * 0.08),
];

export default function yours() {
  const group = new THREE.Group();

  // The walls, that become the phone.
  const { w, h, d } = BOX;
  const phone = new THREE.Group();
  const walls = rim(w, h, d, 0.11, clay('#eef3fb'), { r: 0.3 });
  const back = slab(w - 0.02, h - 0.02, 0.07, clay(INK.mist), { r: 0.3 });
  const front = new THREE.Group(); // what is on it
  const pane = slab(w - 0.2, h - 0.2, 0.5, clay('#bccbe8'), { r: 0.22, bevel: 0.01 });
  const mini = ringed(thread({ r: 0.05, closed: true, steps: 120 }));
  mini.run(Array.from({ length: 40 }, (_, i) => path(i / 40)));
  const bed = slab(1.62, 0.78, 0.14, clay(INK.sky), { r: 0.3, bevel: 0.05 });
  bed.rotation.x = -Math.PI / 2;
  const small = infant();
  small.position.y = 0.05;
  small.parts.heart.visible = false;
  const child = bake(together(bed, small));
  const beat = ball(0.13, glow(INK.mint, 0.9));
  front.add(pane, mini, child, beat);
  const on = ball(0.09, glow(INK.indigo, 1));
  phone.add(walls, back, front, on);
  const stand = new THREE.Group();
  const pole = pill(0.035, 0.3, clay(INK.sky));
  pole.position.y = 0.2;
  const foot = mesh(new THREE.CylinderGeometry(FOOT - 0.02, FOOT, 0.05, 40), clay(INK.sky));
  foot.position.y = 0.025;
  stand.add(bake(together(pole, foot)));
  const rig = new THREE.Group(); // turns on the edge of its foot
  const PIVOT = v3(PHONE.x + FOOT, 0, PHONE.z);
  rig.position.copy(PIVOT);
  stand.position.set(-FOOT, 0, -0.02);
  rig.add(phone, stand);
  const helper = bake(hand({ side: 1, cuff: INK.iris }).pose({ curl: 0.35, spread: 0.25, pinch: 0.35 }));
  group.add(rig, helper);

  const people = PEOPLE.map(({ x, z, at, tone }, i) => {
    const p = person({ tone });
    const turn = Math.atan2(at[0] - x, at[2] - z);
    p.position.set(x, 0, z);
    p.rotation.y = turn;
    const own = ringed(thread({ r: 0.029, closed: true, steps: 130 }));
    own.run(Array.from({ length: 48 }, (_, j) => OWN[i]((j / 48) * Math.PI * 2)));
    own.position.set(...at);
    group.add(p, own);
    const toPhone = Math.atan2(PHONE.x - x, PHONE.z - z) - turn;
    return { p, own, i, x, z, at, toPhone: Math.max(-1.2, Math.min(1.2, Math.atan2(Math.sin(toPhone), Math.cos(toPhone)))), c: Math.cos(turn), s: Math.sin(turn) };
  });

  // From the hands, through the phone, and round, past each of them.
  const loop = path(0.75);
  const start = v3(loop.x, loop.y - 0.955 + 0.62, loop.z - 0.2).multiplyScalar(SIZE).add(v3(0, HANDS, 0));
  const way = new THREE.CatmullRomCurve3(
    [
      start, v3(-0.95, 0.78, 0.55), v3(-0.72, 0.62, 1.6), v3(PHONE.x, PHONE.y, PHONE.z), v3(-0.1, 0.42, 2.95), v3(0.7, 0.1, 3.0), v3(1.7, 0.14, 2.75),
      v3(2.4, 0.22, 2.0), v3(2.55, 0.18, 1.0), v3(2.4, 0.12, -0.2), v3(1.95, 0.14, -1.2), v3(1.4, 0.45, -1.9), v3(0.95, 1.15, -2.3), v3(0.2, 1.78, -2.4), v3(-0.75, 1.75, -2.2),
      v3(-1.55, 1.05, -1.5), v3(-2.05, 0.4, -0.5), v3(-2.4, 0.14, 0.6), v3(-2.45, 0.08, 1.6), v3(-2.0, 0.08, 2.3), v3(-1.5, 0.24, 2.3), v3(-1.3, 0.5, 2.05),
    ],
    false,
    'centripetal'
  );
  const points = way.getSpacedPoints(60);
  const line = thread({ r: 0.036, steps: 300 });
  line.run(points);
  const along = (p) => points.reduce((best, q, i) => (q.distanceTo(p) < points[best].distanceTo(p) ? i : best), 0) / 60;
  const STOPS = [along(v3(PHONE.x, PHONE.y, PHONE.z)), along(v3(2.5, 0.2, 1.4)), along(v3(1.9, 0.14, -1.25)), along(v3(-2.4, 0.14, 0.6))];
  const head = ball(0.085, glow(INK.mint, 0.9));
  head.castShadow = false;
  const light = motes(6, INK.mint, 0.082);
  light.material = glow(INK.mint, 0.55);
  light.castShadow = false;
  group.add(line, head, light);

  const tip = v3();
  const spot = (k, into) => {
    const at = clamp(k) * 60;
    const n = Math.min(Math.floor(at), 59);
    return into.lerpVectors(points[n], points[n + 1], at - n);
  };

  return {
    group,
    journey: JOURNEY,
    still: 15,
    update({ t, entered, out, clock, hero, cam }) {
      const stay = 1 - clamp(out / 0.95);
      const come = t - entered > 0.01 ? seg(entered, 0.1, 1.4) : 1;
      const enter = come * stay;

      // The hands: out of the box, a little larger, on the floor of your own place.
      const free = seg(t, 1.6, 3.2);
      Object.assign(hero, { s: mix(1, SIZE, free), y: mix(1.42, HANDS, free), box: t < SWAP ? 1 : 0, glass: 0, light: 0 });
      // At first the thread is lost again, as at the beginning. With the light on, it stays.
      hero.keep = 1 - seg(t, 1.1, 2.3) + seg(t, ON + 0.2, ON + 1.2);
      const wide = seg(t, 1.8, 4.0); // and then the camera stands still, until it is all there
      Object.assign(cam, { x: 0.35 * Math.sin((t - 12) * 0.14) * seg(t, 12, 15), y: mix(2.5, 3.5, wide), z: mix(12.4, 13.2, wide), ty: mix(1.32, 0.95, wide) });

      // The walls come off, forward, and turn into a phone.
      // (Who leaves before the walls are ours leaves with the hero's own: `out` tells when that was.)
      const gone = out < 0.5 ? Math.cbrt(out / 4) : 1 - Math.cbrt(2 * (1 - out)) / 2;
      phone.visible = t - gone * LEAVE >= SWAP - 1e-6;
      const off = seg(t, 1.4, 2.5, ease.sine);
      const thin = seg(t, 1.8, 3.4);
      phone.position.set(mix(0, PHONE.x, thin), mix(1.42, PHONE.y, thin) + 0.25 * Math.sin(Math.PI * thin), mix(0, 2.35, off) + (PHONE.z - 2.35) * thin);
      phone.position.sub(PIVOT);
      phone.rotation.set(PHONE.rx * thin, PHONE.ry * thin, 0);
      const size = Math.max(enter, 0.001);
      const give = 1 + 0.17 * seg(t, SWAP, 1.6) * (1 - thin); // wide enough to come off the hands without touching them
      phone.scale.set(mix(1, PHONE.w, thin) * give * size, mix(1, PHONE.h, thin) * give * size, mix(1, PHONE.h, thin) * size);
      const flat = mix(1, PHONE.d / PHONE.h, thin);
      walls.scale.z = flat;
      const down = seg(t, SWAP, 1.5);
      const plate = seg(t, 2.4, 3.2);
      back.visible = down < 0.996;
      back.scale.y = Math.max(1 - down, 0.001);
      back.position.set(0, (-(h - 0.1) / 2) * down, -d / 2 + 0.04);
      // The pane rises in it like a blind.
      front.visible = plate > 0.004;
      pane.scale.y = Math.max(plate, 0.001);
      pane.position.y = (-(h - 0.2) / 2) * (1 - plate);
      pane.scale.z = 0.4 * flat;
      const face = (d / 2) * flat - 0.02;
      const at = ((clock / ROUND) % 1 + 1) % 1;
      const seen = seg(t, ON + 0.1, ON + 0.6);
      mini.position.set(0, 0.0, face + 0.03);
      mini.scale.set(1.35, 1.35, 0.03);
      mini.ring(at, mix(0.4, 1, seg(t, ON + 0.2, ON + 1.2)), seen * enter);
      child.position.set(0, -0.62, face);
      child.scale.set(1.15 * Math.max(seen, 0.001), 1.15 * Math.max(seen, 0.001), 0.05);
      beat.position.set(0.02, -0.23, face + 0.02);
      beat.scale.set(seen * (0.75 + 0.35 * breath(clock)), seen * (0.75 + 0.35 * breath(clock)), 0.05);
      child.visible = beat.visible = seen > 0.01;
      on.position.set(w / 2 - 0.36, h / 2 - 0.36, face + 0.02);
      const lamp = seg(t, ON, ON + 0.3);
      grow(on, lamp * (0.85 + 0.15 * wave(clock, 1.8)));
      on.scale.z *= 0.4;
      grow(stand, seg(t, 2.8, 3.5) * enter);

      // It tips over. Slowly at first; and then it lies there.
      const falls = clamp((t - 4.0) / 0.95);
      const tilt = mix(OVER * falls ** 2.4, 0.08, seg(t, 6.0, 6.55)) - 0.08 * seg(t, 7.0, 7.18, ease.sine);
      rig.rotation.z = -tilt;
      // The hand: at its upper corner, off it, and back for the one small nudge.
      const near = seg(t, 5.35, 6.0) * (1 - seg(t, 7.3, 7.95));
      const loose = span(t, 6.55, 6.72, 6.84, 7.0);
      const [cx, cy] = [PHONE.w * (w / 2) - FOOT, PHONE.y + PHONE.h * (h / 2) - 0.1];
      tip.set(cx * Math.cos(tilt) + cy * Math.sin(tilt), cy * Math.cos(tilt) - cx * Math.sin(tilt), 0.03).add(PIVOT);
      tip.x += 0.18 * loose + 0.9 * (1 - near);
      tip.y += 0.04 * loose - 0.25 * (1 - near);
      tip.z += 0.9 * (1 - near);
      put(helper, tip, 1.0, 0.12, 0, 0.56);
      grow(helper, seg(near, 0, 0.6) * stay, 0.8);

      // The thread goes on.
      let far = seg(t, 7.55, 8.35, ease.sine) * STOPS[0];
      far = mix(far, STOPS[1], seg(t, 8.2, 9.0, ease.sine));
      far = mix(far, STOPS[2], seg(t, 8.85, 9.6, ease.sine));
      far = mix(far, STOPS[3], seg(t, 9.45, 10.6, ease.sine));
      far = mix(far, 1, seg(t, 10.45, 11.2, ease.sine));
      const reach = far * enter;
      line.show(0, Math.min(reach, 0.999), t > 7.5 ? stay : 0, 0.03);
      const alive = breath(clock, 5);
      grow(head, seg(reach, 0.01, 0.06) * (0.9 + 0.35 * alive));
      head.position.copy(spot(reach, tip));
      // Light that travels along it: it keeps being passed on.
      light.set((i, p) => {
        const k = (((clock / 22 + i / 6) % 1) + 1) % 1;
        spot(k, p);
return k < reach - 0.02 ? ease.out(clamp(seg(t, 11.2 + i * 0.2, 12.2 + i * 0.2) * stay * Math.min(1, k * 14, (1 - k) * 14))) : 0;
      });

      people.forEach(({ p, own, i, x, z, at: mid, toPhone, c, s }) => {
        grow(p, seg(t, 2.0 + i * 0.25, 3.0 + i * 0.25) * (1 - clamp((out - i * 0.08) / 0.8)) * come);
        const yes = span(t, 3.3 + i * 0.18, 3.5 + i * 0.18, 3.55 + i * 0.18, 3.85 + i * 0.18);
        const begins = [8.7, 9.3, 10.2][i];
        const k = seg(t, begins, begins + 0.9);
        // All eyes on the phone, also when it lies there; and then on what they do themselves.
        const eyes = seg(t, 3.0, 3.6) * (1 - k);
        p.look(toPhone * eyes, yes * 0.8 + k * 0.45 + eyes * (0.15 + 0.4 * span(t, 4.75 + i * 0.1, 5.0 + i * 0.1, 6.0, 6.5))).lean(k * 0.12 + yes * 0.1).bob(clock, i);
        // One hand draws; the other holds still beside it.
        const round = clock / (ROUND + 1.2 * i + 0.5) + i * 0.31;
        own.ring(round, mix(0.02, 1, seg(t, begins + 0.3, begins + 1.8, ease.sine)), k * enter);
        const q = OWN[i]((((round % 1) + 1) % 1) * Math.PI * 2);
        const [dx, dz] = [mid[0] + q.x - x, mid[2] + q.z - z];
        const to = [dx * c - dz * s, mid[1] + q.y - 0.05, dx * s + dz * c - 0.05];
        p.hands([mix(-0.4, -0.3, k), mix(0.55, 0.8, k), mix(0.12, 0.42, k)], [0, 1, 2].map((d) => mix([0.4, 0.55, 0.12][d], to[d], k)));
      });
    },
  };
}
