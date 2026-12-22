/**
 * hands.js — the hands it is all about, as their owner sees them: in
 * gloves, with every joint there is, on arms that have an elbow.
 *
 * The owner, 2026-12-22: "let's improve his recorded hands, make it
 * cartoonishly skillful, that doesn't mean rapid, but … eccentric and
 * distinct … may require new hand models or better articulated ones, and
 * better arms".
 *
 * The hand is one skin over nineteen bones. Its shape is a sum of soft
 * rods (where two meet they flow into each other), turned into a surface
 * once, for the right hand; the left is its mirror image. As everywhere:
 * palm down, fingers toward -z.
 *
 *   const h = gloved({ side: 1 })
 *   h.shape(pose)                 see POSES; `blend(a, b, k)` for what lies between
 *   h.pinch(out)                  between thumb and forefinger, in the hand's own space
 *   h.place(at, turn, dip, roll)  so that the pinch is at `at`
 *   h.wrist(out)                  where the arm begins, in the space the hand is in
 *   const a = sleeve(cloth); a.reach(shoulder, wrist, out, back)    `out`: which way its elbow goes; `back`: which way the hand points, away from the fingers
 */
import * as THREE from 'three';
import { clamp, clay, mix, v3 } from './kit.js';

// ── the shape ────────────────────────────────────────────────────────
/** From the knuckle: where, how far to the side it points, how long its three parts are, how thick. Forefinger to little one. */
const FINGERS = [
  { at: [-0.128, 0.018, -0.155], fan: 0.13, long: [0.155, 0.105, 0.088], r: [0.055, 0.046] },
  { at: [-0.042, 0.03, -0.18], fan: 0.03, long: [0.17, 0.118, 0.092], r: [0.057, 0.047] },
  { at: [0.045, 0.024, -0.17], fan: -0.08, long: [0.155, 0.11, 0.088], r: [0.055, 0.045] },
  { at: [0.124, 0.004, -0.138], fan: -0.22, long: [0.12, 0.082, 0.074], r: [0.048, 0.04] },
];
const THUMB = { at: [-0.105, -0.025, 0.09], way: [-0.72, -0.22, -0.66], long: [0.14, 0.125, 0.1], r: [0.075, 0.053] };
const WRIST = 0.35;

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
function rod(x, y, z, a, way, long, r0, r1) {
  const [dx, dy, dz] = [x - a.x, y - a.y, z - a.z];
  const s = clamp(dx * way.x + dy * way.y + dz * way.z, 0, long);
  const k = s / long;
  // A finger is a little thicker at its joints and at the tip.
  const r = mix(r0, r1, k) + 0.002 * Math.cos(k * Math.PI * 6);
  return Math.hypot(dx - way.x * s, dy - way.y * s, dz - way.z * s) - r;
}
function solid(x, y, z) {
  // The palm: a cushion, hollow underneath, with the ball of the thumb on it.
  const [px, py, pz] = [Math.abs(x) - 0.115, Math.abs(y - 0.004) - 0.012, Math.abs(z + 0.01) - 0.115];
  let d = Math.hypot(Math.max(px, 0), Math.max(py, 0), Math.max(pz, 0)) + Math.min(Math.max(px, py, pz), 0) - 0.062;
  d = smin(d, Math.hypot((x + 0.085) * 0.9, (y + 0.03) * 1.1, (z - 0.05) * 0.8) - 0.074, 0.05);
  d = smin(d, Math.hypot(x * 0.92, y * 1.12, Math.max(Math.abs(z - 0.24) - 0.12, 0)) - 0.088, 0.1);
  const at = chains[4];
  d = smin(d, rod(x, y, z, at.at, at.way, at.all, ...at.r), 0.05);
  let f = 9;
  for (let i = 0; i < 4; i += 1) f = Math.min(f, rod(x, y, z, chains[i].at, chains[i].way, chains[i].all, ...chains[i].r));
  d = smin(d, f, 0.045);
  // The rolled edge of a glove.
  d = smin(d, Math.hypot(Math.hypot(x * 0.92, y * 1.12) - 0.093, z - WRIST) - 0.02, 0.012);
  return Math.max(d, z - WRIST - 0.012);
}

/** A surface where `f` is 0: a point in every cell it goes through, and those joined up. */
function surface(f, lo, hi, cell) {
  const n = lo.map((v, i) => Math.ceil((hi[i] - v) / cell) + 1);
  const at = (i, j, k) => i + n[0] * (j + n[1] * k);
  const D = new Float32Array(n[0] * n[1] * n[2]);
  for (let k = 0; k < n[2]; k += 1) for (let j = 0; j < n[1]; j += 1) for (let i = 0; i < n[0]; i += 1) D[at(i, j, k)] = f(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
  const [pos, nor, idx] = [[], [], []];
  const id = new Int32Array(D.length).fill(-1);
  const grad = (p, e = 0.003) => {
    const g = [f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)];
    const l = Math.hypot(...g) || 1;
    return g.map((v) => v / l);
  };
  for (let k = 0; k < n[2] - 1; k += 1) for (let j = 0; j < n[1] - 1; j += 1) for (let i = 0; i < n[0] - 1; i += 1) {
    const c = [0, 1, 2, 3, 4, 5, 6, 7].map((q) => D[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]);
    const inside = c.filter((v) => v < 0).length;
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
/** The two skins, right and left, each with who pulls at every point of it. */
function skin(side) {
  if (!skins) {
    const { pos, nor, idx } = surface(solid, [-0.46, -0.2, -0.62], [0.27, 0.13, 0.4], 0.0165);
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
      const wide = who === 4 ? 0.06 : 0.034;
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
  rest: pose([0.32, 0.36, 0.2, 0], [0.42, 0.44, 0.24, 0], [0.5, 0.5, 0.28, 0], [0.56, 0.52, 0.3, 0], [0.12, 0.18, 0.12, 0]),
  /** Ta-da. */
  wide: pose([-0.12, 0.06, 0.02, 0.22], [-0.16, 0.05, 0.02, 0.05], [-0.14, 0.05, 0.02, -0.14], [-0.2, 0.06, 0.02, -0.36], [-0.22, -0.1, -0.12, 0]),
  /** Between two fingers, the others in a fan, the little one up: this one is from a good family. */
  fine: pose([0.78, 0.86, 0.42, 0.02], [0.46, 0.5, 0.26, 0.04], [0.16, 0.34, 0.2, -0.06], [-0.3, 0.2, 0.12, -0.24], [0.42, 0.34, 0.26, 0]),
  /** Flat, on something that breathes. */
  flat: pose([0.12, 0.14, 0.08, 0.05], [0.12, 0.16, 0.08, 0.02], [0.14, 0.16, 0.08, -0.03], [0.16, 0.16, 0.08, -0.1], [0.05, 0.05, 0.02, 0]),
  /** Two legs, to walk on. */
  legs: pose([0.62, 0.3, 0.12, 0.06], [0.62, 0.3, 0.12, -0.02], [1.25, 1.35, 0.7, 0], [1.3, 1.35, 0.7, 0.05], [0.5, 0.6, 0.4, 0]),
  /** A dial, or something as small. */
  dial: pose([0.7, 0.62, 0.3, 0.1], [0.72, 0.66, 0.32, 0], [0.5, 0.52, 0.3, -0.06], [0.2, 0.3, 0.2, -0.24], [0.4, 0.28, 0.2, 0]),
  /** One. */
  one: pose([0.02, 0.04, 0.02, 0], [1.2, 1.4, 0.8, 0], [1.25, 1.4, 0.8, 0], [1.25, 1.35, 0.8, 0], [0.62, 0.7, 0.5, 0]),
};
export const blend = (a, b, k) => (k <= 0 ? a : k >= 1 ? b : a.map((v, i) => mix(v, b[i], k)));

const GLOVE = '#cdeef4';
export function gloved({ side = 1, size = 1, tone = GLOVE } = {}) {
  const g = new THREE.Group();
  g.rotation.order = 'YXZ';
  const bones = [new THREE.Bone()];
  const flip = (q) => (side > 0 ? q.clone() : new THREE.Quaternion(q.x, -q.y, -q.z, q.w));
  const fingers = chains.map((c) => {
    const joints = [0, 1, 2].map((n) => {
      const b = new THREE.Bone();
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
  const m = new THREE.SkinnedMesh(skin(side), clay(tone, { roughness: 0.48 }));
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  m.add(bones[0]);
  g.add(m);
  g.scale.setScalar(size);
  g.updateMatrixWorld(true);
  m.bind(new THREE.Skeleton(bones));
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
  g.pinch = (out) => out.copy(g.tip(0, a)).add(g.tip(4, b)).multiplyScalar(0.5);
  g.place = (at, turn, dip, roll, by = null) => {
    g.rotation.set(-dip, turn, roll);
    q.setFromEuler(g.rotation);
    if (by == null) g.pinch(g.position);
    else g.tip(by, g.position);
    g.position.multiplyScalar(-g.scale.x).applyQuaternion(q).add(at);
    return g;
  };
  g.wrist = (out) => out.set(0, 0, WRIST - 0.03).multiplyScalar(g.scale.x).applyQuaternion(q.setFromEuler(g.rotation)).add(g.position);
  g.back = (out) => out.set(0, 0, 1).applyQuaternion(q.setFromEuler(g.rotation));
  return g.shape(POSES.rest);
}

// ── the arm it is on ─────────────────────────────────────────────────
const [ALONG, ROUND] = [34, 20];
/** A sleeve: tight at the glove, wide at the elbow, in folds where it bends. */
export function sleeve(cloth, { fore = 1.12, upper = 1.15, thick = 1 } = {}) {
  const geo = new THREE.BufferGeometry();
  const n = (ALONG + 1) * (ROUND + 1);
  const [pos, nor] = [new Float32Array(n * 3), new Float32Array(n * 3)];
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage));
  const idx = [];
  for (let i = 0; i < ALONG; i += 1) for (let j = 0; j < ROUND; j += 1) {
    const a = i * (ROUND + 1) + j;
    idx.push(a, a + 1, a + ROUND + 1, a + 1, a + ROUND + 2, a + ROUND + 1);
  }
  geo.setIndex(idx);
  const m = new THREE.Mesh(geo, cloth);
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  const [elbow, way, side, up, p, before, tan, c1, off] = Array.from({ length: 9 }, () => v3());
  const at = (from, to, back, u, o) => {
    // From the wrist straight on, round the elbow, to the shoulder.
    const bezier = (a, b, c, d, k, e) => {
      const f = 1 - k;
      return e.copy(a).multiplyScalar(f * f * f).addScaledVector(b, 3 * f * f * k).addScaledVector(c, 3 * f * k * k).addScaledVector(d, k * k * k);
    };
    if (u < 0.5) return bezier(from, c1.copy(from).addScaledVector(back, fore * 0.3), off.copy(elbow).addScaledVector(way, -fore * 0.3), elbow, u * 2, o);
    return bezier(elbow, c1.copy(elbow).addScaledVector(way, upper * 0.26), off.copy(to).lerp(elbow, 0.4), to, u * 2 - 1, o);
  };
  m.reach = (shoulder, wrist, out, back) => {
    way.copy(shoulder).sub(wrist);
    const far = way.length();
    way.divideScalar(far);
    // Where the elbow is: as far as each half is long, on the side it goes out to. (If need be, they are a little longer.)
    const k = Math.max(1, (far * 1.03) / (fore + upper));
    const [a, b] = [fore * k, upper * k];
    const d = (a * a - b * b + far * far) / (2 * far);
    up.copy(out).addScaledVector(way, -out.dot(way)).normalize();
    elbow.copy(wrist).addScaledVector(way, d).addScaledVector(up, Math.sqrt(Math.max(a * a - d * d, 0)));
    const bent = Math.sqrt(Math.max(a * a - d * d, 0)) / a;
    side.crossVectors(way, up).normalize();
    for (let i = 0; i <= ALONG; i += 1) {
      const u = i / ALONG;
      at(wrist, shoulder, back, u, p);
      at(wrist, shoulder, back, Math.max(u - 0.01, 0), before);
      at(wrist, shoulder, back, Math.min(u + 0.01, 1), tan).sub(before).normalize();
      // The ring stands across it; carried along, so that it does not twist.
      side.addScaledVector(tan, -side.dot(tan)).normalize();
      up.crossVectors(tan, side);
      const cuff = clamp(u / 0.045);
      const folds = 0.012 * Math.sin(u * 95) * Math.max(clamp(1 - Math.abs(u - 0.5) / 0.16) * bent * 1.5, clamp(1 - Math.abs(u - 0.1) / 0.07) * 0.8);
      const r = thick * (mix(0.088, 0.125, cuff) + 0.075 * clamp(u / 0.42) + 0.03 * clamp((u - 0.5) * 2) + folds);
      for (let j = 0; j <= ROUND; j += 1) {
        const q = (j / ROUND) * Math.PI * 2;
        const [c, s] = [Math.cos(q), Math.sin(q)];
        const o = (i * (ROUND + 1) + j) * 3;
        const [nx, ny, nz] = [side.x * c + up.x * s, side.y * c + up.y * s, side.z * c + up.z * s];
        pos[o] = p.x + nx * r;
        pos[o + 1] = p.y + ny * r;
        pos[o + 2] = p.z + nz * r;
        const lean = i < 2 ? -0.5 : -Math.cos(u * 95) * Math.max(clamp(1 - Math.abs(u - 0.5) / 0.16) * bent * 0.9, clamp(1 - Math.abs(u - 0.1) / 0.07) * 0.5); // the folds
        nor[o] = nx + tan.x * lean;
        nor[o + 1] = ny + tan.y * lean;
        nor[o + 2] = nz + tan.z * lean;
      }
    }
    geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
    return m;
  };
  return m;
}
