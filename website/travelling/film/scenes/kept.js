/**
 * Kept for: "How long is it kept?"
 *
 * JOURNEY. The recording stands still. Behind it a pale sun comes up, goes
 * over and down, and the shadow swings across the floor: a day. Another.
 * LEIDEN. Beside it stands one with heads in it. People come, watch, and
 * go. That one lets go of itself, bead by bead, from the top; the one with
 * hands only goes into the drawer of a white cabinet, and stays there.
 * VIENNA. The way of the sun, as a great ring of empty places. Nothing
 * goes round in it.
 * PHILADELPHIA. The same places, now two rings with a bead in each:
 * 28 and 45. A light goes round and takes one at every step. In one round
 * the smaller runs out and its recording is gone, while for the other the
 * parents lay a bead of their own; in the next it is the other way round.
 * MELBOURNE. Seven rings grow out from under it, like a tree's.
 *
 * The loops run on the scene's own `t`, for every unit alike, so the unit
 * one comes from can always be drawn as it was.
 */
import * as THREE from 'three';
import { INK, ROLE, breath, clamp, clay, ease, glow, grow, mix, motes, person, rim, rnd, seg, slab, span, thread, v3 } from '../kit.js';
import { BOX } from '../hero.js';
import { blend, melt, present, recording } from './shown.js';

const JOURNEY = 5.4;
const LAP = 14;
const [FEW, MANY, YEARS] = [28, 45, 7];
const DAY = 0.165; // seconds a day takes in Philadelphia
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
  const depth = patch(new THREE.MeshDepthMaterial(), 'depth', 'thin');
  actor.traverse((o) => {
    if (!o.isMesh || o.material.isShaderMaterial) return;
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
  out.set(at.x + (x + (rnd(i + 7) - 0.5) * 0.5 * k + 0.12 * Math.sin(k * 5 + i)) * at.s, at.y + y * at.s + rise, at.z + (rnd(i + 9) * 2 - 1) * d * 0.9 * at.s);
  return Math.min(k / 0.1, 1) * (1 - k) ** 0.8 * (0.6 + rnd(i + 11) * 0.9);
}

/** Place `i` of `n` on a ring that stands up, clockwise from the top. */
const place = (i, n, r, out) => {
  const w = Math.PI / 2 - ((i + 0.5) / n) * Math.PI * 2;
  return out.set(Math.cos(w) * r, Math.sin(w) * r, 0);
};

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

/** The four pictures at second `b` since arrival, as plain numbers. */
const PLACES = [
  // Leiden
  (b) => {
    const lap = b % LAP;
    const back = b >= LAP ? 1 - seg(lap, 0.7, 2.2) : 0; // where the last round left it: in the cabinet
    const go = Math.max(back, seg(lap, 9.9, 11.8));
    const tray = lap < 6 ? (b >= LAP ? span(lap, 0, 0.8, 1.7, 2.5) : 0) : span(lap, 9.4, 10.3, 11.9, 13.1);
    const inside = lap < 6 ? (b >= LAP && lap < 0.7 ? 1 : 0) : lap > 11.8 ? 1 : 0;
    // Over the drawer first, then down into it, then in with it.
    const over = ease.sine(clamp(go / 0.72));
    const down = ease.sine(clamp((go - 0.62) / 0.38));
    const shut = CAB.z + 0.06;
    const front = CAB.z + 1.0;
    const from = seg(lap, 0.6, 2.3);
    return {
      hero: { x: mix(SPOT.hero.x, CAB.x, over), y: mix(SPOT.hero.y + 0.75 * Math.sin(Math.PI * clamp(over)) * 0.9, 1.525, down) + 0.55 * over * (1 - down), z: mix(0, inside ? mix(shut, front, tray) : front, over), ry: 0, s: mix(SPOT.hero.s, 0.39, over) },
      cam: { ...CAM, x: 0.3 + 1.0 * go, y: 3.3 - 0.4 * go, z: 13.8 - 3 * go, tx: 0.25 + 1.75 * go, ty: 1.5 },
      copy: { x: mix(-5.5, SPOT.copy.x, from), y: SPOT.copy.y, z: 0, s: SPOT.copy.s * seg(lap, 0.6, 1.8), gone: 2 * seg(lap, 6.9, 11.4, (k) => k), heads: 1 },
      few: { x: 0.5, y: 1.92, r: 1.5 },
      many: { x: 0.5, y: 1.92, r: 1.5 },
      tray,
      lost: 0,
    };
  },
  // Vienna
  (b) => ({
    hero: { x: 0, y: 2.5, z: 0, ry: 0, s: 0.96 },
    cam: { ...CAM, x: 0.9 * Math.sin(b * 0.2), y: 3, z: 14.6, ty: 2.25 },
    copy: { x: -2.2, y: 1.8, z: -0.4, s: 0, gone: 0, heads: 0 },
    few: { x: 0, y: 2.5, r: 2.4 },
    many: { x: 0, y: 2.5, r: 2.4 },
    tray: 0,
    lost: 0,
  }),
  // Philadelphia
  (b) => {
    const lap = b % LAP;
    const other = Math.floor(b / LAP) % 2; // whose turn it is to be kept
    return {
      hero: { x: 1.28, y: 2.2, z: 0, ry: 0, s: 0.76 },
      cam: { ...CAM, x: 0.25 * Math.sin(b * 0.22), y: 2.9, z: 14.2, ty: 1.95 },
      copy: { x: -1.98, y: 1.78, z: 0, s: 0.46 * (other || lap < 11.5 ? 1 : seg(lap, 11.6, 13)), gone: other || lap >= 11.5 ? 0 : 2 * seg(lap, 5.7, 9.7, (k) => k), heads: 0 },
      few: { x: -1.98, y: 1.78, r: 1.13 },
      many: { x: 1.28, y: 2.2, r: 1.82 },
      tray: 0,
      lost: other && lap >= 8.6 ? 2 * seg(lap, 8.6, 12, (k) => k) : 0,
      back: other && lap >= 8.6 ? seg(lap, 11.6, 13) : 1,
      dim: other ? span(lap, 6.6, 8.4, 12, 13.4) : 0,
    };
  },
  // Melbourne
  (b) => ({
    hero: { x: 0, y: 1.42, z: 0, ry: 0, s: 0.86 },
    cam: { ...CAM, x: 0.5 * Math.sin(b * 0.2), y: 6.9, z: 13.3, ty: 0.62 },
    copy: { x: -2.2, y: 1.8, z: -0.4, s: 0, gone: 0, heads: 0 },
    few: { x: 0, y: 1.5, r: 1.2 },
    many: { x: 0, y: 1.5, r: 1.2 },
    tray: 0,
    lost: 0,
  }),
];
const layout = (unit, b) => ({ back: 1, dim: 0, ...PLACES[unit](b) });
const only = (unit, n) => (unit === n ? 1 : 0);

export default function kept({ scene } = {}) {
  const group = new THREE.Group();

  // The sun: a pale ball, and the light that goes with it.
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.2, 40, 28), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#e8f4ff', emissiveIntensity: 0.55, roughness: 0.7 }));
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
  group.add(sun, day, day.target);
  const key = scene?.children.find((o) => o.isDirectionalLight);

  // The other recording, and the beads it (or the first) becomes.
  const copy = recording({ withHeads: true });
  const cut = cuttable(copy);
  // The hero cannot come apart itself: when it must, this one takes its place, to the pixel.
  const double = recording();
  const cut2 = cuttable(double);
  const FREE = 130;
  const freed = motes(FREE, INK.iris, 0.05);
  const freed2 = motes(FREE, INK.iris, 0.05);
  freed.geometry = freed2.geometry = new THREE.SphereGeometry(0.05, 10, 8);
  freed.castShadow = freed.receiveShadow = freed2.castShadow = freed2.receiveShadow = false;
  group.add(copy, double, freed, freed2);

  // Leiden: who comes to watch, and the cabinet.
  const crowd = [
    { x: -2.95, from: -7, tone: ROLE.doctor },
    { x: -0.78, from: -6, tone: ROLE.nurse },
    { x: 1.4, from: 7, tone: ROLE.other },
  ].map((one) => ({ ...one, p: person({ tone: one.tone, size: 0.92 }) }));
  crowd.forEach(({ p }) => group.add(p));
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
  const places = new THREE.InstancedMesh(new THREE.TorusGeometry(0.085, 0.02, 7, 18), clay(INK.sky), N);
  places.castShadow = true;
  places.frustumCulled = false;
  const beads = motes(N, INK.iris, 0.066);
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
    const p = person({ tone: '#d7e2f3', size: 0.84 });
    p.position.set(-0.62 + side * 0.4, 0, 1.55);
    group.add(p);
    return p;
  });
  group.add(places, beads, ...own);

  // Melbourne.
  const wood = [clay('#e9eff9'), clay('#ccd9ee')];
  const years = Array.from({ length: YEARS }, (_, i) => year(i, wood[i % 2]));
  group.add(...years);

  const [o, a, c] = [new THREE.Object3D(), v3(), v3()];

  return {
    group,
    journey: JOURNEY,
    still: JOURNEY + 8.6,
    update({ t, unit, prev, since, out, clock, hero, cam }) {
      const here = present({ t, prev, since, out }, JOURNEY);
      const b = Math.max(t - JOURNEY, 0);
      const lap = b % LAP;
      const other = Math.floor(b / LAP) % 2; // see PLACES[2]
      const come = seg(t, 3.9, JOURNEY, ease.sine);
      const round = prev === null ? 1 : seg(since, 0, 1.8, ease.sine);
      const there = round < 1 ? blend(layout(prev, b), layout(unit, b), round) : layout(unit, b);
      const at = blend({ back: 1, dim: 0, ...WAIT, copy: { ...there.copy, ...WAIT.copy } }, there, come);
      const how = (n) => (prev === null ? only(unit, n) : mix(only(prev, n), only(unit, n), round)) * come;
      const [L, V, P, M] = [how(0), how(1), how(2), how(3)];

      // The recording, still in it all. Its own light goes on.
      const calm = 0.03 * Math.sin(clock * 0.8) * come * (1 - at.tray) * (1 - L * seg(lap, 9, 10));
      Object.assign(hero, { ...at.hero, y: at.hero.y + calm, s: at.hero.s * at.back, light: 0.5 * (1 - at.dim), glass: 1 - at.dim });
      Object.assign(cam, blend(CAM, at.cam, seg(t, 0, 2.4)));

      // Two days.
      let high = 0;
      sun.visible = false;
      [[0.35, 2.55], [2.15, 4.35]].forEach(([from, to]) => {
        const k = clamp((t - from) / (to - from));
        if (k <= 0 || k >= 1) return;
        const w = Math.PI * k;
        const up = clamp(Math.sin(w) / 0.42) ** 1.5;
        if (up < high) return;
        high = up;
        sun.visible = true;
        sun.position.set(-Math.cos(w) * 3.9, 0.15 + Math.sin(w) * 3.75, -2.4);
        sun.scale.setScalar(Math.max(clamp(Math.sin(w) / 0.3) * here, 0.001));
        day.position.set(-Math.cos(w) * 11, 2.2 + Math.sin(w) * 8, -5.5);
      });
      if (!sun.visible) day.position.set(-11, 2.2, -5.5);
      day.castShadow = key?.castShadow ?? true;
      day.intensity = 0.55 * high * here;
      day.shadow.intensity = 0.95 * high * here;
      day.shadow.needsUpdate = high * here > 0.003;

      // The other one.
      const { s } = at.copy;
      const size = s * here;
      copy.visible = size > 0.004 && at.copy.gone < 1.12;
      copy.position.set(at.copy.x, at.copy.y + calm, at.copy.z);
      copy.scale.setScalar(Math.max(size, 0.001));
      grow(copy.parts.heads, at.copy.heads);
      if (copy.visible) copy.play(clock + 2.3);
      const top = at.copy.y + (BOX.h / 2) * s;
      cut.value = at.copy.gone > 0.001 ? top + 0.06 - at.copy.gone * (BOX.h * s + 0.1) : 99;
      const mine = at.hero.s * P * here;
      double.visible = other === 1 && lap >= 8.6 && at.lost < 1.12 && mine > 0.004;
      if (double.visible) {
        double.position.set(at.hero.x, hero.y, at.hero.z);
        double.scale.setScalar(mine);
        double.play(clock);
        cut2.value = at.hero.y + (BOX.h / 2) * at.hero.s + 0.06 - at.lost * (BOX.h * at.hero.s + 0.1);
        cut2.thin.value = seg(at.lost, 0, 0.6, ease.sine) * 1.001;
        double.parts.line.show(0, 1, 1 - seg(at.lost, 0, 0.35));
      }
      cut.thin.value = seg(at.copy.gone, 0, 0.6, ease.sine) * 1.001;
      copy.parts.line.show(0, 1, 1 - seg(at.copy.gone, 0, 0.35));
      freed.set((i, p) => letGo(i, at.copy.gone, at.copy, p) * mix(0.75, 1, L) * here * (s > 0.05 ? 1 : 0));
      freed2.set((i, p) => letGo(i, at.lost, at.hero, p) * here);

      // Leiden.
      crowd.forEach(({ p, x, from }, i) => {
        const k = seg(lap, 1.7 + i * 0.25, 3.3 + i * 0.25) * (1 - seg(lap, 5.9 + i * 0.2, 7.5 + i * 0.2, ease.in));
        const looks = mix(-1, 1, seg(lap, 4.1 + i * 0.1, 4.8 + i * 0.1)); // first the one, then the other
        p.position.set(mix(from, x, k), 0, 2.35 - 0.25 * (i % 2));
        p.rotation.y = Math.PI + 0.5 * (i - 1) * -1 * 0.4 - looks * 0.3 + (1 - k) * (from < 0 ? 0.9 : -0.9) * (lap < 5 ? -1 : 1);
        p.look(0, 0).lean(0.12 * k).bob(clock, i + 2);
        grow(p, L * here * clamp(k * 5), 0.92);
      });
      cabinet.position.x = CAB.x + (1 - L * here) * 3.2;
      grow(cabinet, seg(L * here, 0.02, 0.6));
      drawer.position.z = 0.95 * at.tray;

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
        grow(p, seg(P * here, 0.2, 0.9), 0.84);
        const side = i ? 1 : -1;
        const to = which ? 0.75 : -0.75;
        p.rotation.y = mix(Math.PI + side * 0.25, Math.PI - to, asks);
        const lifts = asks * (1 - 0.6 * lay);
        p.look(0, -0.5 * lay * asks).lean(0.16 * asks).bob(clock, i + 5);
        p.hands([-0.38 + 0.12 * lifts, 0.55 + 0.35 * lifts, 0.14 + 0.32 * lifts], [0.38 - 0.12 * lifts, 0.55 + 0.35 * lifts, 0.14 + 0.32 * lifts]);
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
      years.forEach((ring, i) => {
        const R = 1.66 + i * 0.4;
        const born = seg(lap, 0.2 + i * 1.1, 1.9 + i * 1.1);
        const sinks = seg(lap, 12.1 + (YEARS - 1 - i) * 0.1, 13.3 + (YEARS - 1 - i) * 0.1);
        const k = born * (1 - sinks) * seg(M, 0.25, 1) * here;
        ring.size((mix(R - 0.4, R, born) + 0.2 * sinks) * mix(0.8, 1, M), 0.06 * Math.min(k * 2.5, 1));
      });
    },
  };
}
