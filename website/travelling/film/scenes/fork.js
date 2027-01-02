/**
 * The fork: "What do you want to ask them?" Eight questions, and a ninth room for whoever wants to begin.
 *
 * (The owner, 2026-12-25: "The eight questions could be a fork. Eight paths that show a simplified version
 * in their fork and the continue in the elaborate you already have and then at the end it cycles through the
 * rest and then back to the fork. The fork paths need their idel animation but also a hover animation".)
 *
 * JOURNEY. They leave the hall, by the front, and walk on. There is an open place, and nothing in it. They
 * walk across it as somebody who puts the lights on: where they have passed, a little room opens, and another
 * above it, and another. When they are gone there are nine.
 * PLACE. In each it is small and quiet (fork-acts.js). The one that is pointed at comes forward and grows, over the
 * others, and does its piece; the others give way, back and aside (wall.js). When nobody points, now this one and now
 * that one does its piece by itself, where it is: also under a finger there is something to see.
 * ON. The one that is chosen comes all the way to the front, and there it goes on, at its full size.
 */
import * as THREE from 'three';
import { GROUND, clamp, ease, groundIn, mix, rnd, seg } from '../kit.js';
import { poses } from '../acting.js';
import { strides } from '../carry.js';
import { niche } from '../niche.js';
import { thinker } from '../thinker.js';
import { SCENES } from '../../world.js';
import { H, ROOMS, looksOn, middleOf, standing } from '../wall.js';
import { ACTS } from './fork-acts.js';

const JOURNEY = 6.4;
const WAITS = 1.25;
const ARRIVES = 3.5;
/** Out of the hall by its middle, ahead of us; and across the place, along the front of it. */
const walks = poses([
  [0, { x: 0.02, z: -1.75, turn: -0.1 }], [0.3, { turn: 0 }], [WAITS + 0.35, { z: 2.85 }, ease.sine], [WAITS + 1.6, { z: 2.85 }], [WAITS + ARRIVES - 0.2, { z: 2.1 }, ease.sine], // (round the front of who has the phone)
  [WAITS + 0.05, { turn: 0.1 }], [WAITS + 0.5, { turn: Math.PI / 2 }],
  [WAITS + 0.3, { x: 0.02 }], [WAITS + ARRIVES - 0.5, { x: -0.6 }, ease.sine], [WAITS + ARRIVES + 0.1, { x: 0.4 }, ease.in], [JOURNEY + 1.9, { x: 10.5 }, (k) => k],
]);
const GONE = JOURNEY + 2;
const REACH = 1.15; // so many units behind them a room is all the way open
const [SHOWS, PAUSE] = [4.6, 2.2]; // one that does its piece by itself, and the time between two

export default function fork({ scene }) {
  const group = new THREE.Group();
  const rooms = [];
  /** The next of the rooms. */
  const makes = () => {
    const i = rooms.length;
    if (i >= ACTS.length) return;
    const [act, tone] = ACTS[i];
    const { g, inside, lies } = niche(tone, ROOMS[i].w, H);
    group.add(g);
    const play = act(inside, ROOMS[i].w);
    // Whoever comes in from the side is not there yet beyond the frame; nor what comes down from the ceiling (the owner, 2027-01-02: "The cameras aren't masked by the opening of the frame").
    const cut = [[1, 0], [-1, 0], [0, -1]].map(([x, y]) => new THREE.Plane(new THREE.Vector3(x, y, 0)));
    const ground = groundIn(cut);
    inside.traverse((o) => {
      if (o.material === GROUND) o.material = ground;
      else if (o.material) o.material.clippingPlanes = cut;
    });
    rooms.push({ g, lies, play, cut, near: 0, by: 0, k: 0, into: 0 });
  };
  const who = thinker(scene);
  let points = -1;
  let from = null; // where they were, if that was not the hall
  let last = null;

  return {
    group,
    makes,
    picks(n) {
      points = n;
    },
    /** Nobody brings anything here; what comes next comes from outside, round the back of the wall. */
    put: () => true,
    alone: 'back',
    journey: JOURNEY,
    arrive: ARRIVES,
    waits: WAITS,
    still: JOURNEY + 4,
    update({ tells, t, entered: e, out, left, to, came, clock, hero, cam, away, high }) {
      while (rooms.length < ACTS.length) makes(); // (whoever is here before that was done)
      const again = t - e > 0.5;
      const there = left ? 0 : away;
      const now = again ? e + 3 : t - JOURNEY;
      const step = clamp(clock - (last ?? clock), 0, 0.1);
      last = clock;
      if (left) points = -1;
      // Where we go on from here: into that one.
      const goes = !left || !to ? -1 : SCENES.questions.includes(to) ? SCENES.questions.indexOf(to) : to === 'yours' ? 8 : -1;

      // ── whoever puts the lights on ──
      let passes = 99;
      if (!again && t < GONE) {
        const one = walks(t);
        const f = strides(t, 0.15, GONE, clock);
        if (!left && !who.holds(group)) {
          from = came === 'units' ? null : who.near(clock) && who.was()?.size > 0.5 ? { ...who.was() } : { x: -8, z: 2.1, turn: Math.PI / 2 };
          who.take(group, clock, 0.4);
        }
        if (from) {
          // From anywhere: to the front, and along.
          const k = seg(t, 0.1, WAITS + 0.45, ease.sine);
          Object.assign(one, { x: mix(from.x, one.x, k), z: mix(from.z, one.z, k) });
          if (from.x < -7) one.turn = Math.PI / 2;
        }
        passes = one.x;
        if (who.holds(group)) who.put({ ...one, y: f.y, roll: f.roll, cam: 1, bubble: 0, look: 0.35 * Math.sin(clock * 0.9) * seg(t, WAITS + 1, WAITS + 2), size: 1 - out }, clock);
      } else if (!left && who.holds(group)) who.put({ ...(who.was() ?? {}), size: 0 }, clock);

      // ── which one ──
      const turn = Math.floor(Math.max(now - 2.4, 0) / (SHOWS + PAUSE));
      const within = Math.max(now - 2.4, 0) % (SHOWS + PAUSE);
      const row = Math.floor(turn / 9);
      const itself = !left && points < 0 && now > 2.4 && within < SHOWS ? (turn * 4 + row * 2 + Math.floor(rnd(row) * 3)) % 9 : -1;
      const open = left ? goes : points;
      rooms.forEach((o, i) => {
        o.near = clamp(o.near + (i === open ? 1 / 0.45 : -1 / 0.4) * step);
        o.by = clamp(o.by + (i === open || i === itself ? 1 / 0.45 : -1 / 0.6) * step);
        o.k = i === open || i === itself ? o.k + step : o.by > 0.01 ? o.k + step : 0;
      });
      rooms.forEach((o, i) => (o.into = i === goes ? o.into + step : 0));
      const all = standing(rooms.map((o) => ease.io(o.near)), rooms.map((o) => seg(o.into, 0, 0.9)), high);
      const middle = middleOf(high);
      tells.opens = [];
      all.forEach((at, i) => {
        const o = rooms[i];
        // Open once they have passed it: first at the foot, then the one above.
        const up = again ? 1 : clamp((passes - (ROOMS[i].x + there) - 0.1 - 0.55 * (2 - ROOMS[i].r)) / REACH);
        const k = up <= 0 ? 0 : up >= 1 ? 1 : ease.out(up) + 0.22 * Math.sin(Math.PI * up) * (1 - up);
        tells.opens.push([at.x + there, at.y, at.z + 0.57 * at.s, at.w * Math.max(k, 0.001), at.h * Math.max(k, 0.001), o.near]);
        o.g.visible = k * (1 - out) > 0.01;
        if (!o.g.visible) return;
        o.g.scale.setScalar(at.s * k);
        o.g.position.set(at.x + there, at.y + (at.h / 2) * (1 - k), at.z);
        const half = (at.w / 2 - 0.05 * at.s) * k;
        const x = at.x + there + group.position.x;
        const roof = at.y + at.h / 2 + (at.h / 2 - 0.05 * at.s) * k;
        [o.cut[0].constant, o.cut[1].constant, o.cut[2].constant] = [half - x, half + x, roof];
        o.play(clock, ease.io(o.by), o.k);
      });
      [...rooms.keys()].sort((a, b) => all[a].z - all[b].z || a - b).forEach((i, n) => rooms[i].lies(n));
      Object.assign(hero, { x: -24, y: 1.42, z: 0, s: 1 }); // (so far off that not even its shadow is in the room)
      const wide = again ? 1 : seg(t, WAITS + 0.8, WAITS + ARRIVES, ease.sine);
      const rests = looksOn(high);
      Object.assign(cam, { x: 0, y: mix(2.5, rests.y, wide), z: mix(12.4, rests.z, wide), tx: 0, ty: mix(1.4, rests.ty, wide), tz: 0 });
    },
  };
}
/** Nine rooms are a lot to make in one go: beforehand they get a turn each (`steps` in stage.js). */
fork.turns = ACTS.length;
