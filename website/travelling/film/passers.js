/**
 * passers.js — who else is about in a hospital.
 *
 * The owner, 2026-12-22: "The hospital corridors should have more NPCs:
 * doctors, janitors, patients in hospital beds being rolled around, patients
 * in wheelchairs, patients carrying their IV stands around, patients needing
 * help revalidating behind a rollator, grandkids coming to visit. It
 * shouldn't be a deserted ghost hospital."
 *
 * Each is a group on the floor that goes toward +z. Where they are is up to
 * the corridor they are in (building.js, corridors.js); how they go is here,
 * from the distance they have covered, so they may walk either way and
 * nothing slips. Every figure is melted down to a body, a head and two
 * hands (`bake`), and what they push is one mesh: there can be many.
 *
 *   const who = passer('bed', material, { shade: true })   see `KINDS`
 *   who.act({ d, clock, look })   metres gone; seconds; which way they look, from ahead (radians)
 *   KINDS.bed.pace                metres a second; `long`: half of its length
 */
import * as THREE from 'three';
import { HEAD, INK, ROLE, ball as round, capGeometry, clay, mesh, person, v3 } from './kit.js';
import { bake, together } from './scenes/changed-bits.js';

const HAIR = { dark: '#5f6f9f', fair: '#a9b8de', grey: '#dfe6f2' };
const GOWN = '#dcebf6';
const STEP = 0.52; // metres

// Small things in the distance, and many of them: the shapes of the kit with a tenth of its facets.
const plain = (geo, material) => {
  geo.userData.asIs = true;
  return mesh(geo, material);
};
const ball = (r, material) => (r > 0.18 ? round(r, material) : plain(new THREE.SphereGeometry(r, 14, 10), material));
const pill = (r, length, material) => plain(new THREE.CapsuleGeometry(r, length, r > 0.1 ? 6 : 2, r > 0.1 ? 20 : 8), material);
const hoop = (r, thick, material) => plain(new THREE.TorusGeometry(r, thick, 8, 36), material);
function slab(w, h, d, material, { r = 0.08, bevel = Math.min(0.03, d * 0.35) } = {}) {
  const s = new THREE.Shape();
  const [x, y, c] = [w / 2 - bevel, h / 2 - bevel, Math.max(Math.min(r, w / 2, h / 2) - bevel, 0.001)];
  [[1, -1], [1, 1], [-1, 1], [-1, -1]].forEach(([i, j], n) => s.absarc(i * (x - c), j * (y - c), c, (n - 1) * (Math.PI / 2), n * (Math.PI / 2)));
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 4 });
  g.center();
  return plain(g, material);
}
const TAU = Math.PI * 2;

/** Someone, light. `hair` for who does not work there; `bun`: grandmother. */
function figure(stuff, { tone, hair, bun = false, size = 1 }) {
  const p = person({ tone, cap: false });
  const { body, head } = p.parts;
  head.position.set(0, 0, 0);
  head.rotation.set(0, 0, 0);
  head.clear();
  if (hair) {
    // Where hair and face meet is a line you see: both keep more facets there.
    const fine = (r) => new THREE.SphereGeometry(r, 36, 26);
    head.geometry = fine(HEAD.r);
    const top = plain(fine(HEAD.r * 1.04), clay(hair));
    head.geometry.userData.asIs = true;
    top.scale.set(1.02, 0.95, 0.94);
    top.position.set(0, 0.055, -0.055);
    head.add(top);
    if (bun) {
      const knot = ball(0.12, clay(hair));
      knot.position.set(0, 0.29, -0.2);
      head.add(knot);
    }
  } else {
    const geo = capGeometry(8, 26);
    geo.userData.asIs = true;
    head.add(mesh(geo, clay(tone)));
  }
  body.removeFromParent();
  head.removeFromParent();
  const palm = () => ball(0.085, head.material);
  const [trunk, face, left, right] = [body, head, palm(), palm()].map((o) => {
    const m = bake(o);
    m.material = stuff;
    return m;
  });
  const g = new THREE.Group();
  g.rotation.order = 'YXZ';
  g.add(trunk, face, left, right);
  g.scale.setScalar(size);
  /** `held`: where their hands are, when they are not free. */
  g.go = (d, clock, { look = 0, down = 0.05, lean = 0.12, held = null, n = 0, x = 0, z = 0, turn = 0, still = false } = {}) => {
    const u = (d / (STEP * size)) * Math.PI + n;
    const s = still ? 0 : Math.sin(u);
    g.position.set(x, Math.abs(s) * 0.045 * size, z);
    g.rotation.set(lean * 0.3, turn, s * 0.035);
    const k = Math.sin(clock * 1.1 + n * 2.1) * 0.014;
    const side = Math.max(-1.25, Math.min(1.25, look));
    face.position.set(Math.sin(side) * 0.05, HEAD.y - down * 0.04 + k, Math.cos(side) * 0.03 + down * 0.09);
    face.rotation.set(down * 0.5, side, 0, 'YXZ');
    const [l, r] = held || [];
    left.position.set(...(l || [-0.4, 0.55 + k, 0.12 + 0.2 * s]));
    right.position.set(...(r || [0.4, 0.55 + k, 0.12 - 0.2 * s]));
    return g;
  };
  return g;
}
const put = (o, x, y, z, rx = 0, ry = 0, rz = 0) => {
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  return o;
};
const flat = -Math.PI / 2;
const wheel = (x, z, r = 0.06) => put(mesh(new THREE.CylinderGeometry(r, r, 0.05, 16), clay(INK.slate)), x, r, z, 0, 0, flat);

function drip(x, z, high = 1.75) {
  const foot = mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.05, 24), clay(INK.sky));
  return [
    put(pill(0.022, high - 0.1, clay('#c5d2ea')), x, high / 2 + 0.05, z), put(foot, x, 0.06, z),
    put(pill(0.018, 0.22, clay('#c5d2ea')), x, high, z, 0, 0, flat),
    put(slab(0.2, 0.3, 0.09, clay('#ffffff'), { r: 0.06 }), x + 0.1, high - 0.2, z),
    put(slab(0.15, 0.14, 0.1, clay(INK.mint), { r: 0.04 }), x + 0.1, high - 0.26, z),
  ];
}

const MADE = {
  /** On their way, reading; they look up when there is something to see. */
  doctor(fig, one) {
    const p = fig({ tone: ROLE.doctor });
    const board = one(put(slab(0.3, 0.4, 0.03, clay('#ffffff'), { r: 0.04 }), 0, 0, 0), put(slab(0.12, 0.05, 0.05, clay(INK.indigo), { r: 0.02, bevel: 0.01 }), 0, 0.19, 0.01));
    put(board, -0.05, 0.78, 0.42, -0.95);
    p.add(board);
    return [[p], ({ d, clock, look }) => p.go(d, clock, { look, down: Math.abs(look) > 0.15 ? 0 : 0.75, held: [[-0.22, 0.7, 0.42], null] })];
  },
  /** Two of them, with something to tell each other. */
  duo(fig) {
    const [a, b] = [fig({ tone: ROLE.nurse }), fig({ tone: ROLE.guide })];
    return [[a, b], ({ d, clock, look }) => {
      const turns = Math.sin(clock * 0.8);
      a.go(d, clock, { x: -0.36, look: turns > -0.3 ? 0.8 : look, n: 1, held: turns > 0.2 ? [null, [0.36, 0.8 + 0.08 * Math.sin(clock * 6), 0.36]] : null });
      b.go(d, clock, { x: 0.36, z: -0.1, look: turns < 0.6 ? -0.8 : look, n: 2.3 });
    }];
  },
  /** Someone in bed, on their way to somewhere; the one who pushes knows where. */
  bed(fig, one) {
    const white = clay('#ffffff');
    const steel = clay('#c5d2ea');
    const sleeper = ball(0.23, clay('#f7f9fd'));
    const hair = ball(0.235, clay(HAIR.dark));
    const things = one(
      put(slab(0.84, 2.0, 0.1, steel, { r: 0.1 }), 0, 0.46, 0, flat), put(slab(0.8, 1.9, 0.16, white, { r: 0.1 }), 0, 0.59, 0, flat),
      put(slab(0.86, 0.5, 0.07, clay('#aebcf0'), { r: 0.12 }), 0, 0.72, -1.02), put(slab(0.86, 0.36, 0.07, clay('#aebcf0'), { r: 0.12 }), 0, 0.62, 1.02),
      put(slab(0.56, 0.36, 0.13, white, { r: 0.1, bevel: 0.05 }), 0, 0.72, -0.72, flat + 0.35),
      put(sleeper, 0, 0.88, -0.66), put(hair, 0, 0.9, -0.73),
      put(pill(0.27, 0.85, clay('#b9c8f6')), 0, 0.72, 0.22, Math.PI / 2),
      ...[-1, 1].flatMap((s) => [put(pill(0.02, 0.9, steel), s * 0.43, 0.86, 0.05, Math.PI / 2), ...[-0.4, 0.5].map((z) => put(pill(0.018, 0.26, steel), s * 0.43, 0.72, z)), ...[-0.8, 0.8].flatMap((z) => [put(pill(0.03, 0.26, steel), s * 0.32, 0.27, z), wheel(s * 0.32, z)])]),
      ...drip(0.5, -0.9, 1.85),
    );
    const p = fig({ tone: ROLE.nurse });
    return [[things, p], ({ d, clock, look }) => p.go(d, clock, { z: -1.5, look: look * 0.8, lean: 0.4, held: [[-0.3, 0.84, 0.36], [0.3, 0.84, 0.36]] })];
  },
  wheelchair(fig, one) {
    const blue = clay('#8ea0ee');
    const steel = clay('#c5d2ea');
    const things = one(
      put(slab(0.56, 0.5, 0.09, blue, { r: 0.1 }), 0, 0.46, 0, flat), put(slab(0.56, 0.6, 0.08, blue, { r: 0.12 }), 0, 0.78, -0.27, -0.1),
      ...[-1, 1].flatMap((s) => [put(hoop(0.3, 0.025, clay('#5f74cf')), s * 0.34, 0.32, -0.08, 0, Math.PI / 2), put(pill(0.022, 0.34, steel), s * 0.31, 0.68, 0.02, Math.PI / 2), wheel(s * 0.26, 0.38, 0.08), put(pill(0.02, 0.3, steel), s * 0.24, 0.98, -0.42, Math.PI / 2), put(slab(0.16, 0.22, 0.04, steel, { r: 0.04 }), s * 0.14, 0.14, 0.5, flat)]),
      put(pill(0.21, 0.16, clay('#e4ebfb')), 0, 0.5, 0.2, Math.PI / 2, 0, 0),
    );
    const sits = fig({ tone: GOWN, hair: HAIR.grey, size: 0.86 });
    const p = fig({ tone: ROLE.other, hair: HAIR.dark });
    return [[things, sits, p], ({ d, clock, look }) => {
      sits.go(0, clock, { look, lean: 0, n: 2, still: true, held: [[-0.34, 0.42, 0.22], [0.34, 0.42, 0.22]] });
      sits.position.y = 0.22;
      p.go(d, clock, { z: -0.86, look: look * 0.7, lean: 0.25, held: [[-0.24, 0.96, 0.3], [0.24, 0.96, 0.3]] });
    }];
  },
  /** For a breath of air, with the stand along. */
  drip(fig, one) {
    const p = fig({ tone: GOWN, hair: HAIR.fair });
    const stand = one(...drip(0, 0), put(pill(0.025, 0.02, clay(INK.slate)), 0, 0.02, 0.18), put(pill(0.025, 0.02, clay(INK.slate)), 0, 0.02, -0.18));
    const tube = one(line([[0.55, 1.42, 0.34], [0.42, 0.9, 0.5], [0.1, 0.7, 0.42], [-0.3, 0.66, 0.26]], INK.mint));
    return [[p, stand, tube], ({ d, clock, look }) => {
      // The stand goes first, in little pushes.
      const push = 0.06 * Math.sin((d / STEP) * Math.PI);
      stand.position.set(0.45, 0, 0.34 + push);
      p.go(d, clock, { look, down: 0.2, lean: 0.2, held: [[-0.32, 0.62, 0.24], [0.45, 0.92, 0.34 + push]] });
    }];
  },
  /** Learning to walk again, with someone beside them who does not touch. */
  rollator(fig, one) {
    const steel = clay('#8ea0ee');
    const things = one(...[-1, 1].flatMap((s) => [
      put(pill(0.022, 0.72, steel), s * 0.27, 0.45, 0.5, -0.22), put(pill(0.022, 0.72, steel), s * 0.27, 0.45, 0.36, 0.26), put(pill(0.035, 0.12, clay(INK.slate)), s * 0.27, 0.82, 0.36, Math.PI / 2),
      wheel(s * 0.27, 0.6, 0.08), wheel(s * 0.27, 0.24, 0.08),
    ]), put(slab(0.5, 0.26, 0.05, clay('#dfe7fb'), { r: 0.06 }), 0, 0.52, 0.43, flat), put(slab(0.4, 0.22, 0.16, clay('#ffffff'), { r: 0.06 }), 0, 0.4, 0.56));
    const old = fig({ tone: '#cfe6ee', hair: HAIR.grey, bun: true, size: 0.95 });
    const helps = fig({ tone: ROLE.nurse });
    return [[things, old, helps], ({ d, clock, look }) => {
      const push = 0.035 * Math.sin((d / STEP) * TAU);
      things.position.z = push;
      old.go(d * 1.6, clock, { look: look * 0.6, down: 0.35, lean: 0.5, held: [[-0.28, 0.82, 0.34 + push], [0.28, 0.82, 0.34 + push]] });
      helps.go(d, clock, { x: -0.72, z: -0.05, turn: 0.35, look: Math.sin(clock * 0.5) > 0.4 ? look : 0.75, down: 0.2, lean: 0.2, n: 1, held: [[-0.3, 0.7, 0.26], [0.36, 0.78, 0.3]] });
    }];
  },
  /** The floor has to shine. */
  janitor(fig, one) {
    const p = fig({ tone: '#6e80bd' });
    const mop = one(put(pill(0.024, 1.25, clay('#ffffff')), 0, 0.68, 0), put(slab(0.5, 0.17, 0.08, clay(INK.mint), { r: 0.06 }), 0, 0.05, 0.02, flat));
    const cart = one(
      put(slab(0.5, 0.42, 0.42, clay(INK.mint), { r: 0.1 }), 0, 0.34, 0), put(slab(0.44, 0.06, 0.36, clay('#e9f7fa'), { r: 0.03 }), 0, 0.56, 0),
      ...[-0.18, 0.18].flatMap((x) => [wheel(x, -0.14), wheel(x, 0.14)]), put(pill(0.02, 0.5, clay('#c5d2ea')), 0.2, 0.75, -0.16),
    );
    cart.position.set(-0.85, 0, -0.35);
    const sign = one(put(slab(0.34, 0.6, 0.04, clay('#c3cdfb'), { r: 0.05 }), 0, 0.3, 0.09, -0.26), put(slab(0.34, 0.6, 0.04, clay('#c3cdfb'), { r: 0.05 }), 0, 0.3, -0.09, 0.26));
    sign.position.set(0.95, 0, 0.25);
    return [[p, mop, cart, sign], ({ clock, look }) => {
      const s = Math.sin(clock * 1.9);
      mop.position.set(0.12 + 0.42 * s, 0, 0.75);
      mop.rotation.set(-0.42, 0, 0.3 * s);
      const grip = (h) => [0.12 + 0.42 * s - Math.sin(0.3 * s) * h, h * 0.92, 0.75 - 0.42 * h];
      p.go(0, clock, { look: Math.abs(look) > 0.2 && Math.sin(clock * 0.4) > 0 ? look : 0.35 * s, down: 0.45, lean: 0.3 + 0.06 * s, still: true, turn: 0.12 * s, held: [grip(0.72), grip(1.05)] });
    }];
  },
  /** Grandchildren. They were told not to run. */
  kids(fig, one) {
    const [a, b] = [fig({ tone: INK.mint, hair: HAIR.dark, size: 0.62 }), fig({ tone: '#b7b2f3', hair: HAIR.fair, bun: true, size: 0.54 })];
    const p = fig({ tone: '#e9eef8', hair: HAIR.dark });
    const balloon = one(put(ball(0.2, clay('#7f95f2')), 0, 0, 0), put(ball(0.035, clay('#7f95f2')), 0, -0.21, 0));
    const string = one(put(pill(0.008, 0.62, clay('#ffffff')), 0, -0.52, 0));
    balloon.add(string);
    const flowers = bunch(one);
    p.add(flowers);
    return [[a, b, p, balloon], ({ d, clock, look }) => {
      const weave = Math.sin(clock * 1.3);
      a.go(d * 1.5, clock, { x: 0.3 + 0.22 * weave, z: 0.9 + 0.35 * Math.sin(clock * 0.9), look: weave > 0.4 ? look : -0.4, lean: 0.35, held: [null, [0.42, 1.0, 0.2]] });
      b.go(d * 1.7, clock, { x: -0.3 + 0.18 * Math.sin(clock * 1.3 + 1.4), z: 0.55 + 0.3 * Math.sin(clock * 0.9 + 0.9), look: weave < 0 ? 0.6 : look, lean: 0.4, n: 1.2, held: [[-0.42, 0.9, 0.3], [0.42, 0.9, 0.3]] });
      balloon.position.set(a.position.x + 0.3, 1.66 + 0.05 * Math.sin(clock * 1.7), a.position.z - 0.1);
      balloon.rotation.z = 0.1 * Math.sin(clock * 1.2);
      p.go(d, clock, { z: -0.75, look: look * 0.5, down: 0.25, lean: 0.2, n: 0.6, held: [null, [0.28, 0.66, 0.36]] });
    }];
  },
  /** Visiting hours. */
  visitor(fig, one) {
    const p = fig({ tone: '#a7b4ea', hair: HAIR.grey });
    p.add(bunch(one));
    return [[p], ({ d, clock, look }) => p.go(d, clock, { look, down: 0.05, held: [null, [0.28, 0.66, 0.36]] })];
  },
};
function line(points, color) {
  const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => v3(...p))), 20, 0.014, 6), clay(color));
  o.geometry.userData.asIs = true;
  return o;
}
function bunch(one) {
  const tones = [INK.mint, '#ffffff', '#8ea0ee', '#c8d3fb', '#ffffff', INK.mint];
  const g = one(
    put(mesh(new THREE.ConeGeometry(0.13, 0.32, 18), clay('#eef3fd')), 0, 0, 0, Math.PI),
    ...tones.map((c, i) => put(ball(i ? 0.065 : 0.075, clay(c)), i ? 0.1 * Math.cos(i * 1.257) : 0, 0.2 + (i ? 0 : 0.05), i ? 0.1 * Math.sin(i * 1.257) : 0)),
  );
  return put(g, 0.26, 0.74, 0.46, 0.35, 0, -0.1);
}

export const KINDS = {
  doctor: { pace: 1.15, long: 0.4 },
  duo: { pace: 0.8, long: 0.5 },
  bed: { pace: 0.85, long: 1.9 },
  wheelchair: { pace: 0.75, long: 1.1 },
  drip: { pace: 0.4, long: 0.6 },
  rollator: { pace: 0.3, long: 0.8 },
  janitor: { pace: 0, long: 1.1 },
  kids: { pace: 1.0, long: 1.4 },
  visitor: { pace: 0.7, long: 0.4 },
};

export function passer(kind, stuff, { shade = false } = {}) {
  const g = new THREE.Group();
  const one = (...parts) => {
    const m = bake(together(...parts));
    m.material = stuff;
    return m;
  };
  const [parts, act] = MADE[kind]((how) => figure(stuff, how), one);
  g.add(...parts);
  g.act = act;
  if (shade) {
    g.traverse((o) => (o.castShadow = o.receiveShadow = false));
    const dark = new THREE.MeshBasicMaterial({ color: '#7f93c9', transparent: true, opacity: 0.28, depthWrite: false });
    const { long } = KINDS[kind];
    const o = mesh(new THREE.CircleGeometry(1, 32), dark, { cast: false, take: false });
    o.rotation.x = -Math.PI / 2;
    o.position.set(0, 0.012, long > 0.6 ? -0.2 : 0);
    o.scale.set(long > 1.5 ? 0.62 : long > 0.45 ? 0.75 : 0.42, Math.max(long, 0.42), 1);
    g.add(o);
  }
  return g;
}
