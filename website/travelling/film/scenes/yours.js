/**
 * Yours: "Film something you do well. Watch it with those beside you."
 *
 * The first picture again, and now it goes the other way.
 *
 * JOURNEY. The great recording comes forward, grows thin, and is a phone.
 * It comes to stand on the floor. Behind it is what it began with: the
 * table, the child, the one who is good at it with all of it over their
 * head, and the thread that is gone as soon as it is drawn. Those beside
 * them come and stand round, and nod, one after another: agreed.
 * PLACE. And the phone, set up with such care, slowly tips over. Nobody
 * moves. Then one of them sets it upright, lets go, and gives it one more
 * small nudge. Its light comes on, and it begins.
 * Now the thread stays. The great thought grows small; and there it is
 * again, over the second head, the third, the fourth: the same picture.
 * What was in one head is in four.
 *
 * It does not loop: what has been passed on is not taken back.
 */
import * as THREE from 'three';
import { INK, ROLE, ball, breath, clamp, clay, ease, glow, grow, infant, mesh, mix, person, pill, rim, seg, slab, span, thread, v3, wave } from '../kit.js';
import { BOX, ROUND, path } from '../hero.js';
import { LEAVE } from '../stage.js';
import { thinker } from '../thinker.js';
import { work } from '../work.js';
import { bake, ringed, together } from './changed-bits.js';

const JOURNEY = 4.2;
const SWAP = 1.1; // from here the walls are ours, not the hero's (the same walls, in the same place)
const PHONE = { x: 1.24, y: 0.66, z: 2.3, rx: -0.12, ry: 0.3, w: 0.36, h: 0.3, d: 0.07 }; // w, h, d: of the box

/** Where they stand, and which way; the second sets the phone upright. */
const PEOPLE = [
  { x: 1.12, z: 0.1, turn: -1.0, tone: ROLE.other, up: 2.3 },
  { x: 2.5, z: 1.3, turn: -1.05, tone: ROLE.nurse, up: 2.28 },
  { x: -2.5, z: 0.9, turn: 1.15, tone: ROLE.doctor, up: 2.3 },
];
const KEEPER = 1;
const SMALL = 0.44; // how large a thought is when four people have it
const FOOT = 0.17;
const OVER = 0.67; // how far it tips: until its corner is on the floor
const ON = 7.2; // the second its light comes on
export default function yours({ scene }) {
  const group = new THREE.Group();
  const who = thinker(scene);
  const lens = who.lens('yours');
  const table = work();
  group.add(table.group);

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
  group.add(rig);

  const people = PEOPLE.map(({ x, z, turn, tone, up }, i) => {
    const p = person({ tone });
    p.position.set(x, 0, z);
    p.rotation.y = turn;
    const same = who.same();
    group.add(p, same);
    const toPhone = Math.atan2(PHONE.x - x, PHONE.z - z) - turn;
    return { p, same, i, x, z, up, toPhone: Math.max(-1.2, Math.min(1.2, Math.atan2(Math.sin(toPhone), Math.cos(toPhone)))), c: Math.cos(turn), s: Math.sin(turn) };
  });
  const tip = v3();

  return {
    group,
    lens,
    journey: JOURNEY,
    still: 15,
    update({ t, entered, out, left, clock, hero, cam }) {
      const stay = 1 - clamp(out / 0.95);
      const come = t - entered > 0.01 ? seg(entered, 0.1, 1.4) : 1;
      const enter = come * stay;

      Object.assign(hero, { box: t < SWAP ? 1 : 0, doing: 0, hands: 0, glass: 0, light: 0 });
      const wide = seg(t, 1.8, 4.0); // and then the camera stands still
      Object.assign(cam, { x: 0.35 * Math.sin((t - 12) * 0.14) * seg(t, 12, 15), y: mix(2.5, 2.2, wide), z: mix(12.4, 10.7, wide), tx: 0.12 * wide, ty: mix(1.32, 1.6, wide) });

      // Who it is about: at work, with all of it over their head. Then it is over every head.
      const there = seg(t, 2.1, 3.1) * enter;
      const shared = seg(t, ON + 0.9, ON + 2.1);
      if (!left) who.take(group, clock);
      lens.on = who.holds(group) && who.put({ ...table.pose(clock), size: there, bx: mix(1.35, 0.5, shared), by: mix(2.66, 2.32, shared), bz: -0.4, bubble: mix(0.96, SMALL, shared) * seg(t, 2.9, 3.9, ease.out) * enter }, clock) && out < 0.99;
      // The thread is lost again, as at the beginning. With the light on, it stays.
      table.show({ here: there, keep: mix(0.3, 0.985, seg(t, ON + 0.2, ON + 1.4)), ink: seg(t, 3, 3.8) * enter }, clock);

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
      // One of them: at its upper corner, off it, and back for the one small nudge.
      const near = seg(t, 5.35, 6.0) * (1 - seg(t, 7.3, 7.95));
      const loose = span(t, 6.55, 6.72, 6.84, 7.0);
      const [cx, cy] = [PHONE.w * (w / 2) - FOOT, PHONE.y + PHONE.h * (h / 2) - 0.1];
      tip.set(cx * Math.cos(tilt) + cy * Math.sin(tilt), cy * Math.cos(tilt) - cx * Math.sin(tilt), 0.05).add(PIVOT);
      tip.x += 0.18 * loose;
      tip.y += 0.04 * loose;

      people.forEach(({ p, same, i, x, z, up, toPhone, c, s }) => {
        grow(p, seg(t, 2.4 + i * 0.25, 3.4 + i * 0.25) * (1 - clamp((out - i * 0.08) / 0.8)) * come);
        const yes = span(t, 3.5 + i * 0.18, 3.7 + i * 0.18, 3.75 + i * 0.18, 4.05 + i * 0.18);
        const begins = ON + 1.5 + i * 0.45;
        const k = seg(t, begins, begins + 0.6, ease.out);
        // All eyes on the phone, also when it lies there; and then on the work.
        const eyes = seg(t, 3.0, 3.6) * (1 - seg(t, ON + 0.8, ON + 1.4));
        p.look(toPhone * eyes, 0.35 * (1 - eyes) + yes * 0.8 + eyes * (0.15 + 0.4 * span(t, 4.75 + i * 0.1, 5.0 + i * 0.1, 6.0, 6.5))).lean(0.1 + yes * 0.1 + (i === KEEPER ? 0.45 * near : 0) + 0.06 * Math.sin(clock * 0.5 + i)).bob(clock, i);
        same.position.set(x + (i === KEEPER ? 0.02 : 0.14), up + 0.03 * Math.sin(clock * 1.1 + i * 2), z - 0.1);
        grow(same, k * enter, SMALL);
        if (i !== KEEPER) return;
        const [dx, dz] = [tip.x - x, tip.z - z];
        const to = [dx * c - dz * s, tip.y, dx * s + dz * c];
        p.hands([-0.4, 0.55, 0.12], [0, 1, 2].map((d) => mix([0.4, 0.55, 0.12][d], to[d], near)));
      });
    },
  };
}
