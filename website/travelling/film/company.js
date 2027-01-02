/**
 * company.js — the three who work beside them: student, colleague,
 * resident. They tell nobody's story but their own: in `beside` they get
 * what was said, out of focus; in `offer` the student, who stood behind
 * that back from the first picture on, has an idea.
 *
 * One company for the whole film, as with the one it is about
 * (thinker.js): the next scene takes them over from where they are.
 *
 *   const them = company(scene)
 *   them.take(group, clock)     true: they were on already, and are simply there
 *   them.holds(group)
 *   them.lends(group, i, how, clock)   a scene with a team of its own: this is how they stand, for who takes over
 *   them.lent(group)            and somebody has: that team is them now
 *   them.leaves(group, clock)  the other way round: a scene with a team of its own goes on with it from here. How they stood, or null
 *   them.clears(k)              and what they had over their heads goes, 0..1
 *   them.put(i, { x, z, turn, … }, clock)
 *   them.heard[i]               what they have over their head (thinker.js, `same`)
 */
import * as THREE from 'three';
import { ROLE, ago, clamp, ease, grow, mix, person } from './kit.js';
import { thinker } from './thinker.js';

/** Where they stand, turned a little to us. The first is the student. */
export const BESIDE = [
  { x: -2.45, z: 1.0, turn: 1.15, tone: ROLE.other },
  { x: 1.95, z: 1.35, turn: -0.95, tone: ROLE.nurse },
  { x: 3.15, z: 0.3, turn: -1.05, tone: ROLE.guide },
];
const REST = { x: 0, y: 0, z: 0, turn: 0, roll: 0, size: 1, look: 0, down: 0, lean: 0.1, mask: 0, lx: -0.4, ly: 0.55, lz: 0.12, rx: 0.4, ry: 0.55, rz: 0.12 };
const TAKEN = 0.7;

const made = new WeakMap();
export function company(scene) {
  if (!made.has(scene)) made.set(scene, make(scene));
  return made.get(scene);
}
function make(scene) {
  const g = new THREE.Group();
  const people = BESIDE.map(({ tone }) => person({ tone }));
  const heard = BESIDE.map(() => thinker(scene).same());
  heard.forEach((o) => (o.visible = false)); // until a scene shows them: whoever opens the site further on and steps back has not been there
  g.add(...people, ...heard);
  let holder = null;
  let since = -9;
  let seen = -9;
  let from = [];
  let drawn = -9;
  let lender = null;
  let taken = false;
  let sizes = [];
  const shown = [];
  return {
    heard,
    take(group, clock) {
      if (holder === group) return false;
      const on = !!holder && clock - seen < 0.5 && shown[0]?.size > 0.5;
      from = on ? shown.map((s) => ({ ...s })) : [];
      taken = on && holder === lender;
      holder = group;
      since = clock;
      group.add(g);
      return on;
    },
    holds: (group) => holder === group,
    lends(group, i, how, clock) {
      if (Math.abs(clock - drawn) < 0.5) return; // they are still on elsewhere
      [holder, lender, seen] = [group, group, clock];
      shown[i] = { ...REST, ...how };
    },
    leaves(group, clock) {
      const on = holder && holder !== group && clock - seen < 0.5 && shown[0]?.size > 0.5;
      const were = on ? shown.map((s) => ({ ...s })) : null;
      if (on) people.forEach((p) => (p.visible = false));
      sizes = heard.map((o) => o.scale.x);
      holder = group;
      return were;
    },
    clears: (k) => heard.forEach((o, i) => o.visible && grow(o, 1 - k, sizes[i])),
    lent: (group) => taken && lender === group && holder !== group,
    put(i, how, clock) {
      const p = people[i];
      const s = { ...REST, ...BESIDE[i], ...how };
      delete s.tone;
      const k = clamp(ago(clock, since) / TAKEN);
      if (k < 1 && from[i]) for (const f in s) s[f] = mix(from[i][f], s[f], ease.io(k));
      shown[i] = s;
      [seen, drawn] = [clock, clock];
      grow(p, s.size);
      p.position.set(s.x, s.y, s.z);
      p.rotation.y = s.turn;
      p.rotation.z = s.roll;
      p.look(s.look, s.down).lean(s.lean).hands([s.lx, s.ly, s.lz], [s.rx, s.ry, s.rz]).bob(clock, i);
      if (s.mask > 0 || p.parts.mask) p.mask(s.mask);
    },
  };
}
