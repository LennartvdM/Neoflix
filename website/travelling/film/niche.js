/**
 * niche.js — a little room that stands open to us, as a picture in a comic: a screen with
 * depth, and what is on it stands in it. Three of them in `wider`, nine in `fork`.
 *
 *   const { g, inside, lies } = niche(tone, W, H)     its foot in the middle at 0, 0, 0; `inside`: where they stand
 *   lies(n)                                           over what it lies: 0 for the one at the back
 *
 * THE MASK. The rooms are drawn before everything else, from the back one to the front one, and just before a room
 * is drawn its own outline is punched out of what is there: a solid of its size that has no colour and
 * says "nothing here yet, as far as you can see" (depth 1). Then the room fills it. So no wall, bed or
 * head of another room can come through it, also not while the two are in the same spot. What stands before
 * them all is drawn afterwards, as ever.
 */
import * as THREE from 'three';
import { clay, rim, slab } from './kit.js';
import { bake, together } from './scenes/changed-bits.js';

export const FACE = 0.57; // how far the frame stands before the middle of a room
const PUNCH = new THREE.ShaderMaterial({
  colorWrite: false,
  depthFunc: THREE.AlwaysDepth,
  vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'void main(){ gl_FragColor = vec4(0.0); gl_FragDepth = 1.0; }',
});
function masked(g, W, H) {
  const hole = slab(W - 0.02, H - 0.02, 1.28, PUNCH, { r: 0.25, bevel: 0.01 });
  hole.position.set(0, H / 2, -0.11);
  hole.castShadow = hole.receiveShadow = false;
  g.add(hole);
  let is = null;
  /** All of it, at once; what lies over what within a room stays so. */
  return (n) => {
    if (n === is) return;
    is = n;
    g.traverse((o) => {
      o.userData.lies ??= o.renderOrder;
      o.renderOrder = -40 + 4 * n + (o === hole ? -1 : o.userData.lies / 100);
    });
  };
}
export function niche(tone, W, H) {
  const g = new THREE.Group();
  const white = clay('#f3f6fc');
  const frame = rim(W, H, 0.3, 0.1, white, { r: 0.26 });
  frame.position.set(0, H / 2, 0.42);
  const back = slab(W - 0.1, H - 0.1, 0.06, clay(tone), { r: 0.21 });
  back.position.set(0, H / 2, -0.72);
  const floor = slab(W - 0.16, 1.1, 0.08, clay('#e8eefa'), { r: 0.05 });
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0.1, -0.12);
  // One shell from front to back, with the frame's own round corners: nothing of it sticks out.
  const shell = rim(W - 0.03, H - 0.03, 1.18, 0.07, clay(tone), { r: 0.245 });
  shell.position.set(0, H / 2, -0.17);
  const inside = new THREE.Group();
  inside.position.set(0, 0.14, -0.15);
  // It stays light in there: its roof and frame give no shadow. (With these soft shadows whatever
  // receives one gives one too, so both are off.) On the back and the floor the people have theirs.
  const round = bake(together(frame, shell));
  round.castShadow = round.receiveShadow = false;
  g.add(round, bake(together(back, floor)), inside);
  return { g, inside, lies: masked(g, W, H) };
}
