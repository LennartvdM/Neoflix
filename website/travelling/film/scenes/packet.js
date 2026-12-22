/**
 * Passed on: "Pack up what you learned. So others can use it too."
 *
 * (The owner, 2026-12-22: "What's more interesting is then how to
 * consolidate that stuff into a packet that can be shared amongst further
 * groups, community, documentation".)
 *
 * JOURNEY. Same table, same people. The screen comes down onto it and is a
 * box again, open. In goes the film; in go the three notes; and what is over
 * everyone's head comes down and goes in as well. The lid shuts, a band goes
 * round it.
 * PLACE. And then there is not one of it. It stays where it is, and three
 * leave: to another group, who bend over it at once; to the community, all
 * round the world; and into the cabinet, with the rest.
 */
import * as THREE from 'three';
import { INK, ROLE, ball, clamp, clay, ease, grow, mix, person, rim, seg, slab, span, thread, v3 } from '../kit.js';
import { BOX, SCREEN_DEEP, path } from '../hero.js';
import { NOTES, OPEN, headcam, note } from '../headcam.js';
import { placed } from '../carry.js';
import { STOOL, TABLE, meeting, over } from '../meeting.js';
import { thinker } from '../thinker.js';
import { STANDS, facing } from './together.js';

const JOURNEY = 4.2;
/** The box, once it stands on the table; `wider` takes it along. */
const S = 0.5;
export const SET = { x: -0.32, y: TABLE.y + (BOX.h * S) / 2, z: TABLE.z + 0.1, rx: 0, ry: 0, rz: 0, s: S };
const LEAVES = [0.5, 1.2, 1.9];
const TAKES = 1.5;
const SMALL = 0.2;
const GROUP = { x: -3.45, z: -2.3 };
const WORLD = { x: 0, y: 3.95, z: -3.2, r: 0.58 };
const CABINET = { x: 3.25, z: -1.9, w: 1.25, h: 2.5, d: 0.62 };
const ENDS = [[GROUP.x, 0.98, GROUP.z + 0.62], [WORLD.x, WORLD.y + 0.1, WORLD.z + WORLD.r], [CABINET.x, 1.5, CABINET.z + 0.12]];

/** The box, shut, as large as BOX: with a band, and what is in it on its front. */
export function parcel() {
  const g = new THREE.Group();
  g.add(slab(BOX.w, BOX.h, BOX.d, clay(INK.porcelain), { r: 0.3 }));
  const b = band();
  g.add(b);
  return g;
}
function band() {
  const g = new THREE.Group();
  const teal = clay('#7fcfd4');
  const strap = slab(0.42, BOX.h + 0.05, BOX.d + 0.12, teal, { r: 0.05, bevel: 0.02 });
  strap.position.set(-1.05, 0, 0.02);
  const mark = thread({ r: 0.07, closed: true, steps: 80 });
  mark.run(Array.from({ length: 32 }, (_, i) => path(i / 32)).map((o) => o.set((o.x + 0.06) * 1.15, (o.y - 0.25) * 1.7, 0)));
  mark.position.set(0.4, 0, BOX.d / 2 + 0.12);
  mark.show(0, 1, 1, 0);
  g.add(strap, mark);
  return g;
}

export default function packet({ scene }) {
  const group = new THREE.Group();
  const inner = headcam(scene);
  const lens = { ...inner, of: 'packet', on: false, whole: false };
  const who = thinker(scene);
  const room = meeting(scene);
  if (!room.group.parent) room.take(group);
  const mine = room.people[0];

  const seal = band();
  group.add(seal);
  const slips = NOTES.map(({ tone }) => {
    const o = note(tone);
    group.add(o);
    return o;
  });
  // What they had over their heads.
  const gifts = room.people.slice(1).map(() => {
    const o = thread({ r: 0.052, closed: true, steps: 70 });
    o.run(Array.from({ length: 32 }, (_, i) => path(i / 32)).map((q) => q.set((q.x + 0.06) * 0.85, (q.y - 0.25) * 0.95, q.z * 0.2)));
    o.show(0, 1, 1, 0);
    group.add(o);
    return o;
  });
  // What is there to send it to stands with the place.
  const place = new THREE.Group();
  group.add(place);
  const copies = ENDS.map(() => {
    const o = parcel();
    place.add(o);
    return o;
  });

  // Another group.
  const others = [[-0.62, 0.1, ROLE.nurse], [0, -0.35, ROLE.guide], [0.62, 0.05, ROLE.other]].map(([x, z, tone]) => {
    const p = person({ tone, size: 0.86 });
    p.position.set(GROUP.x + x, 0, GROUP.z + z);
    place.add(p);
    return p;
  });
  // The community: the world, and who is in it.
  const globe = new THREE.Group();
  globe.position.set(WORLD.x, WORLD.y, WORLD.z);
  const turns = new THREE.Group();
  turns.add(ball(WORLD.r, clay('#b4c5f7')));
  const pins = Array.from({ length: 9 }, (_, i) => {
    const y = 0.75 - (i / 8) * 1.35;
    const a = i * 2.4;
    const r = Math.sqrt(1 - y * y);
    const o = v3(Math.cos(a) * r, y, Math.sin(a) * r);
    const pin = ball(0.06, clay([INK.iris, '#74bcc6', INK.slate][i % 3]));
    pin.position.copy(o).multiplyScalar(WORLD.r + 0.02);
    turns.add(pin);
    return { o, pin };
  });
  const arcs = [[0, 3], [3, 5], [5, 2], [2, 4], [4, 7], [1, 6]].map(([a, b]) => {
    const line = thread({ r: 0.014, steps: 40 });
    line.run([0, 0.25, 0.5, 0.75, 1].map((k) => pins[a].o.clone().lerp(pins[b].o, k).normalize().multiplyScalar(WORLD.r * (1.04 + 0.22 * Math.sin(Math.PI * k)))));
    turns.add(line);
    return line;
  });
  globe.add(turns);
  // Documentation.
  const cabinet = new THREE.Group();
  const { w, h, d } = CABINET;
  const back = slab(w - 0.04, h - 0.04, 0.06, clay(INK.mist), { r: 0.1 });
  back.position.z = -d / 2 + 0.03;
  cabinet.add(rim(w, h, d, 0.09, clay('#ffffff'), { r: 0.12 }), back);
  [-0.42, 0.36].forEach((y) => {
    const o = slab(w - 0.14, 0.06, d - 0.06, clay('#ffffff'), { r: 0.02, bevel: 0.01 });
    o.position.y = y;
    cabinet.add(o);
  });
  const file = (x, y, tall, tone) => {
    const o = slab(0.13, tall, d - 0.2, clay(tone), { r: 0.03, bevel: 0.012 });
    o.position.set(x, y + tall / 2, 0);
    cabinet.add(o);
  };
  ['#a5b4f5', INK.sky, '#9ad4d8', INK.sky, '#a5b4f5', '#9ad4d8'].forEach((tone, i) => file(-0.42 + i * 0.165, 0.4, 0.56 + 0.08 * (i % 3), tone));
  [INK.sky, '#9ad4d8', '#a5b4f5', INK.sky, INK.sky].forEach((tone, i) => file(-0.42 + i * 0.165, -1.13, 0.5 + 0.07 * ((i * 2) % 3), tone));
  cabinet.position.set(CABINET.x, h / 2, CABINET.z);
  cabinet.rotation.y = -0.3;
  place.add(globe, cabinet);
  const [a, b, c] = [v3(), v3(), v3()];

  return {
    group,
    lens,
    journey: JOURNEY,
    arrive: 1,
    still: JOURNEY + 4.6,
    update({ t, entered: e, out, left, clock, hero, cam, away }) {
      const again = t - e > 0.5;
      const here = 1 - out;
      const now = t - JOURNEY + (again ? 8 : 0);
      const there = left ? 0 : away;
      place.position.x = there;
      const down = seg(t, 0.2, 1.7);
      const deep = seg(t, 1.2, 2.0);
      const shut = seg(t, 3.0, 3.7);
      const screen = placed(STANDS);
      Object.assign(hero, screen);
      for (const f of ['x', 'y', 'z', 's']) hero[f] = mix(screen[f], SET[f], down);
      hero.y += 0.35 * Math.sin(Math.PI * down);
      Object.assign(hero, { deep: mix(SCREEN_DEEP, 1, deep), lid: shut, light: 0.8 * deep * (1 - shut), glass: 0 });
      if (!left) room.take(group);
      if (room.holds(group)) room.draw({ at: there, here, rides: again });

      // ── the film goes in ──
      const came = left ? 0 : inner.take(group);
      const melt = Math.max(came * (1 - seg(e, 0.2, 0.7)), seg(t, 1.5, 2.1), clamp(out * 2));
      lens.on = inner.holds(group) && melt < 0.995;
      if (inner.holds(group)) {
        if (!left) inner.on(clock);
        inner.show({ melt, lit: 0, says: 0, noted: t < 1.7 ? 3 : 0 });
      }
      // ── and everything else ──
      b.set(hero.x, hero.y + 0.05, hero.z + 0.1);
      slips.forEach((o, i) => {
        const k = seg(t, 1.7 + i * 0.13, 2.45 + i * 0.13);
        o.visible = !again && t >= 1.7 && k < 1 && !left;
        if (!o.visible) return;
        a.copy(inner.noteAt(i)).multiplyScalar(hero.s / OPEN.s).add(c.set(hero.x, hero.y, hero.z + (BOX.d / 2) * hero.s));
        o.position.copy(a).lerp(b, k);
        o.position.y += 0.75 * Math.sin(Math.PI * k);
        o.position.z += 0.7 * Math.sin(Math.PI * k);
        o.rotation.set(0, 0, k * 2.5 + NOTES[i].roll);
        o.scale.setScalar(mix(0.6, 0.4, k));
      });
      room.people.slice(1).forEach(({ x, z }, i) => {
        const k = seg(t, 1.9 + i * 0.14, 2.9 + i * 0.12);
        const o = gifts[i];
        o.visible = !again && k < 1 && !left;
        if (!o.visible) return;
        over(i + 1, { x, z }, o.position).lerp(b, k);
        o.position.y += 0.4 * Math.sin(Math.PI * k);
        o.position.z += 0.5 * Math.sin(Math.PI * k);
        o.scale.setScalar(0.4 * mix(1, 0.7, k) * seg(e, 0, 0.3));
      });
      seal.position.set(hero.x, hero.y, hero.z);
      grow(seal, seg(t, 3.6, 4.1, ease.out) * (1 - clamp(out * 3)), hero.s);

      // ── three leave ──
      const lands = LEAVES.map((s) => s + TAKES);
      copies.forEach((o, i) => {
        const k = seg(now, LEAVES[i], lands[i]);
        a.set(...ENDS[i]);
        o.position.set(SET.x, SET.y, SET.z).lerp(a, k);
        o.position.y += [0.9, 0.5, 0.9][i] * Math.sin(Math.PI * k);
        o.position.z += 0.4 * Math.sin(Math.PI * k);
        o.rotation.set(0, [0.25, 0, -0.3][i] * k + 0.5 * Math.sin(Math.PI * k), 0);
        // On the world it does not stay a thing.
        const spreads = i === 1 ? 1 - seg(now, lands[1] + 0.1, lands[1] + 0.8) : 1;
        grow(o, k > 0 ? spreads * here : 0, mix(S * 0.98, SMALL * (i === 2 ? 1.25 : 1), seg(k, 0, 0.7)));
      });
      const comes = again ? 1 : seg(t, 2.6, 3.8, ease.out);
      others.forEach((p, i) => {
        const has = seg(now, lands[0] - 0.4, lands[0] + 0.3 + i * 0.15);
        p.rotation.y = mix(facing([p.position.x, p.position.z], [0, 0.6]), facing([p.position.x, p.position.z], [GROUP.x, GROUP.z + 0.75]), has);
        const waits = mix(0.05, 0.55 + 0.1 * Math.sin(clock * 0.8 + i), has);
        p.look((1 - has) * 0.1, waits - 0.35 * span(now, 5 + i * 0.4, 5.3 + i * 0.4, 5.9 + i * 0.4, 6.3 + i * 0.4)).lean(0.1 + 0.3 * has).bob(clock, i + 3);
        if (i === 1) p.hands([mix(-0.4, -0.42, has), mix(0.55, 0.98, has), mix(0.12, 0.98, has)], [mix(0.4, 0.42, has), mix(0.55, 0.98, has), mix(0.12, 0.98, has)]);
        grow(p, seg(comes, i * 0.12, 0.7 + i * 0.12) * here, 0.86);
      });
      grow(globe, comes * here);
      turns.rotation.y = clock * 0.16;
      turns.rotation.x = 0.25;
      arcs.forEach((o, i) => o.show(0, seg(now, lands[1] + 0.2 + i * 0.3, lands[1] + 1.1 + i * 0.3, ease.sine), now > lands[1] + 0.2 + i * 0.3 ? here : 0, 0.1));
      pins.forEach(({ pin }, i) => pin.scale.setScalar(1 + 0.5 * span(now, lands[1] + 0.4 + i * 0.2, lands[1] + 0.7 + i * 0.2, lands[1] + 0.9 + i * 0.2, lands[1] + 1.5 + i * 0.2)));
      grow(cabinet, comes * here);

      // ── and those at the table watch it go ──
      if (!left) who.take(group, clock, 0.6);
      room.people.forEach(({ p, x, z, turn: seat, own }, i) => {
        const near = (q) => Math.atan2(Math.sin(q), Math.cos(q));
        const to = (o) => clamp(near(facing([x, z], o) - seat), -1.2, 1.2);
        const box = to([SET.x, SET.z]);
        // Each after another one.
        const mineIs = [2, 2, 0, 0, 1][i];
        const after = span(now, LEAVES[mineIs] + 0.1, LEAVES[mineIs] + 0.6, LEAVES[mineIs] + 3, LEAVES[mineIs] + 3.8);
        const look = mix(box * 0.7 * seg(t, 0.4, 1.4), to(ENDS[mineIs].filter((_, n) => n !== 1)) * 0.8, after);
        const lift = -0.3 * after + 0.35 * seg(t, 0.4, 1.4) * (1 - after);
        const gives = span(t, 1.6 + i * 0.1, 2.0 + i * 0.1, 2.8, 3.3);
        const hands = [[-0.38, 0.6, 0.2], [mix(0.38, 0.2, gives), mix(0.6, 0.95, gives), mix(0.2, 0.62, gives)]];
        if (own) {
          if (who.holds(group)) who.put({ x, y: STOOL, z, turn: seat, look, down: lift, lean: 0.12 + 0.2 * gives, lx: -0.38, ly: 0.6, lz: 0.2, rx: hands[1][0], ry: hands[1][1], rz: hands[1][2], size: 1 - clamp(out * 1.4), bubble: 0 }, clock);
          return;
        }
        if (!room.holds(group)) return; // `together` goes on with them
        p.position.set(x, STOOL, z);
        p.rotation.y = seat;
        p.look(look, lift).lean(0.12 + 0.2 * gives).hands(...hands).bob(clock, i);
        grow(p, 1 - clamp(out * 1.3));
      });
      const wide = seg(t, 0.4, 3.6);
      Object.assign(cam, { x: 0.15 + 0.3 * Math.sin(clock * 0.15) * wide, y: mix(3.55, 3.6, wide), z: mix(12.6, 13.8, wide), tx: 0, ty: mix(1.95, 2.05, wide), tz: 0 });
    },
  };
}
