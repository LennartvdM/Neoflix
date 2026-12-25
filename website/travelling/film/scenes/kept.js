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
 * go; one stays. That recording lets go of itself, bead by bead, from the top,
 * and an empty screen is left. The one with hands only is lifted off its stand, carried to
 * a white cabinet, and put away in its drawer. Shut; and as they turn to us it comes open, against the back
 * of their head. So they lean on it, and that is how it is kept. (It is not told again: it creeps
 * open and is leant shut, or they try whether it will stay by itself. It will not.)
 * VIENNA. A calendar with nothing on it, and it is looked after all the same. Somebody
 * comes with a feather duster, and does its top, twice. That makes them sneeze, and up goes the leaf:
 * nothing under it either. (Another time they lift it, and dust there too.) They pat it flat, look
 * round at us, do the edge of the recording as well, and go.
 * PHILADELPHIA. Two recordings, and beside each a calendar (calendar.js): the leaves
 * fly off, to 28 and to 45. In one round the first is up and its recording
 * is gone, while for the other the parents say yes, and that one begins again
 * at 1; in the next it is the other way round.
 * MELBOURNE. The leaves of this one are years. Somebody stands guard, very straight
 * at the first, a little less at each; and every year there is a candle more on
 * the cake. At the seventh they look at us. Then they pull themselves up, blow, and go on.
 *
 * What there is to tell runs from when a unit was chosen (`loop` in shown.js),
 * and it is told again, but not on the beat (`reel` in life.js).
 */
import * as THREE from 'three';
import { HAIR, INK, ROLE, clamp, clay, ease, glow, grow, mesh, mix, motes, person, pill, rim, rnd, seg, slab, span, v3, PALM, asDrawn } from '../kit.js';
import { BOX, SCREEN_DEEP } from '../hero.js';
import { makeStand } from '../stand.js';
import { headcam } from '../headcam.js';
import { brings } from '../brings.js';
import { overhead, plays, screenOf } from '../carry.js';
import { hold, poses } from '../acting.js';
import { improv, whole } from '../improv.js';
import { idly, life, offstage, onFoot, reel } from '../life.js';
import { makeCalendar } from '../calendar.js';
import { NEAR, balloon } from './asks.js';
import { blend, loop, melt, present } from './shown.js';

const JOURNEY = 4.2;
const LAP = 14;
const KEPT = 17; // Leiden's is told once; after that somebody keeps it shut (`KEEPS`)
const DUSTS = 21; // and so is Vienna's
const [FEW, MANY, YEARS] = [28, 45, 7];
const DAY = 0.165; // seconds a day takes in Philadelphia
const AGAIN = [
  // Told once. From then on it creeps open, or they see whether it stays shut by itself.
  reel((n, r) => (n ? [r(2) < 0.55 ? [KEPT, 20.5, mix(3, 8, r(1))] : [20.5, 25.5, mix(3, 8, r(1))]] : [[0, KEPT, mix(2.5, 4, r(1))]]), { seed: 31 }),
  reel((n, r) => [[0, DUSTS, mix(3, 9, r(1))]], { seed: 32 }),
  reel((n, r) => [[0, LAP, mix(6, 11, r(1))]], { seed: 33 }),
  reel((n, r) => [[0, 9.1, mix(14, 25, r(1))], [9.1, LAP, mix(2, 4, r(2))]], { seed: 34 }), // seven years: that is what there is to see
];
/** Whose turn it is to be kept: the one, the other, and then who knows. */
const turnOf = ({ n, r }) => (n < 2 ? n : r(7) < 0.5 ? 0 : 1);
/** What somebody does who has stood there for seven years. */
const TIRED = improv({ dozes: [4.4, 6], yawns: [2.6, 3.4], looks: [2.6, 4], pulls: [3.6, 5], shifts: [2, 3] }, { seed: 35, pause: [1.6, 5] });

// ── helpers ──────────────────────────────────────────────────────────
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

/** Where bead `i` of a recording that lets go is, `gone` (0..2) of the way; `at` = { x, y, z, s }. They rise, or (`falls` 1) run off it like sand: there are words over it. Gives its size. */
const LIFE = 0.85; // of a bead
function letGo(i, gone, at, out, falls = 0) {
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
  const y0 = at.y + y * at.s;
  const sinks = Math.max(y0 - k * k * (2.2 + rnd(i + 5) * 1.3), Math.min(y0, 0.05));
  out.set(at.x + (x + (rnd(i + 7) - 0.5) * 0.5 * k + 0.12 * Math.sin(k * 5 + i) * (1 - falls)) * at.s, mix(y0 + rise, sinks, falls), at.z + (d + (rnd(i + 9) - 0.5) * 0.36 * (1 - falls) + 0.3 * rnd(i + 9) * Math.min(k * 4, 1) * falls) * at.s);
  return Math.min(k / 0.1, 1) * (1 - k) ** 0.8 * (0.6 + rnd(i + 11) * 0.9);
}

/** Somebody on foot: facing `turn`, at `x` of their way, rocking a little by as much as they walk (`k`). */
function stroll(p, turn, x, k, step = 1.9) {
  p.rotation.set(0.05 * k, turn, 0.045 * k * Math.sin(x * step));
  p.parts.body.scale.set(1, 1, 1);
  p.parts.upper.position.set(0, 0.02 * k * Math.cos(x * step) ** 2, 0);
  return p.look(0, 0).hands();
}

// ── Vienna's visit ───────────────────────────────────────────────────
const REACH = 1.35; // from the hand to the middle of the feathers
const GRAINS = 34;
const SNEEZE = 10.1;
// In from the right along the front, to the calendar; and on the way back the recording's edge. (On the left are the words.)
const visitsAt = poses([
  [0, { x: 5.6, z: 1.5, turn: -1.57 }], [4.0, { z: 1.5, turn: -1.57 }], [4.6, { x: -1.42, z: 0.62, turn: -2.25 }],
  [8.4, { turn: -2.25 }], [9.1, { turn: -1.7 }], [12.6, { turn: -1.7 }], [13.0, { turn: -1.1 }], [14.0, { turn: -1.1 }], [14.5, { x: -1.42, z: 0.62, turn: 1.57 }],
  [15.2, { z: 1.45 }], [16.6, { x: 2.55, z: 1.2, turn: 1.57 }], [17.0, { turn: 3.5 }], [18.9, { x: 2.55, z: 1.2, turn: 3.5 }], [19.4, { turn: 1.57 }], [DUSTS, { x: 5.8, z: 1.5 }],
]);
// Where the feathers go: along the top of the calendar (`top`, from its right to its left), or up the recording's edge (`edge`).
const wipes = poses([
  [0, { top: 0, edge: 0, onTop: 0, onEdge: 0 }], [4.7, { onTop: 0 }], [5.3, { onTop: 1, top: 0 }], [6.5, { top: 1 }], [6.8, { top: 1 }], [7.9, { top: 0 }], [8.3, { onTop: 1 }], [8.9, { onTop: 0 }],
  [16.9, { onEdge: 0 }], [17.4, { onEdge: 1, edge: 0 }], [18.1, { edge: 1 }], [18.7, { edge: 0.25, onEdge: 1 }], [19.2, { onEdge: 0 }],
]);

// ── the places ───────────────────────────────────────────────────────
const CAM = { x: 0, y: 2.5, z: 12.4, tx: 0, ty: 1.32, tz: 0 };
/** On the way in: the recording alone, seen from a little higher. */
const WAIT = {
  hero: { x: 0, y: 1.42, z: 0, ry: 0, s: 1 },
  cam: { ...CAM, y: 4.3, z: 13, ty: 1.35 },
  copy: { x: -5.5, y: 1.8, z: 0, s: 0, gone: 0 }, // it comes from the left, if there is one
  tray: 0,
  lost: 0,
};
const SPOT = { hero: { x: 0.5, y: 1.92, s: 0.7 }, copy: { x: -2.05, y: 1.92, s: 0.7 } };
const CAB = { x: 2.85, y: 1.725, z: -0.55, w: 1.6, h: 3, d: 1, s: 1.15 }; // (its drawer is as high as the back of a head)
const RUNS = 0.95 * CAB.s; // how far the drawer comes out
const LIP = CAB.z + 0.53 * CAB.s; // the front of it, shut
/** The one who keeps it: `tray`, how far the drawer is out; the rest is them. Before 5 they are one of those who watch. */
const KEEPS = poses([
  [5.0, { x: 1.4, z: 2.35, turn: Math.PI, look: -0.65, down: -0.25, lean: 0, tall: 1, tray: 0 }],
  [5.9, { look: 0.6 }], [8.2, { x: 1.4, z: 2.35, look: 0.6, down: -0.5 }], // there it goes
  [8.8, { look: 0 }], [9.3, { x: 0.5, z: 0.98, down: 0 }],
  [9.55, { tall: 1 }], [9.85, { tall: 0.86 }], [10.4, { tall: 1.07 }], [10.75, { tall: 1 }], // and up
  [10.7, { x: 0.5, z: 0.98, turn: Math.PI }], [11.2, { turn: 1.95 }], [11.3, { tray: 0 }], [12.1, { turn: 1.95, tray: 1 }], [12.4, { x: CAB.x, z: 1.95 }], [12.6, { turn: Math.PI }],
  [13.5, { z: 1.95, lean: 0, tray: 1 }], [14.2, { z: 1.0, lean: 0.6, tray: 0 }], [14.6, { z: 1.0, lean: 0, turn: Math.PI }],
  [15.3, { z: 0.62, turn: Math.PI * 2 }], [15.55, { tray: 0, z: 0.62, down: 0, lean: 0 }], [15.75, { tray: 0.36, z: 0.72, down: 0.55, lean: 0.45 }], // there it comes
  [16.3, { tray: 0.36, z: 0.72, down: 0.1, lean: 0.1 }], [16.65, { tray: 0, z: 0.45, lean: -0.5, tall: 0.95 }], [KEPT, { tall: 1, down: 0 }],
  // It creeps open, and takes them along.
  [17.2, { tray: 0, z: 0.45, lean: -0.5, down: 0 }], [18.9, { tray: 0.3, z: 0.76, lean: 0.1, down: 0.35 }], [19.3, { tray: 0.3, z: 0.76, lean: 0.1, down: 0, tall: 1 }], [19.65, { tray: 0, z: 0.45, lean: -0.5, tall: 0.93 }], [20.1, { tall: 1 }],
  // They step away from it. It stays shut; until they look the other way.
  [20.7, { z: 0.45, lean: -0.5, look: 0 }], [21.6, { z: 1.25, lean: 0 }], [21.9, { look: 0 }], [22.4, { look: 1.15 }], [23.1, { look: 1.15 }], [23.5, { look: 0, tray: 0 }],
  [23.85, { tray: 0.36, tall: 1 }], [24.0, { tall: 1.09 }], [24.3, { tall: 1, z: 1.25, lean: 0 }], [24.62, { tray: 0.36 }], [24.95, { z: 0.45, lean: -0.5, tray: 0, tall: 0.93 }], [25.4, { tall: 1 }],
]);
const kept_ = (lap) => ({ x: CAB.x, y: 1.525 * CAB.s, z: CAB.z + 0.07 + RUNS * KEEPS(lap).tray, ry: 0, s: 0.39 * CAB.s });
/** The four pictures, as plain numbers: where in the telling it is (`reel`). */
const PLACES = [
  // Leiden
  ({ p: lap }) => {
    const { x, z, tray } = KEEPS(lap);
    const step = span(lap, 10.8, 11.1, 12.1, 12.4) * 0.05 * Math.cos(x * 1.9) ** 2;
    const { y, s } = overhead({ x, z }, { s: 0.62 });
    const up = blend({ ...SPOT.hero, z: 0, ry: 0 }, { x, y: y + step, z, ry: 0, s }, seg(lap, 9.9, 10.6));
    return {
      hero: blend(up, kept_(lap), seg(lap, 12.6, 13.4, ease.sine)),
      cam: { ...CAM, x: -0.3, y: 3.75, z: 13.8, tx: 1.0, ty: 1.72 },
      copy: { x: mix(-5.5, SPOT.copy.x, seg(lap, 0.2, 1.8)), y: SPOT.copy.y, z: 0, s: SPOT.copy.s * seg(lap, 0.2, 1.4), gone: 2 * seg(lap, 5.4, 9.4, (k) => k) },
      tray,
      rest: seg(lap, 9.8, 10.5),
      lost: 0,
    };
  },
  // Vienna
  () => ({
    hero: { x: 0.35, y: 1.9, z: 0, ry: 0, s: 0.92 },
    cam: { ...CAM, y: 2.9, z: 13, ty: 1.6 },
    copy: { x: -2.2, y: 1.8, z: -0.4, s: 0, gone: 0 },
    tray: 0,
    lost: 0,
  }),
  // Philadelphia
  (u) => {
    const lap = u.p;
    const other = turnOf(u); // whose turn it is to be kept
    return {
      hero: { x: 1.28, y: 2.2, z: 0, ry: 0, s: 0.76 },
      cam: { ...CAM, x: 0.15, y: 2.9, z: 14, tx: 0.15, ty: 1.75 },
      copy: { x: -1.98, y: 1.78, z: 0, s: 0.46 * (other || lap < 11.5 ? 1 : seg(lap, 11.6, 13)), gone: other || lap >= 11.5 ? 0 : 2 * seg(lap, 5.7, 9.7, (k) => k) },
      tray: 0,
      lost: other && lap >= 8.6 ? 2 * seg(lap, 8.6, 12, (k) => k) : 0,
      back: other && lap >= 8.6 ? seg(lap, 11.6, 13) : 1,
      dim: other ? span(lap, 6.6, 8.4, 12, 13.4) : 0,
    };
  },
  // Melbourne
  () => ({
    hero: { x: -0.1, y: 1.6, z: 0, ry: 0, s: 0.86 },
    cam: { ...CAM, x: 0.3, y: 2.9, z: 12.8, tx: 0.3, ty: 1.6 },
    copy: { x: -2.2, y: 1.8, z: -0.4, s: 0, gone: 0 },
    tray: 0,
    lost: 0,
  }),
];
/** Where the calendars stand: Vienna's, the two of Philadelphia, Melbourne's; and Melbourne's cake. */
const [BLANK, FIRST, SECOND, LONG] = [{ x: -2.4, z: -0.45, ry: 0.15 }, { x: -0.62, z: -0.35, ry: 0 }, { x: 3.15, z: -0.2, ry: -0.12 }, { x: -2.4, z: -0.7, ry: 0.12 }];
const CAKE = { x: 2.85, z: 1.15, y: 0.72 };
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
  // What Leiden's was on: that stays, with nothing on it.
  const empty = new THREE.Group();
  const bare = [slab(BOX.w - 0.1, BOX.h - 0.1, 0.05, clay('#dfe7f6'), { r: 0.28 }), rim(BOX.w - 0.02, BOX.h - 0.02, 0.1, 0.12, clay('#eef3fb'), { r: 0.3 })];
  bare.forEach((o, i) => (o.position.z = BOX.d / 2 - BOX.d * SCREEN_DEEP + (i ? 0.03 : 0.045)));
  empty.add(...bare);
  group.add(foot, empty);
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
  // A long handle, and a bush of feathers; it points along +y, held at its lower end.
  const duster = new THREE.Group();
  const handle = pill(0.032, REACH - 0.3, clay('#ffffff'));
  handle.position.y = (REACH - 0.3) / 2;
  duster.add(handle);
  const collar = pill(0.055, 0.16, clay(INK.iris));
  collar.position.y = REACH - 0.36;
  duster.add(collar);
  [[0, -0.16, 0, 0.13], [0.09, -0.06, 0.03, 0.13], [-0.08, -0.05, 0.05, 0.13], [0.01, -0.04, -0.09, 0.13], [0.02, 0.06, 0.02, 0.15], [0, 0.18, 0, 0.11]].forEach(([x, y, z, size], i) => {
    const tuft = mesh(new THREE.SphereGeometry(size, 20, 14), clay(i % 2 ? INK.sky : INK.mint));
    tuft.position.set(x, REACH - 0.04 + y, z);
    tuft.scale.y = 1.25;
    duster.add(tuft);
  });
  const dust = motes(GRAINS, INK.sky, 0.034);
  dust.castShadow = dust.receiveShadow = false;
  group.add(duster, dust);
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

  // What counts.
  const upTo = (n) => Array.from({ length: n }, (_, i) => String(i + 1));
  const blank = makeCalendar({ heads: ['', ''], y: 1.62 });
  const first = makeCalendar({ word: 'DAY', heads: upTo(FEW), y: 2.05 });
  const second = makeCalendar({ word: 'DAY', heads: upTo(MANY), y: 2.05 });
  const long = makeCalendar({ word: 'YEAR', heads: upTo(YEARS), y: 1.65 });
  [blank, first, second, long].forEach((o) => o.scale.setScalar(1.22));
  const says = balloon();
  group.add(blank, first, second, long, says);
  const parents = [-1, 1].map((side) => {
    const p = person({ tone: '#d7e2f3', size: 0.84, hair: side < 0 ? HAIR.dark : HAIR.fair, bun: side < 0 });
    p.position.set(-0.62 + side * 0.4, 0, 1.55);
    group.add(p);
    return p;
  });

  // Melbourne: a cake, and a candle for every year.
  const cake = new THREE.Group();
  const [icing, cream, stick] = [clay('#ffffff'), clay('#c6d2f6'), clay(INK.sky)];
  const part = (geo, m, y) => {
    const o = mesh(geo, m);
    o.position.y = y;
    cake.add(o);
    return o;
  };
  part(new THREE.CylinderGeometry(0.26, 0.3, 0.06, 36), stick, 0.03);
  part(new THREE.CylinderGeometry(0.04, 0.04, CAKE.y, 16), stick, CAKE.y / 2);
  part(new THREE.CylinderGeometry(0.52, 0.52, 0.05, 48), icing, CAKE.y);
  part(new THREE.CylinderGeometry(0.4, 0.4, 0.2, 48), cream, CAKE.y + 0.125);
  part(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 48), icing, CAKE.y + 0.24);
  const flames = glow(INK.mint, 0.9);
  const candles = Array.from({ length: YEARS }, (_, i) => {
    const c = new THREE.Group();
    const wax = pill(0.026, 0.2, clay(i % 2 ? INK.iris : INK.teal));
    wax.position.y = 0.1;
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), flames);
    flame.position.y = 0.27;
    c.flame = flame;
    c.add(wax, flame);
    const w = i ? (i / (YEARS - 1)) * Math.PI * 2 : 0;
    c.position.set(i ? Math.sin(w) * 0.28 : 0, CAKE.y + 0.27, i ? Math.cos(w) * 0.28 : 0);
    cake.add(c);
    return c;
  });
  cake.position.set(CAKE.x, 0, CAKE.z);
  group.add(cake);

  // Seven people is a lot to draw: small as they are here, their hands and bodies can be coarser.
  const palm = new THREE.SphereGeometry(PALM, 16, 12);
  const trunk = (({ points }) => new THREE.LatheGeometry(points.filter((_, i) => i % 2 === 0), 36))(visitor.parts.body.geometry.parameters);
  group.traverse(({ parts }) => {
    if (!parts?.upper) return;
    parts.left.geometry = parts.right.geometry = palm;
    parts.body.geometry = trunk;
  });

  let away = false;
  const lies = {}; // where in the drawer
  let gone = 0; // when we were last here
  const [a, b, c, e, f, q] = Array.from({ length: 6 }, () => v3());
  const UP = v3(0, 1, 0);
  /** On the top of Vienna's calendar, 0 at its right end; and up the recording's right edge. */
  const topOf = (k, p) => p.set(mix(0.4, -0.42, k), 1.62 + 0.62, 0.03).applyMatrix4(blank.matrix);
  const edgeOf = (k, { x, y, s }, p) => p.set(x + (BOX.w / 2) * s + 0.13, y + mix(-0.6, 0.78, k) * (BOX.h / 2) * s * 1.2, 0.14);
  /** It stands there when we arrive; from one unit to the other it is rolled in from the right, and off again. */
  const rolls = (o, { x, z, ry }, k, now) => {
    const far = now.left || now.t - now.entered > 0.5 ? 0 : now.away ?? 0;
    o.visible = k > 0.004 && now.out < 0.99;
    o.position.set(x + far + (7.5 + Math.max(-x, 0)) * (1 - k), 0, z); // (what stands on the left has further to go before it is out of the window)
    o.rotation.y = ry;
  };

  return {
    group,
    lens,
    rides: true,
    /** It lies in its drawer, for good (stage.js, `go`). */
    put: () => away,
    journey: JOURNEY,
    near: NEAR,
    still: JOURNEY + 6.9,
    turn: (a, b) => (a > 1 || b > 1 ? 2.7 : 1.8), // who belongs to it walks on, or off
    update(now) {
      const { t, unit, prev, since, clock, hero, cam } = now;
      const here = present(now);
      const run = (n) => AGAIN[n](loop(now, n, JOURNEY, 1.3));
      const lap = run(2).p; // Philadelphia's
      const other = turnOf(run(2)); // see PLACES[2]
      const come = seg(t, 2.8, JOURNEY, ease.sine);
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
      const [, inV, inP, inM] = [0, 1, 2, 3].map((n) => (prev === null ? only(unit, n) : mix(only(prev, n), only(unit, n), round)));

      // The recording, still in it all. Its own light goes on.
      const calm = 0.03 * Math.sin(clock * 0.8) * come * (1 - at.rest);
      Object.assign(hero, { ...at.hero, y: at.hero.y + calm, s: at.hero.s * at.back });
      Object.assign(hero, plays(film, lens, group, now, { stand: 1 - seg(at.rest, 0, 0.18), says: 0, alone: 1, ink: 0.4 * at.dim, pale: true }));
      hero.z -= (BOX.d / 2) * (1 - SCREEN_DEEP) * hero.s * at.rest; // thin as it is: into the middle of the drawer
      by.goes(now, hero, { stops: 3.0, behind: 1.55, leaves: unit === 2 ? 0.66 : null });
      Object.assign(cam, there.cam);

      // Left behind with the drawer open: it is shut, so the recording comes by clear of it.
      if (!now.left) {
        gone = clock;
        away = at.rest > 0.99;
        Object.assign(lies, { x: hero.x, y: hero.y, z: hero.z, s: hero.s });
      }
      else if (at.rest < 0.5) at.tray *= 1 - seg(clock - gone, 0, 0.3);

      // A day, and a night.
      let high = 0;
      sun.visible = moon.visible = false;
      [[0.3, 2.0, sun], [1.9, 3.8, moon]].forEach(([from, to, one]) => {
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
      const dusk = span(t, 1.4, 2.4, 2.8, 4.0) * here;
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
      foot.under({ ...at.copy, s: size }, copy.visible || L > 0.5 ? mix(1 - seg(at.copy.gone, 0.9, 1.1), 1, seg(L, 0.5, 1)) : 0);
      empty.visible = L > 0.5 && at.copy.gone > 0 && size > 0.004;
      empty.position.copy(copy.position);
      empty.scale.copy(copy.scale);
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
      // Put away: what is brought to the next place is another copy of it, this one stays where it lies.
      if (now.left && away) {
        double.visible = true;
        double.position.set(lies.x, lies.y, lies.z);
        double.scale.setScalar(lies.s);
        double.follow();
        cut2.value = 99;
        cut2.thin.value = 0;
      }
      cut.thin.value = seg(at.copy.gone, 0, 0.6, ease.sine) * 1.001;
      freed.set((i, p) => letGo(i, at.copy.gone, at.copy, p, L) * mix(0.75, 1, L) * here * (s > 0.05 ? 1 : 0));
      freed2.set((i, p) => letGo(i, at.lost, at.hero, p) * here);

      // Leiden.
      const lei = run(0).p;
      crowd.forEach(({ p, x, from, early = 0, late = 0 }, i) => {
        if (i === 2 && lei >= 5) return;
        const k = seg(lei, 0.9 + i * 0.2 - early, 2.4 + i * 0.2) * (1 - seg(lei, 4.5 + i * 0.2, 6 + i * 0.2 + late, ease.sine));
        const looks = mix(1, -1, seg(lei, 3 + i * 0.1, 3.7 + i * 0.1)); // first the one, then the other
        const way = (from < 0 ? -1 : 1) * (lei < 3.5 ? 1 : -1); // towards their place, and back
        p.position.set(mix(from, x, k), 0, 2.35 - 0.25 * (i % 2));
        stroll(p, Math.PI + way * 1.3 * seg(1 - k, 0, 0.35), p.position.x, seg(1 - k, 0, 0.25));
        p.look((looks * 0.45 - 0.2 * (i - 1)) * k, -0.25 * k);
        grow(p, L * here * clamp(k * 5), 0.92);
      });
      // One of them stays, and keeps it.
      if (lei >= 5) {
        const { p } = crowd[2];
        const one = KEEPS(lei);
        const next = KEEPS(lei + 0.05);
        const walks = clamp(Math.hypot(next.x - one.x, next.z - one.z) / 0.06) * (1 - seg(-one.lean, 0, 0.5));
        const small = run(0).rest * (lei >= KEPT ? 1 : 0);
        const own = life(t, 520, { at: [[0, 0], [0.8, 0], [0, -0.6], [-0.5, 0.1], [0.3, 0.35]], pause: [2, 5] }); // at us, along the wall, up at it
        p.position.set(one.x, 0, one.z);
        stroll(p, one.turn, one.x + one.z, walks);
        p.lean(one.lean + 0.2 * walks).look(one.look + own.look * small, one.down + own.down * small);
        grow(p, (prev === 0 && unit !== 0 ? 1 : L) * here, 0.92);
        p.scale.y *= one.tall;
        p.updateWorldMatrix(true, false);
        p.parts.upper.updateWorldMatrix(true, false);
        const into = (x, y, z) => asDrawn(p.parts.upper.worldToLocal(group.localToWorld(a.set(x, y, z))).toArray());
        // Its sides to take it up, under it to carry it, its sides again to put it away.
        const under = span(lei, 10.0, 10.7, 12.6, 13.3);
        const at_ = (side) => into(at.hero.x - side * mix((BOX.w / 2) * at.hero.s + 0.03, 0.55, seg(under, 0.55, 1)), at.hero.y - mix(0.25, 1.04, seg(under, 0, 0.6)) * (BOX.h / 2) * at.hero.s, at.hero.z + 0.05);
        const holds = span(lei, 9.2, 9.6, 13.35, 13.6);
        const lip = LIP + RUNS * one.tray + 0.05;
        const push = span(lei, 13.4, 13.65, 14.2, 14.6);
        const claps = span(lei, 15.0, 15.2, 15.45, 15.6);
        const rub = 0.05 * Math.sin((lei - 15) * 26);
        const braced = lei > 16.2 ? seg(-one.lean, 0, 0.5) : 0; // the hands behind them, against it
        const hands = [-1, 1].map((side) => hold([side * 0.4, 0.55, 0.12], [
          [holds, at_(side)],
          [push, into(CAB.x - side * 0.36, 1.15 * CAB.s, lip)],
          [claps, [side * 0.07, 0.78 + side * rub, 0.42]],
          [braced, [side * 0.33, 0.6, -0.16]],
        ]));
        p.hands(...hands);
        const [off, comes] = prev === 0 && unit !== 0 ? offstage(now, 0, { takes: 2.2 }) : [0, false];
        onFoot(p, off, -1, comes, 9);
      }
      // When it goes, it first draws back from round what stands in it.
      const stays = (prev === 0 && unit !== 0 ? 1 - free : L) * here;
      const back = prev === 0 && unit !== 0 ? seg(round, 0, 0.5) : seg(1 - here, 0, 0.22);
      cabinet.position.set(CAB.x + (1 - stays) * 3.2, CAB.y, CAB.z - 2.4 * back);
      grow(cabinet, seg(stays, 0.02, 0.6), CAB.s);
      drawer.position.z = 0.95 * at.tray;

      // Vienna: somebody who came to look.
      const { p: vie, n: visits, r: chance } = run(1);
      const sneezes = visits === 0 || chance(5) < 0.6; // or they dust under it as well
      const since_ = sneezes ? vie - SNEEZE : -1;
      const blown = since_ > 0 ? 2.1 * ease.out(clamp(since_ / 0.22)) * Math.exp(-0.75 * since_) * (0.68 + 0.32 * Math.cos(5 * since_)) * (1 - seg(vie, 11.9, 12.3)) : 0;
      const lift = sneezes ? 0 : span(vie, 9.2, 9.9, 11.3, 12.0);
      rolls(blank, BLANK, inV, now);
      blank.day(0, { lift: blown + 1.5 * lift });
      // On to another unit: off they go on their own feet, to the right, along the front. (They shrank away where they stood.)
      const leaves = prev === 1 && unit !== 1;
      const goes = leaves ? seg(since, 0.1, unit === 3 ? 1.3 : 1.75, ease.sine) : 0; // (out before Melbourne's guard comes in that way)
      const stops = leaves ? 1 - seg(since, 0, 0.3) : 1; // whatever they were at
      visitor.visible = duster.visible = (leaves ? +(since < 1.75) : V) * here > 0.01;
      if (visitor.visible) {
        const [s, w] = [{ ...visitsAt(vie) }, { ...wipes(vie) }];
        const ahead = visitsAt(vie + 0.05);
        const walks = leaves ? span(goes, 0, 0.05, 0.95, 1) : clamp(Math.hypot(ahead.x - s.x, ahead.z - s.z) / 0.05);
        const size = (leaves ? 1 : V) * here * clamp((5.6 - s.x) * 1.2);
        if (leaves) {
          Object.assign(s, { x: mix(s.x, 8.6, goes), z: mix(s.z, 2.6, seg(since, 0.05, 0.6, ease.sine)), turn: s.turn + Math.atan2(Math.sin(1.57 - s.turn), Math.cos(1.57 - s.turn)) * seg(since, 0, 0.35) });
          w.onTop *= stops;
          w.onEdge *= stops;
        }
        const winds = sneezes ? stops * span(vie, SNEEZE - 1.1, SNEEZE - 0.12, SNEEZE - 0.1, SNEEZE + 0.02) : 0;
        const bursts = sneezes ? stops * span(vie, SNEEZE - 0.1, SNEEZE + 0.06, SNEEZE + 0.35, SNEEZE + 1.0) : 0;
        const wonders = stops * (sneezes ? span(vie, SNEEZE + 0.7, SNEEZE + 1.1, 11.8, 12.2) : lift); // nothing under it
        const pats = stops * span(vie, 11.7, 12.05, 12.3, 12.6);
        const round = stops * span(vie, 12.7, 13.2, 13.7, 14.1); // at us, over the shoulder
        visitor.position.set(s.x, 0, s.z);
        stroll(visitor, s.turn, s.x, walks);
        visitor
          .look(0.9 * round - 0.25 * w.onTop * (w.top - 0.5), 0.12 * walks - 0.42 * w.onTop - 0.3 * w.onEdge - 0.5 * winds + 0.45 * bursts - 0.25 * wonders * (1 - round))
          .lean(0.1 * walks - 0.22 * winds + 0.42 * bursts + 0.16 * Math.max(wonders, pats));
        grow(visitor, size, 1.04);
        visitor.scale.y *= 1 + 0.07 * winds - 0.08 * bursts;
        visitor.updateMatrixWorld(true);
        blank.updateMatrixWorld(true);

        // The duster: upright in front of them, or its feathers where they have to be, and the hand follows.
        const held = [0.3, 0.72 + 0.03 * walks * Math.cos(s.x * 1.9) ** 2, 0.36];
        const turned = [Math.cos(s.turn), Math.sin(s.turn)];
        const hand = b.set(s.x + turned[0] * held[0] + turned[1] * held[2], held[1] + 0.12 * winds - 0.1 * bursts, s.z - turned[1] * held[0] + turned[0] * held[2]);
        const tip = c.copy(hand);
        tip.x += 0.1 * REACH * turned[0];
        tip.z -= 0.1 * REACH * turned[1];
        tip.y += REACH;
        const under = stops * lift * (1 - Math.max(w.onTop, w.onEdge));
        const reach = (k, to, from) => {
          if (k < 0.001) return;
          tip.lerp(to, k);
          hand.lerp(from, k);
        };
        // Out of the way of what there is to see: low, to the right.
        const away = sneezes ? stops * span(vie, 8.5, 9.2, 13.9, 14.6) : 0;
        reach(away, e.set(s.x + 1.55, 0.5 + 0.3 * bursts, s.z + 0.62), f.set(s.x + 0.4, 0.78 + 0.1 * winds, s.z + 0.4));
        reach(w.onTop, topOf(w.top, e), f.set(s.x - 0.34, 1.6, s.z + 0.12));
        reach(under, e.set(-0.02 + 0.2 * Math.sin((vie - 9.9) * 5.2), 1.42, 0.24).applyMatrix4(blank.matrix), f.set(s.x - 0.1, 0.72, s.z + 0.42));
        reach(w.onEdge, edgeOf(w.edge, hero, e), f.set(s.x - 0.28, mix(0.8, 1.6, w.edge), s.z - 0.28));
        const along = f.copy(tip).sub(hand).normalize();
        duster.position.copy(tip).addScaledVector(along, -REACH);
        duster.quaternion.setFromUnitVectors(UP, along);
        // It gives a little, and shivers as it goes.
        duster.rotateZ(0.05 * (w.onTop + w.onEdge) * Math.sin(vie * 17));
        grow(duster, size);

        const into = (p) => asDrawn(visitor.parts.upper.worldToLocal(group.localToWorld(p)).toArray());
        // The other one: under the leaf, or flat on it; and before the face when it comes.
        const drop = 0.7 - 0.18;
        const leaf = lift > pats ? 1.5 * lift : 0.12 * (1 - pats) + blown;
        const free = into(a.set(-0.16, 1.62 + 0.29 - drop * Math.cos(leaf), 0.13 + drop * Math.sin(leaf)).applyMatrix4(blank.matrix));
        visitor.hands(
          hold([-0.3, 0.52, 0.26], [[Math.max(winds, bursts), [-0.06, 0.98, 0.4]], [Math.max(span(vie, 8.8, 9.25, 11.3, 12.0) * (sneezes ? 0 : stops), pats), free]]),
          into(q.copy(duster.position).addScaledVector(along, 0.06))
        );
      }
      // What comes off: down, slowly; and when the sneeze gets it, off it goes.
      dust.set((i, p) => {
        const last = i >= GRAINS - 10; // off the recording
        const born = last ? mix(17.5, 18.6, (i - GRAINS + 10) / 10) : mix(5.4, 8.1, i / (GRAINS - 10));
        const age = vie - born;
        if (age < 0 || age > 4.6 || !visitor.visible) return 0;
        const o = wipes(born);
        (last ? edgeOf(o.edge, hero, p) : topOf(o.top, p));
        const off = sneezes && !last ? Math.max(vie - SNEEZE, 0) : 0;
        const far = 1 - Math.exp(-2.2 * off);
        p.x += 0.3 * (rnd(i + 0.4) - 0.5) + 0.1 * Math.sin(age * 1.7 + i) - far * (0.9 + 1.2 * rnd(i + 2.2));
        p.y += 0.12 * ease.out(clamp(age * 3)) - 0.3 * age * (0.6 + 0.5 * rnd(i + 5.1)) + far * 0.5 * (rnd(i + 8.3) - 0.2);
        p.z += 0.12 + 0.35 * rnd(i + 3.3) * clamp(age) - far * 0.4;
        return V * here * (0.6 + 0.7 * rnd(i + 6.6)) * seg(age, 0, 0.2) * (1 - seg(age, 3, 4.6)) * (1 - seg(off, 0.3, 1.3));
      });

      // Philadelphia: the days.
      const days = (lap - 1) / DAY;
      const again = other ? [7.3, 11.2] : [11.2, 10.1]; // when each begins again
      const land = other ? 7.1 : 9.9; // when the parents have said yes
      [[first, FIRST, FEW], [second, SECOND, MANY]].forEach(([o, where, n], i) => {
        rolls(o, where, inP, now);
        const d = clamp(days, 0, n - 1) * (1 - seg(lap, again[i], again[i] + 0.9, ease.sine));
        o.day(d, { per: DAY, on: lap < again[i] ? Math.max(days - n + 1, 0) * DAY : 9 });
      });
      const which = other ? 0 : 1;
      const lay = seg(lap, land - 1.7, land, ease.sine);
      const asks = span(lap, land - 3.1, land - 1.9, land + 0.6, land + 1.8);
      parents.forEach((p, i) => {
        const [off, comes] = offstage(now, 2, { t0: JOURNEY - 1.95, takes: 2.4, late: (1 - i) * 0.14, after: i * 0.14 }); // whoever is nearest to the way out goes first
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
      says.draw({ x: -0.62 + (which ? 0.4 : -0.4), z: 1.55, size: 0.84 }, { yes: span(lap, land - 1.3, land - 0.9, land + 0.9, land + 1.3) }, 0.85 * P * here);

      // Melbourne: a year, and a year, and a year.
      const standing = run(3);
      const mel = standing.p;
      let served = 0;
      let year = 0;
      const blows = seg(mel, 12.35, 12.75);
      candles.forEach((c, i) => {
        const from = 0.9 + i * 0.85;
        served += seg(mel, from + 0.3, from + 1) / YEARS;
        if (i) year += seg(mel, from - 0.42, from + 0.05);
        const there_ = seg(mel, from, from + 0.35, ease.out) * (1 - seg(mel, 13.0 + 0.07 * i, 13.4 + 0.07 * i));
        grow(c, there_);
        c.flame.scale.set(1, 1.35 + 0.12 * Math.sin(clock * 7 + i * 2), 1).multiplyScalar(Math.max(seg(mel, from + 0.3, from + 0.5) * (1 - seg(blows, i / 9, i / 9 + 0.2)), 0.001));
      });
      rolls(long, LONG, inM, now);
      long.day(year * (1 - seg(mel, 13, 13.8, ease.sine)), { per: 0.85, on: Math.max(mel - 6.05, 0) });
      rolls(cake, { ...CAKE, ry: 0 }, inM, now);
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
        guard.position.set(2.02, 0, 0.45 + 1.8 * seg(away3, 0, 0.12, ease.sine)); // round the cake, and the cabinet if that is coming
        stroll(guard, 0.8, 0, 0);
        // From one foot to the other.
        guard.rotation.z += (seg(mel, 3.4, 3.8) - 2 * seg(mel, 5, 5.4) + 2 * seg(mel, 6.7, 7.1) - seg(mel, 11.7, 12.3)) * 0.07 + 0.06 * shifts * (it.r(1) < 0.5 ? -1 : 1) + 0.05 * dozes;
        guard.lean(0.9 * span(mel, 12.0, 12.35, 12.75, 13.1));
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
