/**
 * Not only surgery: "It isn't only about surgery. Film what you want to
 * pass on."
 *
 * (The owner, 2026-12-22: "another thing the LUMC and Veerle want is to
 * emphasise is that this isn't about surgery alone. […] later in the story
 * you can show how recording footage also helps with other interventions,
 * patient care, revalidation, bedside manners etc".)
 *
 * JOURNEY. One of the boxes travels on through the building and comes down
 * on the floor. Out of it come three screens.
 * PLACE. In each somebody is good at something, with a camera on their
 * forehead. One sits down by a bed, and listens. One walks backwards before
 * someone who is learning to walk again, hands out, not touching. One shows
 * a parent how to hold their child, and lets go.
 */
import * as THREE from 'three';
import { HAIR, HEAD, hair, INK, ROLE, ball, breath, clamp, clay, ease, grow, infant, mix, person, pill, rim, seg, slab, span, voice } from '../kit.js';
import { BOX } from '../hero.js';
import { worn } from '../thinker.js';
import { SET, parcel } from './packet.js';

const JOURNEY = 5.6;
const LANDS = [3.9, 4.6];
const S = 0.42;
const FLOOR_AT = { x: 0.1, y: (BOX.h * S) / 2 + 0.02, z: 2.3 };
const H = 2.35;
const PLACES = [
  { x: -2.8, y: 0.3, z: 0.4, turn: 0.34, w: 2.5 },
  { x: 0.05, y: 1.05, z: -1.2, turn: 0, w: 3.2 },
  { x: 2.9, y: 0.3, z: 0.4, turn: -0.34, w: 2.5 },
];
const SIZE = 0.92; // people, in there

/** A screen with depth: what is on it stands in it. */
function stage(tone, W) {
  const g = new THREE.Group();
  const white = clay('#f3f6fc');
  const frame = rim(W, H, 0.3, 0.1, white, { r: 0.26 });
  frame.position.set(0, H / 2, 0.42);
  const back = slab(W - 0.06, H - 0.06, 0.06, clay(tone), { r: 0.24 });
  back.position.set(0, H / 2, -0.72);
  const floor = slab(W - 0.14, 1.2, 0.08, clay('#e8eefa'), { r: 0.12 });
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0.1, -0.12);
  const inside = new THREE.Group();
  inside.position.set(0, 0.14, -0.15);
  g.add(frame, back, floor, inside);
  return { g, inside };
}
const near = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** By the bed: someone sits down, and listens. */
function bedside(into) {
  const bed = slab(1.5, 0.66, 0.13, clay('#ffffff'), { r: 0.14 });
  bed.rotation.x = -Math.PI / 2;
  bed.position.set(0.36, 0.6, 0.06);
  const legs = [-0.3, 0.94].map((x) => {
    const o = pill(0.035, 0.46, clay(INK.sky));
    o.position.set(x + 0.04, 0.29, 0.06);
    return o;
  });
  const cover = pill(0.24, 0.72, clay('#b9c8f6'));
  cover.rotation.z = Math.PI / 2;
  cover.scale.set(0.72, 1, 1.05);
  cover.position.set(0.54, 0.76, 0.06);
  const pillow = slab(0.4, 0.52, 0.14, clay('#ffffff'), { r: 0.12, bevel: 0.05 });
  pillow.rotation.set(-Math.PI / 2, -0.45, 0);
  pillow.position.set(-0.23, 0.78, 0.06);
  const head = ball(0.24, clay('#f7f9fd'));
  const locks = hair(HAIR.grey);
  locks.scale.setScalar(0.24 / HEAD.r);
  locks.rotation.set(-0.9, 0, 0.9, 'ZXY'); // they lie
  head.add(locks);
  head.position.set(-0.16, 0.9, 0.08);
  const palm = ball(0.07, head.material);
  palm.position.set(0.2, 0.84, 0.0);
  const p = person({ tone: ROLE.doctor });
  worn(p);
  const hums = voice({ rings: 2, r: 0.3 });
  const stool = pill(0.2, 0.05, clay('#ffffff'));
  stool.scale.y = 0.5;
  into.add(stool, bed, ...legs, cover, pillow, head, palm, p, hums);
  return (t, clock) => {
    // They come and stand; and sit down, so that they are no higher than who lies there.
    const sits = seg(t, 0.6, 1.6);
    const talks = Math.max(0, Math.sin(clock * 0.45)) > 0.25 ? 1 : 0;
    const soft = clamp(Math.sin(clock * 0.45) * 3);
    p.position.set(mix(-0.98, -0.74, sits), 0, -0.16);
    stool.position.set(-0.74, 0, -0.16);
    p.rotation.y = 1.0;
    p.look(-0.1, 0.28 + 0.2 * span(clock % 7, 2, 2.3, 2.5, 2.9)).lean(0.1 + 0.35 * sits).bob(clock, 1);
    p.hands([-0.3, 0.7, 0.3], [mix(0.38, 0.1, sits), mix(0.6, 1.2, sits), mix(0.2, 0.92, sits)]);
    grow(p, 1, SIZE * 0.86);
    head.position.y = 1.0 + 0.01 * Math.sin(clock);
    palm.position.y = 0.94 + 0.02 * breath(clock);
    // It is the patient who talks.
    hums.position.set(-0.34, 1.08, 0.08);
    hums.rotation.y = -1.9;
    hums.say(clock, talks * soft * sits * 0.8);
  };
}

/** Learning to walk again: between two bars, with someone before you. */
function walking(into) {
  const steel = clay(INK.sky);
  const bars = [-0.34, 0.3].flatMap((z) => {
    const bar = pill(0.03, 2.3, clay('#ffffff'));
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 0.68, z);
    return [bar, ...[-1.0, 1.0].map((x) => {
      const post = pill(0.028, 0.56, steel);
      post.position.set(x, 0.34, z);
      return post;
    })];
  });
  const walker = person({ tone: '#ffffff', hair: HAIR.grey });
  const guide = person({ tone: ROLE.nurse });
  worn(guide);
  into.add(...bars, walker, guide);
  return (t, clock) => {
    // Four steps there; they turn round; four steps back.
    const k = clock % 16;
    const there = (s) => {
      const n = clamp(s / 6, 0, 1) * 4;
      return (Math.floor(n) + ease.io(n % 1)) / 4;
    };
    const back = k > 8;
    const s = back ? k - 8 : k;
    const far = there(s - 0.6);
    const x = mix(-0.5, 0.5, back ? 1 - far : far);
    const flips = seg(s, 7.0, 7.9);
    const way = back ? -1 : 1;
    const stride = s > 0.6 && s < 6.6 ? Math.sin(((s - 0.6) / 1.5) * Math.PI * 2) : 0;
    const wobble = span(s, 3.4, 3.7, 3.9, 4.6);
    walker.position.set(x, 0.03 * Math.abs(stride), 0);
    walker.rotation.y = (Math.PI / 2) * way + Math.PI * flips * (back ? -1 : 1);
    walker.rotation.z = 0.05 * stride + 0.14 * wobble;
    const side = [0.42 * SIZE, 0.72, 0.12 + 0.16 * stride];
    walker.look(0, 0.5 - 0.5 * span(s, 5.8, 6.4, 7.4, 8)).lean(0.12).bob(clock, 2).hands([-0.36, side[1], 0.1 - 0.14 * stride], [0.36, side[1], side[2]]);
    grow(walker, 1, SIZE * 0.86);
    // Before them, all the way: hands out, and not touching.
    const gx = x + 0.72 * way * Math.cos(Math.PI * flips);
    const gz = 0.72 * Math.sin(Math.PI * flips);
    guide.position.set(gx, 0.02 * Math.abs(stride), gz);
    guide.rotation.y = Math.atan2(x - gx, -gz);
    guide.look(0, 0.12).lean(0.2 + 0.3 * wobble).bob(clock, 5).hands([-0.26, 0.74, 0.44 + 0.12 * wobble], [0.26, 0.74, 0.44 + 0.12 * wobble]);
    grow(guide, 1, SIZE * 0.86);
  };
}

/** Everyday care: how to hold them. And then you let go. */
function holding(into) {
  const parent = person({ tone: INK.porcelain, hair: HAIR.dark, bun: true });
  const nurse = person({ tone: ROLE.guide });
  worn(nurse);
  const child = infant({ size: 0.62 });
  into.add(parent, nurse, child);
  return (t, clock) => {
    const k = clock % 13;
    const helps = 1 - span(k, 4.2, 5.2, 10.6, 11.8);
    const rocks = Math.sin(clock * 1.1) * (1 - 0.7 * helps);
    parent.position.set(0.34, 0, 0.05);
    parent.rotation.y = -0.35;
    parent.rotation.z = 0.05 * rocks;
    parent.look(-0.1 - 0.5 * span(k, 5.6, 6.0, 6.8, 7.3), 0.85 - 0.6 * span(k, 5.6, 6.0, 6.8, 7.3)).lean(0.05).bob(clock, 3).hands([-0.3, 0.68, 0.42], [0.3, 0.66, 0.42]);
    grow(parent, 1, SIZE * 0.9);
    child.position.set(0.2 + 0.03 * rocks, 0.62, 0.46);
    child.rotation.set(0.35, -0.3, 0.16 + 0.05 * rocks);
    child.breathe(breath(clock, 3));
    nurse.position.set(mix(-0.72, -0.5, helps), 0, 0.1);
    nurse.rotation.y = 0.95;
    nurse.look(0.1, 0.5 - 0.35 * (1 - helps)).lean(0.1 + 0.25 * helps).bob(clock, 4);
    nurse.hands([mix(-0.36, -0.1, helps), mix(0.58, 0.7, helps), mix(0.18, 0.7, helps)], [mix(0.38, 0.24, helps), mix(0.58, 0.78, helps), mix(0.18, 0.72, helps)]);
    grow(nurse, 1, SIZE * 0.86);
  };
}

export default function wider() {
  const group = new THREE.Group();
  const acts = [[bedside, '#c9d6fb'], [walking, '#cfe9ec'], [holding, '#d3dcf6']].map(([act, tone], i) => {
    const { g, inside } = stage(tone, PLACES[i].w);
    group.add(g);
    return { g, play: act(inside), at: PLACES[i] };
  });
  // The box that was sent off; the hero is in it.
  const sent = parcel();
  group.add(sent);

  return {
    group,
    journey: JOURNEY,
    still: JOURNEY + 3.2,
    update({ t, entered: e, out, left, clock, hero, cam, away }) {
      const again = t - e > 0.5;
      const here = 1 - out;
      const now = t - JOURNEY;
      // It is lifted off the table, goes along, and comes down on the floor.
      const up = again ? 1 : seg(t, 0.1, 1.2);
      const lands = again ? 1 : seg(t, ...LANDS);
      const floats = up * (1 - lands);
      const at = {
        x: mix(SET.x, FLOOR_AT.x, up),
        y: mix(mix(SET.y, 1.75, up), FLOOR_AT.y, lands) + 0.05 * floats * Math.sin(clock * 1.7),
        z: mix(SET.z, FLOOR_AT.z, up),
        s: mix(SET.s, S, lands),
      };
      Object.assign(hero, at, { ry: 0.12 * floats * Math.sin(clock * 0.9), rz: -0.05 * floats, deep: 1, box: 1, lid: 1, glass: 0, light: 0, doing: 0, hands: 0, s: at.s * (1 - clamp(out * 2)) });
      sent.position.set(at.x, at.y, at.z);
      sent.rotation.set(0, hero.ry, hero.rz);
      grow(sent, 1 - clamp(out * 2), at.s * 1.015);

      acts.forEach(({ g, play, at: p }, i) => {
        // Out of the box, one by one, to where they stand.
        const k = again ? 1 : seg(t, 4.75 + i * 0.22, 5.95 + i * 0.22, ease.out);
        g.position.set(mix(FLOOR_AT.x, p.x, k) + (again && !left ? away : 0), mix(0.6, p.y, k) + 0.5 * Math.sin(Math.PI * k) * (1 - k), mix(FLOOR_AT.z, p.z, k));
        g.rotation.y = near(p.turn * k);
        grow(g, k * here);
        if (g.visible) play(Math.max(again ? 9 : 0, now - 0.3 - i * 0.2), clock);
      });
      const back = again ? 1 : seg(t, 2.6, 5.4);
      Object.assign(cam, { x: 0.25 * Math.sin(clock * 0.15) * back, y: mix(3.0, 3.1, back), z: mix(12.6, 13.0, back), tx: 0, ty: mix(1.9, 1.95, back), tz: 0 });
    },
  };
}
