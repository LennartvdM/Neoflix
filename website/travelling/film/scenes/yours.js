/**
 * Yours: "Film something you do well. Watch it with those beside you."
 *
 * The first picture again, and now it goes the other way.
 *
 * JOURNEY. The recording itself comes forward, still running, grows small,
 * and is a phone. It comes to stand on the floor. Behind it is what it began with: the
 * table, the child, the one who is good at it with all of it over their
 * head, and the thread that is gone as soon as it is drawn. Those beside
 * them come and stand round, and nod, one after another: agreed.
 * PLACE. And the phone, set up with such care, slowly tips over. Nobody
 * moves. Then one of them sets it upright, lets go, and gives it one more
 * small nudge. Until then there is on it who sets one up like that: someone
 * of flesh and blood, seen from the camera (broll.js), with both hands on
 * it, and who lets go in the same second. Its light comes on, and it
 * begins: on it is what was over their head.
 * Now the thread stays. The great thought grows small; and there it is
 * again, over the second head, the third, the fourth: the same picture.
 * What was in one head is in four.
 *
 * What has been passed on is not taken back. So AFTER THAT they simply stand
 * there with it, and each has it in their own way (improv.js): one draws along
 * in the air, two nod at each other, one has to see it from nearer by; and the
 * phone, once in a while, thinks about falling over. Never the same twice.
 */
import * as THREE from 'three';
import { INK, ROLE, ball, clamp, clay, ease, glow, grow, mesh, mix, person, pill, rim, seg, slab, span, v3, wave } from '../kit.js';
import { BOX, SCREEN_DEEP } from '../hero.js';
import { headcam } from '../headcam.js';
import { FLAT, placed } from '../carry.js';
import { broll } from '../broll.js';
import { hold } from '../acting.js';
import { improv, whole } from '../improv.js';
import { idly, life } from '../life.js';
import { LEAVE } from '../stage.js';
import { thinker } from '../thinker.js';
import { work } from '../work.js';
import { bake, together } from './changed-bits.js';

const JOURNEY = 4.2;
const SWAP = 2.5; // from here the screen is ours, not the hero's (the same one, in the same place)
const SIZE = 0.33; // of the screen, once it is a phone; and then it stretches
const PHONE = { x: 1.24, y: 0.66, z: 2.3, rx: -0.12, ry: 0.3, w: 0.36, h: 0.3 }; // w, h: of the screen

/** The same three as at the beginning (`moment`): where they stand, and which way. The second is the one who
 * stood behind that back, and gave them the camera (`offer`): who else would set the phone upright. */
const PEOPLE = [
  { x: 1.12, z: 0.1, turn: -1.0, tone: ROLE.guide, up: 2.3 },
  { x: 2.5, z: 1.3, turn: -1.05, tone: ROLE.other, up: 2.28 },
  { x: -2.5, z: 0.9, turn: 1.15, tone: ROLE.nurse, up: 2.3 },
];
const KEEPER = 1;
const SMALL = 0.44; // how large a thought is when four people have it
const FOOT = 0.17;
const OVER = 0.67; // how far it tips: until its corner is on the floor
const ON = 7.2; // the second its light comes on
const REAL = 2.95; // the second at which the clip begins: they let go of it together
const DONE = 12.4;
const after = improv({ nudge: [3.4, 4.4], nods: [2.4, 3.2], draws: [3.6, 5.4], leans: [3, 4.6], slips: [4.8, 6], us: [2.4, 3.2] }, { seed: 17, pause: [2.5, 6.5] });
/** Which way that is, from where they stand. */
const toward = ({ x, z, turn }, tx, tz) => Math.max(-1.2, Math.min(1.2, Math.atan2(Math.sin(Math.atan2(tx - x, tz - z) - turn), Math.cos(Math.atan2(tx - x, tz - z) - turn))));
const WORK = [0.1, 0.8];
export default function yours({ scene }) {
  const group = new THREE.Group();
  const who = thinker(scene);
  const recorded = headcam(scene);
  // The recording on the screen, and the one over their head: never long at the same time.
  const wanted = { need: [false, false, false, false, false], first: false };
  const lens = { ...recorded, of: 'yours', on: false, whole: false, hang: (...at) => wanted.need[0] && recorded.hang(...at), record: (...all) => recorded.record(...all, wanted) };
  const table = work();
  group.add(table.group);

  // The walls, that become the phone.
  const { w, h, d } = BOX;
  const phone = new THREE.Group();
  const walls = rim(w, h, d, 0.11, clay('#eef3fb'), { r: 0.3 });
  const back = slab(w - 0.02, h - 0.02, 0.07, clay('#eef3fb'), { r: 0.3 });
  walls.scale.z = SCREEN_DEEP;
  back.position.z = (-d / 2) * SCREEN_DEEP + 0.04;
  const front = new THREE.Group(); // what is on it
  const pane = slab(w - 0.2, h - 0.2, 0.05, clay('#bccbe8'), { r: 0.22, bevel: 0.01 });
  // What it films is what they see: the same picture as over their head.
  const film = who.filmed(((w - 0.2) * PHONE.w) / ((h - 0.2) * PHONE.h));
  film.scale.set(w - 0.2, h - 0.2, 1);
  const real = broll('setup', { h: 1, round: 0.1 });
  real.scale.set((w - 0.2) / (640 / 336), h - 0.2, 1);
  real.renderOrder = 6;
  front.add(pane, film, real);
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
    const p = person({ tone }).mask();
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
      const again = t - entered > 0.5;
      const come = t - entered > 0.01 ? seg(entered, 0.1, 1.4) : 1;
      const enter = come * stay;

      // The recording they come with; on its way it grows small, and is a phone.
      const off = seg(t, 1.0, 2.5, ease.sine);
      const thin = seg(t, 1.2, 3.2);
      const at = { x: mix(0, PHONE.x, thin), y: mix(1.42, PHONE.y, thin) + 0.25 * Math.sin(Math.PI * thin), z: mix(0, 2.35, off) + (PHONE.z - 2.35) * thin, rx: PHONE.rx * thin, ry: PHONE.ry * thin, s: mix(1, SIZE, thin) };
      Object.assign(hero, FLAT, placed(at), { box: t < SWAP ? 1 : 0 });
      const runs = t < 3.7 && !left;
      const came = runs ? recorded.take(group) : 0;
      const fades = Math.max(came * (1 - seg(entered, 0.2, 0.9)), seg(t, 3.0, 3.6), clamp(out * 3));
      wanted.need[0] = wanted.first = recorded.holds(group) && t < 3.7 && fades < 0.995;
      if (recorded.holds(group)) {
        if (runs) recorded.on(clock);
        recorded.show({ melt: t < 3.7 ? fades : 1, lit: 0, says: 0 });
      }
      const wide = seg(t, 1.8, 4.0);
      const close = again ? 0 : seg(t, 3.4, 4.6) * (1 - seg(t, ON + 0.4, ON + 1.6)); // at the phone, until it runs
      const it = after(Math.max(t - DONE, 0));
      const rest = seg(t, DONE, DONE + 0.9);
      const w = whole(it, 0.6, 0.7);
      const is = (name) => (it.is === name ? w : 0);
      const within = (name, ...at) => (it.is === name ? span(it.k, ...at.map((s) => (s < 0 ? it.lasts + s : s))) : 0);
      const [one, other] = [Math.floor(it.r(1) * 3) % 3, (Math.floor(it.r(1) * 3) + 1 + Math.floor(it.r(2) * 2)) % 3];
      Object.assign(cam, { beat: t > DONE ? 20 + 2 * it.n + (it.is ? 1 : 0) : [4.2, 5.9, 7.3, 8.6, 10.2].filter((at) => t > at).length, x: 0, y: mix(2.5, 2.2, wide) - 0.2 * close, z: mix(12.4, 10.7, wide) - 1.4 * close, tx: (0.12 + 0.12 * close) * wide, ty: mix(1.32, 1.6, wide) - 0.12 * close });

      // Who it is about: at work, with all of it over their head. Then it is over every head.
      const there = seg(t, 2.1, 3.1) * enter;
      const shared = seg(t, ON + 0.9, ON + 2.1);
      if (!left) who.take(group, clock);
      wanted.need[4] = who.holds(group) && who.put({ ...table.pose(clock), size: there, bx: mix(1.35, 0.5, shared), by: mix(2.66, 2.32, shared), bz: -0.4, bubble: mix(0.96, SMALL, shared) * seg(t, 2.9, 3.9, ease.out) * enter }, clock) && out < 0.99;
      lens.on = wanted.need[0] || wanted.need[4];
      // The thread is lost again, as at the beginning. With the light on, it stays.
      table.show({ here: there, keep: mix(0.3, 0.985, seg(t, ON + 0.2, ON + 1.4)), ink: seg(t, 3, 3.8) * enter }, clock);

      // (Who leaves before the screen is ours leaves with the hero's own: `out` tells when that was.)
      const gone = out < 0.5 ? Math.cbrt(out / 4) : 1 - Math.cbrt(2 * (1 - out)) / 2;
      phone.visible = t - gone * LEAVE >= SWAP - 1e-6;
      phone.position.set(at.x, at.y, at.z).sub(PIVOT);
      phone.rotation.set(at.rx, at.ry, 0);
      const size = Math.max(enter, 0.001);
      const slim = seg(t, 3.1, 3.7, ease.land);
      phone.scale.set(mix(at.s, PHONE.w, slim) * size, mix(at.s, PHONE.h, slim) * size, mix(at.s, PHONE.h, slim) * size);
      const face = (d / 2) * SCREEN_DEEP - 0.02;
      pane.position.z = face - 0.03;
      film.position.z = face + 0.03;
      film.melt(1 - seg(t, ON + 0.1, ON + 0.8) * enter);
      // Who comes back here has seen it: `entered` is behind `t` then.
      real.position.z = face + 0.1; // over the recording, that is still melting
      real.plays(again ? 99 : t - REAL, enter);
      on.position.set(w / 2 - 0.36, h / 2 - 0.36, face + 0.02);
      const lamp = seg(t, ON, ON + 0.3);
      grow(on, lamp * (0.85 + 0.15 * wave(clock, 1.8)));
      on.scale.z *= 0.4;
      grow(stand, seg(t, 2.8, 3.5) * enter);

      // It tips over. Slowly at first; and then it lies there.
      const falls = clamp((t - 4.0) / 0.95);
      const slips = 0.17 * within('slips', 0.5, 2.0, 2.7, 3.7) - 0.045 * within('slips', 3.4, 3.9, 3.9, 4.5);
      const tilt = mix(OVER * falls ** 2.4, 0.08, seg(t, 6.0, 6.55)) - 0.08 * seg(t, 7.0, 7.18, ease.sine) + slips + 0.03 * within('nudge', 1.7, 1.85, 1.9, 2.2);
      rig.rotation.z = -tilt;
      // One of them: at its upper corner, off it, and back for the one small nudge.
      const near = Math.max(seg(t, 5.35, 6.0) * (1 - seg(t, 7.3, 7.95)), within('nudge', 0.3, 1.1, -1.1, -0.3), 0.93 * within('slips', 1.3, 2.2, -1.2, -0.4));
      const loose = Math.max(span(t, 6.55, 6.72, 6.84, 7.0), within('nudge', 1.35, 1.5, 1.6, 1.75), within('slips', 1.3, 1.9, -1.4, -0.6)); // (there, but not touching)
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
        // Afterwards: the work, the phone, each other; up, at what is over their own head.
        const me = PEOPLE[i];
        const at = (j) => PEOPLE[(i + j) % 3];
        const s_ = life(t - DONE, 200 + i, { at: [[toward(me, ...WORK), 0.45], [toPhone, 0.3], [toward(me, ...WORK), 0.35], [toward(me, at(1).x, at(1).z), 0], [0, -0.5], [toward(me, at(2).x, at(2).z), 0.05]], pause: [5, 13], every: [2.4, 6] });
        const mine = i === one ? 1 : 0;
        const his = i === other ? 1 : 0;
        const [alarm, nods, draws, leans, us] = [Math.max(is('slips'), i === KEEPER ? is('nudge') : 0), (mine + his) * is('nods'), mine * is('draws'), mine * is('leans'), mine * is('us')];
        const busy = Math.max(alarm, nods, draws, leans, us);
        const own = rest * (1 - busy);
        const pal = PEOPLE[mine ? other : one];
        let [side, low] = [mix(toPhone * eyes, s_.look, rest), 0];
        side = mix(side, alarm * toPhone + nods * toward(me, pal.x, pal.z) + leans * toward(me, ...WORK) + us * Math.max(-1.2, Math.min(1.2, -me.turn)), busy);
        low = mix(s_.down, 0.45 * alarm + nods * 0.35 * Math.max(0, Math.sin(it.k * 5.5)) * within('nods', 0.8, 1.0, -1.0, -0.7) - 0.4 * draws + 0.5 * leans + us * 0.3 * within('us', 1.1, 1.3, 1.4, 1.7), busy);
        p.scale.y *= 1 + rest * ((s_.tall - 1) * (1 - busy) + 0.05 * leans);
        p.rotation.z = rest * s_.roll * (1 - busy);
        p.look(side, mix(0.35 * (1 - eyes), low, rest) + yes * 0.8 + eyes * (0.15 + 0.4 * span(t, 4.75 + i * 0.1, 5.0 + i * 0.1, 6.0, 6.5))).lean(0.1 + yes * 0.1 + (i === KEEPER ? 0.45 * near : 0) + 0.55 * leans + 0.06 * Math.sin(clock * 0.5 + i)).bob(clock, i);
        same.position.set(x + (i === KEEPER ? 0.02 : 0.14), up + 0.03 * Math.sin(clock * 1.1 + i * 2), z - 0.1);
        grow(same, k * enter, SMALL);
        const turns = it.k * 2.2;
        const [l, r] = idly([-0.4, 0.55, 0.12], hold([0.4, 0.55, 0.12], [[draws, [0.24 + 0.13 * Math.sin(turns), 0.86 + 0.07 * Math.sin(turns * 2), 0.44]]]), s_, own);
        p.hands(l, r);
        if (i !== KEEPER) return;
        const [dx, dz] = [tip.x - x, tip.z - z];
        const to = [dx * c - dz * s, tip.y, dx * s + dz * c];
        p.hands(l, r.map((v, d) => mix(v, to[d], near)));
      });
    },
  };
}
