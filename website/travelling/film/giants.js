/**
 * giants.js: the step one is in, in giant letters that go by behind everybody, hardly there.
 *
 * The owner, 2027-01-02: "What if we placed record reflect refine in giant letters in the backdrop of the story, subtle but large, almost like
 * subliminal"; and having had them behind the building, standing still: "It's too obscured and the scene transitions go too fast to read anything …
 * What if the words slowly scrolled in the background".
 *
 * So they go by slowly, by themselves (`PACE`), and by the picture and not by the room: whoever walks on sees the building go past, and the word drift on
 * as if nothing happened. They were before the wall for a moment, over all of it. The owner: "It should still be behind the wall panels", "And larger". So they
 * are right behind it (`Z`): in the openings, and in the window of the office before the city. They go by the film's own clock: whoever stops the film stops them.
 *
 *   const giants = makeGiants(renderer)     giants.group: into the scene
 *   giants.draw(scene, t, camera, { w, h, x, tall }, much)      what is on, when, and where the picture stands in the window
 */
import * as THREE from 'three';
import { PHASES } from '../../wider/content/places.js';
import { SCENES } from '../world.js';
import { STORY } from '../places.js';
import { clamp } from './kit.js';

const Z = -7.2; // (the back of the wall is at -6.85)
/** In heights of the frame: how large the letters are, how fast they go (a second), the room between a word and the same one again (in letters). */
const [SIZE, PACE, GAP] = [0.62, 0.04, 0.45];
/** In heights of the window: where a capital begins. Just under the bar, and the same at every place. */
const TOP = 0.075;
const CAPITAL = 0.7; // of the letters' size
const MUCH = 0.7; // of white. (A pale blue was tried too: gone before the city in the window.)
const COMES = 1; // (seconds) and the next one only when the last is gone: both at once were one heap of letters
const at = (id) => STORY.findIndex((s) => s.id === id);
const STEPS = PHASES.map(({ name, from, to }) => ({ name, on: new Set(SCENES.story.slice(at(from), at(to) + 1)) }));
const PX = 360; // a letter on its sheet

/** The word, white on black, cut to its own size: { map, wide: so many times its letters' size }. */
function written(name) {
  const g = document.createElement('canvas').getContext('2d');
  const font = `700 ${PX}px "Space Grotesk", sans-serif`;
  g.font = font;
  g.letterSpacing = `${-0.03 * PX}px`;
  const w = Math.ceil(g.measureText(name).width + 0.06 * PX);
  Object.assign(g.canvas, { width: w, height: PX });
  Object.assign(g, { font, letterSpacing: `${-0.03 * PX}px`, textBaseline: 'alphabetic', fillStyle: '#fff' });
  g.fillText(name, 0.02 * PX, 0.86 * PX);
  const map = new THREE.CanvasTexture(g.canvas);
  map.anisotropy = 4;
  return { map, wide: w / PX };
}

export function makeGiants(renderer) {
  const group = new THREE.Group();
  group.name = 'giants';
  const flat = new THREE.PlaneGeometry(2, 2);
  const words = STEPS.map(({ name, on }) => {
    const stuff = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      // Over nothing it is as solid as it is white; over a wall that stays as solid as it was (that says how much haze it is in: haze.js).
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendEquationAlpha: THREE.MaxEquation,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneFactor,
      uniforms: { map: { value: null }, much: { value: 0 }, plane: { value: new THREE.Vector3() }, lies: { value: new THREE.Vector4() }, goes: { value: new THREE.Vector3(0, 1, 1) } },
      // The whole picture, as deep everywhere as a wall at `Z` would be there.
      vertexShader: 'uniform vec3 plane; uniform vec4 lies; varying vec2 vP; void main(){ vP=position.xy*lies.xy+lies.zw; gl_Position=vec4(position.xy,dot(plane,vec3(position.xy,1.)),1.); }',
      fragmentShader: `uniform sampler2D map; uniform float much; uniform vec3 goes; varying vec2 vP;
        void main(){
          float x=(vP.x+goes.x)/${SIZE.toFixed(3)}; x-=floor(x/goes.z)*goes.z;
          vec2 u=vec2(x/goes.y,vP.y/${SIZE.toFixed(3)}+.5);
          if(u.x>=1.||u.y<=0.||u.y>=1.) discard;
          float a=textureGrad(map,u,vec2(dFdx(vP.x)/(${SIZE.toFixed(3)}*goes.y),0.),vec2(0.,dFdy(vP.y)/${SIZE.toFixed(3)})).r*much;
          gl_FragColor=vec4(a);
        }`,
    });
    const mesh = new THREE.Mesh(flat, stuff);
    mesh.frustumCulled = mesh.visible = false;
    mesh.renderOrder = -70;
    mesh.layers.set(1); // (only the camera of the film itself sees it: in a recording made in this room there are no letters)
    group.add(mesh);
    return { name, on, mesh, u: stuff.uniforms, k: 0, from: 0 };
  });
  let gone = false;
  document.fonts.load(`700 ${PX}px "Space Grotesk"`).catch(() => {}).then(() => words.forEach((o, i) => setTimeout(() => {
    if (gone) return;
    const { map, wide } = written(o.name);
    o.u.map.value = map;
    o.u.goes.value.set(0, wide, wide + GAP);
    renderer.initTexture(map);
  }, 60 * i)));
  const m = new THREE.Matrix4();
  let last = null;
  return {
    group,
    draw(scene, t, camera, { w, h, x, tall }, much = 1) {
      const dt = last == null || t < last || t - last > 0.5 ? COMES : t - last; // (taken up at another moment: then it is there)
      last = t;
      camera.updateMatrixWorld();
      const e = m.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse).elements;
      const row = (c) => e[c * 4 + 2] - Z * e[c * 4 + 3];
      const deep = row(2);
      words.forEach((o) => {
        const yes = o.on.has(scene) && !words.some((other) => other !== o && other.k);
        if (yes && !o.k) o.from = t;
        o.k = clamp(o.k + ((yes ? 1 : -1) * dt) / COMES);
        o.mesh.visible = !!o.u.map.value && o.k * much > 0 && Math.abs(deep) > 1e-9;
        if (!o.mesh.visible) return;
        o.u.much.value = MUCH * much * o.k * o.k * (3 - 2 * o.k);
        o.u.plane.value.set(-row(0) / deep, -row(1) / deep, -row(3) / deep);
        o.u.lies.value.set(w / 2 / tall, h / 2 / tall, (w / 2 - x) / tall, ((TOP - 0.5) * h) / tall + (CAPITAL / 2) * SIZE);
        // It begins with its first letter right of where the words stand; in a narrow window, at the side.
        o.u.goes.value.x = Math.min(0.42, x / tall - 0.06) + PACE * (t - o.from);
      });
    },
    dispose() {
      gone = true;
      words.forEach((o) => o.u.map.value?.dispose());
    },
  };
}
