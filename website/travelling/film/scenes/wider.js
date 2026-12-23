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
 * on the floor. It is full: it gathers, and out of it hop three screens.
 * PLACE. In each somebody is good at something, with a camera on their
 * forehead, and one after another they show it (wider-acts.js). One puts the
 * papers down, sits down, and then sits lower, until their eyes are level.
 * One walks backwards before someone who is learning to walk again, hands
 * out, not touching. One shows a parent how to hold their child, and lets go.
 * The camera stands still, so whoever shows something comes up to it with room
 * and all (`FRONT`), and steps back for the next.
 * AFTER THAT now something happens in the one, now in the other, and never the
 * same: a stool that gives way, a hand that wants its papers back, on one foot.
 */
import * as THREE from 'three';
import { clamp, clay, ease, mix, rim, seg, slab, span } from '../kit.js';
import { poses, wide } from '../acting.js';
import { BOX } from '../hero.js';
import { SET, packed, parcel } from './packet.js';
import { bake, together } from './changed-bits.js';
import { improv } from '../improv.js';
import { ENDS, LIVES, bedside, holding, walking } from './wider-acts.js';

const JOURNEY = 5.6;
const LANDS = [3.85, 4.35];
const S = 0.42;
const FLOOR_AT = { x: 0.1, y: (BOX.h * S) / 2 + 0.02, z: 2.3 };
const H = 2.35;
const PLACES = [
  { x: -2.8, y: 0.3, z: 0.4, turn: 0.34, w: 2.5 },
  { x: 0.05, y: 1.05, z: -1.2, turn: 0, w: 3.2 },
  { x: 2.9, y: 0.3, z: 0.4, turn: -0.34, w: 2.5 },
];
/** And where it stands, that much larger, while it is the one that shows something. */
const FRONT = [
  { x: -2.3, y: 0.34, z: 0.9, turn: 0.2, s: 1.36 },
  { x: 0.05, y: 0.98, z: 1.45, turn: 0, s: 1.14 }, // before the other two, not through them
  { x: 2.4, y: 0.34, z: 0.9, turn: -0.2, s: 1.36 },
];
const COMES = 1.1; // seconds, to the front and back
/** When each begins, after arriving. The one before stays at the front until its point is made: eyes level, off the ball. */
const BEGINS = [0.2, 14.2, 26.4];
const DONE = BEGINS[2] + ENDS.holding + 1;
/** What goes on in there afterwards: one thing at a time, in one of the three. */
const after = improv(Object.fromEntries(Object.entries(LIVES).flatMap(([where, all]) => Object.entries(all).map(([is, lasts]) => [`${where} ${is}`, lasts]))), { seed: 6, pause: [2.2, 6] });
const WHERE = Object.keys(LIVES);
/** Out of the box, one by one: when they come, and when they stand. */
const HOPS = [4.74, 4.98, 5.22].map((at) => [at, at + 0.92]);
/** How high the box stands on itself: it lands, it gathers, and it gives with each that leaves. */
const boxes = poses([
  [0, { tall: 1 }], [0.12, { tall: 1 }], [0.3, { tall: 0.9 }], [0.62, { tall: 1.08 }, ease.out], [1.2, { tall: 1 }],
  [LANDS[0], { tall: 1 }], [LANDS[1], { tall: 1.09 }, ease.in], [LANDS[1] + 0.08, { tall: 0.84 }, ease.out], [LANDS[1] + 0.22, { tall: 1.04 }], [4.66, { tall: 0.82 }],
  [4.79, { tall: 1.12 }, ease.out], [4.94, { tall: 0.9 }], [5.04, { tall: 1.1 }, ease.out], [5.18, { tall: 0.9 }], [5.29, { tall: 1.1 }, ease.out], [5.48, { tall: 0.96 }], [5.7, { tall: 1 }],
]);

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
  g.add(bake(together(frame, back, floor)), inside);
  return { g, inside };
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
    still: JOURNEY + BEGINS[1] + 4.2,
    update({ tells, t, entered: e, out, left, clock, hero, cam, away }) {
      const again = t - e > 0.5;
      const here = 1 - out;
      const now = again ? DONE + e : t - JOURNEY;
      // It is lifted off the table, goes along, and comes down on the floor.
      const up = again ? 1 : seg(t, 0.32, 1.35);
      const lands = again ? 1 : seg(t, ...LANDS, ease.in);
      const floats = up * (1 - lands);
      const { tall } = again ? { tall: 1 } : boxes(t);
      const at = {
        x: mix(SET.x, FLOOR_AT.x, up),
        y: mix(mix(SET.y, 1.75, up), FLOOR_AT.y, lands) + 0.05 * floats * Math.sin(clock * 1.7),
        z: mix(SET.z, FLOOR_AT.z, up),
        s: mix(SET.s, S, lands),
      };
      // It gives from its foot. (The hero in it has no give: it keeps out of sight in there.)
      const low = (BOX.h / 2) * at.s * (tall - 1);
      const gives = Math.min(1, Math.abs(tall - 1) * 8);
      Object.assign(hero, at, { ry: 0.12 * floats * Math.sin(clock * 0.9), rz: -0.05 * floats, deep: 1, box: 1, lid: 1, glass: 0, light: 0, doing: 0, hands: 0, s: at.s * (1 - 0.16 * gives) * (1 - clamp(out * 2)) });
      sent.position.set(at.x, at.y + low, at.z);
      sent.rotation.set(0, hero.ry, hero.rz);
      // Whoever went on before it was tied sees it come up round what is there.
      const comes = again || packed() ? 1 : seg(t, 0, 0.35, ease.out);
      const size = at.s * 1.015 * comes * (1 - clamp(out * 2));
      sent.visible = size > 0.002;
      sent.scale.set(Math.max(size * wide(tall), 0.001), Math.max(size * tall, 0.001), Math.max(size * wide(tall), 0.001));

      const it = after(Math.max(now - DONE, 0));
      const [where, is] = it.is ? it.is.split(' ') : [];
      tells.at = [];
      acts.forEach(({ g, play, at: stands }, i) => {
        // To the front once the one before is as good as back.
        const [on, off] = [BEGINS[i], (BEGINS[i + 1] ?? DONE) - COMES];
        const shows = now < DONE ? span(now, on - 0.1, on - 0.1 + COMES, off - 0.1, off - 0.1 + COMES) : where === WHERE[i] ? span(it.k, 0, COMES, it.lasts - COMES, it.lasts) : 0;
        const p = {};
        for (const f of ['x', 'y', 'z', 'turn']) p[f] = mix(stands[f], FRONT[i][f], shows);
        const grown = mix(1, FRONT[i].s, shows);
        if (shows > 0.5) tells.now = i;
        tells.at.push([p.x, p.y + H * grown + 0.3, p.z]);
        // Out of the box to where they stand: a jump, thin on the way, and broad when they are there.
        const [from, till] = HOPS[i];
        const k = again ? 1 : clamp((t - from) / (till - from));
        const flies = ease.sine(k);
        const lift = Math.sin(Math.PI * k ** 0.85);
        const since = again ? 9 : t - till;
        const settles = since > 0 ? Math.exp(-since * 6) * Math.cos(since * 15) : 0;
        const high = 1 + 0.1 * lift * (1 - k) - (since > 0 ? 0.075 * settles * clamp(since * 14) : 0);
        g.position.set(mix(FLOOR_AT.x, p.x, flies) + (again && !left ? away : 0), mix(0.45, p.y, flies) + 0.95 * lift * (1 - 0.35 * k), mix(FLOOR_AT.z, p.z, flies));
        g.rotation.set(0, p.turn * flies, 0);
        const large = Math.max(ease.out(clamp(k * 1.25)) * here, 0);
        g.visible = large > 0.002;
        g.scale.set(Math.max(large * grown * wide(high), 0.001), Math.max(large * grown * high, 0.001), Math.max(large * grown, 0.001));
        // Who is in there comes down a moment after it.
        const jolt = since > 0 && since < 0.5 ? Math.sin((Math.PI * since) / 0.5) * 0.8 : 0;
        if (g.visible) play(now - BEGINS[i], clock, jolt, where === WHERE[i] ? { ...it, is } : null);
      });
      const back = again ? 1 : seg(t, 2.6, 5.4);
      Object.assign(cam, { x: 0, y: 3.1, z: 13.0, tx: 0, ty: 1.95, tz: 0 });
    },
  };
}
