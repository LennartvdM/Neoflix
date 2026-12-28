/**
 * hands.js — the hands it is all about, as their owner sees them: in
 * gloves, with every joint they need.
 *
 * The owner, 2026-12-22: "let's improve his recorded hands, make it
 * cartoonishly skillful, that doesn't mean rapid, but … eccentric and
 * distinct". Slender ones with an elbow were "weird and creepy like Tim
 * Burton", a thick arm "rather binary", and white gloves with a rolled cuff,
 * three fingers and three stitches "a bit too literal" a mouse. So: what is
 * worn there. A surgical glove, of the same stuff as the masks, thin enough
 * to have four real fingers in it, full and round as everything here, with
 * a fine bead round its edge; and an arm with an elbow in it.
 *
 * The hand is one skin over sixteen bones. Its shape is a sum of soft
 * rods (where two meet they flow into each other), turned into a surface
 * once, for the right hand; the left is its mirror image. As everywhere:
 * palm down, fingers toward -z.
 *
 *   const h = gloved({ side: 1 })
 *   h.shape(pose)                 see POSES; `blend(a, b, k)` for what lies between
 *   h.pinch(out)                  between thumb and forefinger, in the hand's own space
 *   h.place(at, turn, dip, roll)  so that the pinch is at `at`
 *   h.wrist(out)                  where the arm begins, in the space the hand is in
 *   const a = sleeve(cloth, -1); a.reach(shoulder, wrist, back, wings)    `back`: away from the fingers
 */
import * as THREE from 'three';
import { clamp, clay, mix, v3 } from './kit.js';

// ── the shape ────────────────────────────────────────────────────────
/** From the knuckle: where, how far to the side it points, how long its three parts are, how thick. Forefinger to little one. */
const FINGERS = [
  { at: [-0.142, 0.01, -0.115], fan: 0.13, long: [0.14, 0.088, 0.066], r: [0.056, 0.047] },
  { at: [-0.046, 0.02, -0.142], fan: 0.03, long: [0.158, 0.1, 0.07], r: [0.057, 0.048] },
  { at: [0.052, 0.016, -0.134], fan: -0.07, long: [0.148, 0.094, 0.068], r: [0.055, 0.046] },
  { at: [0.142, 0.002, -0.1], fan: -0.19, long: [0.116, 0.074, 0.058], r: [0.05, 0.042] },
];
const THUMB = { at: [-0.112, -0.022, 0.07], way: [-0.72, -0.2, -0.66], long: [0.12, 0.1, 0.07], r: [0.074, 0.056] };
const LAST = FINGERS.length; // the thumb's number
const WRIST = 0.33; // where the edge of the glove is

/** The bones as they are at rest: where each begins, and how it is turned (along its own -z; it bends toward its own -y). */
const chains = [...FINGERS.map(({ at, fan, long, r }) => {
  const turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.04, fan, 0, 'YXZ'));
  return { at: v3(...at), turn, long, r };
}), (() => {
  // The thumb bends across, to the tip of the forefinger.
  const way = v3(...THUMB.way).normalize();
  const bends = v3(0.62, -0.62, -0.48);
  const up = bends.addScaledVector(way, -bends.dot(way)).normalize().negate();
  const m = new THREE.Matrix4().makeBasis(v3().crossVectors(up, way.clone().negate()), up, way.clone().negate());
  return { at: v3(...THUMB.at), turn: new THREE.Quaternion().setFromRotationMatrix(m), long: THUMB.long, r: THUMB.r };
})()];
chains.forEach((c) => {
  const way = v3(0, 0, -1).applyQuaternion(c.turn);
  c.joints = [c.at.clone()];
  c.long.forEach((l, i) => c.joints.push(c.joints[i].clone().addScaledVector(way, l)));
  c.way = way;
  c.all = c.long.reduce((a, b) => a + b);
});

const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
/** `Math.hypot` takes many times as long, and here it is asked a million times before there is any picture. */
const len = (x, y, z = 0) => Math.sqrt(x * x + y * y + z * z);
function rod(x, y, z, a, way, long, r0, r1) {
  const dx = x - a.x;
  const dy = y - a.y;
  const dz = z - a.z;
  const s = Math.max(0, Math.min(long, dx * way.x + dy * way.y + dz * way.z));
  return len(dx - way.x * s, dy - way.y * s, dz - way.z * s) - (r0 + ((r1 - r0) * s) / long);
}
function solid(x, y, z) {
  // The palm: a cushion, hollow underneath, with the ball of the thumb on it.
  let d = 0.1 * ((Math.abs(x / (0.196 - 0.05 * clamp((z + 0.02) / 0.2))) ** 2.5 + Math.abs((y - 0.002) / 0.088) ** 2.1 + Math.abs((z + 0.005) / 0.19) ** 2.6) ** 0.42 - 1);
  d = smin(d, len((x + 0.092) * 0.9, (y + 0.028) * 1.1, (z - 0.05) * 0.78) - 0.068, 0.06);
  // Over the wrist, a little wider toward its edge; and there a fine bead.
  d = smin(d, len(x * 0.94, y * 1.06, Math.max(Math.abs(z - 0.24) - 0.1, 0)) - mix(0.094, 0.106, clamp((z - 0.16) / 0.17)), 0.12);
  d = smin(d, len(len(x * 0.94, y * 1.06) - 0.106, z - WRIST) - 0.0125, 0.012);
  const at = chains[LAST];
  d = smin(d, rod(x, y, z, at.at, at.way, at.all, at.r[0], at.r[1]), 0.06);
  let f = 9;
  for (let i = 0; i < LAST; i += 1) {
    const c = chains[i];
    f = Math.min(f, rod(x, y, z, c.at, c.way, c.all, c.r[0], c.r[1]));
  }
  d = smin(d, f, 0.04);
  return Math.max(d, z - WRIST - 0.014);
}

const STEEP = 1.5;
/** A surface where `f` is 0: a point in every cell it goes through, and those joined up. */
function surface(f, lo, hi, cell) {
  const n = lo.map((v, i) => Math.ceil((hi[i] - v) / cell) + 1);
  const at = (i, j, k) => i + n[0] * (j + n[1] * k);
  const D = new Float32Array(n[0] * n[1] * n[2]);
  // `f` is about how far off the surface is (`STEEP`: how much faster it goes at most). Far from it only the side it is on matters, so
  // there it is not worked out at every point; near it, where the surface goes through a cell, it is, to the last digit.
  for (let k = 0; k < n[2]; k += 1) for (let j = 0; j < n[1]; j += 1) for (let i = 0; i < n[0]; i += 1) {
    const d = f(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
    const row = at(0, j, k);
    D[row + i] = d;
    for (let far = Math.min(Math.floor(Math.abs(d) / (STEEP * cell) - 2.8), n[0] - 1 - i); far > 0; far -= 1) D[row + (i += 1)] = d;
  }
  const [pos, nor, idx] = [[], [], []];
  const id = new Int32Array(D.length).fill(-1);
  const c = new Array(8);
  const grad = (p, e = 0.003) => {
    const g = [f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)];
    const l = Math.hypot(...g) || 1;
    return g.map((v) => v / l);
  };
  for (let k = 0; k < n[2] - 1; k += 1) for (let j = 0; j < n[1] - 1; j += 1) for (let i = 0; i < n[0] - 1; i += 1) {
    let inside = 0;
    for (let q = 0; q < 8; q += 1) {
      c[q] = D[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))];
      if (c[q] < 0) inside += 1;
    }
    if (!inside || inside === 8) continue;
    const p = [0, 0, 0];
    let m = 0;
    for (let q = 0; q < 8; q += 1) for (const b of [1, 2, 4]) {
      if (q & b || c[q] < 0 === c[q | b] < 0) continue;
      const s = c[q] / (c[q] - c[q | b]);
      p[0] += (q & 1) + (b === 1 ? s : 0);
      p[1] += ((q >> 1) & 1) + (b === 2 ? s : 0);
      p[2] += (q >> 2) + (b === 4 ? s : 0);
      m += 1;
    }
    let o = [lo[0] + (i + p[0] / m) * cell, lo[1] + (j + p[1] / m) * cell, lo[2] + (k + p[2] / m) * cell];
    let g = grad(o);
    const d = f(...o);
    o = o.map((v, q) => v - g[q] * d);
    g = grad(o);
    id[at(i, j, k)] = pos.length / 3;
    pos.push(...o);
    nor.push(...g);
  }
  const quad = (a, b, c, d, flip) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) idx.push(a, c, b, a, d, c);
    else idx.push(a, b, c, a, c, d);
  };
  for (let k = 1; k < n[2] - 1; k += 1) for (let j = 1; j < n[1] - 1; j += 1) for (let i = 1; i < n[0] - 1; i += 1) {
    const s = D[at(i, j, k)] < 0;
    if (s !== D[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !s);
    if (s !== D[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !s);
    if (s !== D[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !s);
  }
  return { pos, nor, idx };
}

let skins = null;
/** Has them made: that takes a moment, and whoever has one to spare may do it before they are needed. */
export const gloves = () => void skin(1);
/** The two skins, right and left, each with who pulls at every point of it. */
function skin(side) {
  if (!skins) {
    const { pos, nor, idx } = surface(solid, [-0.46, -0.22, -0.56], [0.32, 0.2, 0.42], 0.0145);
    const [index, weight] = [[], []];
    for (let i = 0; i < pos.length; i += 3) {
      const [x, y, z] = [pos[i], pos[i + 1], pos[i + 2]];
      let [near, who] = [9, -1];
      chains.forEach((c, n) => {
        const d = rod(x, y, z, c.at, c.way, c.all, ...c.r);
        if (d < near) [near, who] = [d, n];
      });
      const c = chains[who];
      const s = (x - c.at.x) * c.way.x + (y - c.at.y) * c.way.y + (z - c.at.z) * c.way.z;
      // From the palm into the first part, and from every part into the next, over a stretch.
      const wide = who === LAST ? 0.055 : 0.032;
      const base = 1 + who * 3;
      const cuts = [0, c.long[0], c.long[0] + c.long[1]];
      // (A later part takes from the one before it only.)
      let left = 1;
      const w4 = [0, 0, 0, 0];
      const ks = cuts.map((cut, n) => {
        const w = n ? 0.03 : wide;
        const k = clamp((s - cut + w) / (2 * w));
        return k * k * (3 - 2 * k) * (n || near < 0.03 ? 1 : clamp(1 - (near - 0.03) / 0.03));
      });
      for (let n = 0; n < 4; n += 1) {
        const k = ks[n] ?? 0;
        w4[n] = left * (1 - k);
        left *= k;
      }
      index.push(0, base, base + 1, base + 2);
      weight.push(...w4);
    }
    const geo = (m) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos.map((v, i) => (i % 3 ? v : v * m)), 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor.map((v, i) => (i % 3 ? v : v * m)), 3));
      g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(index, 4));
      g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(weight, 4));
      g.setIndex(m > 0 ? idx : idx.map((_, i) => idx[i - (i % 3) + [0, 2, 1][i % 3]]));
      return g;
    };
    skins = { right: geo(1), left: geo(-1) };
  }
  return side > 0 ? skins.right : skins.left;
}

// ── how it is held ───────────────────────────────────────────────────
/** Forefinger, middle, ring, little one: how far each part is bent, and spread; then the thumb. */
const pose = (...parts) => parts.flat();
export const POSES = {
  /** Nothing to do. */
  rest: pose([0.3, 0.32, 0.2, 0], [0.36, 0.38, 0.22, 0], [0.42, 0.42, 0.26, 0], [0.48, 0.46, 0.28, 0], [0.1, 0.16, 0.12, 0]),
  /** Open. */
  wide: pose([-0.04, 0.1, 0.05, 0.14], [-0.08, 0.08, 0.04, 0.03], [-0.06, 0.1, 0.05, -0.08], [-0.02, 0.12, 0.06, -0.2], [-0.12, -0.02, -0.04, 0]),
  /** Between two fingers, the others one after the other out of the way. */
  fine: pose([0.8, 0.74, 0.4, 0.03], [0.44, 0.44, 0.26, 0.02], [0.1, 0.3, 0.18, -0.06], [-0.24, 0.24, 0.14, -0.22], [0.38, 0.32, 0.26, 0]),
  /**
   * As one holds a pen, or anything finer: the pad of the forefinger on it from
   * above, the pad of the thumb from the side, the side of the middle finger
   * under it, and further back it lies in the web of the thumb. The other two
   * curl up under that. Not drawn by eye but worked out, so that all of them
   * really touch it (`HELD`); `long` and `short` is what the fingers alone can do.
   */
  long: pose([0.199, 1.047, 0.085, 0.222], [0.61, 0.877, 0.338, 0.255], [0.84, 0.95, 0.42, 0.17], [0.92, 0.92, 0.42, 0.02], [0.11, 0.132, 0.534, 0.161]),
  short: pose([0.403, 1.022, 0.094, 0.214], [0.822, 0.842, 0.325, 0.252], [1.0, 0.95, 0.42, 0.17], [1.04, 0.92, 0.42, 0.02], [0.19, 0.147, 0.47, 0.252]),
  /**
   * Something thin, carefully: the pads of thumb and forefinger on either side
   * of it (worked out, as `long`), and the others in under them, each a little
   * further than the one before.
   */
  holds: pose([0.533, 0.566, 0.7, -0.16], [0.62, 0.9, 0.62, -0.08], [0.84, 1.02, 0.6, 0], [1.0, 1.06, 0.6, 0.08], [0.507, -0.101, -0.103, 0.02]),
  /** About to. */
  nears: pose([0.3, 0.55, 0.5, -0.1], [0.52, 0.8, 0.52, -0.05], [0.74, 0.94, 0.52, 0], [0.9, 1.0, 0.52, 0.06], [0.22, -0.08, -0.06, -0.05]),
  /** A dial, or something as small. */
  dial: pose([0.72, 0.6, 0.3, 0.06], [0.64, 0.6, 0.32, 0], [0.32, 0.42, 0.24, -0.05], [0.06, 0.32, 0.2, -0.17], [0.38, 0.28, 0.2, 0]),
};
/** Where what is held like that goes, in the hand's own space: through `at`, its point toward `way`. */
export const HELD = {
  long: { at: v3(-0.175, -0.174, -0.203), way: v3(0.232, -0.788, -0.571).normalize() },
  short: { at: v3(-0.163, -0.198, -0.172), way: v3(0.287, -0.869, -0.403).normalize() },
};
export const blend = (a, b, k) => (k <= 0 ? a : k >= 1 ? b : a.map((v, i) => mix(v, b[i], k)));

/** How far its edge is from the middle of the hand, `on` of the way. */
const EDGE = (on) => mix(0.12, WRIST, on);
/** Rubber: from the palm to its edge it can be pushed up and drawn out, and where it is thin it is paler. */
const THIN = [0.86, 0.95, 1.0];
function stretchy(material) {
  const u = { on: { value: 1 }, pull: { value: v3() }, wave: { value: new THREE.Vector2() }, thin: { value: new THREE.Color().setRGB(...THIN) } };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.gOn = u.on;
    shader.uniforms.gPull = u.pull;
    shader.uniforms.gWave = u.wave;
    shader.uniforms.thinIs = u.thin;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float gOn; uniform vec3 gPull; uniform vec2 gWave; varying float vThin;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        {
          float g = clamp((position.z + 0.02) / ${(WRIST + 0.02).toFixed(3)}, 0., 1.);
          float far = length(gPull);
          float heap = (1. - gOn) * g;
          transformed.z = mix(transformed.z, mix(-0.02, 0.12, g), step(0., position.z + 0.02) * (1. - gOn));
          // It lies over what is wider than its edge, in folds.
          transformed.xy *= mix(vec2(1.), vec2(1.62, 1.12) + 0.07 * sin(g * 24.), smoothstep(0., 0.5, heap));
          // Most where it is held, and it takes the rest along.
          float near = exp(-dot(position.xy - vec2(sign(gPull.x + 1e-6) * 0.09, 0.05), position.xy - vec2(sign(gPull.x + 1e-6) * 0.09, 0.05)) * 22.);
          float k = g * g * mix(0.42, 1., near);
          transformed += gPull * k;
          transformed.xy *= 1. - min(far * 0.55, 0.3) * g * (1. - g) * 2.;
          transformed.xy *= 1. + gWave.x * g * sin(g * 11. - gWave.y);
          vThin = clamp(far * 1.5, 0., 0.75) * g;
        }`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vThin; uniform vec3 thinIs;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, thinIs, vThin);');
  };
  material.customProgramCacheKey = () => 'glove';
  return { material, ...u };
}
/** The same hand without it: a little less of everything, and a plain wrist. */
const bares = {};
function bare(side) {
  if (bares[side]) return bares[side];
  const g = skin(side).clone();
  const [p, n] = [g.attributes.position, g.attributes.normal];
  for (let i = 0; i < p.count; i += 1) {
    let [x, y] = [p.getX(i) - n.getX(i) * 0.009, p.getY(i) - n.getY(i) * 0.009];
    const z = p.getZ(i) - n.getZ(i) * 0.009;
    const most = mix(1, 0.082, clamp((z - 0.12) / 0.1)) / Math.max(Math.hypot(x, y), 1e-6);
    if (most < 1) [x, y] = [x * most, y * most];
    p.setXYZ(i, x, y, z);
  }
  return (bares[side] = g);
}

export const GLOVE = '#8ecbd8'; // as the masks; deeper, for it is right under the lamp
export function gloved({ side = 1, size = 1, tone = GLOVE } = {}) {
  const g = new THREE.Group();
  g.rotation.order = 'YXZ';
  g.name = side > 0 ? 'glove r' : 'glove l';
  const bones = [new THREE.Bone()];
  const flip = (q) => (side > 0 ? q.clone() : new THREE.Quaternion(q.x, -q.y, -q.z, q.w));
  const fingers = chains.map((c, f) => {
    const joints = [0, 1, 2].map((n) => {
      const b = new THREE.Bone();
      if (n === 2) b.name = f === LAST ? 'thumb' : `finger ${f + 1}`;
      if (n) {
        b.position.set(0, 0, -c.long[n - 1]);
        bones[bones.length - 1].add(b);
      } else {
        b.position.set(c.at.x * side, c.at.y, c.at.z);
        b.quaternion.copy(flip(c.turn));
        bones[0].add(b);
      }
      bones.push(b);
      return b;
    });
    return { joints, home: flip(c.turn), pad: v3(0, -c.r[1] * 0.92, -c.long[2] * 0.86) };
  });
  const rubber = stretchy(clay(tone, { roughness: 0.42 }));
  const m = new THREE.SkinnedMesh(skin(side), rubber.material);
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  m.add(bones[0]);
  g.add(m);
  g.scale.setScalar(size);
  g.updateMatrixWorld(true);
  m.bind(new THREE.Skeleton(bones));
  // Whoever it belongs to is in it; to be seen only while it is being put on.
  let own = null;
  /** The glove as rubber: `on` 0 bunched up in the palm, 1 where it belongs; `pull` its edge drawn out that far, [x, y, z]; `wave` it shivers from the snap. `flesh`: the tone of the hand in it. */
  g.rubber = ({ on = 1, pull = null, wave = 0, clock = 0, flesh = null } = {}) => {
    rubber.on.value = on;
    if (pull) rubber.pull.value.fromArray(pull).multiply(v3(side, 1, 1));
    else rubber.pull.value.setScalar(0);
    rubber.wave.value.set(wave, clock);
    if (on < 1 && !own) {
      own = new THREE.SkinnedMesh(bare(side), clay(flesh));
      own.castShadow = false;
      own.receiveShadow = true;
      own.frustumCulled = false;
      g.add(own);
      own.bind(m.skeleton, m.bindMatrix);
    }
    if (own) own.visible = on < 0.995;
    if (own && flesh) own.material.color.set(flesh);
    return g;
  };
  /** What colour it has where it is drawn out (footage.js); null: its own. */
  g.thin = (tone) => (tone ? rubber.thin.value.set(tone) : rubber.thin.value.setRGB(...THIN));
  /** The edge of it, on the side of the thumb, where another hand takes hold: in the hand's own space. */
  g.edge = (out) => out.set(-0.1 * side * mix(1.5, 1, rubber.on.value), 0.05, 0).add(v3(0, 0, EDGE(rubber.on.value))).add(v3(rubber.pull.value.x, rubber.pull.value.y, rubber.pull.value.z));
  const [bend, tilt, q] = [new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion()];
  const [X, Y] = [v3(1, 0, 0), v3(0, 1, 0)];
  const [a, b] = [v3(), v3()];
  /** A place on finger `n` (its tip, unless told otherwise), in the hand's own space. */
  g.tip = (n, out) => {
    out.copy(fingers[n].pad);
    for (let i = 2; i >= 0; i -= 1) out.applyQuaternion(fingers[n].joints[i].quaternion).add(fingers[n].joints[i].position);
    return out;
  };
  g.shape = (p) => {
    fingers.forEach(({ joints, home }, n) => joints.forEach((j, i) => {
      bend.setFromAxisAngle(X, -p[n * 4 + i]);
      if (i) j.quaternion.copy(bend);
      else j.quaternion.copy(home).multiply(tilt.setFromAxisAngle(Y, side * p[n * 4 + 3])).multiply(bend);
    }));
    return g;
  };
  /** Lays `o` in it, held as a pen, `k` from `long` to `short`: `o` points along its own +y, and is held at its 0. In the space the hand is in. */
  g.lays = (k, o = null) => {
    a.copy(HELD.long.at).lerp(HELD.short.at, k);
    b.copy(HELD.long.way).lerp(HELD.short.way, k).normalize();
    a.x *= side;
    b.x *= side;
    if (o) {
      o.quaternion.copy(g.quaternion).multiply(q.setFromUnitVectors(Y, b));
      o.position.copy(a).multiplyScalar(g.scale.x).applyQuaternion(g.quaternion).add(g.position);
    }
    return { at: a, way: b };
  };
  g.thumb = (out) => g.tip(LAST, out);
  g.pinch = (out) => out.copy(g.tip(0, a)).add(g.tip(LAST, b)).multiplyScalar(0.5);
  g.place = (at, turn, dip, roll, by = null) => { // `by`: with which finger it is there; 'palm': with the middle of the hand
    g.rotation.set(-dip, turn, roll);
    q.setFromEuler(g.rotation);
    if (by == null) g.pinch(g.position);
    else if (by === 'palm') g.position.set(0, 0, 0);
    else g.tip(by, g.position);
    g.position.multiplyScalar(-g.scale.x).applyQuaternion(q).add(at);
    return g;
  };
  g.wrist = (out) => out.set(0, 0, WRIST - 0.03).multiplyScalar(g.scale.x).applyQuaternion(q.setFromEuler(g.rotation)).add(g.position);
  g.back = (out) => out.set(0, 0, 1).applyQuaternion(q.setFromEuler(g.rotation));
  return g.shape(POSES.rest);
}

// ── the arm it is on ─────────────────────────────────────────────────
/**
 * An upper arm and a forearm, as long to this hand (1.1) as they are to anyone's:
 * the forearm a hand and a quarter. The elbow is hardly ever in the picture,
 * and it decides everything that is (the owner, 2026-12-23: "the elbows don't
 * need to be on screen. But they determine the position and movement of the
 * arms"): the shoulder stays, the elbow hangs from it, the forearm swings
 * about that, and the hand sits at its end.
 */
const [UPPER, FORE] = [1.28, 1.36];
const BEND = 0.17; // so far before and after the elbow the sleeve is round
const PARTS = [7, 14, 20, 7]; // rings: out of the glove, forearm, elbow, upper arm
const ALONG = PARTS.reduce((a, b) => a + b);
const ROUND = 32;
const [COS, SIN] = [Math.cos, Math.sin].map((f) => Float64Array.from({ length: ROUND + 1 }, (_, j) => f((j / ROUND) * Math.PI * 2)));
const [d3, pole] = [v3(), v3()];
/** Where the elbow is, for a wrist that is there. `wings`: how far it is lifted out to the side, 0 against the body. */
export function elbow(side, shoulder, wrist, out, wings = 0.5) {
  d3.copy(wrist).sub(shoulder);
  const far = d3.length();
  d3.divideScalar(far);
  // Who has to reach further has longer arms: it is a cartoon.
  const more = Math.max(1, far / ((UPPER + FORE) * 0.97));
  const [u, f] = [UPPER * more, FORE * more];
  const a = (u * u - f * f + far * far) / (2 * far);
  pole.set(side * wings, -1, 0.25);
  pole.addScaledVector(d3, -pole.dot(d3)).normalize();
  return out.copy(shoulder).addScaledVector(d3, a).addScaledVector(pole, Math.sqrt(Math.max(u * u - a * a, 0)));
}
const bezier = (a, b, c, k, o, t) => {
  const f = 1 - k;
  o.set(0, 0, 0).addScaledVector(a, f * f).addScaledVector(b, 2 * f * k).addScaledVector(c, k * k);
  t.set(0, 0, 0).addScaledVector(a, -f).addScaledVector(b, f - k).addScaledVector(c, k).normalize();
};
/** A sleeve: out of the glove, along the forearm, round the elbow, up to the shoulder. It pulls tight over the outside of the bend, and folds on the inside. */
export function sleeve(cloth, side = 1) {
  const geo = new THREE.BufferGeometry();
  const n = (ALONG + 1) * (ROUND + 1);
  const pos = new Float32Array(n * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  const idx = [];
  for (let i = 0; i < ALONG; i += 1) for (let j = 0; j < ROUND; j += 1) {
    const a = i * (ROUND + 1) + j;
    idx.push(a, a + 1, a + ROUND + 1, a + 1, a + ROUND + 2, a + ROUND + 1);
  }
  geo.setIndex(idx);
  const normal = new Float32Array(n * 3);
  geo.setAttribute('normal', new THREE.BufferAttribute(normal, 3).setUsage(THREE.DynamicDrawUsage));
  /** What `computeVertexNormals` does, on the bare numbers (and written out: with a list for every corner it was as slow): it took an eighth of all our own time. */
  const rounds = () => {
    normal.fill(0);
    for (let i = 0; i < idx.length; i += 3) {
      const a = idx[i] * 3;
      const b = idx[i + 1] * 3;
      const c = idx[i + 2] * 3;
      const cx = pos[c] - pos[b];
      const cy = pos[c + 1] - pos[b + 1];
      const cz = pos[c + 2] - pos[b + 2];
      const ax = pos[a] - pos[b];
      const ay = pos[a + 1] - pos[b + 1];
      const az = pos[a + 2] - pos[b + 2];
      const x = cy * az - cz * ay;
      const y = cz * ax - cx * az;
      const z = cx * ay - cy * ax;
      normal[a] += x;
      normal[a + 1] += y;
      normal[a + 2] += z;
      normal[b] += x;
      normal[b + 1] += y;
      normal[b + 2] += z;
      normal[c] += x;
      normal[c + 1] += y;
      normal[c + 2] += z;
    }
    for (let i = 0; i < normal.length; i += 3) {
      const l = Math.sqrt(normal[i] ** 2 + normal[i + 1] ** 2 + normal[i + 2] ** 2) || 1;
      normal[i] /= l;
      normal[i + 1] /= l;
      normal[i + 2] /= l;
    }
  };
  const m = new THREE.Mesh(geo, cloth);
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  m.name = side < 0 ? 'elbow l' : 'elbow r';
  const at = (m.elbow = v3());
  const [w0, w1, f0, e0, e1, flat, over, p, tan, dir] = Array.from({ length: 10 }, () => v3());
  m.reach = (shoulder, wrist, back, wings) => {
    elbow(side, shoulder, wrist, at, wings);
    w0.copy(wrist).addScaledVector(back, -0.05);
    w1.copy(wrist).addScaledVector(back, 0.12);
    dir.copy(at).sub(w1);
    const fore = dir.length();
    dir.divideScalar(fore);
    f0.copy(w1).addScaledVector(dir, 0.16);
    e0.copy(at).addScaledVector(dir, -BEND);
    flat.copy(shoulder).sub(at).normalize();
    e1.copy(at).addScaledVector(flat, BEND);
    // The plane it bends in; `over` is the outside of it.
    flat.cross(dir).normalize();
    let i = 0;
    PARTS.forEach((many, part) => {
      for (let q = part ? 1 : 0; q <= many; q += 1, i += 1) {
        const k = q / many;
        if (part === 0) bezier(w0, w1, f0, k, p, tan);
        else if (part === 1) p.copy(f0).lerp(e0, k), tan.copy(dir);
        else if (part === 2) bezier(e0, at, e1, k, p, tan);
        else p.copy(e1).lerp(shoulder, k), tan.copy(shoulder).sub(e1).normalize();
        // From the wrist (thin), over the belly of the forearm, to the elbow; and the upper arm.
        const f = part === 0 ? 0.25 * k : part === 1 ? 0.25 + 0.6 * k : 1;
        let r = part < 2 ? 0.126 + 0.081 * Math.sin(Math.PI * Math.min(f * 0.72, 1)) ** 1.4 : part === 2 ? mix(0.17, 0.18, k) : mix(0.18, 0.2, k);
        if (part === 1) r = mix(r, 0.17, clamp((k - 0.6) / 0.4) ** 2 * (3 - 2 * clamp((k - 0.6) / 0.4)));
        const s = part === 2 ? (k - 0.5) * 2 : part < 2 ? -1 - (part === 1 ? 1 - k : 2) * 1.2 : 1 + k * 3; // -1..1 round the elbow
        const [point, folds] = [0.036 * Math.exp(-((s / 0.42) ** 2)), 0.017 * Math.exp(-((s / 0.85) ** 2)) * Math.cos(s * 9.5)];
        side_.copy(flat).addScaledVector(tan, -flat.dot(tan)).normalize();
        over.crossVectors(side_, tan);
        const tight = 0.012 * Math.exp(-((s / 0.6) ** 2));
        for (let j = 0; j <= ROUND; j += 1) {
          const c = COS[j];
          const z = SIN[j];
          const rr = r + (c > 0 ? point : folds - tight) * c * c;
          const o = (i * (ROUND + 1) + j) * 3;
          pos[o] = p.x + (over.x * c + side_.x * z) * rr;
          pos[o + 1] = p.y + (over.y * c + side_.y * z) * rr;
          pos[o + 2] = p.z + (over.z * c + side_.z * z) * rr;
        }
      }
    });
    geo.attributes.position.needsUpdate = true;
    rounds();
    // One seam, and nobody needs to see it.
    const nor = geo.attributes.normal;
    for (let r = 0; r <= ALONG; r += 1) {
      const [a, b] = [r * (ROUND + 1), r * (ROUND + 1) + ROUND];
      p.set(nor.getX(a) + nor.getX(b), nor.getY(a) + nor.getY(b), nor.getZ(a) + nor.getZ(b)).normalize();
      nor.setXYZ(a, p.x, p.y, p.z);
      nor.setXYZ(b, p.x, p.y, p.z);
    }
    nor.needsUpdate = true;
    return m;
  };
  return m;
}
const side_ = v3();
