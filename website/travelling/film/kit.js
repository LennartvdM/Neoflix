/**
 * kit.js — what every scene of the film is made of: the palette, the
 * light on it, the cast and the timing. See DIRECTION.md for what they
 * mean. Nothing here knows about a scene.
 *
 * Every actor is a THREE.Group with a few plain methods that take
 * numbers. No actor keeps time: a scene tells it, every frame, what it
 * looks like at second `t`. So any moment can be drawn on its own, a
 * visitor can leave in the middle, and a test can look at frame 3.2.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ON, lined, string } from './outline.js';
import { TIES, tieOf } from './ties.js';

export const INK = {
  porcelain: '#f6f8fc',
  mist: '#dde6f3',
  sky: '#b9c8e4',
  slate: '#5d698a',
  indigo: '#3b5bdb',
  iris: '#8296f0',
  mint: '#8fdbe0',
  teal: '#2b9aa0',
};
/** Who is who: two tones for the two professions, white for the family, a greyer blue for the one who guides. */
export const ROLE = { doctor: INK.iris, nurse: '#74bcc6', family: INK.porcelain, guide: '#93a0c8', other: INK.sky };

// ── time ─────────────────────────────────────────────────────────────
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** How long ago second `since` was, for whoever takes somebody over from another scene. Where the film is paused on the way its clock is set back (stage.js, `still`): then that is long over.
 * (It never came to an end: the doctor stood among the four units with the thought of the first place over his head. The owner, 2027-01-02.) */
export const ago = (clock, since) => (clock < since ? Infinity : clock - since);
export const mix = (a, b, k) => a + (b - a) * k;
/** The curve of CSS's cubic-bezier(x1, y1, x2, y2). */
const bezier = (x1, y1, x2, y2) => {
  const on = (a, b, s) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
  return (k) => {
    let [lo, hi] = [0, 1];
    for (let i = 0; i < 24; i += 1) {
      const s = (lo + hi) / 2;
      if (on(x1, x2, s) < k) lo = s;
      else hi = s;
    }
    return on(y1, y2, (lo + hi) / 2);
  };
};
export const ease = {
  /** A ride: slowly off, very fast, and a long time landing. */
  ride: bezier(0.7, 0, 0.12, 1),
  io: (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2),
  out: (k) => 1 - (1 - (k - 0.14 * (1 - Math.exp(-k / 0.14))) / 0.86011) ** 3, // quick, but nobody is at full speed at once
  in: (k) => k * k * k,
  sine: (k) => 0.5 - 0.5 * Math.cos(Math.PI * k),
  /** Arrives a little too far and settles: for things that land. */
  land: (k) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2,
};
/** 0 before second `a`, 1 after `b`, eased in between. */
export const seg = (t, a, b, e = ease.io) => e(clamp((t - a) / (b - a || 1e-6)));
/** Up between a and b, down between c and d. */
export const span = (t, a, b, c, d) => Math.min(seg(t, a, b), 1 - seg(t, c, d));
/** A slow wave, 0..1, `every` seconds long. */
export const wave = (t, every = 4, shift = 0) => 0.5 - 0.5 * Math.cos(((t / every + shift) % 1) * Math.PI * 2);
/** Breathing: in, a little slower out. */
export const breath = (t, every = 3.4) => {
  const k = (((t / every) % 1) + 1) % 1;
  return k < 0.42 ? ease.sine(k / 0.42) : 1 - ease.sine((k - 0.42) / 0.58);
};
/** A number that is always the same for the same n. */
export const rnd = (n) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ── stuff ────────────────────────────────────────────────────────────
/** Matte porcelain with a soft sheen. */
export const clay = (color = INK.porcelain, more = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, envMapIntensity: 0.6, ...more });
/** Gives off its own light (still pale: no neon). */
export const glow = (color = INK.mint, power = 0.7) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: power, roughness: 0.6 });
/** Barely there. */
export const veil = (color = INK.sky, opacity = 0.35) => new THREE.MeshStandardMaterial({ color, roughness: 0.3, transparent: true, opacity, depthWrite: false });

export function mesh(geometry, material, { cast = true, take = true } = {}) {
  const m = new THREE.Mesh(geometry, material);
  m.castShadow = cast;
  m.receiveShadow = take;
  return m;
}
/**
 * A shape is made once, and whoever is of that shape has the same one: every head is one head. (Each had its own: a third of what
 * it took to make a scene, and all of them on the card.) So nobody changes a shape that comes from here: take a `clone()` of it.
 */
const shapes = new Map();
const shape = (key, make) => {
  if (!shapes.has(key)) shapes.set(key, make());
  return shapes.get(key);
};
/** How many steps a round thing needs: the larger, the more. (Everything had as many as a head: a button too. scripts/travelling-weight.mjs) */
const fine = (r, much, least, most) => Math.round(clamp(much * Math.sqrt(r), least, most));
export const ball = (r, material) => mesh(shape(`ball ${r}`, () => new THREE.SphereGeometry(r, fine(r, 76, 16, 40), fine(r, 54, 12, 28))), material);
export const pill = (r, length, material) => mesh(shape(`pill ${r} ${length}`, () => new THREE.CapsuleGeometry(r, length, 10, 24)), material);
function roundRect(w, h, r, Kind = THREE.Shape) {
  const s = new Kind();
  const [x, y] = [-w / 2, -h / 2];
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
const soft = (depth, bevel, r) => ({ depth: Math.max(depth - 2 * bevel, 0.001), bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: fine(bevel, 26, 2, 5), curveSegments: fine(r, 36, 5, 18) });
/** A slab with round corners and soft edges, centred. `many`: there are a hundred of it, far away. */
export function slab(w, h, d, material, { r = Math.min(w, h) * 0.16, bevel = Math.min(0.04, d * 0.4), many = false } = {}) {
  return mesh(shape(`slab ${[w, h, d, r, bevel, many]}`, () => new THREE.ExtrudeGeometry(roundRect(w - 2 * bevel, h - 2 * bevel, Math.max(r - bevel, 0.001)), { ...soft(d, bevel, r), ...(many ? { bevelSegments: 1, curveSegments: 5 } : null) }).center()), material);
}
/** The same with a window in it: a rim `rim` wide. */
export function rim(w, h, d, thick, material, { r = Math.min(w, h) * 0.16, bevel = 0.03 } = {}) {
  return mesh(shape(`rim ${[w, h, d, thick, r, bevel]}`, () => {
    const edge = roundRect(w - 2 * bevel, h - 2 * bevel, r - bevel);
    edge.holes.push(roundRect(w - 2 * thick + 2 * bevel, h - 2 * thick + 2 * bevel, Math.max(r - thick + bevel, 0.02), THREE.Path));
    return new THREE.ExtrudeGeometry(edge, soft(d, bevel, r)).center();
  }), material);
}
export const hoop = (r, thick, material) => mesh(shape(`hoop ${r} ${thick}`, () => new THREE.TorusGeometry(r, thick, 20, 96)), material);

/** Shows an actor `k` of the way: grows from nothing, so nothing pops. */
export function grow(obj, k, size = 1) {
  const s = Math.max(k, 0) * size;
  obj.visible = s > 0.002;
  obj.scale.setScalar(Math.max(s, 0.001));
  return obj;
}
/** For actors made of `veil` or `glow`: their opacity. */
export function fade(obj, k) {
  obj.visible = k > 0.004;
  obj.traverse((o) => {
    if (!o.material) return;
    o.material.userData.full ??= o.material.opacity;
    o.material.transparent = true;
    o.material.opacity = o.material.userData.full * clamp(k);
  });
  return obj;
}

// ── people ───────────────────────────────────────────────────────────
/**
 * Everybody's build: a very large head on a small body, as in a comic (the owner, 2026-12-24, of the
 * stills with the head 70% larger: "The reason it works is that you go all the way with it, anything
 * less looks like you fumbled real proportions"). `head` and `body` are times what they were, `size` is
 * all of them: a little smaller, so that they still fit beside each other.
 */
const BUILD = { head: 1.7, body: 0.68, size: 0.82 };
/** How many times as large what is on a head is, than on the head it was drawn for (0.31). */
export const LARGE = BUILD.head * BUILD.size;
/** The body: how wide and how high it is, of the drawing. Its top is at `BODY.top`. */
export const BODY = { w: BUILD.size, h: BUILD.body * BUILD.size, top: 0.965 * BUILD.body * BUILD.size };
/** A head: right on the shoulders. */
export const HEAD = { r: 0.31 * LARGE, y: BODY.top + 0.31 * LARGE - 0.075 * BUILD.size };
/** Half of a body, from the floor to its top, to turn round. */
export const TRUNK = [[0, 0], [0.2, 0.005], [0.33, 0.04], [0.365, 0.16], [0.345, 0.42], [0.28, 0.7], [0.19, 0.88], [0.08, 0.955], [0, 0.965]].map(([x, y]) => [x * BODY.w, y * BODY.h]);

/**
 * Hands are said in the heights of a body as it was drawn, 1.5 high (0.55 hangs, 0.9 is before the
 * chest, 1.4 is at the ear), also after `grasp`, `reach` and `near`; and here is where that is on them. `asDrawn`: the other way round.
 */
const TALLER = [[0, 0], [0.55, 0.62 * BODY.top], [0.965, 1.04 * BODY.top], [1.2, HEAD.y], [1.51, HEAD.y + HEAD.r]];
const along = (y, a, b) => {
  let i = 1;
  while (i < TALLER.length - 1 && y > TALLER[i][a]) i += 1;
  const [p, q] = [TALLER[i - 1], TALLER[i]];
  // (Over their head, or under their feet, it is as far as it is.)
  if (y > TALLER.at(-1)[a]) return TALLER.at(-1)[b] + y - TALLER.at(-1)[a];
  return y < 0 ? y : mix(p[b], q[b], (y - p[a]) / (q[a] - p[a]));
};
export const onBody = ([x, y, z]) => [x, along(y, 0, 1), z];
export const asDrawn = ([x, y, z]) => [x, along(y, 1, 0), z];
/** A hand is never in a head: then it is on it. */
export const beside = ([x, y, z], head) => {
  const [dx, dy, dz] = [x - head.x, y - head.y, z - head.z];
  const [d, r] = [Math.hypot(dx, dy, dz), HEAD.r + PALM * 0.8];
  const k = d < r ? r / Math.max(d, 0.001) : 1;
  return [head.x + dx * k, head.y + dy * k, head.z + dz * k];
};
export const PALM = 0.09;
/**
 * The cap everyone on a ward wears, round the origin of a head that looks
 * along +z. It leaves the front free, and so a head without a face still
 * shows which way it looks. In the tone of the body. Behind, it is tied:
 * a knot and two ends (the owner, 2026-12-22: "little tied strings behind
 * their caps … available at all times"), part of every cap there is; `tie` is
 * which way (ties.js), and null: none, for who has them apart.
 */
export function capGeometry(steps = 14, sides = 40, tie = 0) {
  const points = [];
  const r = 0.31;
  const [out, end] = [r * 1.055, Math.PI * 0.53];
  for (let i = 0; i <= steps; i += 1) points.push(new THREE.Vector2(Math.sin((i / steps) * end) * out, Math.cos((i / steps) * end) * out));
  // A soft edge, back onto the head.
  for (const [k, a] of [[1.05, 0.04], [1.02, 0.065], [0.97, 0.06]]) points.push(new THREE.Vector2(Math.sin(end + a) * r * k, Math.cos(end + a) * r * k));
  // The lathe wants to go up: from the edge to the crown.
  return mergeGeometries([string(new THREE.LatheGeometry(points.reverse(), sides).rotateX(-0.92).scale(LARGE, LARGE, LARGE), 0), ...(tie === null ? [] : [TIES[tie]()])]);
}
/**
 * What they wear over nose and mouth when they work at the table (the
 * owner, 2026-12-22): three folds, and a band round the head. Between it
 * and the cap is a strip of face, and that is where they look from.
 */
let masks = null;
function maskGeometry(r = 0.31) {
  const [nx, ny] = [22, 14];
  const [pos, idx] = [[], []];
  for (let j = 0; j <= ny; j += 1) {
    const v = j / ny;
    const pitch = mix(0.1, -1.05, v);
    for (let i = 0; i <= nx; i += 1) {
      const u = (i / nx) * 2 - 1;
      const yaw = u * mix(1.05, 0.8, v);
      const hem = clamp(Math.min((1 - Math.abs(u)) * 7, v * 9, (1 - v) * 9));
      const far = r * (1 + 0.05 * hem + (1 - u * u) * (0.07 * Math.sin(Math.PI * v) + 0.014 * hem * Math.sin(v * Math.PI * 6)));
      pos.push(far * Math.sin(yaw) * Math.cos(pitch), far * Math.sin(pitch), far * Math.cos(yaw) * Math.cos(pitch));
      if (i < nx && j < ny) {
        const a = j * (nx + 1) + i;
        idx.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2);
      }
    }
  }
  const front = new THREE.BufferGeometry();
  front.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  front.setIndex(idx);
  front.computeVertexNormals();
  const band = (at, wide, y, tilt) => {
    const o = new THREE.TorusGeometry(wide, 0.011, 6, 30, Math.PI * 2 - at * 2).rotateZ(Math.PI / 2 + at).rotateX(Math.PI / 2 + tilt).translate(0, y, 0);
    o.deleteAttribute('uv');
    return o;
  };
  return mergeGeometries([string(front, 0), string(band(1.0, r * 1.068, 0.012, 0.16)), string(band(0.95, r * 0.9, -0.17, -0.1))]).scale(LARGE, LARGE, LARGE);
}

/** Who does not work in the ward has hair, and no cap (the owner, 2026-12-22: "patients and non-medical staff shouldn't wear caps"). */
export const HAIR = { dark: '#5f6f9f', fair: '#a9b8de', grey: '#b9c6df' };
/**
 * Hair: a ball that lies a little up and back on the head, as far down as it comes out of it. Its edge is worked out and not left to the two of them cutting through each other: that was ragged
 * from close by.
 */
const LOCKS = { r: 0.31 * 1.04, wide: [1.02, 0.95, 0.94], y: 0.055, z: -0.055 };
function hairGeometry(rows = 11) {
  const { r, wide, y: cy, z: cz } = LOCKS;
  const s = Math.SQRT1_2;
  const lies = 0.31 * 1.004; // on the head
  // From the crown (up and back), `to` radians down, on the side `a`: 0 is a side, a quarter further the forehead.
  const way = (a, to) => [Math.sin(to) * Math.cos(a), s * (Math.cos(to) + Math.sin(to) * Math.sin(a)), s * (Math.sin(to) * Math.sin(a) - Math.cos(to))];
  const far = ([x, y, z]) => {
    const [d, c] = [[x, y, z].map((v, i) => v / wide[i]), [0, cy, cz].map((v, i) => v / wide[i])];
    const [A, B, C] = [d.reduce((n, v) => n + v * v, 0), d.reduce((n, v, i) => n + v * c[i], 0), c.reduce((n, v) => n + v * v, 0) - r * r];
    return (B + Math.sqrt(B * B - A * C)) / A;
  };
  const edge = (a) => {
    let [on, off] = [0.6, 2.6];
    for (let i = 0; i < 24; i += 1) {
      const to = (on + off) / 2;
      if (far(way(a, to)) > lies) on = to; else off = to;
    }
    return on;
  };
  const round = Array.from({ length: 48 }, (_, i) => (i / 48) * Math.PI * 2);
  const [pos, idx] = [[...way(0, 0).map((v) => v * far(way(0, 0)))], []];
  round.forEach((a) => {
    const end = edge(a);
    for (let k = 1; k <= rows; k += 1) {
      const d = way(a, (k / rows) * end);
      pos.push(...d.map((v) => v * Math.max(far(d), lies)));
    }
    pos.push(...way(a, end + 0.012).map((v) => v * 0.296)); // and in, under the skin
  });
  const [n, long] = [round.length, rows + 1];
  const at = (c, k) => 1 + (c % n) * long + k;
  for (let c = 0; c < n; c += 1) {
    idx.push(0, at(c + 1, 0), at(c, 0));
    for (let k = 0; k < rows; k += 1) idx.push(at(c, k), at(c + 1, k), at(c, k + 1), at(c, k + 1), at(c + 1, k), at(c + 1, k + 1));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
/**
 * The ears: with those one sees that it is hair and no cap (the owner, 2026-12-28, of the drawings on the pages; the same is in wider/figures/shape.js). A round piece in the colour of the
 * face, on the hair where that ends; what of it is lower than the hairline is within the head. (Cut out of the hair, as in the drawings, it got corners.)
 */
const EAR = { r: 0.25, x: 0.97, y: -0.105, z: 0.19 }; // (how wide, in radians; and where, seen from the middle of the hair)
const earsGeometry = () => mergeGeometries([-1, 1].map((side) => new THREE.SphereGeometry(LOCKS.r * 1.012, 24, 4, 0, Math.PI * 2, 0, EAR.r)
  .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(side * EAR.x, EAR.y, EAR.z).normalize()))
  .scale(...LOCKS.wide).translate(0, LOCKS.y, LOCKS.z)));
/** Round the origin of a head, as a cap; `bun`: a knot at the back; `skin`: what the face is made of. */
export function hair(tone, { bun = false, skin = null } = {}) {
  const g = new THREE.Group();
  const stuff = clay(tone);
  g.add(mesh(shape('hair', hairGeometry), stuff));
  if (skin) g.add(mesh(shape('ears', earsGeometry), skin));
  if (bun) {
    const knot = mesh(new THREE.SphereGeometry(0.12, 18, 12), stuff);
    knot.position.set(0, 0.29, -0.2);
    g.add(knot);
  }
  g.traverse((o) => o.isMesh && (o.geometry.userData.asIs = true));
  g.scale.setScalar(LARGE);
  return g;
}

/**
 * A person: a head over a rounded body, two hands that float beside it.
 * No face. What they do is in where they look, how they lean and what
 * their hands do. Feet at y = 0, facing +z; about 1.35 high at size 1, and a third of that is body.
 *   .look(x, y)   head turned (radians) sideways and down
 *   .lean(k)      the whole body, forward
 *   .hands(l, r)  two [x, y, z], from the person's own middle, in the heights of `onBody`; after .look()
 *   .bob(t, n)    small life, never the same for two people
 *   .mask(k)      over nose and mouth, for at the table; below 1 it slips under the chin and is gone
 */
/**
 * Where somebody stands, when there are no shadows (the last step of pace.js): a flat patch under them, a
 * little to the side the light does not come from. Without it nobody touches the floor. On whatever their
 * group stands on, also while they jump, sit or lean. (stage.js shows it; one more thing to draw per person.)
 */
export const GROUND = new THREE.MeshBasicMaterial({ color: '#2a3a72', transparent: true, opacity: 0.2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, visible: false });
const PATCH = { r: 0.5, x: 0.14, z: -0.02 };
let patches = null;
/** The same within walls: `cut`, clipping planes. */
export const groundIn = (cut) => {
  const own = GROUND.clone();
  own.clippingPlanes = cut;
  return Object.defineProperty(own, 'visible', { get: () => GROUND.visible });
};
/** Puts it under `g`, who stands at 0, 0, 0 of itself. */
export function stands(g) {
  patches ??= new THREE.CircleGeometry(PATCH.r, 28).rotateX(-Math.PI / 2).scale(1.12, 1, 0.8);
  const o = new THREE.Mesh(patches, GROUND);
  o.name = 'patch';
  o.rotation.order = 'ZXY';
  const under = () => {
    const [c, s, size] = [Math.cos(g.rotation.y), Math.sin(g.rotation.y), Math.max(g.scale.x, 0.001)];
    const up = Math.max(g.position.y, 0);
    o.position.set(PATCH.x * c - PATCH.z * s, (0.012 - up) / Math.max(g.scale.y, 0.001), PATCH.x * s + PATCH.z * c);
    o.rotation.set(-g.rotation.x, -g.rotation.y, -g.rotation.z);
    o.scale.setScalar(Math.max(1 - 0.35 * up, 0.4) * Math.min(1, size * 4));
  };
  const { updateMatrix } = g;
  g.updateMatrix = () => {
    if (GROUND.visible) under();
    updateMatrix.call(g);
  };
  g.add(o);
  return o;
}
export function person({ tone = ROLE.other, size = 1, hair: locks = null, bun = false, cap = !locks } = {}) {
  const g = new THREE.Group();
  // Turned first, then leaning: forward is where they look.
  g.rotation.order = 'YXZ';
  const stuff = clay(tone);
  const body = mesh(
    shape('body', () => new THREE.LatheGeometry(
      new THREE.SplineCurve(TRUNK.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(26),
      40
    )),
    stuff
  );
  const head = ball(HEAD.r, clay(new THREE.Color(tone).lerp(new THREE.Color('#ffffff'), 0.72)));
  head.rotation.order = 'YXZ';
  const tie = tieOf(tone);
  const hat = mesh(shape(`cap ${tie}`, () => capGeometry(14, 40, tie)), stuff);
  hat.visible = cap;
  head.add(hat);
  if (locks) head.add(hair(locks, { bun, skin: head.material }));
  const [left, right] = [ball(PALM, head.material), ball(PALM, head.material)];
  const upper = new THREE.Group();
  upper.add(head, left, right);
  g.add(body, upper);
  [head, left, right].forEach((o) => lined(o, stuff));
  head.traverse((o) => o.isMesh && o !== head && lined(o, stuff, ON.cap));
  lined(body);
  g.scale.setScalar(size);
  // Whoever stretches or squashes does so in the body: a head this large that goes along with it is an egg.
  g.updateMatrix = () => {
    const long = g.scale.x > 0.001 ? g.scale.y / g.scale.x : 1;
    head.scale.set(long ** 0.22, long ** -0.5, long ** 0.22);
    THREE.Object3D.prototype.updateMatrix.call(g);
  };
  const on = stands(g);
  // (What has a name is followed by scripts/travelling-motion.mjs.)
  [g.name, body.name, head.name, left.name, right.name] = ['person', 'body', 'head', 'hand l', 'hand r'];
  Object.assign(g, {
    parts: { body, head, cap: hat, left, right, upper, on },
    look(x = 0, y = 0) {
      head.position.set(Math.sin(x) * 0.05, HEAD.y - y * 0.04, Math.cos(x) * 0.03 + y * 0.09);
      head.rotation.set(y * 0.5, x, 0);
      return g;
    },
    lean(k = 0) {
      g.rotation.x = k * 0.3;
      return g;
    },
    hands(l = [-0.4, 0.55, 0.12], r = [0.4, 0.55, 0.12]) {
      left.position.set(...beside(onBody(l), head.position));
      right.position.set(...beside(onBody(r), head.position));
      return g;
    },
    bob(t, n = 0) {
      const k = Math.sin(t * (0.9 + rnd(n) * 0.5) + n * 2.1);
      upper.position.y = k * 0.018;
      body.scale.y = 1 + k * 0.008;
      return g;
    },
    mask(k = 1) {
      if (!g.parts.mask) {
        if (k < 0.01) return g;
        masks ??= maskGeometry();
        head.add((g.parts.mask = lined(mesh(masks, clay('#a4dce6')), undefined, ON.mask)));
      }
      const { mask } = g.parts;
      mask.visible = k > 0.01;
      mask.rotation.x = 0.8 * (1 - k);
      mask.scale.setScalar(mix(0.88, 1, clamp(k)));
      return g;
    },
    tone(color) {
      stuff.color.set(color);
      head.material.color.set(color).lerp(new THREE.Color('#ffffff'), 0.72);
      return g;
    },
  });
  return g.look().hands();
}

/** How wide the cloth round a child is, from its shoulders (0) to its feet (1). */
const CLOTH = [[0, 0], [0.012, 0.09], [0.09, 0.178], [0.27, 0.218], [0.5, 0.21], [0.72, 0.182], [0.88, 0.15], [0.965, 0.1], [0.993, 0.045], [1, 0]];
const LONG = 0.7;
/** A point of that cloth: `u` along it, `v` round it, `out` further out. It lies a little flat on what is under it. */
const cloth = (() => {
  const line = new THREE.CatmullRomCurve3(CLOTH.map(([x, y]) => new THREE.Vector3(x, y, 0))).getPoints(400);
  const wide = (x) => {
    const n = line.findIndex((q) => q.x >= x);
    if (n < 1) return 0;
    const [a, b] = [line[n - 1], line[n]];
    return Math.max(a.y + ((b.y - a.y) * (x - a.x)) / Math.max(b.x - a.x, 1e-6), 0);
  };
  return (u, v, out = 0) => {
    const x = (1 - Math.cos(u * Math.PI)) / 2; // (closer together at both ends, where it is round)
    const r = wide(x) + out * Math.min(1, wide(x) * 14);
    const y = Math.sin(v * Math.PI * 2) * r;
    return [x * LONG, y < 0 ? y * 0.82 : y, Math.cos(v * Math.PI * 2) * r * 1.06];
  };
})();
/** Where the one side comes to lie over the other: from a shoulder, across, to the feet. */
const folds = (u) => 0.06 + 0.36 * Math.max(0, 1 - u * 1.12);
function clothGeometry(from, to, out, [nu, nv] = [40, 44]) {
  const [at, index] = [[], []];
  for (let i = 0; i <= nu; i += 1) for (let j = 0; j <= nv; j += 1) at.push(...cloth(i / nu, mix(from(i / nu), to, j / nv), out));
  for (let i = 0; i < nu; i += 1) {
    for (let j = 0; j < nv; j += 1) {
      const a = i * (nv + 1) + j;
      index.push(a, a + nv + 1, a + 1, a + 1, a + nv + 1, a + nv + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/**
 * A small child on its back along x, head to the left. `.breathe(k)`.
 * Until 2026-12-28 it was a pill with a ball before it; the owner: "it feels like a weird sausage compared to the rest". Out of four
 * the owner took "the swaddled one": a head as large as theirs are, a hat with a knot, and wrapped, the one side of the cloth over the other.
 * No face and no hands: "very abstract, and abstract lowers the stakes".
 */
export function infant({ size = 1 } = {}) {
  const g = new THREE.Group();
  const [stuff, skin, wool] = [clay(INK.porcelain), clay('#ffffff'), clay(INK.mint)];
  const wrap = new THREE.Group();
  wrap.material = stuff; // (what it is wrapped in can be another colour: cot.js, headcam.js, shown.js)
  const under = mesh(shape('cloth', () => clothGeometry(() => 0, 1, 0)), stuff);
  const over = mesh(shape('cloth over', () => clothGeometry(folds, 0.8, 0.022)), stuff);
  const seam = mesh(shape('cloth seam', () => new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(Array.from({ length: 24 }, (_, i) => { const u = 0.05 + (i / 23) * 0.9; return v3(...cloth(u, folds(u), 0.024)); })), 60, 0.017, 10
  )), wool);
  wrap.add(under, over, seam);
  wrap.position.set(-0.16, 0.19, 0);

  // Its head, as everybody's: the crown up, the front along +z. And then lying: the crown to the left, the front up.
  const R = 0.25;
  const lies = new THREE.Group();
  lies.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(v3(0, 0, -1), v3(-1, 0, 0), v3(0, 1, 0)));
  lies.position.set(-0.31, R, 0);
  const head = ball(R, skin);
  const cap = new THREE.Group(); // a little hat with its edge turned up, higher before than behind
  const dome = mesh(shape('hat', () => new THREE.SphereGeometry(R * 1.05, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.46)), wool);
  const edge = mesh(shape('hat edge', () => new THREE.TorusGeometry(R * 1.035, R * 0.085, 14, 48)), wool);
  edge.rotation.x = Math.PI / 2;
  edge.position.y = R * 0.13;
  edge.scale.z = 1.25;
  const knot = ball(R * 0.2, wool);
  knot.position.y = R * 1.13;
  knot.scale.y = 0.85;
  cap.add(dome, edge, knot);
  cap.rotation.x = -0.52;
  lies.add(head, cap);

  const heart = ball(0.13, glow(INK.mint, 0.9));
  heart.position.set(0.1, 0.33, 0);
  [under, over, head].forEach((o) => lined(o, wool)); // the colour of its hat, as everybody (outline.js)
  [dome, edge, knot].forEach((o) => lined(o, wool, ON.cap));
  g.add(wrap, lies, heart);
  g.scale.setScalar(size);
  g.parts = { wrap, head, cap, heart };
  g.breathe = (k) => {
    wrap.scale.set(1, 1 + 0.07 * k, 1 + 0.05 * k);
    heart.scale.setScalar(0.75 + 0.35 * k);
    heart.material.emissiveIntensity = 0.35 + 0.7 * k;
    return g;
  };
  return g.breathe(0);
}

/**
 * A hand, palm down, fingers toward -z, at the end of a cuff.
 *   .pose({ curl, spread, pinch })  each 0..1
 */
export function hand({ side = 1, cuff = INK.iris, size = 1 } = {}) {
  const g = new THREE.Group();
  const skin = clay(INK.porcelain);
  const palm = ball(0.2, skin);
  palm.scale.set(1, 0.52, 1.08);
  const fingers = [-1.5, -0.5, 0.5, 1.5].map((n) => {
    const root = new THREE.Group();
    const len = [0.17, 0.21, 0.2, 0.15][side > 0 ? Math.round(n + 1.5) : 3 - Math.round(n + 1.5)];
    root.position.set(n * 0.088, 0.0, -0.17);
    const a = pill(0.046, len, skin);
    a.rotation.x = Math.PI / 2;
    a.position.z = -len / 2;
    const joint = new THREE.Group();
    joint.position.z = -len;
    const b = pill(0.042, len * 0.72, skin);
    b.rotation.x = Math.PI / 2;
    b.position.z = -len * 0.36;
    joint.add(b);
    root.add(a, joint);
    g.add(root);
    return { root, joint, n };
  });
  const thumb = new THREE.Group();
  thumb.position.set(-side * 0.15, -0.02, -0.02);
  const pad = pill(0.052, 0.19, skin);
  pad.rotation.x = Math.PI / 2;
  pad.position.z = -0.12;
  thumb.add(pad);
  // A short sleeve with a soft end: the rest of the person is not the point.
  const sleeve = mesh(new THREE.LatheGeometry(new THREE.SplineCurve([[0.13, 0], [0.165, 0.03], [0.185, 0.14], [0.19, 0.26], [0.15, 0.35], [0, 0.385]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(36), 40), clay(cuff));
  sleeve.rotation.x = Math.PI / 2;
  sleeve.position.z = 0.15;
  g.add(palm, thumb, sleeve);
  g.scale.setScalar(size);
  g.parts = { sleeve, palm };
  g.pose = ({ curl = 0.3, spread = 0.3, pinch = 0 } = {}) => {
    fingers.forEach(({ root, joint, n }) => {
      const first = n * side === -1.5 ? 1 : 0; // the one next to the thumb
      const c = mix(curl, 0.62, first * pinch);
      root.rotation.set(-c * 0.95, -n * spread * 0.16, 0);
      joint.rotation.x = -c * 1.15;
    });
    thumb.rotation.set(-0.35 - pinch * 0.55, side * mix(0.75, 0.12, pinch), 0);
    return g;
  };
  return g.pose();
}

// ── the thread: the skill itself ─────────────────────────────────────
/**
 * A line of light along points that may be other points every frame.
 *   .run(points)        array of Vector3 (a smooth curve goes through them)
 *   .show(from, to, k)  the part that is there, 0..1 along it, soft at its
 *                       tail; k its strength
 */
export function thread({ r = 0.03, from = INK.indigo, to = INK.mint, steps = 140, closed = false } = {}) {
  const sides = 10;
  const g = new THREE.Group();
  const uniforms = { a: { value: 0 }, b: { value: 1 }, k: { value: 1 }, c1: { value: new THREE.Color(from) }, c2: { value: new THREE.Color(to) }, tail: { value: 0.25 } };
  const layer = (radius, alpha, halo) => {
    const geo = new THREE.BufferGeometry();
    const n = (steps + 1) * (sides + 1);
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    const along = new Float32Array(n);
    const index = [];
    for (let i = 0; i <= steps; i += 1)
      for (let j = 0; j <= sides; j += 1) {
        along[i * (sides + 1) + j] = i / steps;
        if (i < steps && j < sides) {
          const p = i * (sides + 1) + j;
          index.push(p, p + sides + 1, p + 1, p + 1, p + sides + 1, p + sides + 2);
        }
      }
    geo.setAttribute('u', new THREE.BufferAttribute(along, 1));
    geo.setIndex(index);
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...uniforms, alpha: { value: alpha } },
      transparent: true,
      depthWrite: !halo,
      side: halo ? THREE.FrontSide : THREE.DoubleSide,
      vertexShader: 'attribute float u; varying float vU; varying vec3 vN; varying vec3 vV; void main(){ vU=u; vec4 p=modelViewMatrix*vec4(position,1.); vN=normalMatrix*normal; vV=-p.xyz; gl_Position=projectionMatrix*p; }',
      fragmentShader: `uniform float a,b,k,alpha,tail; uniform vec3 c1,c2; varying float vU; varying vec3 vN; varying vec3 vV;
        void main(){ float w=smoothstep(a,a+tail+1e-4,vU)*(1.-smoothstep(b-.004,b+.004,vU)); float f=max(dot(normalize(vN),normalize(vV)),0.);
        vec3 c=mix(c1,c2,smoothstep(0.,1.,vU)); ${halo ? 'float o=alpha*pow(f,2.2);' : 'c=mix(c,vec3(1.),.22*pow(f,3.)); float o=alpha;'}
        o*=w*k; if(o<.004) discard; gl_FragColor=vec4(c,o);
        #include <colorspace_fragment>
        }`,
    });
    const m = new THREE.Mesh(geo, mat);
    m.frustumCulled = false;
    m.renderOrder = halo ? 3 : 2;
    m.userData.radius = radius;
    g.add(m);
    return m;
  };
  const layers = [layer(r, 1, false), layer(r * 4.2, 0.3, true)];
  const [p, q, tan, nor, bin, up] = [v3(), v3(), v3(), v3(), v3(), v3(0, 1, 0)];
  g.run = (points) => {
    const curve = new THREE.CatmullRomCurve3(points, closed, 'centripetal');
    const pts = curve.getPoints(steps);
    nor.set(0, 0, 0);
    for (let i = 0; i <= steps; i += 1) {
      p.copy(pts[i]);
      q.copy(pts[Math.min(i + 1, steps)]);
      tan.copy(q).sub(i === steps ? pts[steps - 1] : pts[Math.max(i - 1, 0)]).normalize();
      if (i === 0) nor.crossVectors(tan, Math.abs(tan.y) > 0.9 ? v3(1, 0, 0) : up).normalize();
      else nor.addScaledVector(tan, -nor.dot(tan)).normalize();
      bin.crossVectors(tan, nor);
      for (let j = 0; j <= sides; j += 1) {
        const w = (j / sides) * Math.PI * 2;
        const [c, s] = [Math.cos(w), Math.sin(w)];
        const at = (i * (sides + 1) + j) * 3;
        const n = [nor.x * c + bin.x * s, nor.y * c + bin.y * s, nor.z * c + bin.z * s];
        layers.forEach((m) => {
          const [pos, no, rad] = [m.geometry.attributes.position.array, m.geometry.attributes.normal.array, m.userData.radius];
          for (let d = 0; d < 3; d += 1) {
            pos[at + d] = p.getComponent(d) + n[d] * rad;
            no[at + d] = n[d];
          }
        });
      }
    }
    layers.forEach((m) => {
      m.geometry.attributes.position.needsUpdate = true;
      m.geometry.attributes.normal.needsUpdate = true;
    });
    return g;
  };
  g.show = (a = 0, b = 1, k = 1, tail = 0.25) => {
    uniforms.a.value = a <= 0 ? -tail - 0.01 : a;
    uniforms.b.value = b >= 1 ? 1.1 : b;
    uniforms.k.value = k;
    uniforms.tail.value = tail;
    g.visible = k > 0.004 && b > a;
    return g;
  };
  g.tint = (one, two = one) => {
    uniforms.c1.value.set(one);
    uniforms.c2.value.set(two);
    return g;
  };
  return g;
}

/** A cloud of small beads. `.set((i, out) => size)` places bead i in `out` and says how large it is. */
export function motes(n, color = INK.iris, r = 0.035) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 14, 10), clay(color), n);
  m.castShadow = true;
  m.frustumCulled = false;
  const [o, p] = [new THREE.Object3D(), v3()];
  m.set = (fn) => {
    let any = false;
    for (let i = 0; i < n; i += 1) {
      const s = fn(i, p.set(0, 0, 0));
      any ||= s > 0.002;
      o.position.copy(p);
      o.scale.setScalar(Math.max(s, 0.0001));
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
    m.visible = any;
    return m;
  };
  return m;
}

/** A question, about as high as a head. */
export function query(tone = INK.indigo) {
  const g = new THREE.Group();
  const stuff = clay(tone);
  const bow = mesh(new THREE.TorusGeometry(0.15, 0.05, 16, 40, Math.PI * 1.42), stuff);
  bow.rotation.z = -Math.PI * 0.5;
  bow.position.y = 0.2;
  const end = ball(0.05, stuff);
  end.position.set(-0.15 * Math.sin(Math.PI * 0.42), 0.2 - 0.15 * Math.cos(Math.PI * 0.42) + 0.093, 0);
  const stem = pill(0.05, 0.07, stuff);
  stem.position.y = 0;
  const dot = ball(0.06, stuff);
  dot.position.y = -0.18;
  g.add(bow, stem, dot, end);
  return g;
}
