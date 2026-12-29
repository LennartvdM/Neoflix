/**
 * Yours: "Film something you do well. Watch it with those beside you."
 *
 * The first picture again, and now it goes the other way.
 *
 * JOURNEY. They walk on from the four hospitals, and somebody comes running
 * after them, past them, with a phone on its foot: the pale one, who gave them
 * the camera once. And there is what it began with: the table, the child, and
 * who stood round it. The one who is good at it goes and stands at it, with all
 * of it over their head, and the thread that is gone as soon as it is drawn.
 * The phone is put down before them, just so. They nod, one after another: agreed.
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
 * AND THEN YOU. The pale one comes up to the front, gets something from behind their back, and
 * holds it out to whoever is watching: a camera. All heads turn: "What else is still only in there?"
 * It is how it began (`offer`), and now it is you it is offered to. Nobody takes it; so they
 * go back with it, and try again some other time.
 *
 * What has been passed on is not taken back. So BETWEEN THOSE they simply stand
 * there with it, and each has it in their own way (improv.js): one draws along
 * in the air, two nod at each other, one has to see it from nearer by; and the
 * phone, once in a while, thinks about falling over. Never the same twice.
 */
import * as THREE from 'three';
import { gives } from '../notice.js';
import { leads } from '../pointing.js';
import { INK, ROLE, ball, clamp, clay, ease, glow, grow, mesh, mix, person, pill, rim, seg, slab, span, v3, wave, onBody } from '../kit.js';
import { BOX, SCREEN_DEEP } from '../hero.js';
import { headcam } from '../headcam.js';
import { AGAIN, broll } from '../broll.js';
import { hold, poses } from '../acting.js';
import { steps } from '../handheld.js';
import { improv, whole } from '../improv.js';
import { idly, life } from '../life.js';
import { BROW, MEETS, headset, thinker } from '../thinker.js';
import { work } from '../work.js';
import { bake, together } from './changed-bits.js';

const JOURNEY = 5.6;
const WAITS = 0.3;
const ARRIVES = 3.4;
const LATER = 1.4; // what follows is told from there
/** Him: from among the others to the table. And the pale one, past him, to where the phone must stand. */
const walks = poses([
  [0, { x: -1.2, z: 0.55, turn: Math.PI }], [0.55, { turn: Math.PI / 2 }], [0.6, { z: 2.4 }, ease.sine], [1.05, { x: -0.4, z: 2.4 }, ease.sine], [1.5, { z: 1.25 }, ease.sine], [2.6, { z: -0.4 }, ease.sine], [WAITS + ARRIVES - 0.3, {}], [WAITS + ARRIVES + 0.6, { at: 0 }],
]);
/** In from the left, past the front of whoever is still at it: he was not in that room any more. (He grew out of the floor, in between two who were talking.) */
const comes = poses([[0, { x: -8.2, z: 2.95 }], [0.85, { z: 2.7 }], [1.12, { x: -0.4 }, ease.sine], [1.52, { z: 1.24 }, ease.sine]]);
/** From the fork: the ninth room has come forward and goes by to the left, and he stands behind it, on its other side: it leaves him there. (He came up through its floor.) */
const leftThere = poses([[0, { x: 9, z: 2.0 }], [0.86, { x: 5.9 }], [1.2, { x: 0.35 }, (k) => k], [1.4, { x: -0.4 }, ease.out], [1.52, { z: 1.24 }, ease.sine]]);
/** And who runs waits until that room is out of the way. */
const waits = (T) => (T < 2.9 ? 0.35 + ((T - 1.25) / 1.65) * 1.95 : Math.max(T - 0.6, Math.min(T, 2.3 + (T - 2.9) * 2)));
const runs = poses([
  [0.35, { x: -7.5, z: 2.0, turn: 1.45 }], [2.3, { x: 1.7 }, ease.sine], [WAITS + ARRIVES - 0.1, {}], [WAITS + ARRIVES + 0.7, { x: 3.05, z: 1.2 }, ease.sine], [WAITS + ARRIVES + 0.35, {}], [WAITS + ARRIVES + 1.0, { turn: -1.05 }],
]);
const PUTS = [WAITS + ARRIVES + 0.75, WAITS + ARRIVES + 1.25];
const PHONE = { x: 1.85, y: 0.5, z: 2.2, rx: -0.12, ry: 0.16, w: 0.36, h: 0.3 }; // w, h: of the screen

/** The same three as at the beginning (`moment`): where they stand, and which way. The second is the one who
 * stood behind that back, and gave them the camera (`offer`): who else would set the phone upright. */
const PEOPLE = [
  { x: 0.98, z: 0.05, turn: -0.95, tone: ROLE.guide, up: 2.72 },
  { x: 3.05, z: 1.2, turn: -1.05, tone: ROLE.other, up: 2.28 },
  { x: -2.5, z: 0.9, turn: 1.15, tone: ROLE.nurse, up: 2.3 },
];
const KEEPER = 1;
const SMALL = 0.38; // how large a thought is when four people have it
const FOOT = 0.17;
const OVER = 0.67; // how far it tips: until its corner is on the floor
const ON = 7.2; // the second its light comes on
const REAL = 7.45; // the second at which the clip begins: the phone stands, its light is on; they let go of it together
const DONE = 12.4;
const after = improv({ offers: [15, 17.5], nudge: [3.4, 4.4], nods: [2.4, 3.2], draws: [3.6, 5.4], leans: [3, 4.6], slips: [4.8, 6], us: [2.4, 3.2] }, { seed: 17, pause: [2.2, 6], first: 'offers' });
/** Where the pale one stands with it: before all the rest, and wholly in the picture (on the left are the words). */
const FRONT = { x: 2.02, z: 3.3, turn: -0.27 };
const YOU = [0, 10.7];
/** Which way that is, from where they stand. */
const toward = ({ x, z, turn }, tx, tz) => Math.max(-1.2, Math.min(1.2, Math.atan2(Math.sin(Math.atan2(tx - x, tz - z) - turn), Math.cos(Math.atan2(tx - x, tz - z) - turn))));
const WORK = [0.1, 0.8];
export default function yours({ scene }) {
  const group = new THREE.Group();
  const who = thinker(scene);
  let far = false; // he was out of the picture when they went on
  const wanted = { need: [false, false, false, false, false], first: false };
  const recorded = headcam(scene);
  const lens = { ...recorded, of: 'yours', on: false, whole: false, hang() {}, record: (...all) => recorded.record(...all, wanted) };
  const table = work();
  group.add(table.group);

  // The walls, that become the phone.
  const { w, h, d } = BOX;
  const phone = leads(gives(new THREE.Group(), 'rocks'), 'phone');
  const walls = rim(w, h, d, 0.11, clay('#eef3fb'), { r: 0.3 });
  const back = slab(w - 0.02, h - 0.02, 0.07, clay('#eef3fb'), { r: 0.3 });
  walls.scale.z = SCREEN_DEEP;
  back.position.z = (-d / 2) * SCREEN_DEEP + 0.04;
  const front = new THREE.Group(); // what is on it
  const pane = slab(w - 0.2, h - 0.2, 0.05, clay('#bccbe8'), { r: 0.22, bevel: 0.01 });
  // What it films is what they see: the same picture as over their head.
  const film = who.filmed(((w - 0.2) * PHONE.w) / ((h - 0.2) * PHONE.h));
  film.scale.set(w - 0.2, h - 0.2, 1);
  const real = broll('setup', { h: 1, on: true });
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
  const gift = new THREE.Group();
  const camera = headset();
  camera.position.set(0, -BROW.y, -BROW.z);
  gift.add(camera);
  group.add(gift);

  return {
    group,
    lens,
    alone: true,
    journey: JOURNEY,
    arrive: ARRIVES,
    waits: WAITS,
    still: 15 + LATER,
    update({ t: T, entered, out, left, clock, hero, cam, away, came }) {
      const t = T - LATER;
      const enter = 1 - out;
      const again = T - entered > 0.5;
      const there = left ? 0 : away; // it all stands there when they come
      Object.assign(hero, { s: 0.001, y: -3, box: 0, light: 0, glass: 0 });
      const it = after(Math.max(t - DONE, 0));
      const rest = seg(t, DONE, DONE + 0.9);
      const w = whole(it, 0.6, 0.7);
      const is = (name) => (it.is === name ? w : 0);
      const within = (name, ...at) => (it.is === name ? span(it.k, ...at.map((s) => (s < 0 ? it.lasts + s : s))) : 0);
      const [one, other] = [Math.floor(it.r(1) * 3) % 3, (Math.floor(it.r(1) * 3) + 1 + Math.floor(it.r(2) * 2)) % 3];
      Object.assign(cam, { x: 0, y: 2.2, z: 10.7, tx: 0.12, ty: 1.6 });

      // Who it is about: at work, with all of it over their head. Then it is over every head.
      const shared = seg(t, ON + 0.9, ON + 2.1);
      if (!left && !again && !who.holds(group)) {
        far = !(who.near(clock) && who.was()?.size > 0.5);
        who.take(group, clock, far ? 0.01 : undefined);
      }
      if (!left && again && (entered > MEETS || !who.near(clock))) who.take(group, clock, 0.01); // (opened by its address: nobody else has them)
      const pose = table.pose(clock);
      const at_ = again ? 1 : seg(T, WAITS + ARRIVES - 0.35, WAITS + ARRIVES + 0.6, ease.sine);
      const does = again ? 1 : seg(T, WAITS + ARRIVES + 0.45, WAITS + ARRIVES + 1.0);
      const him = { ...pose, x: pose.x + (again ? there : 0) };
      if (!again) {
        const w = walks(T);
        if (far && T < 1.52) Object.assign(w, (came === 'fork' ? leftThere : comes)(T), { turn: Math.PI / 2 });
        const f = steps(T, 0.45, WAITS + ARRIVES + 0.55, { every: 0.44 });
        for (const k of ['x', 'z', 'turn']) him[k] = mix(w[k], pose[k], at_);
        him.y = Math.max(f.y, -0.2) * 0.085;
        him.roll = f.roll * 0.04;
        him.lean = mix(0.14, pose.lean, does);
        for (const k of ['down', 'look']) him[k] = pose[k] * does;
        const rest = { lx: -0.4, ly: 0.55, lz: 0.12 + 0.2 * f.x, rx: 0.4, ry: 0.55, rz: 0.12 - 0.2 * f.x };
        for (const k in rest) him[k] = mix(rest[k], pose[k], does);
        him.mask = seg(T, 2.3, 2.8);
      }
      wanted.need[4] = who.holds(group) && who.put({ ...him, real: 1, size: enter, bx: mix(1.35, 0.45, shared), by: mix(2.66, 2.28, shared), bz: -0.4, bubble: mix(0.96, SMALL, shared) * (again ? 1 : seg(T, 3.7, 4.7, ease.out)) }, clock) && out < 0.99;
      lens.on = wanted.need[4];
      table.group.position.x = there;
      // The thread is lost again, as at the beginning. With the light on, it stays.
      table.show({ here: enter, keep: mix(0.3, 0.985, seg(t, ON + 0.2, ON + 1.4)), ink: (again ? 1 : seg(T, 4.6, 5.4)) * enter }, clock);

      phone.position.set(PHONE.x, PHONE.y, PHONE.z).sub(PIVOT);
      phone.rotation.set(PHONE.rx, PHONE.ry, 0);
      phone.scale.set(PHONE.w, PHONE.h, PHONE.h);
      rig.visible = out < 1;
      const face = (d / 2) * SCREEN_DEEP - 0.02;
      pane.position.z = face - 0.03;
      film.position.z = face + 0.03;
      film.melt(1 - seg(t, ON + 0.1, ON + 0.8) * enter);
      real.position.z = face + 0.1; // over the recording, that is still melting
      real.plays(again ? entered - AGAIN : t - REAL, enter, !!left);
      on.position.set(w / 2 - 0.36, h / 2 - 0.36, face + 0.02);
      const lamp = seg(t, ON, ON + 0.3);
      grow(on, lamp * (0.85 + 0.15 * wave(clock, 1.8)));
      on.scale.z *= 0.4;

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

      // On the way it is in the hands of the one who runs; and then it stands there.
      const f = steps(T, 0.35, WAITS + ARRIVES + 0.7, { every: 0.42 });
      const bears = again ? { x: PEOPLE[KEEPER].x + there, z: PEOPLE[KEEPER].z, turn: PEOPLE[KEEPER].turn } : runs(came === 'fork' ? waits(T) : T);
      const puts = again ? 1 : seg(T, ...PUTS);
      const up_ = Math.max(f.y, -0.2) * 0.1 * (again ? 0 : 1);
      const [sin, cos] = [Math.sin(bears.turn), Math.cos(bears.turn)];
      rig.position.set(mix(bears.x + sin * 1.12 + FOOT, PIVOT.x + there, puts), (0.26 + up_) * (1 - puts), mix(bears.z + cos * 1.12, PIVOT.z, puts));
      const inHands = again ? 0 : 1 - seg(T, PUTS[1], PUTS[1] + 0.25);
      // Up to the front, round to us; out with it; and back.
      const offers = is('offers');
      const goes = within('offers', 0.3, 1.9, -1.7, -0.2);
      const faces = within('offers', 1.1, 1.9, -1.9, -1.2);
      const strides = steps(it.is === 'offers' ? it.k : 0, 0.3, 1.9, { every: 0.42 });
      const returns = steps(it.is === 'offers' ? it.k : 0, it.lasts - 1.7, it.lasts - 0.2, { every: 0.42 });
      const step = it.k < it.lasts / 2 ? strides : returns;
      const behind = within('offers', 1.5, 2.0, -2.5, -1.9); // the hand, behind the back
      const out_ = within('offers', 2.2, 3.1, -3.4, -2.5); // and with it before them
      const again_ = within('offers', 6.2, 6.6, 7.2, 7.8) + within('offers', 9.6, 10.0, 10.8, 11.4); // go on
      grow(gift, within('offers', 1.95, 2.15, -2.35, -2.1) * enter, 1.55);
      camera.lit(within('offers', 3.0, 3.5, -4.0, -3.5));
      people.forEach(({ p, same, i, x, z, up, toPhone, c, s }) => {
        const runner = i === KEEPER && !again;
        p.position.set(x + there, 0, z);
        if (runner) {
          p.position.set(bears.x, up_, bears.z);
          p.rotation.y = bears.turn;
        }
        grow(p, enter);
        const yes = span(t, 3.5 + i * 0.18, 3.7 + i * 0.18, 3.75 + i * 0.18, 4.05 + i * 0.18);
        const begins = ON + 1.5 + i * 0.45;
        const k = seg(t, begins, begins + 0.6, ease.out);
        // All eyes on the phone, also when it lies there; and then on the work.
        const eyes = seg(t, 3.2, 3.8) * (1 - seg(t, ON + 0.8, ON + 1.4));
        // Afterwards: the work, the phone, each other; up, at what is over their own head.
        const me = PEOPLE[i];
        const at = (j) => PEOPLE[(i + j) % 3];
        const s_ = life(t - DONE, 200 + i, { at: [[toward(me, ...WORK), 0.45], [toPhone, 0.3], [toward(me, ...WORK), 0.35], [toward(me, at(1).x, at(1).z), 0], [0, -0.5], [toward(me, at(2).x, at(2).z), 0.05]], pause: [5, 13], every: [2.4, 6] });
        const mine = i === one ? 1 : 0;
        const his = i === other ? 1 : 0;
        const [alarm, nods, draws, leans, us] = [Math.max(is('slips'), i === KEEPER ? is('nudge') : 0), (mine + his) * is('nods'), mine * is('draws'), mine * is('leans'), mine * is('us')];
        const asks = offers * (i === KEEPER ? 1 : within('offers', 2.6 + 0.35 * i, 3.4 + 0.35 * i, -4.2, -3.2)); // they, or all who look at you with them
        const busy = Math.max(alarm, nods, draws, leans, us, asks);
        const own = rest * (1 - busy);
        const pal = PEOPLE[mine ? other : one];
        let [side, low] = [mix(toPhone * eyes, s_.look, rest), 0];
        side = mix(side, alarm * toPhone + nods * toward(me, pal.x, pal.z) + leans * toward(me, ...WORK) + us * Math.max(-1.2, Math.min(1.2, -me.turn)) + asks * (i === KEEPER ? 0.12 * again_ : toward(me, ...YOU)), busy);
        low = mix(s_.down, 0.45 * alarm + nods * 0.35 * Math.max(0, Math.sin(it.k * 5.5)) * within('nods', 0.8, 1.0, -1.0, -0.7) - 0.4 * draws + 0.5 * leans + us * 0.3 * within('us', 1.1, 1.3, 1.4, 1.7) + (i === KEEPER ? 0.32 * within('offers', 2.1, 2.7, 3.2, 3.8) - 0.12 * out_ + 0.3 * within('offers', -4.2, -3.7, -3.2, -2.6) : 0), busy);
        p.scale.y *= 1 + rest * ((s_.tall - 1) * (1 - busy) + 0.05 * leans);
        p.rotation.z = rest * s_.roll * (1 - busy) + (runner ? f.roll * 0.05 : 0);
        if (i === KEEPER && it.is === 'offers' && rest > 0) {
          p.position.set(mix(x, FRONT.x, goes ** 3) + there, // (round the phone)
            Math.max(step.y, -0.2) * 0.09, mix(z, FRONT.z, goes));
          p.rotation.y = mix(mix(me.turn, it.k < it.lasts / 2 ? -0.15 : -3.0, goes * (1 - faces)), FRONT.turn, faces);
          p.rotation.z += step.roll * 0.05 + 0.09 * again_;
        }
        p.look(side, mix(0.35 * (1 - eyes), low, rest) + yes * 0.8 + eyes * (0.15 + 0.4 * span(t, 4.75 + i * 0.1, 5.0 + i * 0.1, 6.0, 6.5))).lean(0.1 + yes * 0.1 + (i === KEEPER ? 0.45 * near + 0.16 * out_ + 0.08 * again_ : 0) + 0.55 * leans + 0.06 * Math.sin(clock * 0.5 + i)).bob(clock, i);
        same.position.set(p.position.x + (i === KEEPER ? 0.02 : 0.14), up + 0.03 * Math.sin(clock * 1.1 + i * 2), p.position.z - 0.1);
        grow(same, k * enter, SMALL);
        const turns = it.k * 2.2;
        const [l, r] = idly([-0.4, 0.55, 0.12], hold([0.4, 0.55, 0.12], [[draws, [0.24 + 0.13 * Math.sin(turns), 0.86 + 0.07 * Math.sin(turns * 2), 0.44]]]), s_, own);
        p.hands(l, r);
        if (i !== KEEPER) return;
        if (inHands > 0) {
          // By its foot, with both hands.
          const by = [-1, 1].map((side) => {
            const [dx, dz] = [rig.position.x - FOOT - bears.x, rig.position.z - bears.z];
            return [dx * cos - dz * sin + side * 0.13, rig.position.y - up_ + 0.24, dx * sin + dz * cos + 0.02];
          });
          p.hands(l.map((v, d) => mix(v, by[0][d], inHands)), r.map((v, d) => mix(v, by[1][d], inHands)));
          return;
        }
        if (it.is === 'offers' && rest > 0) {
          // Round their side with it, not through them.
          const at_ = hold(hold([0.4, 0.55, 0.12], [[behind, [0.14, 0.62, -0.42]]]), [[out_, [0.13, 0.6 + 0.12 * again_, 0.92 + 0.14 * again_]]]);
          at_[0] += 0.42 * Math.sin(Math.PI * out_);
          const both = seg(out_, 0.6, 1);
          p.hands(l.map((v, d) => mix(v, [at_[0] - 0.3, at_[1], at_[2]][d], both)), at_);
          p.updateMatrixWorld(true);
          gift.position.copy(group.worldToLocal(p.parts.upper.localToWorld(tip.set(...onBody([at_[0] - 0.15 * both, at_[1] + 0.05 + 0.12 * both, at_[2] + 0.03 * both])))));
          gift.rotation.set(-0.1 - 0.42 * both, // on their hands, not before their eye: it is for you
            p.rotation.y + 0.1, 0.06 * Math.sin(clock * 1.3) * both);
          return;
        }
        const [dx, dz] = [tip.x - x, tip.z - z];
        const to = [dx * c - dz * s, tip.y, dx * s + dz * c];
        p.hands(l, r.map((v, d) => mix(v, to[d], near)));
      });
    },
  };
}
