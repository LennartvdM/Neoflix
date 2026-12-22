/**
 * thinker.js — the one who is good at it, and what goes on in their head.
 *
 * The owner, 2026-12-22: "The start story is that the leading professional
 * keeps all their experience and insights to themselves, not because
 * they're selfish but because they lack the means to share it, which means
 * that all these events take place inside their head or in a thought
 * bubble without anyone to access this."
 *
 * One person for the first three sentences. The scene that is on takes
 * them over where they are, so they walk from the one into the next.
 * What is in the bubble is what they see (headcam.js, `thought`): the same
 * picture that is on a screen later on, for everyone.
 *
 *   const one = thinker(scene)
 *   one.take(group, clock)       this scene has them now (`seconds` to become as it wants them)
 *   one.put(how, clock)          stands, looks, thinks like this (see REST)
 */
import * as THREE from 'three';
import { HEAD, INK, ROLE, ball, clamp, clay, ease, glow, hoop, mix, person, slab, v3 } from './kit.js';
import { CLOUD, SCREEN, headcam } from './headcam.js';

export const REST = {
  x: 0, y: 0, z: 0, turn: 0, roll: 0, size: 1,
  look: 0, down: 0, lean: 0,
  lx: -0.4, ly: 0.55, lz: 0.12, rx: 0.4, ry: 0.55, rz: 0.12,
  bx: 1.0, by: 2.6, bz: -0.2, bubble: 1, // where their thought is, and how large (0 none)
  dark: 0, // how much of it can be seen: 1 nothing
  cam: 0, // the camera on their forehead
};
const HANDS = new Set(['lx', 'ly', 'lz', 'rx', 'ry', 'rz']); // let go at once
const TAKEN = 0.9; // seconds in which one scene's way becomes the next's

/** A cloud of porcelain, as large as `CLOUD` in half screens; `more` is its edge. */
export function cloud(stuff, more = 0.075) {
  const g = new THREE.Group();
  CLOUD.forEach(([x, y, r]) => {
    const o = ball(r + more, stuff);
    o.position.set(x, y, -0.13);
    o.scale.z = 0.13 / (r + more);
    g.add(o);
  });
  return g;
}

/** Someone else's thought: a small cloud with one thing in it. */
export function notion(mark) {
  const g = new THREE.Group();
  const white = clay('#ffffff');
  const dots = [[0.13, -0.35, -1.12], [0.085, -0.42, -1.42]].map(([r, x, y]) => {
    const o = ball(r, white);
    o.position.set(x, y, 0);
    return o;
  });
  mark.position.z = 0.12;
  g.add(cloud(white, 0.02), mark, ...dots);
  return g;
}

/** The camera they wear, for on a head. */
export function worn(p) {
  const g = new THREE.Group();
  const dark = clay('#262b3d');
  const strap = hoop(HEAD.r * 1.085, 0.02, dark);
  strap.rotation.x = Math.PI / 2 - 0.2;
  strap.position.y = 0.09;
  const body = slab(0.19, 0.125, 0.085, dark, { r: 0.035 });
  body.position.set(0, 0.17, 0.325);
  const lens = ball(0.042, glow(INK.mint, 0.8));
  lens.position.set(0.035, 0.17, 0.365);
  lens.scale.z = 0.5;
  g.add(strap, body, lens);
  p.parts.head.add(g);
  return g;
}

const made = new WeakMap();
export function thinker(scene) {
  if (!made.has(scene)) made.set(scene, make(scene));
  return made.get(scene);
}

function make(scene) {
  const g = new THREE.Group();
  const one = person({ tone: ROLE.doctor });
  const camera = worn(one);
  const film = headcam(scene);
  const white = clay('#f4f7fc');
  const [pale, night] = [new THREE.Color('#f4f7fc'), new THREE.Color(INK.night)];
  const thought = new THREE.Group();
  const half = SCREEN.h / 2;
  const shape = cloud(white);
  shape.scale.setScalar(half);
  film.thought.position.z = 0.03;
  thought.add(shape, film.thought);
  const trail = [0.075, 0.11, 0.16].map((r) => ball(r, white));
  g.add(one, thought, ...trail);

  let holder = null;
  let since = 0;
  let takes = TAKEN;
  let from = null;
  let shown = null;
  let seen = -9; // when that was
  const [head, low] = [v3(), v3()];
  const need = [false, false, false, false, false];

  return {
    one,
    /** For the scene that has them: the picture in the bubble is recorded while it is there (`lens` in stage.js). */
    lens: (of) => ({ ...film, of, on: false, hang() {}, record: (...all) => film.record(...all, { need, first: false }) }),
    take(group, clock, seconds = TAKEN) {
      if (holder === group) return;
      takes = seconds;
      from = holder && shown && clock - seen < 0.5 ? shown : null; // else they come anew
      holder = group;
      since = clock;
      group.add(g);
    },
    /** The same thought, in someone else's head: the very same picture, as large as `bubble` 1. */
    same() {
      const o = new THREE.Group();
      const inside = shape.clone();
      const picture = film.thought.clone();
      const [near, far] = trail.slice(1).map((dot) => dot.clone());
      far.position.set(-half * 0.75, -half * 1.12, 0);
      near.position.set(-half * 0.85, -half * 1.4, 0);
      [near, far].forEach((dot) => ((dot.visible = true), dot.scale.setScalar(1.3)));
      picture.visible = true;
      o.add(inside, picture, near, far);
      return o;
    },
    holds: (group) => holder === group,
    put(how, clock) {
      const k = clamp((clock - since) / takes);
      const s = { ...REST, ...how };
      const was = from || { ...s, size: 0, bubble: 0 };
      if (k < 1) for (const f in s) s[f] = mix(was[f], s[f], ease.io(HANDS.has(f) ? clamp(k * 2.4) : k));
      shown = s;
      seen = clock;
      one.visible = s.size > 0.004;
      one.scale.setScalar(Math.max(s.size, 0.001));
      one.position.set(s.x, s.y, s.z);
      one.look(s.look, s.down).lean(s.lean).hands([s.lx, s.ly, s.lz], [s.rx, s.ry, s.rz]).bob(clock, 3);
      one.rotation.y = s.turn;
      one.rotation.z = s.roll;
      camera.visible = s.cam > 0.01;
      camera.scale.setScalar(Math.max(s.cam, 0.001));
      one.updateMatrixWorld(true);
      one.parts.head.getWorldPosition(head).sub(g.parent.position);
      // The bubble floats after the head; the small ones lead up to it.
      const b = s.bubble;
      thought.visible = b > 0.01;
      thought.scale.setScalar(Math.max(b, 0.001));
      thought.position.set(s.x + s.bx, s.y + s.by + 0.035 * Math.sin(clock * 0.9), s.z + s.bz);
      low.set(thought.position.x - half * 1.0 * b, thought.position.y - half * 0.62 * b, thought.position.z);
      trail.forEach((o, i) => {
        const u = (i + 0.75) / 3.3;
        o.visible = b > 0.03 && one.visible;
        o.position.lerpVectors(head, low, u);
        o.position.y += 0.22 * (1 - u) + 0.02 * Math.sin(clock * 1.3 + i);
        o.scale.setScalar(clamp(b * 1.6));
      });
      white.color.copy(pale).lerp(night, s.dark);
      white.envMapIntensity = mix(0.6, 0.25, s.dark);
      film.thought.material.uniforms.ink.value = s.dark;
      need[4] = thought.visible && s.dark < 0.99;
      return need[4];
    },
  };
}
