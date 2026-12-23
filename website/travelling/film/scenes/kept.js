/**
 * Kept for: "How long is it kept?"
 *
 * It is the recording itself, on a screen (headcam.js): hands and child only.
 * The other one, which does not stay, has somebody in it.
 *
 * JOURNEY. The recording stands still. Behind it a sun comes up, goes over
 * and down, and the shadow swings across the floor: a day. Then a moon, and
 * evening falls over the building, blue; only the recording has its light
 * still on. And it is morning.
 * LEIDEN. Beside it stands one with a face in it. People come, watch, and
 * go. That one lets go of itself, bead by bead, from the top; the one with
 * hands only goes into the drawer of a white cabinet, and stays there. The
 * drawer shuts, and comes back open a crack. Somebody comes to push it shut,
 * stays to see that it is, and goes. It comes back open a crack.
 * VIENNA. The way of the sun, as a great ring of empty places. Nothing
 * goes round in it. Somebody comes to look, hands behind the back, walks
 * along it, waits politely, looks round at us, and goes.
 * PHILADELPHIA. The same places, now two rings with a bead in each:
 * 28 and 45. A light goes round and takes one at every step. In one round
 * the smaller runs out and its recording is gone, while for the other the
 * parents lay a bead of their own; in the next it is the other way round.
 * MELBOURNE. Seven rings grow out from under it, like a tree's. Somebody
 * stands guard, very straight at the first, a little less at each; at the
 * seventh they look at us. Then they pull themselves up and go on.
 *
 * What there is to tell runs from when a unit was chosen (`loop` in shown.js),
 * and it is told again, but not on the beat (`reel` in life.js).
 */
import * as THREE from 'three';
import { HAIR, INK, ROLE, breath, clamp, clay, ease, glow, grow, mix, motes, person, pill, rim, rnd, seg, slab, span, thread, v3 } from '../kit.js';
import { BOX, SCREEN_DEEP } from '../hero.js';
import { makeStand } from '../stand.js';
import { headcam } from '../headcam.js';
import { brings } from '../brings.js';
import { plays, screenOf } from '../carry.js';
import { hold } from '../acting.js';
import { improv, whole } from '../improv.js';
import { idly, life, offstage, onFoot, reel } from '../life.js';
import { blend, loop, melt, present } from './shown.js';

const JOURNEY = 5.4;
const LAP = 14;
const DRAWER = 16; // Leiden's loop is a little longer
const [FEW, MANY, YEARS] = [28, 45, 7];
const DAY = 0.165; // seconds a day takes in Philadelphia
const AGAIN = [
  // That drawer: it is pushed shut again and again (and now they wait long to see whether it stays, now hardly), before all of it is told once more.
  reel((n, r) => [[0, DRAWER, mix(3.5, 7, r(1))], ...Array.from({ length: 1 + Math.floor(r(2) * 2.5) }, (_, i) => [[11.22, 13.9, 3.5 * r(6 + i)], [13.9, DRAWER, mix(3.5, 9, r(3 + i))]]).flat()], { seed: 31 }),
  reel((n, r) => [[0, LAP, mix(2, 6.5, r(1))]], { seed: 32 }),
  reel((n, r) => [[0, LAP, mix(6, 11, r(1))]], { seed: 33 }),
  reel((n, r) => [[0, 9.1, mix(14, 25, r(1))], [9.1, LAP, mix(2, 4, r(2))]], { seed: 34 }), // seven years: that is what there is to see
];
/** Whose turn it is to be kept: the one, the other, and then who knows. */
const turnOf = ({ n, r }) => (n < 2 ? n : r(7) < 0.5 ? 0 : 1);
/** What somebody does who has stood there for seven years. */
const TIRED = improv({ dozes: [4.4, 6], yawns: [2.6, 3.4], looks: [2.6, 4], pulls: [3.6, 5], shifts: [2, 3] }, { seed: 35, pause: [1.6, 5] });
const DIAL = 37; // places in the empty ring: no number anyone knows

// ── helpers ──────────────────────────────────────────────────────────
/** A ring lying flat whose size and thickness are two numbers: `.size(R, r)`. Not quite round, like a tree's. */
function year(n, material) {
  const [around, sides] = [180, 14];
  const count = (around + 1) * (sides + 1);
  const [zero, normal, wide, thick] = [0, 0, 0, 0].map(() => new Float32Array(count * 3));
  const index = [];
  for (let i = 0; i <= around; i += 1) {
    const w = (i / around) * Math.PI * 2;
    const rough = 1 + 0.012 * Math.sin(w * 2 + n * 0.5) + 0.009 * Math.sin(w * 3 + 1 + n * 0.35) + 0.004 * Math.sin(w * 7 + n * 0.6);
    for (let j = 0; j <= sides; j += 1) {
      const p = i * (sides + 1) + j;
      const v = (j / sides) * Math.PI * 2;
      wide.set([Math.cos(w) * rough, 0, Math.sin(w) * rough], p * 3);
      const out = [Math.cos(v) * Math.cos(w), Math.sin(v), Math.cos(v) * Math.sin(w)];
      normal.set(out, p * 3);
      thick.set(out, p * 3);
      if (i < around && j < sides) index.push(p, p + 1, p + sides + 1, p + 1, p + sides + 2, p + sides + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(zero, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  geo.setIndex(index);
  geo.morphAttributes.position = [new THREE.BufferAttribute(wide, 3), new THREE.BufferAttribute(thick, 3)];
  geo.morphTargetsRelative = true;
  const m = new THREE.Mesh(geo, material);
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  m.size = (R, r) => {
    m.visible = r > 0.002;
    m.morphTargetInfluences[0] = R;
    m.morphTargetInfluences[1] = r;
    m.position.y = r * 0.6;
  };
  return m;
}

/** Lets what is above height `.value` of an actor not be there, with a crumbling edge. */
function cuttable(actor) {
  const cut = { value: 99 };
  // The light it kept out comes in slowly: its shadow thins out first.
  const thin = { value: 0 };
  cut.thin = thin;
  const patch = (material, extra = '', gone = '1.') => {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.cut = cut;
      shader.uniforms.thin = thin;
      shader.vertexShader = shader.vertexShader.replace('void main() {', 'varying vec3 vAt;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\nvAt = (modelMatrix * vec4(transformed, 1.)).xyz;');
      shader.fragmentShader = shader.fragmentShader.replace('void main() {', `uniform float cut, thin; varying vec3 vAt;\nvoid main() {\nif (${gone} >= fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.99, 78.23))) * 43758.5) && vAt.y + .03 * sin(vAt.x * 26.) * cos(vAt.z * 23.) > cut) discard;`);
    };
    material.customProgramCacheKey = () => `cut${extra}`;
    return material;
  };
  // The picture on it: the same one, but this one tears.
  const tear = (pane) => {
    const { uniforms, vertexShader, fragmentShader } = pane.material;
    pane.material = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: { ...uniforms, cut },
      vertexShader: vertexShader.replace('void main(){', 'varying vec3 vAt; void main(){ vAt=(modelMatrix*vec4(position,1.)).xyz;'),
      fragmentShader: fragmentShader.replace('void main(){', 'uniform float cut; varying vec3 vAt; void main(){ if(vAt.y+.03*sin(vAt.x*26.)*cos(vAt.z*23.)>cut) discard;'),
    });
  };
  const depth = patch(new THREE.MeshDepthMaterial(), 'depth', 'thin');
  actor.traverse((o) => {
    if (!o.isMesh) return;
    if (o.material.isShaderMaterial) return tear(o);
    patch(o.material);
    o.customDepthMaterial = depth;
  });
  return cut;
}

/** Where bead `i` of a recording that lets go is, `gone` (0..2) of the way; `at` = { x, y, z, s }. Gives its size. */
const LIFE = 0.85; // of a bead
function letGo(i, gone, at, out) {
  const [w, h, d] = [BOX.w / 2, BOX.h / 2, BOX.d / 2];
  // Mostly off its rim, some off what is in it.
  const round = rnd(i) * 2 * (w + h) * 2;
  let [x, y] = [0, 0];
  if (rnd(i + 0.5) < 0.72) {
    if (round < 4 * w) [x, y] = [round < 2 * w ? round - w : round - 3 * w, round < 2 * w ? h : -h];
    else [x, y] = [round - 4 * w < 2 * h ? -w : w, round - 4 * w < 2 * h ? round - 4 * w - h : round - 4 * w - 3 * h];
  } else [x, y] = [(rnd(i + 0.2) * 2 - 1) * w * 0.8, (rnd(i + 0.8) * 2 - 1) * h * 0.8];
  const born = ((h - y) / (2 * h)) * 0.94 + rnd(i + 3) * 0.05 + 0.03;
  const k = (gone - born) / LIFE;
  if (k <= 0 || k >= 1) return 0;
  const rise = k * k * (1.3 + rnd(i + 5) * 1.1) + k * 0.15;
  out.set(at.x + (x + (rnd(i + 7) - 0.5) * 0.5 * k + 0.12 * Math.sin(k * 5 + i)) * at.s, at.y + y * at.s + rise, at.z + (d + (rnd(i + 9) - 0.5) * 0.36) * at.s);
  return Math.min(k / 0.1, 1) * (1 - k) ** 0.8 * (0.6 + rnd(i + 11) * 0.9);
}

/** Place `i` of `n` on a ring that stands up, clockwise from the top. */
const place = (i, n, r, out) => {
  const w = Math.PI / 2 - ((i + 0.5) / n) * Math.PI * 2;
  return out.set(Math.cos(w) * r, Math.sin(w) * r, 0);
};

/** Somebody on foot: facing `turn`, at `x` of their way, rocking a little by as much as they walk (`k`). */
function stroll(p, turn, x, k, step = 1.9) {
  p.rotation.set(0.05 * k, turn, 0.045 * k * Math.sin(x * step));
  p.parts.body.scale.set(1, 1, 1);
  p.parts.upper.position.set(0, 0.02 * k * Math.cos(x * step) ** 2, 0);
  return p.look(0, 0).hands();
}

// ── the places ───────────────────────────────────────────────────────
const CAM = { x: 0, y: 2.5, z: 12.4, tx: 0, ty: 1.32, tz: 0 };
/** On the way in: the recording alone, seen from a little higher. */
const WAIT = {
  hero: { x: 0, y: 1.42, z: 0, ry: 0, s: 1 },
  cam: { ...CAM, y: 4.3, z: 13, ty: 1.35 },
  copy: { x: -5.5, y: 1.8, z: 0, s: 0, gone: 0 }, // it comes from the left, if there is one
  few: { x: 0, y: 1.6, r: 2.2 },
  many: { x: 0, y: 1.6, r: 2.2 },
  tray: 0,
  lost: 0,
};
const SPOT = { hero: { x: 0.5, y: 1.92, s: 0.7 }, copy: { x: -2.05, y: 1.92, s: 0.7 } };
const CAB = { x: 2.85, y: 1.5, z: -0.55, w: 1.6, h: 3, d: 1 };
const CRACK = 0.36; // how far a drawer comes back
const PUSH = [13, 13.5];
/** The four pictures, as plain numbers: where in the telling it is (`reel`). */
const PLACES = [
  // Leiden
  ({ p: lap, n }) => {
    const again = n > 0; // the last round left it in the cabinet, the drawer open a crack
    const go = Math.max(again ? 1 - seg(lap, 0.6, 2.2) : 0, seg(lap, 7.7, 9.5));
    const crack = CRACK * (seg(lap, 10.65, 11.2, ease.out) - seg(lap, ...PUSH, ease.out) + seg(lap, 15.2, 15.9, ease.out));
    const tray = lap < 5 ? (again ? mix(CRACK, 1, seg(lap, 0, 0.7)) * (1 - seg(lap, 1.6, 2.4)) : 0) : span(lap, 7.2, 8.1, 9.5, 10.6) + crack;
    const inside = lap < 5 ? again && lap < 0.65 : lap > 9.5;
    // Over the drawer first, then down into it, then in with it.
    const over = ease.sine(clamp(go / 0.72));
    const down = ease.sine(clamp((go - 0.62) / 0.38));
    const shut = CAB.z + 0.06;
    const front = CAB.z + 1.0;
    const from = seg(lap, 0.2, 1.8);
    return {
      hero: { x: mix(SPOT.hero.x, CAB.x, over), y: mix(SPOT.hero.y + 0.75 * Math.sin(Math.PI * clamp(over)) * 0.9, 1.525, down) + 0.55 * over * (1 - down), z: mix(0, inside ? mix(shut, front, tray) : front, over), ry: 0, s: mix(SPOT.hero.s, 0.39, over) },
      cam: { ...CAM, x: -0.3, y: 3.6, z: 13.6, tx: 1.0, ty: 1.5 },
      copy: { x: mix(-5.5, SPOT.copy.x, from), y: SPOT.copy.y, z: 0, s: SPOT.copy.s * seg(lap, 0.2, 1.4), gone: 2 * seg(lap, 5.4, 9.4, (k) => k) },
      few: { x: 0.5, y: 1.92, r: 1.5 },
      many: { x: 0.5, y: 1.92, r: 1.5 },
      tray,
      rest: go,
      lost: 0,
    };
  },
  // Vienna
  () => ({
    hero: { x: 0, y: 2.5, z: 0, ry: 0, s: 0.96 },
    cam: { ...CAM, y: 3, z: 14.6, ty: 2.25 },
    copy: { x: -2.2, y: 1.8, z: -0.4, s: 0, gone: 0 },
    few: { x: 0, y: 2.5, r: 2.4 },
    many: { x: 0, y: 2.5, r: 2.4 },
    tray: 0,
    lost: 0,
  }),
  // Philadelphia
  (u) => {
    const lap = u.p;
    const other = turnOf(u); // whose turn it is to be kept
    return {
      hero: { x: 1.28, y: 2.2, z: 0, ry: 0, s: 0.76 },
      cam: { ...CAM, x: 0, y: 2.9, z: 14.2, ty: 1.95 },
      copy: { x: -1.98, y: 1.78, z: 0, s: 0.46 * (other || lap < 11.5 ? 1 : seg(lap, 11.6, 13)), gone: other || lap >= 11.5 ? 0 : 2 * seg(lap, 5.7, 9.7, (k) => k) },
      few: { x: -1.98, y: 1.78, r: 1.13 },
      many: { x: 1.28, y: 2.2, r: 1.82 },
      tray: 0,
      lost: other && lap >= 8.6 ? 2 * seg(lap, 8.6, 12, (k) => k) : 0,
      back: other && lap >= 8.6 ? seg(lap, 11.6, 13) : 1,
      dim: other ? span(lap, 6.6, 8.4, 12, 13.4) : 0,
    };
  },
  // Melbourne
  () => ({
    hero: { x: 0, y: 1.42, z: 0, ry: 0, s: 0.86 },
    cam: { ...CAM, y: 6.8, z: 13.2, ty: 0.62 },
    copy: { x: -2.2, y: 1.8, z: -0.4, s: 0, gone: 0 },
    few: { x: 0, y: 1.5, r: 1.2 },
    many: { x: 0, y: 1.5, r: 1.2 },
    tray: 0,
    lost: 0,
  }),
];
const layout = (unit, u) => ({ back: 1, dim: 0, rest: 0, ...PLACES[unit](u) });
const only = (unit, n) => (unit === n ? 1 : 0);

export default function kept({ scene }) {
  const group = new THREE.Group();
  const film = headcam(scene);
  const by = brings(scene, group);
  const wanted = { need: [true, false], first: false };
  const lens = { ...film, of: 'kept', on: false, whole: false, record: (...all) => film.record(...all, wanted) };

  // The sun and the moon, and the light that goes with them. Seen through the evening: so after it.
  const shines = Object.assign(new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#e8f4ff', emissiveIntensity: 0.55, roughness: 0.7 }), { transparent: true });
  const beams = clay(INK.sky);
  const sun = new THREE.Group();
  const rays = new THREE.Group();
  for (let i = 0; i < 9; i += 1) {
    const ray = pill(0.058, 0.1, beams);
    const a = (i / 9) * Math.PI * 2;
    ray.position.set(Math.sin(a) * 0.46, Math.cos(a) * 0.46, 0);
    ray.rotation.z = -a;
    ray.castShadow = false;
    rays.add(ray);
  }
  sun.add(new THREE.Mesh(new THREE.SphereGeometry(0.29, 40, 28), shines), rays);
  const sickle = new THREE.Shape();
  sickle.absarc(0, 0, 0.36, 0.72, Math.PI * 2 - 0.72, false);
  sickle.absarc(0.33, 0, 0.245, -1.83, 1.83, true);
  const moon = new THREE.Mesh(new THREE.ExtrudeGeometry(sickle, { depth: 0.06, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 5, curveSegments: 40 }).center(), shines);
  moon.renderOrder = 4.5;
  // The evening: over the whole window, but under what is recorded (that comes at 5, in headcam.js).
  const evening = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false,
    uniforms: { ink: { value: new THREE.Color('#3346a8') }, k: { value: 0 } },
    vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: 'uniform vec3 ink; uniform float k; varying vec2 vU; void main(){ gl_FragColor=vec4(ink,k*mix(.27,.44,vU.y)); \n#include <colorspace_fragment>\n }',
  }));
  evening.renderOrder = 4;
  evening.frustumCulled = false;
  const day = new THREE.DirectionalLight('#eaf4ff', 0);
  day.castShadow = true;
  day.shadow.mapSize.set(1024, 1024);
  Object.assign(day.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
  day.shadow.radius = 7;
  day.shadow.blurSamples = 12;
  day.shadow.bias = -0.0004;
  day.shadow.normalBias = 0.02;
  day.target.position.set(0, 0.6, 0);
  day.shadow.autoUpdate = false;
  group.add(sun, moon, evening, day, day.target);
  const key = scene.children.find((o) => o.isDirectionalLight);

  // The other recording, and the beads it (or the first) becomes.
  const copy = screenOf(film, 1);
  const cut = cuttable(copy);
  const foot = makeStand();
  group.add(foot);
  // The hero cannot come apart itself: when it must, this one takes its place, to the pixel.
  const double = screenOf(film, 0);
  const cut2 = cuttable(double);
  const FREE = 130;
  const freed = motes(FREE, INK.iris, 0.05);
  const freed2 = motes(FREE, INK.iris, 0.05);
  freed.geometry = freed2.geometry = new THREE.SphereGeometry(0.05, 10, 8);
  freed.castShadow = freed.receiveShadow = freed2.castShadow = freed2.receiveShadow = false;
  group.add(copy, double, freed, freed2);

  // Leiden: who comes to watch, and the cabinet.
  const crowd = [
    { x: -2.95, from: -8.4, tone: ROLE.doctor, early: 0.8, late: 0.7 },
    { x: -0.78, from: -6.9, tone: ROLE.other, early: 1.0, late: 0.7 },
    // All from the left: on the right are the words, and nobody walks behind those.
    { x: 1.4, from: -5.2, tone: ROLE.nurse, early: 1.1, late: 0.7 },
  ].map((one) => ({ ...one, p: person({ tone: one.tone, size: 0.92 }) }));
  const visitor = person({ tone: ROLE.nurse, hair: HAIR.grey });
  const guard = person({ tone: ROLE.doctor, hair: HAIR.dark });
  crowd.forEach(({ p }) => group.add(p));
  group.add(visitor, guard);
  const cabinet = new THREE.Group();
  const white = clay('#f1f5fc');
  const shade = clay(INK.mist);
  const { w, h, d } = CAB;
  const frame = rim(w, h, d, 0.09, white, { r: 0.16 });
  const rear = slab(w - 0.04, h - 0.04, 0.06, shade, { r: 0.14 });
  rear.position.z = -d / 2 + 0.03;
  const lowShelf = slab(w - 0.14, 0.07, d - 0.08, white, { r: 0.03, bevel: 0.015 });
  const highShelf = lowShelf.clone();
  lowShelf.position.y = -0.5;
  highShelf.position.y = 0.52;
  const drawers = [-0.97, 0.98].map((y) => {
    const front = slab(w - 0.24, 0.78, 0.09, white, { r: 0.09 });
    front.position.set(0, y, d / 2 - 0.07);
    const grip = slab(0.36, 0.07, 0.07, shade, { r: 0.034, bevel: 0.02 });
    grip.position.set(0, y + 0.14, d / 2 + 0.01);
    return [front, grip];
  });
  const tray = new THREE.Group();
  const lip = slab(w - 0.24, 0.2, 0.08, white, { r: 0.07 });
  lip.position.set(0, 0.11, 0.42);
  const grip = slab(0.36, 0.07, 0.07, shade, { r: 0.034, bevel: 0.02 });
  grip.position.set(0, 0.12, 0.49);
  const bottom = slab(w - 0.26, 0.05, 0.84, shade, { r: 0.02, bevel: 0.01 });
  bottom.position.y = 0.03;
  tray.add(lip, grip, bottom);
  const still = new THREE.Group();
  still.add(frame, rear, lowShelf, highShelf, ...drawers.flat());
  const drawer = melt(tray);
  drawer.position.y = -0.46;
  cabinet.add(melt(still), drawer);
  cabinet.position.set(CAB.x, CAB.y, CAB.z);
  group.add(cabinet);

  // Vienna and Philadelphia: the places, the beads in them, the light that takes them.
  const N = FEW + MANY;
  const places = new THREE.InstancedMesh(new THREE.TorusGeometry(0.085, 0.02, 6, 16), clay(INK.sky), N);
  places.castShadow = true;
  places.frustumCulled = false;
  const beads = motes(N, INK.iris, 0.066);
  beads.geometry = new THREE.SphereGeometry(0.066, 11, 8);
  const own = [0, 1].map(() => motes(1, INK.mint, 0.095));
  const lights = [FEW, MANY].map((n) => {
    const g = new THREE.Group();
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.085, 28, 20), glow(INK.mint, 0.8));
    const tail = thread({ r: 0.02, from: INK.indigo, to: INK.mint, steps: 160 });
    const turn = v3();
    tail.run(Array.from({ length: 73 }, (_, i) => place((i / 72) * n - 0.5, n, 1, turn).clone()));
    g.add(ball, tail);
    group.add(g);
    return { g, ball, tail };
  });
  const parents = [-1, 1].map((side) => {
    const p = person({ tone: '#d7e2f3', size: 0.84, hair: side < 0 ? HAIR.dark : HAIR.fair, bun: side < 0 });
    p.position.set(-0.62 + side * 0.4, 0, 1.55);
    group.add(p);
    return p;
  });
  group.add(places, beads, ...own);

  // Melbourne.
  const wood = [clay('#e9eff9'), clay('#ccd9ee')];
  const years = Array.from({ length: YEARS }, (_, i) => year(i, wood[i % 2]));
  group.add(...years);

  // Seven people is a lot to draw: small as they are here, their hands and bodies can be coarser.
  const palm = new THREE.SphereGeometry(0.085, 16, 12);
  const trunk = (({ points }) => new THREE.LatheGeometry(points.filter((_, i) => i % 2 === 0), 36))(visitor.parts.body.geometry.parameters);
  group.traverse(({ parts }) => {
    if (!parts?.upper) return;
    parts.left.geometry = parts.right.geometry = palm;
    parts.body.geometry = trunk;
  });

  const [o, a, c] = [new THREE.Object3D(), v3(), v3()];

  return {
    group,
    lens,
    rides: true,
    journey: JOURNEY,
    still: JOURNEY + 6.9,
    turn: (a, b) => (a > 1 || b > 1 ? 2.7 : 1.8), // who belongs to it walks on, or off
    update(now) {
      const { t, unit, prev, since, clock, hero, cam } = now;
      const here = present(now);
      const run = (n) => AGAIN[n](loop(now, n, JOURNEY, 1.3));
      const lap = run(2).p; // Philadelphia's
      const other = turnOf(run(2)); // see PLACES[2]
      const come = seg(t, 3.9, JOURNEY, ease.sine);
      const round = prev === null ? 1 : seg(since, 0, 1.8, ease.sine);
      let there = layout(unit, run(unit));
      let free = round; // the hero's own way: out of the cabinet first, if that is where it was
      if (round < 1) {
        const old = layout(prev, run(prev));
        // Where there is no second recording, it goes or comes as it is in the other place.
        if (unit % 2) there.copy = { ...old.copy, s: 0 };
        if (prev % 2) old.copy = { ...there.copy, s: 0 };
        free = clamp((round - 0.32 * old.rest) / (1 - 0.32 * old.rest));
        const own = blend(old.hero, there.hero, free);
        there = { ...blend(old, there, round), hero: own };
      }
      const at = blend({ back: 1, dim: 0, rest: 0, ...WAIT, copy: { ...there.copy, ...WAIT.copy } }, there, come);
      const how = (n) => (prev === null ? only(unit, n) : mix(only(prev, n), only(unit, n), round)) * come;
      const [L, V, P, M] = [how(0), how(1), how(2), how(3)];

      // The recording, still in it all. Its own light goes on.
      const calm = 0.03 * Math.sin(clock * 0.8) * come * (1 - at.rest);
      Object.assign(hero, { ...at.hero, y: at.hero.y + calm, s: at.hero.s * at.back });
      Object.assign(hero, plays(film, lens, group, now, { stand: 1 - seg(at.rest, 0, 0.18), says: 0, alone: 1, ink: 0.4 * at.dim, pale: true }));
      hero.z -= (BOX.d / 2) * (1 - SCREEN_DEEP) * hero.s * at.rest; // thin as it is: into the middle of the drawer
      by.goes(now, hero, { stops: 2.6 });
      Object.assign(cam, there.cam);

      // A day, and a night.
      let high = 0;
      sun.visible = moon.visible = false;
      [[0.35, 2.55, sun], [2.4, 4.8, moon]].forEach(([from, to, one]) => {
        const k = clamp((t - from) / (to - from));
        if (k <= 0 || k >= 1) return;
        const w = Math.PI * k;
        const up = clamp(Math.sin(w) / 0.42) ** 1.5;
        if (up < high) return;
        high = up;
        sun.visible = one === sun;
        moon.visible = one === moon;
        one.position.set(-Math.cos(w) * 3.9, 0.15 + Math.sin(w) * 3.6, -2.4);
        one.scale.setScalar(Math.max(seg(Math.sin(w), one === sun ? 0 : 0.2, one === sun ? 0.3 : 0.5) * here, 0.001));
        one.rotation.z = one === sun ? 0 : mix(0.75, 0.15, k);
        rays.rotation.z = -k * 1.1;
        day.position.set(-Math.cos(w) * 11, 2.2 + Math.sin(w) * 8, -5.5);
      });
      const dusk = span(t, 1.75, 3.05, 3.55, 5.0) * here;
      evening.visible = dusk > 0.003;
      evening.material.uniforms.k.value = dusk;
      if (!sun.visible && !moon.visible) day.position.set(-11, 2.2, -5.5);
      day.castShadow = key?.castShadow ?? true;
      day.intensity = (moon.visible ? 0.3 : 0.55) * high * here;
      day.shadow.intensity = (moon.visible ? 0.7 : 0.95) * high * here;
      day.shadow.needsUpdate = high * here > 0.003;

      // The other one.
      const { s } = at.copy;
      const size = s * here;
      copy.visible = size > 0.004 && at.copy.gone < 1.12;
      copy.position.set(at.copy.x, at.copy.y + calm, at.copy.z);
      copy.scale.setScalar(Math.max(size, 0.001));
      wanted.need[1] = copy.visible;
      // (Its stand goes once there is nothing left on it.)
      foot.under({ ...at.copy, s: size }, copy.visible ? 1 - seg(at.copy.gone, 0.9, 1.1) : 0);
      const top = at.copy.y + (BOX.h / 2) * s;
      cut.value = at.copy.gone > 0.001 ? top + 0.06 - at.copy.gone * (BOX.h * s + 0.1) : 99;
      const mine = at.hero.s * P * here;
      double.visible = other === 1 && lap >= 8.6 && at.lost < 1.12 && mine > 0.004;
      if (double.visible) {
        double.position.set(at.hero.x, hero.y, at.hero.z);
        double.scale.setScalar(mine);
        double.follow();
        cut2.value = at.hero.y + (BOX.h / 2) * at.hero.s + 0.06 - at.lost * (BOX.h * at.hero.s + 0.1);
        cut2.thin.value = seg(at.lost, 0, 0.6, ease.sine) * 1.001;
      }
      cut.thin.value = seg(at.copy.gone, 0, 0.6, ease.sine) * 1.001;
      freed.set((i, p) => letGo(i, at.copy.gone, at.copy, p) * mix(0.75, 1, L) * here * (s > 0.05 ? 1 : 0));
      freed2.set((i, p) => letGo(i, at.lost, at.hero, p) * here);

      // Leiden.
      const lei = run(0).p;
      crowd.forEach(({ p, x, from, early = 0, late = 0 }, i) => {
        const k = seg(lei, 0.9 + i * 0.2 - early, 2.4 + i * 0.2) * (1 - seg(lei, 4.5 + i * 0.2, 6 + i * 0.2 + late, ease.sine));
        const looks = mix(1, -1, seg(lei, 3 + i * 0.1, 3.7 + i * 0.1)); // first the one, then the other
        const way = (from < 0 ? -1 : 1) * (lei < 3.5 ? 1 : -1); // towards their place, and back
        p.position.set(mix(from, x, k), 0, 2.35 - 0.25 * (i % 2));
        stroll(p, Math.PI + way * 1.3 * seg(1 - k, 0, 0.35), p.position.x, seg(1 - k, 0, 0.25));
        p.look((looks * 0.45 - 0.2 * (i - 1)) * k, -0.25 * k);
        grow(p, L * here * clamp(k * 5), 0.92);
      });
      // The last one to go comes back for the drawer.
      if (lei > 11.2) {
        const { p } = crowd[2];
        const near = seg(lei, 11.25, 12.8, ease.sine);
        const off = seg(lei, 14.4, 15.95, ease.sine);
        const reach = span(lei, 12.5, 13, 13.6, 14.1);
        const turned = seg(lei, 14.1, 14.7);
        p.position.set(mix(-3.6, 1.62, near) - 5.4 * off, 0, mix(2.6, 0.66, near) + 2 * off);
        stroll(p, mix(Math.PI / 2 + 0.65 * seg(near, 0.7, 1), Math.PI * 1.5, turned), p.position.x, 1 - seg(near, 0.8, 1) + clamp(off * 4));
        grow(p, L * here * clamp(near * 12) * clamp((1 - off) * 12), 0.92);
        // One hand, on the grip, for as long as it takes; and then a look, whether it stays.
        p.lean(0.4 * reach).look(0.1, 0.7 * seg(near, 0.7, 1) * (1 - turned));
        p.updateWorldMatrix(true, false);
        p.parts.upper.updateWorldMatrix(true, false);
        a.set(CAB.x - 0.45, CAB.y - 0.34, CAB.z + 0.58 + 0.95 * at.tray);
        p.parts.upper.worldToLocal(a);
        p.parts.right.position.lerp(a, reach);
      }
      // When it goes, it first draws back from round what stands in it.
      const stays = (prev === 0 && unit !== 0 ? 1 - free : L) * here;
      const back = prev === 0 && unit !== 0 ? seg(round, 0, 0.5) : seg(1 - here, 0, 0.22);
      cabinet.position.set(CAB.x + (1 - stays) * 3.2, CAB.y, CAB.z - 2.4 * back);
      grow(cabinet, seg(stays, 0.02, 0.6));
      drawer.position.z = 0.95 * at.tray;

      // Vienna: somebody who came to look.
      const { p: vie, n: visits, r: chance } = run(1);
      // Every time they come they stand somewhere else; and look round at us, or have to see it from nearer by.
      // Always from the right, and back there: on the left are the words.
      const [wide, turnsRound, way, far] = [visits ? mix(1.4, 3.6, chance(4)) : 3.1, visits === 0 || chance(5) < 0.5, -1, -5.6];
      visitor.visible = V * here > 0.01;
      if (visitor.visible) {
        const x = mix(mix(far, -1.75, seg(vie, 0.1, 4.2, ease.sine)) + wide * seg(vie, 4.8, 7, ease.sine), far, seg(vie, 11.3, 14, ease.sine));
        const walks = Math.max(1 - seg(vie, 3.2, 4.2), span(vie, 4.8, 5.3, 6.5, 7), seg(vie, 11.2, 11.8));
        // Nothing. Then the head, over the shoulder; the rest hardly follows. And back, and off.
        const round = turnsRound ? span(vie, 9.4, 9.9, 10.8, 11.3) : 0;
        const peers = turnsRound ? 0 : span(vie, 8.2, 9.2, 10.6, 11.3);
        visitor.position.set(way * x, 0, 1.5);
        stroll(visitor, way * (Math.PI * (1 - (vie < 11.2 ? 0.4 : -0.4) * walks) - 0.75 * round), x, walks);
        visitor.look(way * (0.5 * walks * (vie < 11 ? 1 : 0) - 1.75 * round), -0.75 * (1 - round) * (1 - seg(vie, 11.1, 11.8)) + 0.3 * round).lean(0.05 / 0.3 * walks + 0.8 * peers);
        visitor.scale.y = 1;
        visitor.hands([-0.075, 0.5, -0.42], [0.075, 0.46, -0.42]);
        grow(visitor, V * here * clamp((x - far) * 1.2), 1.04);
      }

      // Rings of places.
      const ringed = Math.max(V, P);
      const opens = (i) => seg(ringed * here, (i / DIAL) * 0.45, 0.55 + (i / DIAL) * 0.45); // they open one after the other
      const swell = 1 + 0.14 * breath(clock, 6.8) * V;
      const spot = (i, p) => {
        const few = i < FEW;
        const ring = few ? at.few : at.many;
        place(few ? i : i - FEW, few ? FEW : MANY, ring.r, p);
        if (V > 0) {
          place(i % DIAL, DIAL, ring.r * (1 + 0.012 * breath(clock, 6.8)), a);
          // Round the ring, not across it.
          const f = V / Math.max(V + P, 1e-6);
          const r = ring.r;
          p.lerp(a, f).setLength(r * mix(1, a.length() / r, f));
        }
        p.x += ring.x;
        p.y += ring.y;
        return p;
      };
      for (let i = 0; i < N; i += 1) {
        const k = opens(i % DIAL) * mix(1, 1.45 * swell, V / Math.max(ringed, 1e-6));
        spot(i, o.position);
        o.scale.setScalar(Math.max(k, 1e-4));
        o.updateMatrix();
        places.setMatrixAt(i, o.matrix);
      }
      places.instanceMatrix.needsUpdate = true;
      places.visible = ringed * here > 0.004;

      // Philadelphia: what is left of the days.
      const days = (lap - 1) / DAY;
      const again = other ? [7.3, 11.2] : [11.2, 10.1]; // when each ring fills again
      const land = other ? 7.1 : 9.9; // when the parents' own bead lies in its place
      const inRing = (i) => {
        const few = i < FEW;
        const n = few ? FEW : MANY;
        const j = few ? i : i - FEW;
        const gone = seg(days, j + 0.2, j + 1, (k) => k);
        const back = seg(lap, again[few ? 0 : 1] + (j / n) * 1.3, again[few ? 0 : 1] + (j / n) * 1.3 + 0.4, ease.out);
        return Math.max(1 - gone, back);
      };
      beads.set((i, p) => {
        spot(i, p);
        const k = seg(P * here, 0.3 + 0.4 * ((i % 9) / 9), 0.6 + 0.4 * ((i % 9) / 9));
        p.z += (1 - k) * 1.2;
        return k * inRing(i);
      });
      lights.forEach(({ g, ball, tail }, i) => {
        const ring = i ? at.many : at.few;
        const n = i ? MANY : FEW;
        const k = clamp(days / n);
        const on = span(days, -3, -0.5, n, n + 3) * P * here;
        g.visible = on > 0.004;
        g.position.set(ring.x, ring.y, 0.02);
        g.scale.set(ring.r, ring.r, ring.r);
        const w = Math.PI / 2 - k * Math.PI * 2;
        ball.position.set(Math.cos(w), Math.sin(w), 0);
        ball.scale.setScalar(Math.max(on, 0.001) / ring.r);
        tail.scale.set(1, 1, 1);
        tail.show(Math.max(k - 0.16, 0), k, on, 0.14);
      });
      // Their own bead: from between their hands, up, into the first place.
      const which = other ? 0 : 1;
      const lay = seg(lap, land - 1.7, land, ease.sine);
      const asks = span(lap, land - 3.1, land - 1.9, land + 0.6, land + 1.8);
      parents.forEach((p, i) => {
        const [off, comes] = offstage(now, 2, { t0: JOURNEY - 2.2, takes: 2.4, late: (1 - i) * 0.14, after: i * 0.14 }); // whoever is nearest to the way out goes first
        grow(p, off < 1 ? 1 - now.out : 0, 0.84);
        const side = i ? 1 : -1;
        const to = which ? 0.75 : -0.75;
        p.rotation.y = mix(Math.PI + side * 0.25, Math.PI - to, asks);
        const lifts = asks * (1 - 0.6 * lay);
        // They look at the one, at the other, at each other: two hospitals, and it is about theirs.
        const own_ = life(t, 500 + i, { at: [[0, -0.35], [0.4, -0.3], [-0.4, -0.3], [-side * 0.9, 0], [0, -0.1]], pause: [4, 10] });
        const free = (1 - clamp(asks * 2)) * P;
        p.rotation.z = own_.roll * free;
        p.scale.y *= 1 + (own_.tall - 1) * free;
        p.look(own_.look * free, -0.5 * lay * asks + own_.down * free).lean(0.16 * asks).bob(clock, i + 5);
        p.hands(...idly([-0.38 + 0.12 * lifts, 0.55 + 0.35 * lifts, 0.14 + 0.32 * lifts], [0.38 - 0.12 * lifts, 0.55 + 0.35 * lifts, 0.14 + 0.32 * lifts], own_, free));
        p.position.x = -0.62 + side * 0.4;
        p.rotation.x = 0;
        onFoot(p, off, -1, comes, 8);
      });
      own.forEach((bead, i) => {
        const mine = i === which;
        const k = mine ? span(lap, land - 2.4, land - 1.8, land + 1.2, land + 2.2) * P * here : 0;
        bead.set((_, p) => {
          if (k <= 0) return 0;
          const giver = parents[i];
          giver.updateWorldMatrix(true, false);
          giver.localToWorld(p.set(0, 1.0, 0.52));
          spot(i ? FEW : 0, c);
          p.lerp(c, lay);
          p.z += Math.sin(Math.PI * lay) * 0.6;
          return k;
        });
      });

      // Melbourne: a year, and a year, and a year.
      const standing = run(3);
      const mel = standing.p;
      let served = 0;
      years.forEach((ring, i) => {
        const R = 2.46 + i * 0.3;
        const from = 0.9 + i * 0.85;
        const born = seg(mel, from, from + 1.3);
        served += seg(mel, from + 0.3, from + 1) / YEARS;
        const sinks = seg(mel, 12 + (YEARS - 1 - i) * 0.1, 13.2 + (YEARS - 1 - i) * 0.1);
        const k = born * (1 - sinks) * seg(M, 0.25, 1) * here;
        ring.size((mix(i ? R - 0.3 : R, R, born) + 0.2 * sinks) * mix(0.8, 1, M), 0.055 * Math.min(k * 2.5, 1));
      });
      // Somebody has to stay with it.
      const [away3, comes3] = offstage(now, 3, { t0: JOURNEY - 2.2, takes: 2.5 });
      guard.visible = away3 < 1 && now.out < 0.99;
      if (guard.visible) {
        const toUs = span(mel, 9.2, 9.7, 11.2, 11.7);
        // In between: the head sinks, and comes up with a start; a yawn; for a moment they are very straight again.
        const it = TIRED(t);
        const is = (name, up, down) => (it.is === name ? standing.rest * whole(it, up, down) : 0);
        const [dozes, yawns, looks, pulls, shifts] = [it.is === 'dozes' ? standing.rest * Math.min(seg(it.k, 0, it.lasts - 0.6, (k) => k ** 1.5), 1 - seg(it.k, it.lasts - 0.45, it.lasts - 0.15, ease.out)) : 0, is('yawns', 0.7), is('looks', 0.7), is('pulls', 0.45, 1.8), is('shifts', 0.6)];
        const tired = served * (1 - seg(mel, 11.7, 12.3)) * (1 - 0.85 * pulls) * (1 - seg(away3, 0, 0.35)) + 0.12 * dozes;
        guard.position.set(2.02, 0, 0.45 + 1.5 * seg(away3, 0, 0.3, ease.sine)); // round the cabinet, if that is coming
        stroll(guard, 0.8, 0, 0);
        // From one foot to the other.
        guard.rotation.z += (seg(mel, 3.4, 3.8) - 2 * seg(mel, 5, 5.4) + 2 * seg(mel, 6.7, 7.1) - seg(mel, 11.7, 12.3)) * 0.07 + 0.06 * shifts * (it.r(1) < 0.5 ? -1 : 1) + 0.05 * dozes;
        guard.look(-0.75 * toUs - 1.0 * looks, mix(1.0 * tired * (1 - 0.8 * looks) + 0.45 * dozes - 0.9 * yawns, -0.5, toUs));
        const { body, upper } = guard.parts;
        body.scale.set(1 + 0.09 * tired, 1 - 0.2 * tired, 1 + 0.09 * tired);
        upper.position.y -= 0.2 * tired;
        // The hands were behind the back.
        const drop = tired ** 2;
        guard.hands([-mix(0.08, 0.41, drop), mix(0.52, 0.42, drop), mix(-0.4, 0.1, drop)], hold([mix(0.08, 0.41, drop), mix(0.48, 0.42, drop), mix(-0.4, 0.1, drop)], [[yawns, [0.1, 1.0, 0.42]]]));
        grow(guard, 1 - now.out);
        onFoot(guard, away3, 1, comes3);
      }
    },
  };
}
