/**
 * passers.js — who else is about in a hospital.
 *
 * The owner, 2026-12-22: "The hospital corridors should have more NPCs:
 * doctors, janitors, patients in hospital beds being rolled around, patients
 * in wheelchairs, patients carrying their IV stands around, patients needing
 * help revalidating behind a rollator, grandkids coming to visit. It
 * shouldn't be a deserted ghost hospital."
 *
 * And then: "it's fun to see these simple characters do sophisticated pixar
 * manouvres". So no two kinds walk alike: one reads and sips, one heaves at
 * a bed, one goes a little way and has to rest, one skips on somebody's hand.
 *
 * Each is a group on the floor that goes toward +z. Where they are is up to
 * the corridor they are in (building.js, corridors.js); how they go is here,
 * from the distance they have covered, so they may walk either way and
 * nothing slips. Every figure is melted down to a body, a head and two
 * hands (`bake`), and what they push is one mesh: there can be many. What
 * swings, rolls or is set down on its own is a mesh of its own.
 *
 *   const who = passer('bed', material, { shade: true })   see `KINDS`
 *   who.act({ d, clock, look })   metres gone; seconds; which way they look, from ahead (radians)
 *           wall                  which side of them the wall is, 1 their +x … -1: who goes along with someone keeps to the open side
 *   KINDS.bed.pace                metres a second; `long`: half of its length
 */
import * as THREE from 'three';
import { HAIR, HEAD, INK, ROLE, capGeometry, clamp, clay, hair as locks, mesh, mix, person, seg, span, v3 } from './kit.js';
import { wide } from './acting.js';
import { ball, hoop, pill, plain, put, slab } from './light.js';
import { bake, together } from './scenes/changed-bits.js';

const GOWN = '#dcebf6';
const STEP = 0.52; // metres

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
    head.geometry = new THREE.SphereGeometry(HEAD.r, 36, 26);
    head.geometry.userData.asIs = true;
    head.add(locks(hair, { bun }));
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
  /**
   * One step is `step` metres. In each they come up by `lift` and stretch by
   * `give`; where a foot lands they are low and broad. `sway`: from foot to
   * foot. `held`: where their hands are when they are not free, as they
   * themselves see it; `grip`: the same, but a place of what goes along with
   * them (a rail, a handle, another hand), and there the hand stays.
   */
  g.go = (d, clock, { look = 0, down = 0.05, lean = 0.12, roll = 0, tall = 1, held = null, grip = null, n = 0, x = 0, y = 0, z = 0, turn = 0, step = STEP * size, lift = 0.045, give = 0.025, sway = 0.035, swing = 0.2 } = {}) => {
    const u = (d / step) * Math.PI + n;
    const s = Math.sin(u);
    const high = s * s;
    const long = tall * (1 + give * (2 * high - 1));
    g.position.set(x, y + high * lift * size, z);
    g.rotation.set(lean * 0.3, turn, s * sway + roll);
    g.scale.set(size * wide(long), size * long, size * wide(long));
    const k = Math.sin(clock * 1.1 + n * 2.1) * 0.014;
    const side = clamp(look, -1.25, 1.25);
    // A head comes a little after the rest of them.
    const late = -0.35 * lift * Math.cos(2 * u - 0.9);
    face.position.set(Math.sin(side) * 0.05, HEAD.y - down * 0.04 + k + late, Math.cos(side) * 0.03 + down * 0.09);
    face.rotation.set(down * 0.5, side, -0.6 * (s * sway + roll), 'YXZ');
    const [l, r] = held || [];
    left.position.set(...(l || [-0.4, 0.55 + k, 0.12 + swing * s]));
    right.position.set(...(r || [0.4, 0.55 + k, 0.12 - swing * s]));
    if (grip) {
      g.updateMatrix();
      back.copy(g.matrix).invert();
      [left, right].forEach((h, i) => grip[i] && h.position.set(...grip[i]).applyMatrix4(back));
    }
    return g;
  };
  return g;
}
const back = new THREE.Matrix4();
const up = v3(0, 1, 0);
const [aim, from] = [v3(), v3()];
const blend = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
/** A pole of its own: its foot at `a`, and through `b`. */
const pole = (o, a, b) => {
  o.position.set(...a);
  o.quaternion.setFromUnitVectors(up, aim.set(...b).sub(from.set(...a)).normalize());
};
/** Along the way `d` they come to a stop every `every` metres, and go on: how far they are now. */
const rests = (d, every) => d - (every / TAU) * Math.sin((d / every) * TAU);
/** And how much they rest, there: 1 when they stand. */
const still = (d, every) => (0.5 + 0.5 * Math.cos((d / every) * TAU)) ** 3;
const flat = -Math.PI / 2;
const wheel = (x, z, r = 0.06) => put(mesh(new THREE.CylinderGeometry(r, r, 0.05, 16), clay(INK.slate)), x, r, z, 0, 0, flat);

/** A stand on wheels. What hangs on it is `bag`: it swings, from where it hangs. */
function drip(x, z, high = 1.75) {
  const foot = mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.05, 24), clay(INK.sky));
  return [
    put(pill(0.022, high - 0.1, clay('#c5d2ea')), x, high / 2 + 0.05, z), put(foot, x, 0.06, z),
    put(pill(0.018, 0.22, clay('#c5d2ea')), x, high, z, 0, 0, flat),
  ];
}
const bag = () => [put(slab(0.2, 0.3, 0.09, clay('#ffffff'), { r: 0.06 }), 0, -0.2, 0), put(slab(0.15, 0.14, 0.1, clay(INK.mint), { r: 0.04 }), 0, -0.26, 0)];

const MADE = {
  /** On their way, reading, with a coffee that stays level whatever they do. They look up when there is something to see. */
  doctor(fig, one) {
    const p = fig({ tone: ROLE.doctor });
    const board = one(put(slab(0.3, 0.4, 0.03, clay('#ffffff'), { r: 0.04 }), 0, 0, 0), put(slab(0.12, 0.05, 0.05, clay(INK.indigo), { r: 0.02, bevel: 0.01 }), 0, 0.19, 0.01));
    const cup = one(put(mesh(new THREE.CylinderGeometry(0.062, 0.048, 0.15, 14), clay('#ffffff')), 0, 0, 0), put(mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.05, 14), clay(INK.mint)), 0, 0, 0), put(mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.025, 14), clay('#a9bbdf')), 0, 0.08, 0));
    p.add(board, cup);
    return [[p], ({ d, clock, look }) => {
      const sips = span(d % 5.2, 3.3, 3.9, 4.5, 5.0);
      const up_ = Math.max(clamp(Math.abs(look) * 4), sips);
      const s = Math.sin((d / 0.56) * Math.PI);
      const bump = 0.03 * s * s;
      const at = blend([0.4, 0.74 - bump, 0.3], [0.1, 1.13, 0.4], sips);
      p.go(d, clock, { step: 0.56, lift: 0.06, look: look * (1 - sips), down: mix(0.75, -0.02, up_) - 0.5 * sips, lean: 0.3 - 0.35 * sips, held: [[-0.24, 0.7 - bump, 0.4], [at[0] + 0.03, at[1] - 0.05, at[2] - 0.01]] });
      put(board, -0.07, 0.78 - bump, 0.42, -0.95 - 0.25 * up_);
      put(cup, at[0], at[1] + 0.05, at[2] + 0.05, -0.03 - 0.55 * sips, 0, -s * 0.035);
    }];
  },
  /** Two of them, with something to tell each other: the one tells it with both hands, and the other has to laugh. */
  duo(fig) {
    const [a, b] = [fig({ tone: ROLE.nurse }), fig({ tone: ROLE.guide })];
    return [[a, b], ({ d, clock, look }) => {
      const k = clock % 9;
      const tells = span(k, 0.3, 1.2, 4.6, 5.2);
      const large = span(k, 2.8, 3.3, 3.9, 4.5); // this large!
      const laughs = span(k, 4.4, 4.9, 6.6, 7.6);
      const shakes = laughs * Math.sin(clock * 11);
      const w = Math.sin(clock * 4.2);
      const free = [[-0.4, 0.55, 0.12], [0.4, 0.55, 0.12]];
      a.go(d, clock, {
        x: -0.37 + 0.03 * laughs, turn: 0.22 * tells, look: mix(look, 0.75, Math.max(tells, 0.7 * laughs)), n: 1, lift: 0.055, tall: 1 + 0.06 * large, lean: 0.12 - 0.3 * large, roll: 0.08 * laughs, swing: 0,
        held: [blend(blend(free[0], [-0.3, 0.8 + 0.09 * w, 0.4], tells), [-0.62, 1.1, 0.22], large), blend(blend(free[1], [0.28, 0.84 - 0.09 * w, 0.42], tells), [0.6, 1.14, 0.24], large)],
      });
      b.go(d, clock, {
        x: 0.37, z: -0.1, turn: -0.12 * tells, look: mix(look, -0.8, Math.max(tells, 0.4 * laughs)), down: 0.05 + 0.5 * laughs + 0.22 * tells * Math.max(0, Math.sin(clock * 3)), lean: 0.12 + 0.6 * laughs, n: 1.35, y: 0.012 * shakes, tall: 1 - 0.03 * laughs + 0.012 * shakes, roll: 0.05 * laughs,
        held: laughs > 0.001 ? [blend(free[0], [-0.12, 0.98, 0.4], laughs), blend(free[1], [0.2, 0.62, 0.36], laughs)] : null,
      });
    }];
  },
  /** Someone in bed, on their way to somewhere; it is heavy, and the one who pushes knows where. */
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
      put(pill(0.022, 0.62, white), 0, 0.98, -1.12, 0, 0, flat), ...[-0.3, 0.3].map((x) => put(pill(0.018, 0.08, white), x, 0.95, -1.08, 0.9)),
      ...drip(0.5, -0.9, 1.85),
    );
    const hangs = one(...bag());
    const palm = one(ball(0.075, clay('#f7f9fd')));
    const p = fig({ tone: ROLE.nurse });
    return [[things, hangs, palm, p], ({ d, clock, look }) => {
      const s = Math.sin((d / 0.46) * Math.PI);
      put(hangs, 0.6, 1.84, -0.9, 0.07 * Math.sin((d / 0.46) * TAU - 1.2), 0, 0.05 * Math.sin(clock * 1.7));
      // They wave from under the blanket at who looks at them.
      const waves = clamp(Math.abs(look) * 3 - 0.3);
      put(palm, mix(0.2, 0.34, waves) + 0.07 * waves * Math.sin(clock * 5), mix(0.97, 1.16, waves), mix(0.02, -0.3, waves));
      const eases = span(d % 6, 4.2, 4.8, 5.3, 5.8); // it rolls by itself now
      p.go(d, clock, { z: -1.64 - 0.02 * s * s, step: 0.46, lift: 0.03, give: 0.045, sway: 0.06, look: look * 0.8, down: 0.3 * (1 - eases), lean: 0.8 - 0.5 * eases, tall: 0.96 + 0.05 * eases, grip: [[-0.26, 0.99, -1.14], [0.26, 0.99, -1.14]] });
    }];
  },
  /** Taken along by someone of their own; the one who sits says where to. */
  wheelchair(fig, one) {
    const blue = clay('#8ea0ee');
    const steel = clay('#c5d2ea');
    const things = one(
      put(slab(0.56, 0.5, 0.09, blue, { r: 0.1 }), 0, 0.46, 0, flat), put(slab(0.56, 0.6, 0.08, blue, { r: 0.12 }), 0, 0.78, -0.27, -0.1),
      ...[-1, 1].flatMap((s) => [put(pill(0.022, 0.34, steel), s * 0.31, 0.68, 0.02, Math.PI / 2), wheel(s * 0.26, 0.38, 0.08), put(pill(0.02, 0.3, steel), s * 0.24, 0.98, -0.42, Math.PI / 2), put(slab(0.16, 0.22, 0.04, steel, { r: 0.04 }), s * 0.14, 0.14, 0.5, flat)]),
      put(pill(0.21, 0.16, clay('#e4ebfb')), 0, 0.5, 0.2, Math.PI / 2, 0, 0),
    );
    const spoke = (x, a) => put(mesh(new THREE.BoxGeometry(0.016, 0.58, 0.022), steel), x, 0, 0, a);
    const wheels = one(...[-0.34, 0.34].flatMap((x) => [put(hoop(0.3, 0.025, clay('#5f74cf')), x, 0, 0, 0, Math.PI / 2), ...[0, 1, 2].map((i) => spoke(x, (i * Math.PI) / 3))]));
    const sits = fig({ tone: GOWN, hair: HAIR.grey, size: 0.86 });
    const p = fig({ tone: ROLE.other, hair: HAIR.dark });
    return [[things, wheels, sits, p], ({ d, clock, look }) => {
      put(wheels, 0, 0.325, -0.08, d / 0.325);
      const points = span(d % 5, 1.2, 1.7, 2.9, 3.5); // there, on the left
      const asks = span(d % 5, 1.6, 2.2, 3.0, 3.6); // where?
      const nods = 0.2 * points * Math.sin(clock * 4);
      sits.go(0, clock, {
        y: 0.22, look: mix(look, 0.35, points), down: nods * 0.6, lean: 0.75 * points, n: 2, give: 0, lift: 0, sway: 0,
        grip: [[-0.31, 0.75, 0.12], blend([0.31, 0.75, 0.12], [0.36, 1.08 + 0.1 * nods, 0.72], points)],
      });
      // The first push of every step is the hard one; and to hear them they bend over.
      p.go(d, clock, { z: -0.92, step: 0.48, look: mix(look * 0.7, 0.3, asks), down: 0.1 + 0.55 * asks, lean: 0.4 + 0.45 * asks, roll: -0.09 * asks, give: 0.035, sway: 0.045, grip: [[-0.24, 1.0, -0.56], [0.24, 1.0, -0.56]] });
    }];
  },
  /** For a breath of air, with the stand along: it goes first, and they come after it. */
  drip(fig, one) {
    const p = fig({ tone: GOWN, hair: HAIR.fair });
    const stand = one(...drip(0, 0), put(pill(0.025, 0.02, clay(INK.slate)), 0, 0.02, 0.18), put(pill(0.025, 0.02, clay(INK.slate)), 0, 0.02, -0.18));
    const hangs = one(...bag());
    const tube = one(line([[0.1, 1.42, 0.0], [0.1, 1.0, 0.16], [-0.16, 0.76, 0.2], [-0.66, 0.68, 0.06]], INK.mint));
    stand.add(hangs, tube);
    return [[p, stand], ({ d, clock, look }) => {
      const every = 0.84;
      const u = (d / every) * TAU;
      const goes = rests(d, every) - d; // they
      const first = 0.05 * Math.sin(u); // and it, ahead of them
      const rest = still(d, every * 4);
      stand.position.set(0.45, 0, 0.42 + first);
      hangs.position.set(0.1, 1.76, 0);
      hangs.rotation.set(-0.13 * Math.cos(u - 0.9), 0, 0.03 * Math.sin(clock * 1.9));
      p.go(d + goes, clock, {
        z: goes, step: every / 2, lift: 0.025, sway: 0.05, look, down: 0.25 - 0.45 * rest, lean: 0.45 + 0.25 * Math.sin(u) - 0.4 * rest, tall: 1 - 0.015 + 0.05 * rest,
        grip: [[-0.21, 0.68, 0.48 + first], [0.45, 0.98, 0.4 + first]],
      });
      return goes;
    }];
  },
  /** Learning to walk again: it first, then they, then a rest. Someone goes beside them who does not touch: on the side where there is room, and round behind them when that is the other one. */
  rollator(fig, one) {
    const steel = clay('#8ea0ee');
    const things = one(...[-1, 1].flatMap((s) => [
      put(pill(0.022, 0.72, steel), s * 0.27, 0.45, 0.5, -0.22), put(pill(0.022, 0.72, steel), s * 0.27, 0.45, 0.36, 0.26), put(pill(0.035, 0.12, clay(INK.slate)), s * 0.27, 0.82, 0.3, Math.PI / 2),
      wheel(s * 0.27, 0.6, 0.08), wheel(s * 0.27, 0.24, 0.08),
    ]), put(slab(0.5, 0.26, 0.05, clay('#dfe7fb'), { r: 0.06 }), 0, 0.52, 0.43, flat), put(slab(0.4, 0.22, 0.16, clay('#ffffff'), { r: 0.06 }), 0, 0.4, 0.56));
    const old = fig({ tone: '#cfe6ee', hair: HAIR.grey, bun: true, size: 0.95 });
    const helps = fig({ tone: ROLE.nurse });
    return [[things, old, helps], ({ d, clock, look, wall = 1 }) => {
      const every = 0.6; // two steps; and after four of those they stand up straight, and breathe
      const u = (d / every) * TAU;
      const goes = rests(d, every) - d;
      const push = 0.05 * Math.sin(u) + 0.03;
      const rest = still(d, every * 3);
      things.position.z = push;
      old.go(d + goes, clock, {
        z: goes - 0.1, step: every / 2, lift: 0.02, sway: 0.07 * (1 - rest), give: 0.03, look: look * 0.6, down: 0.45 - 0.55 * rest, lean: 0.95 + 0.25 * Math.sin(u) - 0.8 * rest, tall: 0.95 + 0.07 * rest,
        grip: [[-0.27, 0.87, 0.3 + push], [0.27, 0.87, 0.3 + push]],
      });
      // Where they lean, there the hands go.
      const near = 0.05 * Math.sin(u / 2);
      const back = Math.sqrt(Math.max(1 - wall * wall, 0));
      const mine = Math.sin(clock * 0.5) > 0.4 ? mix(0.6 * wall, look, seg(Math.sin(clock * 0.5), 0.4, 0.7)) : 0.6 * wall;
      const reach = [blend([-0.2, 0.8 + near, 0.44], [-0.12, 0.66, 0.38], rest), blend([0.3, 0.82 + near, 0.42], [0.12, 0.68, 0.4], rest)];
      const there = blend(reach.map(([x, y, z]) => [-x, y, z]).reverse()[0], reach[0], (1 + wall) / 2);
      const other = blend(reach.map(([x, y, z]) => [-x, y, z]).reverse()[1], reach[1], (1 + wall) / 2);
      helps.go(d, clock, {
        x: -0.71 * wall, z: -0.12 - 0.72 * back, turn: 0.45 * wall, step: 0.3, lift: 0.03, sway: 0.05, look: mine * (1 - back), down: 0.25 + 0.12 * rest * Math.sin(clock * 5), lean: 0.4 - 0.4 * rest, n: 1,
        held: [there, other],
      });
    }];
  },
  /** The floor has to be clean; and where they have been, it is still wet. */
  janitor(fig, one) {
    const p = fig({ tone: '#6e80bd', hair: HAIR.fair });
    const stick = one(put(pill(0.024, 1.25, clay('#ffffff')), 0, 0.65, 0));
    const pad = one(put(slab(0.5, 0.2, 0.07, clay(INK.mint), { r: 0.06 }), 0, 0.045, 0, flat), put(pill(0.035, 0.05, clay('#ffffff')), 0, 0.1, 0));
    const wet = one(put(plain(new THREE.CircleGeometry(1, 28), clay('#b3cbee')), 0, 0, 0, flat));
    const cart = one(
      put(slab(0.5, 0.42, 0.42, clay(INK.mint), { r: 0.1 }), 0, 0.34, 0), put(slab(0.44, 0.06, 0.36, clay('#e9f7fa'), { r: 0.03 }), 0, 0.56, 0),
      ...[-0.18, 0.18].flatMap((x) => [wheel(x, -0.14), wheel(x, 0.14)]), put(pill(0.02, 0.5, clay('#c5d2ea')), 0.2, 0.75, -0.16),
    );
    const sign = one(put(slab(0.34, 0.6, 0.04, clay('#c3cdfb'), { r: 0.05 }), 0, 0.3, 0.09, -0.26), put(slab(0.34, 0.6, 0.04, clay('#c3cdfb'), { r: 0.05 }), 0, 0.3, -0.09, 0.26));
    sign.position.set(0.95, 0, 0.25);
    return [[p, stick, pad, wet, cart, sign], ({ clock, look }) => {
      const k = clock % 16;
      // Six strokes from left to right and back; then into the bucket, twice down; and a moment to look at it.
      const mops = 1 - span(k, 9.4, 9.9, 14.6, 15.4);
      const dips = span(k, 10.2, 11.2, 13.0, 13.9);
      const dunk = Math.max(span(k, 11.3, 11.6, 11.65, 12.0), span(k, 12.1, 12.4, 12.45, 12.8));
      const w = clock * 1.9;
      const s = Math.sin(w) * mops;
      const late = Math.sin(w - 0.45) * mops; // the pad comes after the stick
      const lifts = Math.max(span(k, 10.1, 10.6, 10.9, 11.3), span(k, 12.8, 13.2, 13.5, 13.95));
      const foot = blend([0.12 + 0.44 * late, 0, 0.88 + 0.07 * Math.cos(2 * w) * mops], [-0.85, 0.54 - 0.14 * dunk, -0.3], dips);
      foot[1] += 0.32 * lifts;
      const top = blend([0.12 + 0.2 * s, 1.2, 0.6], [-0.66, 1.75 - 0.14 * dunk, 0.1], dips);
      top[1] += 0.3 * lifts;
      pole(stick, foot, top);
      put(pad, ...foot, 0, -0.45 * Math.cos(w - 0.45) * mops, 0);
      put(cart, -0.85, 0, -0.35);
      const pressed = 1 - 0.1 * dunk;
      cart.scale.set(1 / Math.sqrt(pressed), pressed, 1 / Math.sqrt(pressed));
      aim.set(...top).sub(from.set(...foot)).normalize();
      const grip = (h) => [foot[0] + aim.x * h, foot[1] + aim.y * h, foot[2] + aim.z * h];
      const sees = clamp(Math.abs(look) * 4 - 0.6) * (0.5 + 0.5 * Math.sin(clock * 0.4));
      p.go(0, clock, {
        x: 0.1 * s - 0.12 * dips, turn: 0.22 * s - 0.75 * dips, look: mix(0.45 * late - 0.2 * dips, look, sees), down: 0.5 * (1 - sees), lean: 0.3 + 0.08 * Math.cos(2 * w) * mops + 0.2 * dunk, roll: -0.09 * s, tall: 1 + 0.05 * lifts - 0.1 * dunk, lift: 0, give: 0, sway: 0,
        grip: [grip(0.8 - 0.22 * dips), grip(1.12 - 0.26 * dips)],
      });
      put(wet, 0.12, 0.016, 0.88);
      const shine = seg(k, 0.6, 5) * (1 - seg(k, 14.8, 15.9));
      wet.scale.set(0.74 * Math.max(shine, 0.001), 1, 0.24 * Math.max(shine, 0.001));
    }];
  },
  /** Grandchildren. They were told not to run. The small one is held by the hand, and skips. */
  kids(fig, one) {
    const [a, b] = [fig({ tone: INK.mint, hair: HAIR.dark, size: 0.62 }), fig({ tone: '#b7b2f3', hair: HAIR.fair, bun: true, size: 0.54 })];
    const p = fig({ tone: '#e9eef8', hair: HAIR.dark });
    const balloon = one(put(ball(0.2, clay('#7f95f2')), 0, 0.82, 0), put(ball(0.035, clay('#7f95f2')), 0, 0.61, 0), put(pill(0.008, 0.6, clay('#ffffff')), 0, 0.3, 0));
    const flowers = bunch(one);
    p.add(flowers);
    return [[a, b, p, balloon], ({ d, clock, look }) => {
      // A skip: a small one and a high one, by turns.
      const skip = (u) => Math.abs(Math.sin(u)) * (0.62 + 0.38 * Math.sin(u + 0.6));
      // The big one runs ahead, turns round to see where they are, and runs on.
      const m = d % 6;
      const ahead = 0.4 * Math.sin((d / 6) * TAU);
      const turns = span(m, 2.2, 2.6, 3.6, 4.0);
      const ua = ((d + ahead) / 0.42) * Math.PI;
      const ax = 0.27 + 0.13 * Math.sin((d / 6) * TAU * 2);
      a.go(d + ahead, clock, { x: ax, y: 0.13 * Math.abs(Math.sin(ua)), z: 0.8 + ahead, turn: Math.PI * turns, look: mix(look, 0.3, turns), step: 0.42, lift: 0, give: 0.07, sway: 0.1, lean: 0.75 - 0.75 * turns, tall: 1 + 0.05 * Math.sin(ua * 2), swing: 0.3, held: [null, [0.42, 1.0, 0.16]] });
      a.updateMatrix();
      const hand = aim.set(0.42, 1.0, 0.16).applyMatrix4(a.matrix);
      // It is pulled along, and comes after.
      put(balloon, hand.x, hand.y, hand.z, -0.34 - 0.16 * Math.cos((d / 6) * TAU) + 0.07 * Math.sin(ua * 2 - 1), 0, 0.12 * Math.sin(clock * 1.2));
      const ub = (d / 0.5) * Math.PI;
      const hop = skip(ub);
      const by = 0.2 * hop;
      const bz = -0.28 + 0.07 * Math.sin(ub * 2 - 0.6);
      // One hand in the other: it goes up with each hop, and takes an arm along.
      const both = [-0.13, 0.63 + 0.55 * by, bz + 0.12];
      b.go(d, clock, { x: -0.42, y: by, z: bz, turn: 0.1, look: mix(look, 0.7, 0.5 + 0.5 * Math.sin(clock * 0.7)), down: -0.25, step: 0.5, lift: 0, give: 0, tall: 0.93 + 0.2 * hop, sway: 0.13, lean: 0.4 - 0.5 * hop, held: [[-0.5, 0.62 + 0.5 * hop, -0.1 + 0.2 * Math.sin(ub)], null], grip: [null, [both[0] - 0.03, both[1], both[2]]] });
      p.go(d, clock, { x: 0.24, z: -0.62, look: mix(look * 0.5, -0.5, 0.5 + 0.5 * Math.sin(clock * 0.45 + 1)), down: 0.35, lean: 0.2 + 0.25 * hop, roll: 0.05 * hop + 0.02, n: 0.6, held: [null, [0.28, 0.66, 0.36]], grip: [[both[0] + 0.03, both[1] + 0.02, both[2]], null] });
    }];
  },
  /** Visiting hours. Are they right for it? Is this the door? */
  visitor(fig, one) {
    const p = fig({ tone: '#a7b4ea', hair: HAIR.grey });
    const flowers = bunch(one);
    p.add(flowers);
    return [[p], ({ d, clock, look }) => {
      const every = 1.9;
      const goes = rests(d, every) - d;
      const m = ((d / every + 0.5) % 1) - 0.5; // 0 where they stand
      const smells = span(m, -0.3, -0.2, -0.13, -0.06);
      const seeks = span(m, -0.05, 0.02, 0.1, 0.18);
      const stands = still(d, every);
      const s = Math.sin(((d + goes) / 0.5) * Math.PI);
      const at = blend([0.2, 0.74 - 0.02 * s * s, 0.46], [0.05, 0.86, 0.47], smells);
      flowers.position.set(...at);
      flowers.rotation.set(0.35 - 0.45 * smells, 0.12 * s, -0.1);
      p.go(d + goes, clock, {
        z: goes, step: 0.5, lift: 0.05, sway: 0.05, look: mix(look, 0.9 * Math.sin((m + 0.05) * 27), seeks), down: 0.05 + 0.85 * smells - 0.25 * seeks, lean: 0.12 + 0.3 * smells - 0.2 * stands, tall: 1 + 0.05 * seeks,
        held: [blend([-0.4, 0.55, 0.12 + 0.2 * s], [-0.1, at[1] - 0.12, 0.42], Math.max(smells, stands)), [at[0] + 0.03, at[1] - 0.09, at[2] - 0.09]],
      });
      return goes;
    }];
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
  let shadow = null;
  /** (Who stops for a moment is a little behind where they would be: so is their shadow.) */
  g.act = (how) => {
    const behind = act(how);
    if (shadow) shadow.position.z = shadow.userData.z + (typeof behind === 'number' ? behind : 0);
  };
  if (shade) {
    g.traverse((o) => (o.castShadow = o.receiveShadow = false));
    const dark = new THREE.MeshBasicMaterial({ color: '#7f93c9', transparent: true, opacity: 0.28, depthWrite: false });
    const { long } = KINDS[kind];
    const o = mesh(new THREE.CircleGeometry(1, 32), dark, { cast: false, take: false });
    o.rotation.x = -Math.PI / 2;
    o.userData.z = long > 0.6 ? -0.2 : 0;
    o.position.set(0, 0.012, o.userData.z);
    shadow = o;
    o.scale.set(long > 1.5 ? 0.62 : long > 0.45 ? 0.75 : 0.42, Math.max(long, 0.42), 1);
    g.add(o);
  }
  return g;
}
