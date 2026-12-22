/**
 * What changed: "What changed because of it?"
 *
 * JOURNEY. What they said rises from the seats, strand by strand, winds
 * into one and goes into the recording. It lights up. And then the thread
 * does what it never did before: it comes out of the front, over the
 * edge, down to the floor, into the world.
 *
 * Leiden         It runs through three things and each of them changes: the
 *                gloves move away from the water, three shapes of a word
 *                become one, all hands halt for one breath. After each a new
 *                recording comes and closes round it: seen. Then they go
 *                back into the big one, and it goes round again.
 * Vienna         Two recordings that see each other, five threads between
 *                them (five sessions). Over them come, one after another:
 *                detectors that light up with the breath, the fan that finds
 *                the tip of a line, a sheet that opens in the right order.
 * Philadelphia   Not said. The thread comes out, lies on the floor and ends
 * Melbourne      there, open, its end breathing.
 *
 * The loops run on `t`, not on `since`: a unit that is on its way out does
 * not know when it came, and would jump. So every moment of a loop has to
 * be a right picture to come in on.
 */
import * as THREE from 'three';
import { INK, ROLE, ball, breath, clamp, clay, ease, glow, grow, hand, hoop, infant, mesh, mix, motes, person, pill, rim, rnd, seg, slab, span, thread, v3, veil, wave } from '../kit.js';
import { bake, reach, recording, together } from './changed-bits.js';

const JOURNEY = 5.2;
const COMES = JOURNEY * 0.6; // when `since` starts to run on arrival
const N = 30; // points of the thread

// ── where everything stands, per unit ────────────────────────────────
const HERO = [
  { x: 0, y: 2.72, z: -0.9, ry: 0, s: 0.72 },
  { x: 2.2, y: 1.5, z: 0, ry: -0.72, s: 0.74 },
  { x: 0.1, y: 1.72, z: -0.9, ry: 0.14, s: 0.94 },
  { x: -0.85, y: 1.72, z: -0.9, ry: 0.5, s: 0.94 },
];
const CAM = [
  { x: 0, y: 3.2, z: 12.6, tx: 0, ty: 1.56, tz: 0 },
  { x: 0, y: 2.7, z: 12.7, tx: 0, ty: 1.46, tz: 0 },
  { x: -1.4, y: 3.6, z: 12.6, tx: 0, ty: 1.05, tz: 0.4 },
  { x: 1.8, y: 3.4, z: 12.6, tx: 0.1, ty: 1.05, tz: 0.4 },
];
const START = { x: 0, y: 1.95, z: 0, ry: 0, s: 1.4 };

const AT = [-2.12, 0, 2.12]; // Leiden's three
const DEEP = 0.85; // and how far to the front they stand
const UP = 0.1; // they stand a little off the floor: the new recording closes round them
const FRAME = { w: 1.86, h: 1.42, d: 0.95 };

/** A point in the box of unit `u`, in the world. */
const inBox = (u, x, y, z) => {
  const h = HERO[u];
  return v3(x, y, z).multiplyScalar(h.s).applyAxisAngle(v3(0, 1, 0), h.ry).add(v3(h.x, h.y, h.z));
};
/** From the work in the box, over its edge and out. */
const outOf = (u, side = 0) => [inBox(u, 0.568, -0.02, 0.16), inBox(u, 0.49 + side * 0.12, -0.42, 0.42), inBox(u, 0.33 + side * 0.4, -0.75, 0.72), inBox(u, 0.15 + side * 0.72, -1.0, 0.96)];
const even = (points) => new THREE.CatmullRomCurve3(points, false, 'centripetal').getSpacedPoints(N - 1);

const THREADS = [
  even([
    ...outOf(0, -0.8), v3(-1.75, 1.78, 0.55), v3(-2.8, 1.52, 1.15), v3(-3.12, 0.85, 1.6), v3(-2.75, 0.36, 1.6),
    v3(AT[0], 0.3, 1.25), v3(-1.25, 0.24, 1.62), v3(-0.9, 0.24, 1.62), v3(AT[1], 0.3, 1.25), v3(0.9, 0.24, 1.62), v3(1.25, 0.24, 1.62), v3(AT[2], 0.3, 1.25), v3(2.95, 0.26, 1.7),
  ]),
  even([inBox(1, 0.568, -0.02, 0.16), inBox(1, 0.3, -0.35, 0.45), inBox(1, 0, -0.55, 0.85), v3(0.75, 0.62, 0.85), v3(0, 0.5, 0.95), v3(-0.75, 0.62, 0.85), inBox(1, 0, -0.55, 0.85).multiply(v3(-1, 1, 1)), inBox(1, 0.1, -0.35, 0.4).multiply(v3(-1, 1, 1)), inBox(1, -0.2, 0, 0.05).multiply(v3(-1, 1, 1))]),
  even([...outOf(2, -0.1), v3(0.02, 0.36, 0.45), v3(-0.4, 0.06, 0.95), v3(-1.5, 0.05, 1.15), v3(-2.45, 0.05, 1.7), v3(-1.95, 0.05, 2.5), v3(-0.5, 0.05, 2.45), v3(0.8, 0.05, 1.9), v3(1.8, 0.06, 1.75), v3(2.4, 0.2, 1.8), v3(2.6, 0.52, 1.75), v3(2.4, 0.82, 1.65)]),
  even([...outOf(3, 0.2), v3(-0.12, 0.34, 0.5), v3(0.12, 0.05, 1.05), v3(0.95, 0.05, 1.8), v3(1.95, 0.05, 1.8), v3(2.65, 0.07, 1.3), v3(2.75, 0.3, 0.75), v3(2.4, 0.68, 0.5), v3(1.9, 0.86, 0.55), v3(1.58, 0.72, 0.7)]),
];
/** The first way out: over the edge of the great screen, down and towards us. */
const FIRST = even([v3(0.795, 1.92, 0.22), v3(0.66, 1.3, 0.55), v3(0.42, 0.88, 0.95), v3(0.26, 0.64, 1.25), v3(0.02, 0.2, 1.6), v3(-0.7, 0.05, 1.95), v3(-1.7, 0.05, 2.1), v3(-2.1, 0.05, 2.7), v3(-1.0, 0.05, 3.05), v3(0.6, 0.05, 2.8), v3(1.7, 0.06, 2.6)]);
/** How far along unit `u`'s thread the point nearest to `x`, `z` is. */
const along = (u, x, z, from = 0) => {
  let best = 1e9;
  let at = 0;
  THREADS[u].forEach((p, i) => {
    const d = Math.hypot(p.x - x, p.z - z);
    if (i >= from && d < best) [best, at] = [d, i];
  });
  return at / (N - 1);
};

// ── Leiden: gloves, words, a time-out ────────────────────────────────
const EVERY = 3.7;
const LEIDEN = 15.4; // seconds in its round
const lift = (v, i) => seg(v, 13 + i * 0.12, 14.1 + i * 0.12); // the recordings go back into the big one

function gloves() {
  const g = new THREE.Group();
  const bowl = mesh(new THREE.LatheGeometry(new THREE.SplineCurve([[0, 0.4], [0.2, 0.42], [0.33, 0.52], [0.36, 0.62], [0.33, 0.625], [0.27, 0.54], [0.14, 0.48], [0, 0.47]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(40), 40), clay('#ffffff'));
  const foot = mesh(new THREE.CylinderGeometry(0.09, 0.17, 0.42, 28), clay(INK.sky));
  foot.position.y = 0.21;
  const pipe = pill(0.034, 0.52, clay(INK.slate));
  pipe.position.set(0, 0.72, -0.34);
  const bend = mesh(new THREE.TorusGeometry(0.13, 0.034, 12, 24, Math.PI), clay(INK.slate));
  bend.rotation.y = Math.PI / 2;
  bend.position.set(0, 0.98, -0.21);
  const basin = bake(together(bowl, foot, pipe, bend));
  basin.position.x = -0.48;
  const shelf = slab(0.96, 0.42, 0.06, clay(INK.sky), { r: 0.1 });
  shelf.rotation.x = -Math.PI / 2;
  shelf.position.set(0.32, 0.38, -0.02);
  const legs = [0.1, 0.66].map((x) => {
    const leg = pill(0.028, 0.3, clay(INK.sky));
    leg.position.set(x, 0.18, -0.02);
    return leg;
  });
  const table = bake(together(shelf, ...legs));
  const pack = slab(0.42, 0.3, 0.3, clay(INK.teal), { r: 0.07 });
  pack.position.y = 0.15;
  const slot = slab(0.26, 0.12, 0.02, clay('#ffffff'), { r: 0.055 });
  slot.rotation.x = -Math.PI / 2;
  slot.position.y = 0.302;
  const glove = hand({ side: 1, cuff: INK.porcelain, size: 0.5 }).pose({ curl: 0.12, spread: 0.75, pinch: 0 });
  glove.parts.sleeve.visible = false;
  glove.remove(glove.parts.sleeve);
  glove.rotation.x = Math.PI / 2;
  glove.position.y = 0.36;
  const box = bake(together(pack, slot, glove));
  g.add(basin, table, box);
  const drops = motes(22, INK.iris, 0.032);
  g.add(drops);
  g.draw = (v, clock) => {
    const k = seg(v, 1.0, 2.5);
    box.position.set(mix(0.06, 0.57, k), 0.41 + 0.02 * Math.sin(Math.PI * k), -0.02);
    box.rotation.z = -0.07 * Math.sin(Math.PI * k) - 0.03 * (1 - k) * Math.sin(clock * 2.6);
    drops.set((i, p) => {
      const c = (((clock / 1.7 + (i < 4 ? i / 4 : (i % 2) / 4 + 0.13 + (i % 3) * 0.02)) % 1) + 1) % 1;
      if (i < 4) {
        // From the tap into the bowl.
        p.set(-0.48, mix(0.94, 0.54, ease.in(clamp(c * 2.2))), -0.08);
        return c < 0.45 ? Math.min(1, c * 12) : 0;
      }
      // And over the edge, to where the box was (or still is).
      const a = clamp(c * 1.5);
      p.set(mix(-0.4, 0.02 + rnd(i) * 0.2, a), 0.54 + 0.34 * Math.sin(Math.PI * a) - 0.12 * a, -0.08 + (rnd(i + 7) - 0.5) * 0.36 * a + 0.05);
      return a < 1 ? Math.sin(Math.PI * clamp(a * 1.05)) * (0.6 + 0.5 * rnd(i + 2)) : 0;
    });
  };
  return g;
}

/** A ball that can also be something else: the same facets, pushed out to another shape. */
function shape(tone, to) {
  const geo = new THREE.SphereGeometry(0.155, 36, 26);
  const [pos, nor] = [geo.attributes.position.clone(), geo.attributes.normal.clone()];
  const p = v3();
  for (let i = 0; i < pos.count; i += 1) {
    p.fromBufferAttribute(geo.attributes.normal, i);
    const { at, n } = to(p);
    pos.setXYZ(i, at.x * 0.155, at.y * 0.155, at.z * 0.155);
    nor.setXYZ(i, n.x, n.y, n.z);
  }
  geo.morphAttributes.position = [pos];
  geo.morphAttributes.normal = [nor];
  const m = mesh(geo, clay(tone));
  m.updateMorphTargets();
  return m;
}
const sup = (e, size) => (p) => {
  const pow = (x) => Math.abs(x) ** e;
  const r = (pow(p.x) + pow(p.y) + pow(p.z)) ** (-1 / e) * size;
  const d = (x) => Math.sign(x) * Math.abs(x) ** (e - 1);
  return { at: p.clone().multiplyScalar(r), n: v3(d(p.x), d(p.y), d(p.z)).normalize() };
};
const tall = (p) => ({ at: v3(p.x * 0.5, p.y * 1.45, p.z * 0.5), n: v3(p.x / 0.5, p.y / 1.45, p.z / 0.5).normalize() });

function words() {
  const g = new THREE.Group();
  const one = new THREE.Color(INK.mint);
  const all = [
    { x: -0.56, z: 0.05, tone: ROLE.doctor, to: sup(7, 0.86) },
    { x: 0, z: -0.12, tone: ROLE.nurse, to: tall },
    { x: 0.56, z: 0.05, tone: ROLE.other, to: sup(1.12, 1.3) },
  ].map(({ x, z, tone, to }) => {
    const who = bake(person({ tone, size: 0.52 }));
    who.position.set(x, 0, z);
    who.rotation.y = -x * 0.7;
    const said = shape(tone, to);
    g.add(who, said);
    return { who, said, x, z, tone: new THREE.Color(tone) };
  });
  g.draw = (v, clock) => {
    all.forEach(({ who, said, x, z, tone }, i) => {
      const a = v - EVERY;
      // First they lean to each other; then the first becomes it, and the next, and the last.
      const k = seg(a, 1.0 + i * 0.3, 1.9 + i * 0.3, ease.sine);
      const same = seg(a, 1.6, 2.6);
      said.position.set(x, 0.985 + 0.035 * mix(Math.sin(clock * (1.1 + i * 0.35) + i * 2), Math.sin(clock * 1.3), same) + 0.05 * Math.sin(Math.PI * k), z + 0.02);
      said.rotation.set(0, mix(0.5 * Math.sin(clock * 0.6 + i), 0, k), i === 1 ? mix(0.5, 0, k) : 0);
      said.morphTargetInfluences[0] = 1 - k;
      said.material.color.copy(tone).lerp(one, k);
      who.rotation.x = 0.16 * span(a, 2.4 + i * 0.05, 2.65 + i * 0.05, 2.75 + i * 0.05, 3.1 + i * 0.05);
    });
  };
  return g;
}

function timeout() {
  const g = new THREE.Group();
  const bed = slab(0.98, 0.5, 0.1, clay(INK.sky), { r: 0.2, bevel: 0.035 });
  bed.rotation.x = -Math.PI / 2;
  bed.position.y = 0.06;
  const child = infant({ size: 0.62 });
  child.position.set(0, 0.1, 0);
  const calm = hoop(1, 0.034, veil(INK.teal, 0.8));
  calm.castShadow = false;
  calm.rotation.x = Math.PI / 2;
  calm.position.y = 0.42;
  const hands = [
    { side: 1, turn: 1.15, at: [0.16, 0.42, 0.1], cuff: INK.iris },
    { side: -1, turn: -1.15, at: [-0.2, 0.42, 0.08], cuff: INK.iris },
    { side: -1, turn: 1.95, at: [0.12, 0.44, -0.12], cuff: ROLE.nurse },
    { side: 1, turn: -1.95, at: [-0.16, 0.44, -0.12], cuff: ROLE.nurse },
  ].map(({ side, turn, at, cuff }) => {
    const h = bake(hand({ side, cuff }).pose({ curl: 0.55, spread: 0.2, pinch: 0.5 }), (o) => o.pose({ curl: 0.02, spread: 0.7 }));
    h.scale.setScalar(0.56);
    g.add(h);
    return { h, turn, at: v3(...at) };
  });
  g.add(bed, child, calm);
  const p = v3();
  g.draw = (v, clock) => {
    const a = v - EVERY * 2;
    const halt = span(a, 0.9, 1.5, 3.0, 3.8);
    hands.forEach(({ h, turn, at }, i) => {
      const busy = 1 - halt;
      p.copy(at);
      p.x += busy * 0.09 * Math.sin(clock * (1.5 + i * 0.22) + i * 1.9) + Math.sign(at.x) * halt * 0.1;
      p.y += busy * 0.07 * Math.sin(clock * (1.9 - i * 0.17) + i) + halt * 0.24;
      p.z += busy * 0.05 * Math.cos(clock * 1.4 + i * 2.3);
      reach(h, p, turn, mix(0.55, 0.02, halt), 0, 0.36);
      h.open(halt);
    });
    child.breathe(breath(clock));
    // One breath goes round, while everything is still.
    const k = clamp((a - 1.35) / 1.8);
    calm.visible = k > 0 && k < 1;
    calm.scale.setScalar(0.2 + 0.5 * ease.sine(k));
    calm.material.opacity = 0.85 * Math.sin(Math.PI * k);
  };
  return g;
}

function leiden() {
  const g = new THREE.Group();
  const stages = [gloves(), words(), timeout()].map((what, i) => {
    const place = new THREE.Group();
    const back = slab(FRAME.w - 0.02, FRAME.h - 0.02, 0.05, clay(INK.mist), { r: 0.2 });
    back.position.z = -FRAME.d / 2 + 0.03;
    const frame = bake(together(rim(FRAME.w, FRAME.h, FRAME.d, 0.07, clay('#eef3fb'), { r: 0.2, bevel: 0.022 }), back));
    const light = ball(0.03, glow(INK.indigo, 1));
    light.position.set(FRAME.w / 2 - 0.19, FRAME.h / 2 - 0.17, FRAME.d / 2 - 0.1);
    what.position.y = -FRAME.h / 2 + UP;
    place.add(what, frame, light);
    g.add(place);
    return { place, what, frame, light, i };
  });
  const from = v3(HERO[0].x, HERO[0].y, HERO[0].z + 0.3);
  /** `k` how far it is there, `u` seconds in its round, `clock` for the rest. */
  g.draw = (k, u, clock) => {
    g.visible = k > 0.002;
    if (!g.visible) return;
    const v = u % LEIDEN;
    stages.forEach(({ place, what, frame, light, i }) => {
      const seen = seg(v, i * EVERY + 2.7, i * EVERY + 4.1, ease.sine);
      const home = lift(v, i);
      const again = v > 14.45 ? seg(v, 14.5 + i * 0.1, 15.2 + i * 0.1) : v < 14.4 ? 1 : 0;
      const y = FRAME.h / 2 + 0.02;
      // It goes back up with what it has seen, into the big one.
      place.position.set(mix(AT[i], from.x, home), mix(y, from.y, ease.out(home)), mix(DEEP, from.z, home));
      place.rotation.y = -AT[i] * 0.055 * (1 - home);
      const size = home > 0 && v < 14.45 ? 1 - home : again;
      grow(place, size * k * (k < 1 ? seg(k, i * 0.12, 0.76 + i * 0.12) : 1));
      if (v > 14.45) place.position.set(AT[i], y * again, DEEP), (place.rotation.y = -AT[i] * 0.055);
      what.draw(v > 14.45 ? 0 : v, clock);
      // The new recording comes from the big one, down behind it, and closes round it from the back.
      const [down, round] = [seg(seen, 0, 0.66, ease.sine), seg(seen, 0.5, 1, ease.sine)];
      const there = v < 14.45 ? 1 : 0;
      grow(frame, seen > 0 ? there * mix(0.12, 1, ease.out(down)) : 0);
      frame.position.set((from.x - AT[i]) * (1 - down), (from.y - y) * (1 - ease.sine(down)), mix(from.z - 0.2 - DEEP, -1.15, down) + 1.15 * round);
      grow(light, there * seg(seen, 0.92, 1) * (0.8 + 0.2 * wave(clock, 1.6)));
      light.material.emissiveIntensity = 1;
    });
  };
  return g;
}

// ── Vienna: what it saw in Leiden ────────────────────────────────────
const VIENNA = 13.5;
const TURN = VIENNA / 3;

function detectors() {
  const g = new THREE.Group();
  const lamp = glow(INK.mint, 0.5);
  const all = [0, -1, 1].map((n) => {
    const one = new THREE.Group();
    const body = slab(0.5, 0.46, 0.2, clay('#ffffff'), { r: 0.17, bevel: 0.05 });
    const neck = mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.16, 24), clay(INK.sky));
    neck.position.y = -0.29;
    // A soft tube of rings under it, that the breath comes through.
    const tube = [0, 1, 2, 3, 4].map((j) => {
      const r = mesh(new THREE.TorusGeometry(0.062, 0.03, 12, 26), clay(j % 2 ? INK.porcelain : INK.sky));
      r.rotation.set(Math.PI / 2, -j * 0.13, 0);
      r.position.set(j * j * 0.014, -0.38 - j * 0.052, 0);
      return r;
    });
    const spout = mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.16, 24), clay(INK.sky));
    spout.position.set(0.15, 0.27, 0);
    spout.rotation.z = -0.5;
    const ring = hoop(0.16, 0.02, clay(INK.sky));
    ring.position.z = 0.1;
    const window = mesh(new THREE.SphereGeometry(0.15, 32, 16), lamp);
    window.scale.z = 0.24;
    window.position.z = 0.08;
    one.add(bake(together(body, neck, ...tube, spout, ring)), window);
    g.add(one);
    return { one, n };
  });
  const pale = new THREE.Color(INK.mist);
  const lit = new THREE.Color(INK.mint);
  g.draw = (a, clock) => {
    const b = breath(clock);
    lamp.color.copy(pale).lerp(lit, b);
    lamp.emissive.copy(lit);
    lamp.emissiveIntensity = 0.1 + 0.6 * b;
    // One, and then more.
    const more = seg(a, 1.5, 2.5) * (1 - seg(a, 3.3, 4.0));
    all.forEach(({ one, n }) => {
      one.position.set(n * 0.52 * more, 0.16 - Math.abs(n) * 0.05 * more, -Math.abs(n) * 0.1);
      grow(one, n ? 0.86 * seg(more, 0, 0.5) : 1);
    });
  };
  return g;
}

function ultrasound() {
  const g = new THREE.Group();
  const probe = bake(
    (() => {
      const head = slab(0.4, 0.2, 0.2, clay(INK.porcelain), { r: 0.09, bevel: 0.05 });
      const grip = slab(0.24, 0.42, 0.18, clay('#ffffff'), { r: 0.1, bevel: 0.05 });
      grip.position.y = 0.26;
      const foot = slab(0.34, 0.05, 0.13, clay(INK.slate), { r: 0.02 });
      foot.position.y = -0.1;
      return together(head, grip, foot);
    })()
  );
  const swing = new THREE.Group();
  const span0 = 0.62;
  const fanMat = veil(INK.mint, 0.42);
  fanMat.side = THREE.DoubleSide;
  const fan = mesh(new THREE.RingGeometry(0.16, 1.0, 48, 1, -Math.PI / 2 - span0 / 2, span0), fanMat, { cast: false, take: false });
  fan.position.y = 0.06;
  const marks = veil('#ffffff', 0.75);
  const bars = [0.42, 0.62, 0.82, 0.98].map((r) => {
    const m = mesh(new THREE.TorusGeometry(r, 0.007, 6, 30, span0), marks, { cast: false, take: false });
    m.rotation.z = -Math.PI / 2 - span0 / 2;
    m.position.set(0, 0.06, 0.004);
    return m;
  });
  swing.add(probe, fan, ...bars);
  swing.position.y = 0.5;
  // Through what you cannot see through, runs a line; where does it end?
  const limb = pill(0.24, 0.86, veil(INK.sky, 0.36));
  limb.castShadow = false;
  limb.rotation.z = Math.PI / 2;
  limb.position.y = -0.2;
  const way = new THREE.CatmullRomCurve3([v3(0.6, 0.26, 0.2), v3(0.54, 0.02, 0.14), v3(0.4, -0.2, 0.02), v3(0.2, -0.25, 0), v3(-0.14, -0.16, 0)]);
  const line = mesh(new THREE.TubeGeometry(way, 40, 0.02, 10), clay(INK.slate));
  const tip = ball(0.05, glow(INK.mint, 0.2));
  tip.position.copy(way.getPoint(1));
  const found = hoop(0.13, 0.013, veil(INK.teal, 0.95));
  found.castShadow = false;
  found.position.copy(tip.position).setZ(0.05);
  g.add(swing, line, tip, limb, found);
  const aim = Math.atan2(tip.position.x, 0.56 - tip.position.y); // the swing that points at it
  g.draw = (a) => {
    // It looks one way, the other, and there it is.
    const look = mix(mix(0.42, -0.72, seg(a, 0.9, 1.75, ease.sine)), aim, seg(a, 1.85, 2.5, ease.sine));
    swing.rotation.z = look;
    const k = seg(a, 2.35, 2.75);
    tip.scale.setScalar(1 + 0.5 * k);
    tip.material.emissiveIntensity = 0.15 + 0.85 * k;
    found.visible = k > 0.01;
    found.scale.setScalar(mix(1.9, 1, k));
    found.material.opacity = 0.95 * k;
  };
  return g;
}

function drape() {
  const g = new THREE.Group();
  const [w, h, d] = [0.56, 0.4, 0.03];
  const cloth = clay('#a9c3ea');
  const inside = clay(INK.porcelain);
  const quarter = (y) => {
    const q = new THREE.Group();
    const a = slab(w - 0.002, h - 0.002, d, cloth, { r: 0.016, bevel: 0.006 });
    const b = slab(w - 0.04, h - 0.04, 0.004, inside, { r: 0.03, bevel: 0.001 });
    b.position.z = -d / 2 - 0.003;
    q.add(a, b);
    q.position.set(w / 2, y, 0);
    return q;
  };
  const half = () => {
    const s = new THREE.Group();
    const low = new THREE.Group();
    low.position.z = 0.02;
    const q = quarter(-h / 2);
    q.position.z = -0.02;
    low.add(q);
    s.add(quarter(h / 2), low);
    return { s, low };
  };
  const [left, right] = [half(), half()];
  left.s.position.x = -w;
  const hinge = new THREE.Group();
  right.s.position.z = -0.05;
  hinge.position.z = 0.05;
  hinge.add(right.s);
  const sheet = new THREE.Group();
  sheet.add(left.s, hinge);
  // The opening in the middle, for the hands.
  const gap = new THREE.Group();
  const hole = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.012, 40), clay('#ffffff'));
  hole.rotation.x = Math.PI / 2;
  gap.add(hole, hoop(0.17, 0.022, clay(INK.teal)));
  gap.position.z = d / 2 + 0.006;
  sheet.add(gap);
  sheet.position.y = 0.12;
  g.add(sheet);
  const steps = [0, 1, 2].map((i) => {
    const m = ball(0.055, glow(INK.mint, 0));
    m.position.set((i - 1) * 0.24, -0.5, 0.1);
    g.add(m);
    return m;
  });
  const [pale, lit] = [new THREE.Color(INK.sky), new THREE.Color(INK.mint)];
  g.draw = (a) => {
    // Side, down, opening: always in that order; and folded again to travel.
    const shut = seg(a, 3.25, 3.95);
    const k = [seg(a, 0.95, 1.55), seg(a, 1.6, 2.2), seg(a, 2.25, 2.7)].map((x) => x * (1 - shut));
    hinge.rotation.y = -Math.PI * (1 - k[0]);
    left.low.rotation.x = right.low.rotation.x = -Math.PI * 0.995 * (1 - k[1]);
    sheet.position.x = (w / 2) * (1 - k[0]);
    sheet.position.y = mix(0.12 - h / 2, 0.12, k[1]);
    grow(gap, k[2]);
    steps.forEach((m, i) => {
      m.material.color.copy(pale).lerp(lit, k[i]);
      m.material.emissive.copy(lit);
      m.material.emissiveIntensity = 0.75 * k[i];
      grow(m, seg(a, 0.6 + i * 0.1, 1.0 + i * 0.1) * (1 - seg(a, 3.3, 3.8)) * (1 + 0.25 * k[i]));
    });
    sheet.rotation.x = -0.12 - 0.42 * k[2]; // and it lies down
  };
  return g;
}

function vienna() {
  const g = new THREE.Group();
  const theirs = recording({ cuff: '#74bcc6' });
  g.add(theirs);
  const things = [detectors(), ultrasound(), drape()];
  g.add(...things);
  const mirror = v3(-1, 1, 1);
  // Five sessions: the thread itself, and four more beside it.
  const ties = [[-0.35, 2.0, 0.1], [0.05, 2.32, -0.15], [0.35, 2.64, -0.4], [0.6, 2.96, -0.65]].map(([y, high, z], i) => {
    const tie = thread({ r: 0.013, from: INK.mint, to: INK.iris, steps: 90 });
    const a = inBox(1, 0.1, y - 0.1, 0.0);
    const b = inBox(1, 0, y, 0.8);
    tie.run([a.clone().multiply(mirror), b.clone().multiply(mirror), v3(-0.62, mix(b.y, high, 0.82), z), v3(0, high, z), v3(0.62, mix(b.y, high, 0.82), z), b, a]);
    g.add(tie);
    return { tie, i };
  });
  const [A, B, C] = [inBox(1, 0, 0, 1.0).multiply(mirror), v3(0, 1.3, 1.1), inBox(1, 0, 0, 1.0)];
  g.draw = (k, u, clock) => {
    g.visible = k > 0.002;
    if (!g.visible) return;
    const h = HERO[1];
    theirs.position.set(-h.x, h.y, h.z);
    theirs.rotation.y = -h.ry;
    grow(theirs, h.s * seg(k, 0, 0.8, ease.out));
    if (theirs.visible) theirs.draw(clock + 2.1);
    ties.forEach(({ tie, i }) => {
      const on = seg(k, 0.35 + i * 0.1, 0.7 + i * 0.1);
      tie.show(0, on, 0.62 + 0.25 * wave(clock, 7, i / 5), 0.02);
    });
    const v = u % VIENNA;
    things.forEach((it, i) => {
      const a = v - i * TURN;
      it.visible = a > 0.05 && a < TURN + 0.4 && k > 0.3;
      if (!it.visible) return;
      const [come, go] = [seg(a, 0.1, 1.2, ease.sine), seg(a, 3.7, TURN + 0.1, ease.sine)];
      it.position.lerpVectors(A, B, come);
      if (go > 0) it.position.lerpVectors(B, C, go);
      it.position.y += 0.22 * Math.sin(Math.PI * (go > 0 ? go : come)) + 0.015 * Math.sin(clock * 1.2);
      it.rotation.y = 0.5 * (1 - come) - 0.5 * go;
      it.scale.setScalar(Math.max(0.001, seg(k, 0.5, 1) * mix(0.02, 1.2, Math.min(ease.sine(come), 1 - go))));
      it.draw(a, clock);
    });
  };
  return g;
}

// ── together ─────────────────────────────────────────────────────────
export default function changed() {
  const group = new THREE.Group();
  const places = [leiden(), vienna()];
  group.add(...places);

  // What they said: from seven seats, winding into one, into the box.
  const SEATS = [-2.9, 2.2, -1.1, 3.0, 0.4, -2.0, 1.3];
  const said = SEATS.map((x, i) => {
    const line = thread({ r: 0.022, from: i % 2 ? INK.teal : INK.indigo, to: INK.mint, steps: 110 });
    const z = [1.7, 2.9, 3.0, 1.5, 2.0, 2.6, 1.4][i];
    const points = [v3(x, 1.0, z), v3(x, 1.3, z), v3(x * 0.8, 1.68, mix(z, 2.2, 0.5))];
    for (let j = 0; j <= 9; j += 1) {
      const k = j / 9;
      const w = x > 0 ? -0.1 + k * 6.6 : Math.PI + 0.1 - k * 6.6; // two ways round: they braid
      const r = mix(Math.min(0.95, 0.25 + Math.abs(x) * 0.36), 0.05, ease.sine(k));
      points.push(v3(Math.cos(w) * r, 1.98 + Math.sin(w) * r * 0.75 - k * 0.12, mix(2.3, 0.15, k)));
    }
    line.run(points);
    group.add(line);
    return line;
  });

  const line = thread({ r: 0.034, steps: 240 });
  const now = Array.from({ length: N }, () => v3());
  const head = ball(0.075, glow(INK.mint, 0.8));
  head.castShadow = false;
  const feel = hoop(1, 0.014, veil(INK.teal, 0.8));
  feel.castShadow = false;
  feel.rotation.x = Math.PI / 2;
  group.add(line, head, feel);

  const stops = AT.map((x, i) => along(0, x, 1.25, 9 + i));
  const edge = THREADS.map((_, u) => (u === 0 ? along(0, -3.12, 1.6) : 0.4));

  /** How far Leiden's thread has come, `u` seconds in its round. */
  const reached = (u) => {
    const v = u % LEIDEN;
    let b = edge[0];
    stops.forEach((s, i) => {
      b = mix(b, s, seg(v, i * EVERY + 0.05, i * EVERY + 1.15, ease.sine));
    });
    b = mix(b, 1, seg(v, 11.2, 12.4, ease.sine));
    return mix(b, edge[0], seg(v, 13.1, 14.9, ease.sine));
  };

  return {
    group,
    journey: JOURNEY,
    still: 11,
    turn: 1.75,
    update({ t, entered, unit, prev, since, out, clock, hero, cam }) {
      // Back from the other side it is there at once; it then comes up softly.
      const enter = t - entered > 0.01 ? seg(entered, 0.1, 1.4) : 1;
      const turn = prev === null ? 1 : seg(since, 0, 1.6);
      const W = HERO.map((_, u) => (u === unit ? turn : 0) + (u === prev ? 1 - turn : 0));
      const first = seg(t - COMES, 0.5, 1.7) * enter * (1 - clamp(out / 0.95));
      const here = (u) => (u === unit ? (prev === null ? 1 : seg(since, 0.65, 1.75)) : u === prev ? 1 - seg(since, 0, 0.8) : 0) * first;
      const u = Math.max(t - JOURNEY, 0);

      // The hero: a screen, that becomes a recording again.
      const g = seg(t, 2.9, 4.8);
      const of = (list, f) => list.reduce((sum, h, i) => sum + h[f] * W[i], 0);
      for (const f of ['x', 'y', 'z', 'ry', 's']) hero[f] = mix(START[f], of(HERO, f), g);
      const full = span(t, 1.0, 2.1, 2.6, 4.2);
      hero.s *= 1 + 0.03 * full;
      hero.light = 0.5 + 0.9 * full;
      hero.glass = 1 - seg(t, 0.2, 1.4);
      for (const f of ['x', 'y', 'z', 'tx', 'ty', 'tz']) cam[f] = mix(cam[f], of(CAM, f), g);
      // In Leiden the picture goes a little along with what happens.
      const v = u % LEIDEN;
      const side = W[0] * g * (-0.3 * seg(v, 0, 1.2) + 0.3 * seg(v, EVERY, EVERY + 1.4) + 0.3 * seg(v, EVERY * 2, EVERY * 2 + 1.4) - 0.3 * seg(v, 11.4, 13));
      cam.x += side * 1.5;
      cam.tx += side;

      said.forEach((s, i) => {
        const a = 0.02 + i * 0.08;
        s.show(seg(t, a + 0.8, a + 2.1, ease.sine) * 1.02, seg(t, a, a + 1.7, ease.sine), t < 3.2 ? 1 - out : 0, 0.18);
      });

      // The thread: out, over the edge, down, and on.
      const open = W[2] + W[3];
      now.forEach((p, i) => {
        p.set(0, 0, 0);
        W.forEach((w, n) => w && p.addScaledVector(THREADS[n][i], w));
        p.lerpVectors(FIRST[i], p, g);
        // Its open end lifts its head and breathes.
        const k = clamp((i - (N - 6)) / 5);
        const b = breath(clock, 5);
        p.y += open * k * k * (0.12 + 0.16 * b);
        p.x += open * k * k * 0.08 * Math.sin(clock * 0.5);
      });
      line.run(now);
      const far = W[0] * reached(u) + W[1] + W[2] + W[3];
      const outward = mix(0.62, of(edge.map((e) => ({ e })), 'e'), g) * seg(t, 2.1, 3.7, ease.sine) + (far - of(edge.map((e) => ({ e })), 'e')) * seg(t, 4.4, JOURNEY + 0.8, ease.sine);
      const b = outward * enter;
      const a = out * 1.1;
      line.show(a > 0 ? a : 0, Math.min(b, 0.999), t > 2.05 ? 1 : 0, 0.05);
      const at = clamp(b) * (N - 1);
      const n = Math.min(Math.floor(at), N - 2);
      head.position.lerpVectors(now[n], now[n + 1], at - n);
      const breathing = breath(clock, 5);
      grow(head, seg(b, 0.02, 0.12) * (1 - seg(out, 0, 0.6)) * (1 - W[1] * seg(b, 0.7, 0.95)) * (1 + open * 0.35 * breathing));
      head.material.emissiveIntensity = 0.55 + 0.35 * breathing;

      // Now and then something goes out from it over the floor, and nothing answers.
      const quiet = open * seg(t, JOURNEY, JOURNEY + 0.8) * (1 - out) * seg(b, 0.9, 0.99);
      const k = ((clock % 5) / 5 + 0.6) % 1;
      const r = Math.sin(Math.PI * k) * quiet;
      feel.visible = r > 0.01;
      feel.position.set(now[N - 1].x, 0.03, now[N - 1].z);
      feel.scale.setScalar(0.12 + k * 0.75);
      feel.material.opacity = 0.6 * r;

      places[0].draw(here(0), u, clock);
      places[1].draw(here(1), u, clock);
    },
  };
}
