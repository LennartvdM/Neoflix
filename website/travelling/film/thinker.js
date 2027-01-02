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
import { leads } from './pointing.js';
import { INK, LARGE, ROLE, ago, ball, clamp, clay, ease, glow, hoop, mix, person, slab, v3, asDrawn } from './kit.js';
import { gives } from './notice.js';
import { CLOUD, SCREEN, headcam } from './headcam.js';
import { wide } from './acting.js';
import { ON, lined } from './outline.js';

/** Going back: the second at which the one room is out of the window and the other not in it yet. Till then they are still there, and then here. */
export const MEETS = 1.05;
export const REST = {
  x: 0, y: 0, z: 0, turn: 0, roll: 0, size: 1,
  look: 0, down: 0, lean: 0,
  lx: -0.4, ly: 0.55, lz: 0.12, rx: 0.4, ry: 0.55, rz: 0.12,
  bx: 1.0, by: 2.6, bz: -0.2, bubble: 1, // where their thought is, and how large (0 none)
  cam: 0, // the camera on their forehead
  lit: 1, // and its light
  mask: 0, // at the table they wear one
  tall: 1, // stretched, or squashed (acting.js)
  real: 0, // what they think of is only in their head, and pale; 1: it has been on film, and has its colours (footage.js)
};
/** A place in the room, from where they stand (`x`, `y`, `z`, `turn`): what their hands want. */
export const reach = ({ x, y = 0, z, turn = 0 }, [tx, ty, tz]) => {
  const [c, s, dx, dz] = [Math.cos(turn), Math.sin(turn), tx - x, tz - z];
  return asDrawn([dx * c - dz * s, ty - y, dx * s + dz * c]);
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
  return leads(gives(g, 'puffs'), 'notion');
}

/** Where on a head the camera sits. */
export const BROW = { y: 0.17 * LARGE, z: 0.325 * LARGE };
/** The camera they wear, for on a head; or in someone's hands (`offer`). No band: it simply sits there (the owner). `.lit(k)`: its light. */
export function headset() {
  const g = new THREE.Group();
  const it = new THREE.Group(); // round its own middle
  it.position.set(0, BROW.y, BROW.z);
  it.scale.setScalar(LARGE * 0.92);
  const deep = clay('#5068d8'); // it is what this is about: it stands out from whoever wears it
  const body = slab(0.25, 0.165, 0.11, deep, { r: 0.045 });
  const eye = glow(INK.mint, 0.8);
  const ring = hoop(0.058, 0.014, clay('#ffffff'));
  ring.position.set(0.045, 0, 0.058);
  const lens = ball(0.055, eye);
  lens.position.set(0.045, 0, 0.052);
  lens.scale.z = 0.5;
  it.add(lined(body, undefined, ON.camera), ring, lens);
  g.add(leads(gives(it, 'nudges'), 'camera', { ball: 0.24 }));
  g.lit = (k) => {
    eye.color.set(INK.sky).lerp(MINT, k);
    eye.emissiveIntensity = 0.8 * k;
  };
  return g;
}
const MINT = new THREE.Color(INK.mint);
export function worn(p) {
  const g = headset();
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
  const thought = leads(gives(new THREE.Group(), 'puffs'), 'thought');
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

  const extra = []; // what one scene hangs on them
  return {
    one,
    /** Hangs `o` on their head, for the scene that shows it after `put`. Any `put` puts it away first: a scene that is left in a hurry has no moment to do it. */
    wears(o) {
      extra.push(o);
      one.parts.head.add(o);
    },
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
    /** The same thought, in someone else's head: the very same picture, as large as `bubble` 1. `.blur(k)`: as it is once it has been put into words. */
    same() {
      const o = new THREE.Group();
      const inside = shape.clone();
      const picture = film.thought.clone();
      const [near, far] = trail.slice(1).map((dot) => dot.clone());
      far.position.set(-half * 0.75, -half * 1.12, 0);
      near.position.set(-half * 0.85, -half * 1.4, 0);
      [near, far].forEach((dot) => ((dot.visible = true), dot.scale.setScalar(1.3)));
      picture.visible = true;
      const { uniforms, defines, vertexShader, fragmentShader } = picture.material;
      const blur = { value: 0 };
      picture.material = new THREE.ShaderMaterial({ transparent: true, defines, vertexShader, fragmentShader, uniforms: { ...uniforms, blur } });
      o.add(inside, picture, near, far);
      o.blur = (k) => (blur.value = k);
      return o;
    },
    /** The same picture once more, as something that films it has it: with corners and a light, 1 by 1, on a surface `ratio` times as wide as high. `.melt(k)`: how far it is not there. */
    filmed(ratio) {
      const { vertexShader, fragmentShader } = film.panes[1].material;
      const { uniforms } = film.panes[1].material;
      const tall = SCREEN.w / SCREEN.h / ratio; // what of its height fits
      const melt = { value: 1 };
      const o = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
        transparent: true, vertexShader, fragmentShader,
        uniforms: { ...uniforms, map: film.thought.material.uniforms.map, melt, says: { value: 0 }, lit: { value: 1 }, ratio: { value: ratio }, halfOf: { value: new THREE.Vector2(0.5, tall / 2) } },
      }));
      const uv = o.geometry.attributes.uv;
      for (let i = 0; i < uv.count; i += 1) uv.setY(i, 0.5 + (uv.getY(i) - 0.5) * tall);
      o.renderOrder = 5;
      o.melt = (k) => {
        melt.value = k;
        o.visible = k < 0.996;
      };
      return o;
    },
    holds: (group) => holder === group,
    /** They were there just now, in whatever scene: then they can walk along from it. */
    near: (clock) => !!holder && clock - seen < 0.5,
    /** How they stood there last. */
    was: () => shown,
    put(how, clock) {
      const k = takes > 0.02 ? clamp(ago(clock, since) / takes) : 1; // (at once is from the first picture on)
      const s = { ...REST, ...how };
      const old = from || { ...s, size: 0, bubble: 0 };
      if (k < 1) for (const f in s) s[f] = mix(old[f], s[f], ease.io(HANDS.has(f) ? clamp(k * 2.4) : k));
      shown = s;
      seen = clock;
      one.visible = s.size > 0.004;
      extra.forEach((o) => (o.visible = false));
      const slim = s.size * wide(s.tall);
      one.scale.set(Math.max(slim, 0.001), Math.max(s.size * s.tall, 0.001), Math.max(slim, 0.001));
      one.position.set(s.x, s.y, s.z);
      one.look(s.look, s.down).lean(s.lean).hands([s.lx, s.ly, s.lz], [s.rx, s.ry, s.rz]).bob(clock, 3).mask(s.mask);
      one.rotation.y = s.turn;
      one.rotation.z = s.roll;
      camera.visible = s.cam > 0.01;
      camera.scale.setScalar(Math.max(s.cam, 0.001));
      camera.lit(s.lit);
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
        o.position.y += 0.34 * (1 - u) + 0.02 * Math.sin(clock * 1.3 + i);
        o.scale.setScalar(clamp(b * 1.6));
      });
      film.recalls(s.real > 0.5);
      need[4] = thought.visible;
      return need[4];
    },
  };
}
