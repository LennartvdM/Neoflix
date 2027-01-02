/**
 * giants.js: the step one is in, in giant letters that go by behind everybody, hardly there.
 *
 * The owner, 2027-01-02: "What if we placed record reflect refine in giant letters in the backdrop of the story, subtle but large, almost like
 * subliminal"; and having had them behind the building, standing still: "It's too obscured and the scene transitions go too fast to read anything …
 * What if the words slowly scrolled in the background".
 *
 * They were laid over the picture then, with a pace of their own, first before the wall and then behind it ("It should still be behind the wall panels", "And larger").
 * And then: "The text should be lower and be part of the scene. It breaks perspective otherwise on transitions. We rely on the scroll to let people read it".
 *
 * So they stand just over the floor (on it, its far end cut off what the round letters have under the line), right behind the wall (`Z`), at every place its own: one sees them in the opening there, and in the window of the office before the city,
 * and they come and go with the building. Once one is there the word goes by, slowly (`PACE`), and on the way it stands still. By the film's own clock: whoever stops the film stops them.
 * In a room where more than one step happens the one goes before the other comes.
 * On the way into the corridor there are none ("it's distracting and people don't get time to read it anyway"): the one there was goes as soon as one sets off (`NONE`).
 *
 *   const giants = makeGiants(renderer)     giants.group: into the scene
 *   giants.draw(places, scene, t, much)     places: [{ name, x }] as the building has them now (building.js, `places`); scene: who is on
 */
import * as THREE from 'three';
import { PHASES } from '../../wider/content/places.js';
import { SCENES, roomOf } from '../world.js';
import { STORY } from '../places.js';
import { clamp, ease } from './kit.js';

const Z = -7.2; // (the back of the wall is at -6.85)
export const ENDS = Z - 0.02; // how far back the floor goes (stage.js)
const SIZE = 5.9; // of the letters, in units of the room: a capital is as high as two thirds of that
const PACE = 0.5; // units a second
const GAP = 0.4; // between a word and the same one again, in letters
const STARTS = -4.6; // where its first letter is when one comes in: just inside the opening (that is 5.5 to either side)
const HALF = 7.5; // as far as it goes behind the wall, to either side
const MUCH = 0.7; // of white. (A pale blue was tried too: gone before the city in the window.)
const COMES = 1; // seconds
const GOES = 0.35; // and as long to be gone for the corridor
const NONE = new Set(['rounds']);
const OVER = 0.2; // how far over the floor they stand
const at = (id) => STORY.findIndex((s) => s.id === id);
const STEPS = PHASES.map(({ name, from, to }) => ({ name, on: new Set(SCENES.story.slice(at(from), at(to) + 1)) }));
const PX = 360; // a letter on its sheet
const FOOT = 0.14; // what there is of it under the line they stand on

/** The word, white on black, cut to its own size: { map, wide: so many times its letters' size }. */
function written(name) {
  const g = document.createElement('canvas').getContext('2d');
  const font = `700 ${PX}px "Space Grotesk", sans-serif`;
  g.font = font;
  g.letterSpacing = `${-0.03 * PX}px`;
  const w = Math.ceil(g.measureText(name).width + 0.06 * PX);
  Object.assign(g.canvas, { width: w, height: PX });
  Object.assign(g, { font, letterSpacing: `${-0.03 * PX}px`, textBaseline: 'alphabetic', fillStyle: '#fff' });
  g.fillText(name, 0.02 * PX, (1 - FOOT) * PX);
  const map = new THREE.CanvasTexture(g.canvas);
  map.anisotropy = 4;
  return { map, wide: w / PX };
}

export function makeGiants(renderer) {
  const group = new THREE.Group();
  group.name = 'giants';
  const sheet = new THREE.PlaneGeometry(2 * HALF, SIZE).translate(0, (0.5 - FOOT) * SIZE, 0);
  const words = STEPS.map((step) => ({ ...step, map: null, wide: 1 }));
  const make = () => {
    const stuff = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      // Over nothing it is as solid as it is white; over what is there that stays as solid as it was (that says how much haze it is in: haze.js).
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendEquationAlpha: THREE.MaxEquation,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneFactor,
      uniforms: { map: { value: null }, much: { value: 0 }, goes: { value: new THREE.Vector3(0, 1, 1) }, ends: { value: new THREE.Vector2(-HALF, HALF) } },
      vertexShader: 'varying vec2 vP; void main(){ vP=vec2(position.x,uv.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform sampler2D map; uniform float much; uniform vec3 goes; uniform vec2 ends; varying vec2 vP;
        void main(){
          float far=(vP.x+goes.x)/${SIZE.toFixed(3)}; float x=far-floor(far/goes.z)*goes.z;
          if(vP.x<ends.x||vP.x>ends.y||x>=goes.y) discard;
          vec2 k=vec2(1./goes.y,1.);
          float a=textureGrad(map,vec2(x,vP.y)*k,dFdx(vec2(far,vP.y))*k,dFdy(vec2(far,vP.y))*k).r*much;
          gl_FragColor=vec4(a);
        }`,
    });
    const mesh = new THREE.Mesh(sheet, stuff);
    mesh.position.set(0, OVER, Z);
    mesh.visible = false;
    mesh.renderOrder = -70;
    mesh.layers.set(1); // (only the camera of the film itself sees it: in a recording made in this room there are no letters)
    group.add(mesh);
    return { mesh, u: stuff.uniforms, place: null, word: null, k: 0, gone: 0 };
  };
  const signs = [make(), make(), make(), make()]; // a place each, as many as there are behind and before one
  let over = false;
  document.fonts.load(`700 ${PX}px "Space Grotesk"`).catch(() => {}).then(() => words.forEach((word, i) => setTimeout(() => {
    if (over) return;
    Object.assign(word, written(word.name));
    renderer.initTexture(word.map);
  }, 60 * i)));
  let last = null;
  return {
    group,
    draw(places, scene, t, much = 1) {
      const jumps = last == null || t < last || t - last > 0.5; // (taken up at another moment: then it is there)
      const dt = jumps ? 0 : t - last;
      last = t;
      signs.forEach((o) => { if (o.place && !places.some((p) => p.name === o.place)) Object.assign(o, { place: null, word: null, k: 0 }); });
      const room = roomOf(scene);
      const none = NONE.has(scene);
      const now = none ? null : words.find((w) => w.on.has(scene)) ?? null;
      if (now && !signs.some((o) => o.place === room)) Object.assign(signs.find((o) => !o.place) ?? signs[0], { place: room, word: null, k: 0 });
      signs.forEach((o) => {
        const i = places.findIndex((p) => p.name === o.place);
        o.mesh.visible = i >= 0;
        if (i < 0) return;
        const { x } = places[i];
        // (What one leaves stays as it was, for as long as it is in sight.)
        const word = none ? null : o.place === room ? now : o.word;
        // Before it is in the window it is simply there.
        const step = jumps || Math.abs(x) > 14 ? 1 : dt / (none ? GOES : COMES);
        if (word !== o.word) o.k = clamp(o.k - step);
        if (word !== o.word && !o.k) Object.assign(o, { word, gone: 0 });
        if (word === o.word) o.k = clamp(o.k + step);
        o.gone += PACE * dt * ease.io(clamp(1.2 - Math.abs(x) / 5));
        o.mesh.visible = !!o.word?.map && o.k * much > 0;
        if (!o.mesh.visible) return;
        o.mesh.position.x = x;
        o.u.map.value = o.word.map;
        o.u.much.value = MUCH * much * ease.io(o.k);
        o.u.goes.value.set(o.gone - STARTS, o.word.wide, o.word.wide + GAP);
        // Where the next place is in the same hall there is no wall in between: to halfway.
        const to = (p, side) => (p ? side * Math.min(HALF, Math.abs(p.x - x) / 2) : side * HALF);
        o.u.ends.value.set(to(places[i - 1], -1), to(places[i + 1], 1));
      });
    },
    dispose() {
      over = true;
      words.forEach((word) => word.map?.dispose());
    },
  };
}
