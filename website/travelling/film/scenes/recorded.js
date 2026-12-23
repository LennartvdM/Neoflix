/**
 * What do you record? What is in the picture, and what is not.
 *
 * JOURNEY. The recording comes at us, still running, until there is nothing
 * else: we are behind those eyes again. Then it lets go of us and we are in
 * the room it was made in, at that same table. We
 * draw back, and it is all there: the bed with the child, the people round
 * it, the warmer, the monitor, a cart. As long as everything is in the
 * picture everything has its colours. Then the frame comes in from wide and
 * searches: what is seen through it takes on its colours, what is
 * outside stays pale. The monitor; the heads; and then it finds the hands,
 * and there it stays, and the thread is there again.
 * BETWEEN UNITS. To Vienna it is through someone's glasses: the frame opens,
 * we are behind their eyes, and when they come off we are there.
 * PLACE. Leiden: two arms, two frames, close on hands and child; now and
 * then it opens wide, with the heads and their voices. Vienna: everyone
 * brings another piece of the work, a long row out of the distance, each
 * in the picture for a while. Philadelphia: straight from above, four
 * of them with their hands on it. Melbourne: one small camera, caught by the warmer; it
 * sees as far as the monitor, gets warm, cools, goes on.
 *
 * What they do is their own work, with their own hands: one gives breaths (the
 * balloon goes with the child's own breath), one holds it and feels. (Until
 * 2026-12-23 loose forearms hung over the bed, and in Leiden's "hands only" one saw the faces.)
 *
 * And in each, once, late, something everyone on a ward has seen. The
 * camera gives up and they all stand and wait for it; one in the long row
 * has brought a coffee mug; one sees the picture has become wide, and
 * stands up straight; one looks up into the camera above.
 *
 * After that nobody does it over again: now and then it happens once more, not
 * always to the same one and never as long (`LIFE`); in between they work,
 * lean in, look at the monitor or at each other.
 *
 * How the colour works: every stuff here is `painted`. Its shader looks
 * along the line from the camera through each frame, so whatever is seen
 * through a frame has colour, from wherever one looks.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CLOSE, OPEN, SCREEN, headcam } from '../headcam.js';
import { SCREEN_DEEP } from '../hero.js';
import { grasp, hold as lays } from '../acting.js';
import { settles } from '../improv.js';
import { repertoire } from './repertoire.js';
import { HEAD, INK, ROLE, ball, breath, capGeometry, clamp, clay, ease, grow, mesh, mix, motes, person, pill, rnd, seg, slab, span, v3 } from '../kit.js';
import { chat } from './asks.js';

/** Into the recording: all of the window at `FULL`, letting go of us from `OUT[0]`. The seconds after `IN` are those of the search. */
const FULL = 1.75;
const OUT = [2.7, 3.5];
const IN = 2.5;
const SEARCHED = 5.6;
const JOURNEY = IN + SEARCHED;
const FRAMES = 2;
const RAD = Math.PI / 180;
/** Every unit's piece runs on its own seconds. It begins `REST` in (that is when one has arrived) and is over after `PIECE`. */
const REST = JOURNEY * 0.4;
const PIECE = 14;
const EVERY = 3.4; // Vienna: from one in the row to the next, about
/** Vienna films with glasses: the way there is through them. On from `ON[0]`, off from `OFF[0]`, there at `WORN`; the room changes meanwhile. */
const ON = [1.0, 1.6];
const OFF = [3.2, 4.0];
const WORN = 5.4;
const NEAR = 4.2; // where the recording comes to: before all the others
const TAN = Math.tan((CLOSE.fov / 2) * RAD);
/** What those eyes see (headcam.js), at the table as it is here. */
const EYES = { tx: 0.12, ty: 1.12, tz: -0.3, el: 27, az: 0, dist: 3.1 };
const WIDE = 64;

// ── what is seen through a frame has colour ──────────────────────────
const seen = {
  mid: { value: Array.from({ length: FRAMES }, () => new THREE.Vector4()) }, // middle, strength
  right: { value: Array.from({ length: FRAMES }, () => new THREE.Vector4(1, 0, 0, 1)) }, // its x, half as wide
  up: { value: Array.from({ length: FRAMES }, () => new THREE.Vector4(0, 1, 0, 1)) }, // its y, half as high
  pale: { value: new THREE.Color('#e6ecf6') },
  now: { value: 0 },
};
const LOOK = `
  uniform vec4 fMid[${FRAMES}]; uniform vec4 fRight[${FRAMES}]; uniform vec4 fUp[${FRAMES}]; uniform vec3 fPale; varying vec3 vAt;
  float inPicture(){
    float k=0.; vec3 d=vAt-cameraPosition;
    for(int i=0;i<${FRAMES};i++){
      vec3 n=cross(fRight[i].xyz,fUp[i].xyz); float s=dot(fMid[i].xyz-cameraPosition,n)/dot(d,n);
      vec3 q=cameraPosition+d*s-fMid[i].xyz;
      vec2 a=abs(vec2(dot(q,fRight[i].xyz),dot(q,fUp[i].xyz)))-vec2(fRight[i].w,fUp[i].w)+.2;
      float e=length(max(a,0.))+min(max(a.x,a.y),0.)-.2;
      k=max(k,(1.-smoothstep(-.03,.03,e))*(1.-smoothstep(.98,1.02,s))*step(0.,s)*fMid[i].w);
    }
    return k; }`;
/** Makes a material one of this room: pale, unless it is seen through a frame. `extra` may add to `own`, its colour. */
function painted(material, extra = '') {
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { fMid: seen.mid, fRight: seen.right, fUp: seen.up, fPale: seen.pale, fNow: seen.now });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vAt; varying vec3 vOwn;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvOwn=position; vAt=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${LOOK}\nvarying vec3 vOwn; uniform float fNow;`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat pic=inPicture(); vec3 own=diffuseColor.rgb; ${extra}\ndiffuseColor.rgb=mix(mix(fPale,own,.09),own,pic);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=own*.1*pic;');
  };
  material.customProgramCacheKey = () => `recorded${extra}`;
  return material;
}

/** The same form with fewer triangles: what is baked is small in the picture, and there is much of it. */
const lighter = ({ type, parameters: p }) => {
  if (type === 'CapsuleGeometry') return new THREE.CapsuleGeometry(p.radius, p.height ?? p.length, 5, 14);
  if (type === 'SphereGeometry') return new THREE.SphereGeometry(p.radius, 28, 18);
  return null;
};
/** Everything in a group as one mesh, each part in its own colour. */
function bake(group, material) {
  group.updateMatrixWorld(true);
  const parts = [];
  group.traverse((o) => {
    if (!o.isMesh) return;
    const form = lighter(o.geometry) ?? o.geometry;
    const g = form.index ? form.toNonIndexed() : form.clone();
    for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal') g.deleteAttribute(name);
    g.applyMatrix4(o.matrixWorld);
    const c = o.material.color;
    const n = g.attributes.position.count;
    const colors = new Float32Array(n * 3);
    for (let i = 0; i < n; i += 1) c.toArray(colors, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    parts.push(g);
    o.material.dispose();
  });
  return mesh(mergeGeometries(parts), material);
}
const put = (o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  return o;
};
const all = (...parts) => new THREE.Group().add(...parts);
const rod = (r, h, material, r2 = r) => mesh(new THREE.CylinderGeometry(r2, r, h, 28), material);
/** A soft tube along points. */
const tube = (points, r, material) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => v3(...p))), 40, r, 10), material);

// ── a frame: a viewfinder that may have any size ─────────────────────
const R = 0.2;
function viewfinder() {
  const [turns, sides] = [9, 14];
  const [base, sign, normal, color, index] = [[], [], [], [], []];
  const [skin, inner] = [new THREE.Color('#fbfcff'), new THREE.Color(INK.iris)];
  for (let q = 0; q < 4; q += 1)
    for (let i = 0; i < turns; i += 1) {
      const a = (q + i / (turns - 1)) * (Math.PI / 2);
      const [cx, cy] = [q === 0 || q === 3 ? 1 : -1, q < 2 ? 1 : -1];
      for (let j = 0; j < sides; j += 1) {
        const b = (j / sides) * Math.PI * 2;
        const flat = (v) => Math.sign(v) * Math.abs(v) ** 0.6;
        const out = R + 0.05 + flat(Math.cos(b)) * 0.05;
        base.push([Math.cos(a) * out, Math.sin(a) * out, flat(Math.sin(b)) * 0.06]);
        normal.push(Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b));
        sign.push([cx, cy]);
        (Math.cos(b) < -0.6 ? inner : skin).toArray(color, color.length);
      }
    }
  const rings = turns * 4;
  for (let i = 0; i < rings; i += 1)
    for (let j = 0; j < sides; j += 1) {
      const [p, q] = [i * sides, ((i + 1) % rings) * sides];
      const k = (j + 1) % sides;
      index.push(p + j, q + j, p + k, p + k, q + j, q + k);
    }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(base.length * 3), 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  geometry.setIndex(index);
  const m = mesh(geometry, clay('#ffffff', { vertexColors: true, roughness: 0.4, transparent: true }), { take: false });
  m.frustumCulled = false;
  /** Its window `w` by `h`, its bar `thick` (1 as it is). */
  m.size = (w, h, thick = 1) => {
    const at = geometry.attributes.position.array;
    base.forEach(([x, y, z], i) => {
      const [sx, sy] = sign[i];
      const l = Math.hypot(x, y);
      const o = R + (l - R) * thick;
      at[i * 3] = (x / l) * o + sx * (w / 2 - R);
      at[i * 3 + 1] = (y / l) * o + sy * (h / 2 - R);
      at[i * 3 + 2] = z * thick;
    });
    geometry.attributes.position.needsUpdate = true;
  };
  return m;
}

// ── what they bring in Vienna ────────────────────────────────────────
const ring = (r, thick, material) => mesh(new THREE.TorusGeometry(r, thick, 12, 48), material);
const [WHITE, SKY, IRIS, MINT, TEAL, DEEP] = [INK.porcelain, INK.sky, INK.iris, INK.mint, INK.teal, INK.indigo];
const MUG = 3; // the one with the mug
const BRING = [
  // Breathing support: a mask and its balloon.
  () => all(put(slabBall(0.24, 1.35, MINT), 0.2, 0.02, 0), put(rod(0.07, 0.16, clay(WHITE)), -0.16, 0.02, 0, 0, 0, Math.PI / 2), put(rod(0.24, 0.2, clay(IRIS), 0.09), -0.33, 0.02, 0, 0, 0, -Math.PI / 2), put(ring(0.23, 0.045, clay(TEAL)), -0.44, 0.02, 0, 0, Math.PI / 2)),
  // A line: a coil of thin tube.
  () => all(...[0, 1, 2].map((i) => put(ring(0.3 - i * 0.075, 0.026, clay([DEEP, IRIS, TEAL][i])), 0, 0.02, i * 0.03)), tube([[0.3, 0.02, 0], [0.34, -0.2, 0.05], [0.5, -0.24, 0.05], [0.56, -0.05, 0.02]], 0.026, clay(DEEP))),
  // Fluids: a bag and what drips from it.
  () => all(put(slab(0.42, 0.52, 0.16, clay(WHITE), { r: 0.1 }), 0, 0.12, 0), put(slab(0.34, 0.27, 0.19, clay(MINT), { r: 0.08 }), 0, 0.02, 0), put(rod(0.045, 0.14, clay(IRIS)), 0, -0.2, 0), put(ring(0.07, 0.024, clay(IRIS)), 0, 0.45, 0)),
  // A coffee mug.
  () => all(put(rod(0.21, 0.42, clay(IRIS), 0.23), 0, 0.04, 0), put(rod(0.195, 0.02, clay(INK.slate)), 0, 0.247, 0), put(ring(0.13, 0.036, clay(IRIS)), 0.27, 0.05, 0)),
  // A puncture: a slender syringe.
  () => all(put(all(rod(0.1, 0.44, clay(WHITE)), put(rod(0.105, 0.2, clay(TEAL)), 0, -0.1, 0), put(rod(0.03, 0.26, clay(IRIS)), 0, 0.34, 0), put(rod(0.12, 0.04, clay(IRIS)), 0, 0.48, 0), put(rod(0.15, 0.035, clay(WHITE)), 0, 0.22, 0), put(rod(0.014, 0.26, clay(INK.slate)), 0, -0.34, 0)), 0, 0.04, 0, 0, 0, 1.0)),
  // The first care: a stethoscope.
  () => all(tube([[-0.26, 0.34, 0], [-0.24, 0.08, 0], [0, -0.1, 0.02], [0.24, 0.08, 0], [0.26, 0.34, 0]], 0.032, clay(DEEP)), tube([[0, -0.1, 0.02], [0.05, -0.22, 0.06], [0.3, -0.24, 0.08], [0.48, -0.08, 0.06]], 0.032, clay(DEEP)), put(rod(0.12, 0.07, clay(MINT)), 0.5, 0, 0.06, Math.PI / 2), put(ball(0.05, clay(WHITE)), -0.26, 0.36, 0), put(ball(0.05, clay(WHITE)), 0.26, 0.36, 0)),
  // Drainage: a bottle.
  () => all(put(rod(0.2, 0.36, clay(WHITE)), 0, 0.02, 0), put(rod(0.206, 0.16, clay(TEAL)), 0, -0.07, 0), put(rod(0.1, 0.1, clay(IRIS)), 0, 0.25, 0), tube([[0, 0.28, 0], [0.02, 0.46, 0], [0.26, 0.44, 0], [0.34, 0.18, 0.02], [0.42, -0.1, 0.02]], 0.026, clay(IRIS))),
  // A lumbar puncture: three small tubes.
  () => all(put(slab(0.66, 0.1, 0.24, clay(IRIS), { r: 0.05 }), 0, -0.1, 0), ...[-1, 0, 1].flatMap((n) => [put(pill(0.07, 0.28, clay(WHITE)), n * 0.2, 0.12, 0), put(pill(0.074, 0.1 + 0.05 * n, clay(n ? MINT : TEAL)), n * 0.2, 0.02, 0)])),
  // Surgery: the lamp.
  () => all(put(all(rod(0.42, 0.1, clay(WHITE), 0.3), put(rod(0.36, 0.03, clay(SKY)), 0, -0.06, 0), ...[0, 1, 2, 3, 4].map((i) => put(ball(0.075, clay(MINT)), Math.sin(i * 1.257) * 0.23, -0.07, Math.cos(i * 1.257) * 0.23)), put(rod(0.03, 0.16, clay(IRIS)), 0, -0.12, 0)), 0, 0.12, 0, -0.95)),
];
const TONES = [ROLE.doctor, ROLE.nurse, ROLE.other, ROLE.nurse, ROLE.doctor, ROLE.nurse, ROLE.doctor, ROLE.nurse, ROLE.other];
const slabBall = (r, long, color) => {
  const b = ball(r, clay(color));
  b.scale.set(long, 1, 1);
  return b;
};
const HIGH = { hands: 1.56, thing: 1.96 };
const BODY = [[0, 0], [0.2, 0.005], [0.33, 0.04], [0.365, 0.16], [0.345, 0.42], [0.28, 0.7], [0.19, 0.88], [0.08, 0.955], [0, 0.965]];
/** One who carries a piece of the work over the head, with both hands (the kit's person, lighter: there are nine). */
function bearer(i, stuff) {
  const skin = clay(new THREE.Color(TONES[i]).lerp(new THREE.Color('#ffffff'), 0.72));
  const round = (r) => mesh(new THREE.SphereGeometry(r, 24, 16), skin.clone());
  const body = mesh(new THREE.LatheGeometry(new THREE.SplineCurve(BODY.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(24), 28), clay(TONES[i]));
  const head = all(round(HEAD.r), mesh(capGeometry(9, 28), clay(TONES[i])));
  const hands = all(put(round(0.085), -0.35, 0, 0), put(round(0.085), 0.35, 0, 0));
  const thing = BRING[i]();
  if (i !== MUG) return bake(all(body, put(head, 0, HEAD.y, 0.03), put(hands, 0, HIGH.hands, 0.05), put(thing, 0, HIGH.thing, 0.05)), stuff);
  const g = new THREE.Group();
  g.parts = { head: bake(head, stuff), hands: bake(hands, stuff), thing: bake(thing, stuff) };
  g.add(bake(all(body), stuff), ...Object.values(g.parts));
  /** `up` 1 held up, 0 before the chest; the head `tilt` down (radians). */
  g.hold = (up, tilt) => {
    const out = 0.42 * Math.sin(Math.PI * up); // round the head, not through it
    g.parts.thing.position.set(0, mix(0.9, HIGH.thing, up), mix(0.55, 0.05, up) + out);
    g.parts.hands.position.set(0, mix(0.86, HIGH.hands, up), mix(0.5, 0.05, up) + out);
    g.parts.head.position.set(0, HEAD.y - tilt * 0.08, 0.03 + tilt * 0.18);
    g.parts.head.rotation.x = tilt;
  };
  return g;
}
/** Where one stands who is `u` places from the middle of the row. */
const along = (u, out) => {
  const a = Math.abs(u);
  return out.set(Math.sign(u) * (2.95 * a - 0.27 * a * a), 0, -1.75 - 1.15 * a ** 1.55);
};

// ── the room ─────────────────────────────────────────────────────────
const SIZE = 1.68; // of the people
// `wait`: how the head turns (sideways, down) to Melbourne's camera, and when.
const PEOPLE = [
  { at: [-0.82, 0, -1.22], turn: 0.28, tone: ROLE.doctor, lean: 0.5, wait: [0.72, -0.5, 6.9] },
  { at: [0.78, 0, -1.24], turn: -0.28, tone: ROLE.nurse, lean: 0.5, wait: [-0.72, -0.5, 7.7] },
  { at: [-3, 0, -0.35], turn: 1.25, tone: ROLE.nurse, lean: 0.25, wait: [0.3, -0.4, 7.3] },
  { at: [2.45, 0, 0.35], turn: -1.1, tone: ROLE.doctor, lean: 0.4, wait: [0, 0, 7] },
];
/** Where the child's face is, and where each lays their hands (left, right; in the room). */
const FACE = [-0.34, 1.17, -0.14];
const TOUCH = [
  [[-0.72, 1.42, -0.3], [-0.24, 1.3, -0.3]], // round the balloon, and the cup on the face
  [[0.42, 1.18, -0.36], [0.1, 1.24, -0.16]],
  [[-0.72, 1.02, -0.36], [-0.62, 1.02, 0.1]],
  [[0.62, 1.02, 0.16], [0.7, 1.02, -0.3]],
];
const DOCK = v3(0, 2.52, -0.55); // where the small camera sits on the warmer

// ── how each unit frames it ──────────────────────────────────────────
// A frame is told what it is to hold (a middle and a size there); it hangs
// `d` nearer to us on the line to the camera, so it always lines up.
const CARE = { x: 0, y: 1.38, z: 0.1, w: 3.75, h: 2.1, d: 1.5, yaw: 0, pitch: 0, k: 1 };
// Wider than the window, also on the caption's side: it comes in from outside.
const AWAY = { x: 0, y: 1.6, z: 0, w: 21, h: 11, d: 1.5, yaw: 0, pitch: 0, k: 1 };
const HEADS = { ...CARE, y: 1.72, z: -0.4, w: 4.5, h: 3.3, d: 2.1 };
const CAMS = [
  { tx: 0.1, ty: 1.5, tz: 0, el: 21, az: 1.4, dist: 9 },
  { tx: 0, ty: 1.75, tz: -0.6, el: 9, az: 0, dist: 14.6 },
  { tx: 0.15, ty: 1, tz: -0.4, el: 87, az: 4, dist: 12.6 },
  { tx: 0.35, ty: 1.6, tz: 0, el: 7, az: 1.4, dist: 12.6 },
];
const FIRST = [
  { ...CARE, x: -0.7, y: 1.17, z: -0.1, w: 1.5, h: 1.06, yaw: 0.07 },
  { ...CARE, x: 0, y: 2.02, z: -0.8, w: 3.8, h: 3.5, d: 2.3 },
  { ...CARE, x: 0.2, y: 1.1, z: -0.42, w: 6.5, h: 3.7, d: 2.3 },
  { ...CARE, x: 0.66, y: 1.66, z: -0.2, w: 5.2, h: 3.1, d: 1.8 },
];
const NARROW = { ...CARE, y: 1.24, w: 3.5, h: 1.72 }; // Melbourne, before its camera is there
const SECOND = [{ ...CARE, x: 0.7, y: 1.17, z: -0.1, w: 1.5, h: 1.06, d: 1.6, yaw: -0.1 }, FIRST[1], FIRST[2], FIRST[3]];
const blend = (a, b, k) => {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const o = {};
  for (const f in a) o[f] = mix(a[f], b[f], k);
  return o;
};
/** The search: what the frame goes past before it finds the hands. */
const SEARCH = [
  [1.35, AWAY],
  [2.5, { ...CARE, x: 2.5, y: 2.05, z: -0.6, w: 1.8, h: 1.4 }],
  [2.7, { ...CARE, x: 2.5, y: 2.05, z: -0.6, w: 1.8, h: 1.4 }],
  [3.65, { ...CARE, x: 0, y: 2.12, z: -1.1, w: 3.4, h: 1.35 }],
  [3.8, { ...CARE, x: 0, y: 2.12, z: -1.1, w: 3.4, h: 1.35 }],
  [4.7, CARE],
];
const search = (t) => {
  let f = SEARCH[0][1];
  for (let i = 1; i < SEARCH.length; i += 1) f = blend(f, SEARCH[i][1], seg(t, SEARCH[i - 1][0], SEARCH[i][0], ease.sine));
  return f;
};

// ── and on it goes ───────────────────────────────────────────────────
/** What each of those round the bed does besides: added to how they work. */
const AS = { side: 0, down: 0, lean: 0, tall: 1, roll: 0 };
const NOD = (at) => [[at, { down: -0.12 }, 0.24], [at + 0.26, { down: -0.5 }, 0.3]];
const SMALL_ACTS = {
  // A look over the bed. Yes.
  nods: [[3.4, 4.4], () => ({
    a: [[0.2, { side: 0.85, down: -0.5 }, 0.55], ...NOD(1.4)],
    b: [[0.6, { side: -0.85, down: -0.5 }, 0.55], ...NOD(1.9)],
  })],
  // Closer.
  leans: [[4, 5.6], (r, T) => ({
    [r(1) < 0.5 ? 'a' : 'b']: [[0.2, { lean: 0.3, down: 0.08 }, 0.9], [T - 1.8, { lean: 0.18 }, 0.5]],
  })],
  // What does the monitor say?
  reads: [[3.6, 5], (r) => ({
    a: [[0.2, { side: 0.95, down: -0.55 }, 0.6]],
    [r(1) < 0.6 ? 'b' : 'c']: [[1.1, { side: 0.95, down: -0.55 }, 0.6]],
  })],
  // One's back.
  straightens: [[3.4, 4.4], (r) => ({
    [['a', 'b', 'c'][Math.floor(r(1) * 3)]]: [[0.2, { lean: -0.75, tall: 1.05, down: -0.55 }, 0.7], [1.5, { roll: 0.07 }, 0.45], [2.1, { roll: 0 }, 0.45]],
  })],
};
const CREW = { a: AS, b: AS, c: AS, d: AS };
const nobody = () => ({});
/** What happens there after the piece, one thing at a time. */
const LIFE = [
  repertoire(CREW, { wide: [[10, 14], nobody], ...SMALL_ACTS }, { seed: 12, pause: [2.5, 6.5] }),
  repertoire(CREW, { rests: [[5, 9], nobody] }, { seed: 2, pause: [3, 5] }),
  repertoire(CREW, { looks: [[4, 6.5], nobody], ...SMALL_ACTS }, { seed: 21, pause: [2.5, 6] }),
  repertoire(CREW, { hot: [[10, 14], nobody], ...SMALL_ACTS }, { seed: 7, pause: [3, 7] }),
];
/** From second `from` to `to` of the piece, with the time that is left over spent at `at`. */
const replay = ({ k, lasts }, from, to, at) => {
  const more = Math.max(lasts - (to - from), 0);
  const p = from + k;
  return p < at ? p : p < at + more ? at : p - more;
};
/**
 * Vienna's row: `at` how far it has come (who stands before the picture is
 * that, of nine), for how long, `to` where it goes then. The mug takes twice
 * as long. After the first round they stand there now briefly, now long, and
 * once in a while the row takes a step back: that one wants to be in it again.
 */
const who = (at) => ((at % 9) + 9) % 9;
const stops = [{ from: 0, lasts: EVERY, at: 0, to: 1, mug: 0 }];
const stopAt = (t) => {
  while (stops.at(-1).from + stops.at(-1).lasts <= t) {
    const n = stops.length;
    const was = stops.at(-1);
    const at = was.to;
    const long = n < 9 ? 1 : mix(0.75, 2, rnd(n * 3.1) ** 1.6);
    const again = n > 8 && was.to > was.at && ![at, at - 1].some((i) => who(i) === MUG) && rnd(n * 5.7) > 0.72;
    stops.push({ from: was.from + was.lasts, lasts: EVERY * (who(at) === MUG ? 2 : long), at, to: again ? at - 1 : at + 1, mug: who(at) === MUG ? n : was.mug });
  }
  let n = stops.length - 1;
  while (stops[n].from > t) n -= 1;
  return { ...stops[n], n, q: t - stops[n].from };
};
/** How they show what they brought, once they stand there. */
const SHOWS = [
  (p, k) => (p.rotation.y += 0.42 * Math.sin(Math.PI * 2 * k) * Math.sin(Math.PI * k)), // to the left, to the right
  (p, k) => (p.position.y += 0.16 * Math.sin(Math.PI * k) ** 2), // higher
  (p, k) => (p.rotation.x += 0.2 * Math.sin(Math.PI * k) ** 2), // here you are
  () => {},
];

export default function recorded({ scene }) {
  const group = new THREE.Group();
  const inner = headcam(scene);
  const [from_, ahead, UP, facing, turned] = [v3(), v3(), v3(0, 1, 0), new THREE.Matrix4(), new THREE.Euler()];
  const lens = {
    ...inner, of: 'recorded', on: false, whole: false,
    hang(box, cam) {
      if (!inner.holds(group) || !lens.full) return inner.hang(box);
      // It stays right before our eyes, wherever they are and however wide they are open.
      const q = 0.1;
      const off = (q * CLOSE.reach * TAN) / Math.tan((cam.fov / 2) * RAD) + q * SCREEN.z;
      from_.set(cam.x, cam.y, cam.z);
      ahead.set(cam.tx, cam.ty, cam.tz);
      turned.setFromRotationMatrix(facing.lookAt(from_, ahead, UP));
      from_.addScaledVector(ahead.sub(from_).normalize(), off);
      return inner.hang({ x: from_.x, y: from_.y, z: from_.z, rx: turned.x, ry: turned.y, rz: turned.z, s: OPEN.s * q });
    },
    record: (...all) => inner.record(...all, { need: [true, lens.others, lens.others, lens.others], first: true }), // the other three go on too, while they are there
  };
  const stuff = painted(clay('#ffffff', { vertexColors: true }));

  // The bed's foot, the warmer over it.
  const foot = bake(all(put(rod(0.26, 0.6, clay(WHITE), 0.2), 0, 0.32, 0), put(rod(0.62, 0.09, clay(SKY), 0.56), 0, 0.05, 0), put(slab(1.3, 0.5, 0.08, clay(SKY), { r: 0.2 }), 0, 0.64, 0, Math.PI / 2)), stuff);
  foot.position.z = -0.2;
  const warmer = bake(
    all(put(slab(0.2, 3.2, 0.12, clay(WHITE), { r: 0.09 }), 0, 1.6, 0), put(slab(0.8, 0.5, 0.1, clay(SKY), { r: 0.2 }), 0, 0.05, 0, Math.PI / 2), put(slab(1.5, 0.62, 0.16, clay(WHITE), { r: 0.28 }), 0, 3.22, 0.3, Math.PI / 2 + 0.12), put(slab(1.15, 0.34, 0.06, clay(MINT), { r: 0.16 }), 0, 3.12, 0.33, Math.PI / 2 + 0.12), put(slab(0.36, 0.3, 0.05, clay(IRIS), { r: 0.1 }), 0, 2.52, 0.07)),
    stuff
  );
  warmer.position.z = -0.86;
  // The monitor: the child's breath as a line.
  const monitor = new THREE.Group();
  const stand = bake(all(put(rod(0.045, 1.7, clay(WHITE)), 0, 0.9, 0), put(rod(0.42, 0.08, clay(SKY), 0.36), 0, 0.05, 0)), stuff);
  const face = new THREE.Group();
  const shell = bake(all(slab(1.36, 0.98, 0.16, clay(WHITE), { r: 0.18 })), stuff);
  const glass = mesh(
    new THREE.PlaneGeometry(1.14, 0.76),
    painted(
      clay(INK.slate, { roughness: 0.35 }),
      `{ vec2 p=vOwn.xy; vec2 b=abs(p)-vec2(.57,.38)+.1; if(length(max(b,0.))-.1>0.) discard;
        float w=0.; for(int i=0;i<2;i++){ float f=float(i); float x=p.x*(f<.5?7.:16.)-fNow*(f<.5?1.4:2.6);
          float y=(f<.5? .1*sin(x)+.02*sin(x*2.+.6) : .035+.075*pow(.5+.5*sin(x),7.)) +(f<.5?.13:-.2);
          float s=(f<.5?.7:1.)*(f<.5?.115:.16); float l=1.-smoothstep(.012,.026,abs(p.y-y)/sqrt(1.+pow(s*5.,2.)*.5));
          own=mix(own,f<.5?vec3(.27,.71,.74):vec3(.22,.3,.87),l*smoothstep(.55,.42,abs(p.x))); w=max(w,l);} }`
    ),
    { cast: false }
  );
  glass.position.z = 0.083;
  face.add(shell, glass);
  monitor.add(stand, face);
  // A cart.
  const cart = bake(
    all(put(slab(0.9, 1.0, 0.6, clay(WHITE), { r: 0.12 }), 0, 0.72, 0), ...[0, 1, 2].map((i) => put(slab(0.74, 0.22, 0.06, clay([IRIS, SKY, TEAL][i]), { r: 0.07 }), 0, 1.02 - i * 0.29, 0.31)), ...[-1, 1].flatMap((s) => [put(ball(0.1, clay(INK.slate)), s * 0.32, 0.1, 0.2), put(ball(0.1, clay(INK.slate)), s * 0.32, 0.1, -0.2)]), put(rod(0.14, 0.24, clay(MINT)), -0.2, 1.34, 0), put(rod(0.1, 0.32, clay(IRIS)), 0.15, 1.38, 0.05)),
    stuff
  );
  const people = PEOPLE.map(({ tone }) => {
    const p = person({ tone }).mask();
    painted(p.parts.body.material);
    painted(p.parts.head.material);
    return p;
  });
  group.add(foot, warmer, monitor, cart, ...people);

  // The frames, and in Leiden the arms that hold two of them.
  const frames = Array.from({ length: FRAMES }, () => viewfinder());
  const bone = clay(WHITE);
  const bones = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.055, 0.055, 1, 20), bone, 4);
  const joints = new THREE.InstancedMesh(new THREE.SphereGeometry(0.105, 24, 16), clay(IRIS), 4);
  bones.castShadow = joints.castShadow = true;
  bones.frustumCulled = joints.frustumCulled = false;
  group.add(...frames, bones, joints);

  // Vienna's row, Philadelphia's hands, Melbourne's camera.
  const row = BRING.map((_, i) => bearer(i, stuff));
  // What the first one gives breaths with: a cup over the child's face, and its balloon.
  const mask = new THREE.Group();
  const cup = bake(all(put(rod(0.15, 0.12, clay(TEAL), 0.07), 0, 0.06, 0), put(rod(0.05, 0.16, clay(WHITE)), 0, 0.18, 0)), stuff);
  const balloon = bake(all(put(slabBall(0.17, 1.5, MINT), 0, 0, 0)), stuff);
  mask.add(cup, balloon);
  const small = bake(
    all(slab(0.52, 0.38, 0.26, clay(WHITE), { r: 0.1 }), put(rod(0.13, 0.1, clay(IRIS)), 0.07, 0, 0.15, Math.PI / 2), put(rod(0.095, 0.03, clay(INK.slate)), 0.07, 0, 0.2, Math.PI / 2), put(ball(0.035, clay(MINT)), -0.17, 0.1, 0.12), ...[-1, 1].map((s) => put(rod(0.075, 0.05, clay(DEEP)), s * 0.12, 0, -0.15, Math.PI / 2))),
    clay('#ffffff', { vertexColors: true })
  );
  const view = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: INK.iris, vertexColors: true, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide }));
  view.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(15), 3).setUsage(THREE.DynamicDrawUsage));
  view.geometry.setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0], 4)); // strong at the lens, gone at the frame
  view.geometry.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1]);
  view.frustumCulled = false;
  const wisps = motes(18, '#ffffff', 0.09);
  Object.assign(wisps.material, { transparent: true, opacity: 0.55, depthWrite: false });
  wisps.castShadow = false;
  const said = [chat(0.9), chat(0.9)];
  group.add(...row, mask, small, view, wisps, ...said);
  // By name, for scripts/travelling-motion.mjs.
  [['bearer', row], ['mask', [mask]], ['frame', frames], ['small camera', [small]]].forEach(([name, them]) => them.forEach((it) => (it.name = name)));

  let goneAt = 0;
  const [eye, stands, mid, to, X, Y, Z] = Array.from({ length: 7 }, () => v3());
  const basis = new THREE.Matrix4();
  const o = new THREE.Object3D();
  const up = v3(0, 1, 0);

  /** Hangs frame `i` so that it holds `f`; `thick` 0..1. */
  const hang = (i, f, thick) => {
    const m = frames[i];
    const on = thick > 0.01 && m.material.opacity > 0.01;
    m.visible = on;
    seen.mid.value[i].w = on ? f.k * Math.min(m.material.opacity * 2, 1) : 0;
    mid.set(f.x, f.y, f.z);
    to.copy(eye).sub(mid);
    const far = to.length();
    const near = f.d / far;
    Z.copy(to).normalize();
    mid.addScaledVector(to, near);
    X.crossVectors(Math.abs(Z.y) > 0.9999 ? v3(0, 0, -1) : up, Z).normalize();
    Y.crossVectors(Z, X);
    m.quaternion.setFromRotationMatrix(basis.makeBasis(X, Y, Z));
    m.rotateY(f.yaw);
    m.rotateX(f.pitch);
    m.position.copy(mid);
    const [w, h] = [Math.max(f.w * (1 - near), 0.42), Math.max(f.h * (1 - near), 0.42)];
    m.size(w, h, Math.max(thick, 0.01));
    X.set(1, 0, 0).applyQuaternion(m.quaternion);
    Y.set(0, 1, 0).applyQuaternion(m.quaternion);
    Object.assign(seen.mid.value[i], { x: mid.x, y: mid.y, z: mid.z });
    Object.assign(seen.right.value[i], { x: X.x, y: X.y, z: X.z, w: w / 2 });
    Object.assign(seen.up.value[i], { x: Y.x, y: Y.y, z: Y.z, w: h / 2 });
    m.userData.h = h;
    m.userData.w = w;
  };
  const place = (inst, n, a, b) => {
    if (b) {
      o.position.copy(a).add(b).multiplyScalar(0.5);
      o.quaternion.setFromUnitVectors(up, to.copy(b).sub(a).normalize());
      o.scale.set(1, a.distanceTo(b), 1);
    } else {
      o.position.copy(a);
      o.quaternion.identity();
      o.scale.setScalar(1);
    }
    o.updateMatrix();
    inst.setMatrixAt(n, o.matrix);
  };

  return {
    group,
    lens,
    journey: JOURNEY,
    turn: (from, to) => (to === 1 ? WORN : 2.4), // seconds a passage between two units takes
    still: 10.2 + IN,
    update({ t: whole, entered = whole, unit, prev, since, prevSince = since, out, left, clock, hero, cam }) {
      const t = whole - IN;
      const again = whole - entered > 0.5; // from the other side
      const inside = again || whole >= FULL;
      // Which unit's picture this is: `on[u]` 0..1, together never more than 1.
      const there = seg(t, SEARCHED * 0.72, SEARCHED);
      const pace = prev === 2 || unit === 2 ? 2.4 : 1.8;
      const worn = prev !== null && unit === 1 && since < WORN;
      const k = prev === null ? 1 : worn ? seg(since, ON[1], OFF[0]) : seg(since, 0, pace, ease.sine);
      const near = worn ? seg(since, 0, ON[1] - 0.2, ease.sine) * (1 - seg(since, OFF[0], WORN, ease.sine)) : 0; // behind those eyes
      const is = (u) => (u === unit ? k : u === prev ? 1 - k : 0);
      const on = [0, 1, 2, 3].map((u) => is(u) * there);
      const here = 1 - out;
      const from = prev ?? unit;
      const own = (u) => (u === unit ? since : u === prev ? prevSince : 0); // each unit's own seconds
      const secs = (u) => Math.max(own(u) - REST, 0);
      const life = LIFE.map((lives, u) => lives(secs(u) - PIECE));
      /** Where in unit `u`'s piece it is: once through; later on that part of it, when it happens again. */
      const lap = (u, what, from_, to_, at) => (secs(u) < PIECE ? secs(u) : life[u].is === what ? replay(life[u], from_, to_, at) : 0);
      const [ward, sky, hour] = [lap(0, 'wide', 4.6, 14, 10.4), lap(2, 'looks', 7.4, 11, 9.4), lap(3, 'hot', 4.8, 12.4, 9.4)];
      const comes = seg(entered, 0.1, 1.1); // for who comes back from the other side: nothing stands there at once

      // ── the hero: the work itself, out of its box ──
      if (inside) Object.assign(hero, { y: OPEN.y, box: 0, glass: 0, hands: 0, light: 0.5 });
      else Object.assign(hero, { z: NEAR, y: OPEN.y, s: OPEN.s, deep: SCREEN_DEEP, glass: 0, light: 0, doing: 0, hands: 0 });

      // ── the camera ──
      const wide = { tx: 0, ty: 1.6, tz: 0, el: 10, az: 0, dist: 11.4 };
      // Leiden: now and then they film with the heads in it, from wider.
      const heads = span(ward, 4.8, 6.6, 10.8, 12.6);
      const back = seg(t, 0.5, 3, ease.sine); // out of those eyes
      const sees = (much, at) => {
        const pose = (u) => (u ? CAMS[u] : blend(CAMS[0], wide, much));
        const c = blend(blend(EYES, blend(pose(from), pose(unit), k), back), EYES, near);
        const [el, az] = [c.el * RAD, c.az * RAD];
        at.set(c.tx + Math.sin(az) * Math.cos(el) * c.dist, c.ty + Math.sin(el) * c.dist, c.tz + Math.cos(az) * Math.cos(el) * c.dist);
        return c;
      };
      // Ours steps back out of those eyes to where it stays, where both can be seen; it is the frames that open.
      const c = sees(0.4, stands);
      eye.copy(stands);
      const fov = mix(mix(WIDE, CLOSE.fov, back), WIDE, near);
      if (inside) Object.assign(cam, { x: stands.x, y: stands.y, z: stands.z, tx: c.tx, ty: c.ty, tz: c.tz, fov });
      else Object.assign(cam, { x: 0, y: OPEN.y, z: NEAR + SCREEN.z + CLOSE.reach, tx: 0, ty: OPEN.y, tz: 0 });


      // ── the recording we go into ──
      const came = left || (!worn && (again || whole > FULL)) ? 0 : inner.take(group);
      const holds = inner.holds(group);
      if (!left) goneAt = clock; // left while it is all there is: it dissolves at once, before the camera is away
      if (holds) {
        if (came > 0.995 && (worn ? since : entered) < 0.1) inner.at(8, clock); // nobody was watching it
        else inner.on(clock);
        const melt = Math.max(worn ? 1 - span(since, ...ON, ...OFF) : Math.max(came * (1 - seg(entered, 0.3, 0.9)), seg(whole, ...OUT)), lens.full ? seg(clock - goneAt, 0, 0.3) : 0, clamp(out * 3));
        lens.on = melt < 0.995;
        lens.whole = lens.on && whole >= FULL && melt < 0.005;
        lens.full = whole >= FULL;
        lens.others = whole < FULL;
        inner.show({ all: seg(whole, 0.95, FULL - 0.05), melt, lit: 0, says: 1 - seg(whole, 0.95, FULL), noted: 3 * (1 - seg(whole, 0.4, 1)) });
      } else lens.on = lens.whole = lens.full = false;
      if (out > 0) eye.lerp(to.set(0, 2.5, 12.4), out);

      // ── Melbourne's camera: comes, is caught, opens; gets warm and cools ──
      const come = clamp(own(3) / 2.8) * (prev === 3 ? 1 - clamp(since / 1.6) : 1);
      const open = seg(own(3), 2.7, 4.2);
      const warm = span(hour, 5, 6.6, 10.3, 11.1) * on[3];

      // ── the frames ──
      const close = on[0] * (1 - heads); // Leiden, hands only
      const third = [blend(FIRST[0], HEADS, heads), FIRST[1], FIRST[2], blend(NARROW, { ...FIRST[3], k: 1 - warm * 0.72 }, open)];
      const other = [blend(SECOND[0], HEADS, heads), third[1], third[2], third[3]];
      const found = search(t);
      const shut = { x: 0, y: 1.42, z: 0.6, w: 3.4, h: 2.2, d: 0.12, yaw: 0, pitch: 0, k: 1 };
      const line = inside ? 1 : 0;
      frames.forEach((f) => { f.material.opacity = comes * (1 - seg(out, 0.6, 0.98)); });
      const apart = clamp(close * 12);
      const open_ = search(0); // as wide as what those eyes see
      const held = (of) => blend(blend(blend(found, blend(of[from], of[unit], k), there), open_, near), shut, out);
      hang(0, held(third), line);
      hang(1, held(other), line * apart);

      // ── the room ──
      seen.now.value = clock;
      const rise = (i) => (inside ? 1 : 0) * (again ? seg(entered, 0.1 + i * 0.1, 1 + i * 0.1) : 1) * (1 - seg(out, 0, 0.75));
      const row1 = on[1]; // in Vienna the room makes place for the row
      grow(foot, rise(0));
      // The warmer's upright only matters in Melbourne; it comes up for the camera.
      grow(warmer, comes * (1 - seg(out, 0, 0.75)));
      warmer.scale.y *= Math.max(seg(on[3], 0, 0.9), 0.001);
      warmer.visible = on[3] > 0.004 && out < 0.74;
      grow(monitor, rise(3) * (1 - row1));
      monitor.position.set(2.5 + row1 * 1.6 - on[0] * 0.25, 0, -0.6 - on[2] * 0.7);
      face.position.y = 2.05;
      face.rotation.set(-0.06 - on[2] * 1.45, -0.22 * (1 - on[2]), 0);
      grow(cart, rise(4) * (1 - row1));
      cart.position.set(3.85 + row1 * 1.2 + on[2] * 0.4 - on[0] * 0.5, 0, -1.5);
      cart.rotation.y = -0.4;
      const breath_ = breath(clock); // the child's own (hero.js)
      people.forEach((p, i) => {
        const { at, turn, lean, wait } = PEOPLE[i];
        grow(p, i === 3 ? seg(on[2], 0.1, 0.8) * comes * (1 - seg(out, 0, 0.7)) : rise(1.5 + i), SIZE);
        // They step aside, to both sides, and the row comes from between them.
        const go = seg(row1, i * 0.06, 0.8 + i * 0.06, ease.sine);
        const round = go * 0.6 - (i < 2 ? 0.6 * Math.sin(Math.PI * go) : 0); // behind the one at the side, not through them
        // Seen from above they stand in a ring.
        p.position.set(at[0] + go * [-5.2, 5.2, -4, 4][i] + on[2] * [-0.06, 0.1, 1.3, -0.82][i] + on[0] * (i === 2 ? 0.5 : 0), 0, at[2] + round + on[2] * [-0.3, -0.3, 0.4, -0.2][i]);
        p.visible &&= go < 0.99;
        // Melbourne: the camera gives up. One after another they stop and turn
        // to it, and wait. It is back; they all go on at once.
        const waits = span(hour, wait[2], wait[2] + 0.6, 11.8, 12.3) * on[3];
        // Leiden: the first one sees that the picture has become wide (looks
        // at us), and a moment later stands up straight.
        const notes = i ? 0 : span(ward, 7.6, 8, 13, 13.8) * on[0];
        const again_ = secs(0) >= PIECE; // later on they don't always
        const proud = i || (again_ && life[0].r(1) < 0.5) ? 0 : span(ward, 9, 9.5, 13, 13.8) * on[0];
        // Philadelphia: the one at the edge looks up into the camera.
        const looker = secs(2) < PIECE ? 3 : [3, 0, 1, 2][Math.floor(life[2].r(1) * 4)];
        const looks = i === looker ? span(sky, 7.6, 8.2, 10.4, 10.8) * on[2] : 0;
        // What they do in between, in the one unit as in the other.
        const more = { side: 0, down: 0, lean: 0, tall: 0, roll: 0 };
        on.forEach((much, u) => {
          const as = much > 0.001 && life[u]['abcd'[i]];
          if (as) for (const f in more) more[f] += (as[f] - AS[f]) * much;
        });
        const [turns, bends, busy_] = settles(clock, { seed: 40 + i, every: [1.8, 5], takes: 0.8, many: 3 });
        const still = Math.max(waits, proud, looks);
        const works = 1 - Math.max(still, notes);
        p.rotation.y = turn + wait[0] * 0.3 * waits;
        p.rotation.z = more.roll;
        p.lean((lean + 0.12 * bends) * works + lean * (notes - proud) * (i ? 0 : 1) - 0.12 * looks - 0.3 * on[2] * (1 - looks) + more.lean).bob(clock, i);
        p.parts.body.scale.y += 0.04 * still + more.tall;
        const side = mix(0.22 * turns * works, wait[0], waits) - turn * notes + more.side;
        const down = mix(mix(mix(0.55, wait[1], waits), -0.08, notes), -1.1, looks) + more.down;
        p.look(side, down * 2);
        p.parts.head.position.y += 0.05 * still - 0.06 * works + more.tall;
        p.parts.head.position.z += 0.16 * looks; // on its shoulders
        const busy = 1.4 * busy_ * works;
        const [wx, wy, wz] = [mix(0.24, 0.4, waits) - 0.15 * proud, mix(0.66, 0.5, still), mix(0.37, 0.12, waits)];
        // Melbourne, not the first time: somebody tries whether air helps.
        const fans = i === (life[3].r(2) < 0.5 ? 0 : 1) && secs(3) >= PIECE && life[3].is === 'hot' && life[3].r(1) > 0.35 ? span(life[3].k, 3.6, 4.4, life[3].lasts - 2.6, life[3].lasts - 1.9) * on[3] : 0;
        const wind = 0.13 * Math.sin(life[3].k * 7);
        const air = (s) => grasp({ x: p.position.x, z: p.position.z, turn: p.rotation.y, lean: p.rotation.x / 0.3 }, [DOCK.x - s * 0.62 + wind * 0.7, DOCK.y - 0.05, DOCK.z + 0.25 + wind]).map((v) => v / SIZE);
        const [lh, rh] = [[-wx, wy + busy * 0.03, wz], [wx, wy - busy * 0.03, wz + busy * 0.02]];
        // Their own hands are on the child: one gives breaths, one holds it and feels; from above two more help.
        const own_ = { x: p.position.x, z: p.position.z, turn: p.rotation.y, lean: p.rotation.x / 0.3, roll: p.rotation.z };
        const on_ = ([x, y, z], more_ = 0) => grasp(own_, [x + go * [-5.2, 5.2, -4, 4][i], y, z + round + more_]).map((v) => v / SIZE);
        const has = i < 2 ? 1 : on[2];
        if (i === 0) {
          mask.position.set(FACE[0] + go * -5.2, FACE[1], FACE[2] + round);
          grow(mask, p.visible ? rise(1.5) : 0);
          balloon.position.set(-0.2, 0.32, -0.12);
          balloon.scale.set(1 + 0.05 * breath_, 1 - 0.28 * breath_, 1 - 0.2 * breath_);
        }
        const [hl, hr] = TOUCH[i];
        p.hands(
          lays(lays(lh, [[has, on_(hl, 0.05 * busy * (i ? 1 : 0))]]), i === 1 ? [[fans, air(-1)]] : []),
          lays(lays(rh, [[has, on_(hr, i ? 0.05 * busy : 0)]]), i === 0 ? [[fans, air(1)]] : [])
        );
      });

      // ── Leiden: the arms ──
      const hold = seg(close, 0.15, 1) * here * comes;
      bones.visible = joints.visible = close > 0.01 && here > 0.01;
      if (bones.visible) {
        [-1, 1].forEach((s, i) => {
          const f = frames[i];
          const end = v3(s * (f.userData.w / 2 - 0.2), f.userData.h / 2 + 0.12, 0).applyQuaternion(f.quaternion).add(f.position);
          end.lerp(v3(s * 4.2, 6.4, 0.9), 1 - hold);
          const root = v3(s * 4.3, 6.2, 0.6);
          const elbow = end.clone().lerp(root, 0.42).add(v3(s * 0.75, 0.1, 0));
          place(bones, i * 2, end, elbow);
          place(bones, i * 2 + 1, elbow, root);
          place(joints, i * 2, end);
          place(joints, i * 2 + 1, elbow);
        });
        bones.instanceMatrix.needsUpdate = joints.instanceMatrix.needsUpdate = true;
      }

      // ── Vienna: the row ──
      // Half of the time of a stop is still; the mug takes two.
      const { n: nth, at: stands_, to: next, mug, q, lasts } = stopAt(secs(1));
      const goes = clamp((q - lasts) / (EVERY * 0.5) + 1);
      const step = mix(stands_, next, seg(goes, 0, 1, ease.sine));
      const walking = Math.sin(Math.PI * goes);
      const puts = mug < 9 || rnd(mug * 1.7) > 0.45; // whether they lower it, that time
      const n = row.length;
      let [middle, speaks] = [0, 0];
      row.forEach((p, i) => {
        const u = ((((i - step + n / 2) % n) + n) % n) - n / 2;
        const a = Math.abs(u);
        along(u, p.position);
        p.position.z -= (1 - row1) * 5; // they come from afar
        const size = seg(row1, 0.1 + 0.08 * a, 0.65 + 0.08 * a) * (1 - seg(a, 3.1, 3.9)) * (1 - seg(out, 0.05 * a, 0.75)) * comes;
        grow(p, size, SIZE * 0.94);
        p.position.y = Math.abs(Math.sin(goes * Math.PI * 2)) * 0.05 * walking;
        p.rotation.set(0.1 * (1 - seg(a, 0, 0.5)), -0.18 * u, Math.sin(goes * Math.PI * 2) * 0.03 * walking);
        if (i === who(stands_) && i !== MUG && nth) SHOWS[Math.floor(rnd(nth * 2.3) * 4)](p, clamp((q - 0.35) / 1.3));
        if (a < 0.5) {
          middle = i === MUG ? 0 : (1 - seg(a, 0, 0.2)) * seg(row1, 0.8, 1);
          speaks = p.position.x;
        }
        if (i === MUG) {
          // It stands there like the others. It looks up. It lowers the mug, and goes on.
          // Or they don't: it is good coffee.
          const s = who(stands_) === MUG ? q : u < 0 ? 99 : 0;
          const up = puts ? 1 - seg(s, 3.6, 4.7) : 1;
          p.hold(up, mix(-0.95 * seg(s, 1.9, 2.3) * (puts ? 1 : 1 - seg(s, 3.6, 4.0)), 0.5 * (1 - seg(s, 5.4, 6)), 1 - up));
        }
      });

      // ── Melbourne: the small camera ──
      const got = seg(come, 0.84, 0.97, ease.land);
      const drift = ease.sine(clamp(come / 0.86));
      small.visible = come > 0.001 && on[3] > 0.001;
      if (small.visible) {
        const hover = v3(mix(-4.6, -0.5, drift), mix(5, 2.95, drift) + 0.3 * Math.sin(drift * 6), mix(1.6, 0.25, drift));
        small.position.copy(hover).lerp(DOCK, got);
        small.rotation.set(0.25 * (1 - got) * Math.sin(drift * 5) + 0.42 * warm, (1 - got) * mix(1.6, 0.7, drift), (1 - got) * mix(-0.7, 0.35, drift));
        small.scale.setScalar(1.3 * (1 + warm * (0.2 + 0.02 * Math.sin(clock * 2.2))) * (1 - seg(out, 0, 0.7)) * clamp(come * 8) * comes);
      }
      const beam = open * on[3] * here * comes;
      view.visible = beam > 0.01 && unit === 3;
      view.material.opacity = 0.3 * beam * (1 - warm);
      if (view.visible) {
        const p = view.geometry.attributes.position;
        const f = frames[0];
        f.updateMatrixWorld();
        const lens = small.position;
        p.setXYZ(0, lens.x + 0.07, lens.y, lens.z + 0.2);
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y], i) => {
          mid.set((x * f.userData.w) / 2, (y * f.userData.h) / 2, 0).applyMatrix4(f.matrixWorld);
          p.setXYZ(i + 1, mid.x, mid.y, mid.z);
        });
        p.needsUpdate = true;
      }
      wisps.set((i, p) => {
        const a = (((clock / 3.2 + i / 18) % 1) + 1) % 1;
        p.copy(small.position);
        p.x += (rnd(i) - 0.5) * (0.5 + a * 0.8) + Math.sin(a * 5 + i) * 0.1;
        p.y += 0.2 + a * 1.2;
        p.z += 0.2 + a * 0.9 + (rnd(i + 4) - 0.5) * 0.2;
        return span(hour, 5.4, 6.8, 8.2, 10) * on[3] * here * Math.sin(Math.PI * a) * (0.6 + rnd(i + 2) * 0.8);
      });

      // ── voices: where there is sound ──
      const talk = (v, x, y, z, k2) => v.say(to.set(x, y, z), k2);
      talk(said[0], mix(people[0].position.x - 0.55, speaks + 0.55, row1), mix(2.3, 2.1, row1), mix(people[0].position.z, -1.1, row1), Math.max(span(ward, 6.8, 7.2, 7.9, 8.3) * on[0], middle * row1) * here);
      talk(said[1], people[1].position.x + 0.55, 2.3, people[1].position.z, span(ward, 8.5, 8.9, 9.8, 10.2) * on[0] * here);
    },
  };
}
