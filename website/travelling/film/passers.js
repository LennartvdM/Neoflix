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
 * And nobody does the same thing every so many metres (the owner: "keep doing
 * their own thing, not looping"): each kind has a few things it does under way
 * (`HABITS`), on the time that belongs to that one person (`T`), so two of a kind
 * are never up to the same, and who comes by again finds them at something else.
 *
 *   const who = passer('bed', material, { shade: true })   see `KINDS`
 *   who.act({ d, clock, look })   metres gone; seconds; which way they look, from ahead (radians)
 *           wall                  which side of them the wall is, 1 their +x … -1: who goes along with someone keeps to the open side
 *   KINDS.bed.pace                metres a second; `long`: half of its length; `takes`: half of the floor they need with all they do, across and along
 */
import * as THREE from 'three';
import { HAIR, HEAD, INK, LARGE, PALM, ROLE, beside, capGeometry, clamp, clay, hair as locks, mesh, mix, onBody, person, rnd, seg, span, stands, v3 } from './kit.js';
import { tieOf } from './ties.js';
import { wide } from './acting.js';
import { improv, settles, whole } from './improv.js';
import { ball, copies, hoop, pill, plain, put, slab } from './light.js';
import { ON, lined } from './outline.js';
import { bake, together } from './scenes/changed-bits.js';

const GOWN = '#dcebf6';
const STEP = 0.52; // metres

const TAU = Math.PI * 2;

/**
 * What each kind is melted down to, in the order it is made: the second janitor is the same janitor. (Every kind is there
 * three times, twice in the building and once in the corridors, and they took a third of a second to make before there was any picture.)
 */
const SHAPES = {};
let made = null; // of the kind that is being made
const once = (make) => {
  const at = made.next;
  made.next += 1;
  const m = made.all[at] ? new THREE.Mesh(made.all[at]) : bake(make());
  made.all[at] = m.geometry;
  m.castShadow = m.receiveShadow = true;
  return m;
};

/** Someone, light. `hair` for who does not work there; `bun`: grandmother. */
/** Body, head and two hands, still to be melted. */
function parts4({ tone, hair, bun }) {
  const p = person({ tone, cap: false });
  const { body, head } = p.parts;
  head.position.set(0, 0, 0);
  head.rotation.set(0, 0, 0);
  head.clear();
  if (hair) {
    // Where hair and face meet is a line you see: both keep more facets there.
    head.geometry = new THREE.SphereGeometry(HEAD.r, 36, 26);
    head.geometry.userData.asIs = true;
    head.add(locks(hair, { bun, skin: head.material }));
  } else {
    const geo = capGeometry(10, 34, tieOf(tone));
    geo.userData.asIs = true;
    head.add(mesh(geo, clay(tone)));
  }
  body.removeFromParent();
  head.removeFromParent();
  const palm = () => ball(PALM, head.material);
  return [body, head, palm(), palm()];
}
function figure(stuff, { tone, hair, bun = false, size = 1 }) {
  const line = { color: new THREE.Color(tone) };
  let four = null;
  const [trunk, face, left, right] = [0, 1, 2, 3].map((n) => {
    const m = once(() => (four ??= parts4({ tone, hair, bun }))[n]);
    m.material = stuff;
    return lined(m, line, n === 1 ? ON.cap : 0); // (else the line of the cap came through the face, a finger's breadth from its edge)
  });
  const g = new THREE.Group();
  g.userData.figure = trunk.userData.trunk = face.userData.head = true; // (for scripts/travelling-heads.mjs)
  g.rotation.order = 'YXZ';
  g.add(trunk, face, left, right);
  stands(g);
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
    left.position.set(...beside(onBody(l || [-0.4, 0.55 + k, 0.12 + swing * s]), face.position));
    right.position.set(...beside(onBody(r || [0.4, 0.55 + k, 0.12 - swing * s]), face.position));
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

/** What each does under way, and for how many seconds; and how long nothing at all. */
const HABITS = {
  doctor: [{ sips: [1.9, 2.4], nods: [1.4, 2], thinks: [2, 3.2], turns: [1.2, 1.6] }, [1.5, 5]],
  duo: [{ tells: [5.5, 7.5], whispers: [3.2, 4.6], answers: [3, 5] }, [1.2, 4]],
  bed: [{ eases: [1.6, 2.4], bends: [2.2, 3.4], heaves: [1.5, 2.2] }, [2.5, 6]],
  wheelchair: [{ points: [2.6, 3.4], hands: [1.8, 2.6], back: [2.6, 3.6] }, [2, 6]],
  drip: [{ breathes: [2.6, 4], checks: [2, 3], shakes: [1.8, 2.4] }, [2.5, 6]],
  rollator: [{ breathes: [3, 4.4], waves: [2, 2.8], chats: [2.6, 4] }, [2, 5]],
  janitor: [{ dips: [4.4, 5], leans: [3, 5.5], rubs: [2.6, 4] }, [5, 10]],
  kids: [{ turns: [1.5, 2.2], leaps: [1.6, 2.2], shows: [2, 3] }, [1.5, 4.5]],
};
const doing = Object.fromEntries(Object.entries(HABITS).map(([who, [moves, pause]], i) => [who, improv(moves, { seed: 40 + i * 3, pause })]));
/** What this one is at: `it(name)` 0..1. */
const habit = (who, T, up_ = 0.5) => {
  const act = doing[who](Math.max(T, 0));
  const w = whole(act, up_);
  return Object.assign((name) => (act.is === name ? w : 0), { act, is: act.is, k: act.k, lasts: act.lasts });
};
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
      const it = habit('doctor', d / KINDS.doctor.pace);
      const [sips, thinks, turns] = [it('sips'), it('thinks'), it('turns')];
      const nods = it('nods') * Math.sin(it.k * 7);
      const up_ = Math.max(clamp(Math.abs(look) * 4), sips, thinks);
      const s = Math.sin((d / 0.56) * Math.PI);
      const bump = 0.03 * s * s;
      const at = blend([0.4, 0.74 - bump, 0.36], [0.12, 1.02, 0.62], sips);
      p.go(d, clock, { step: 0.56, lift: 0.06, look: look * (1 - sips) + 0.3 * thinks, down: mix(0.75, -0.02, up_) - 0.5 * sips - 0.2 * thinks + 0.14 * nods, lean: 0.3 - 0.35 * sips - 0.15 * thinks, held: [[-0.27, 0.7 - bump + 0.07 * turns, 0.52], [at[0] + 0.03, at[1] - 0.05, at[2] - 0.01]] });
      put(board, ...onBody([-0.1, 0.78 - bump + 0.07 * turns, 0.56]), -0.95 - 0.25 * up_ + 0.55 * turns); // (to the light)
      const [cx, cy, cz] = onBody(at); // (as their hands: everything they carry is where that is on them)
      put(cup, cx, cy + 0.05, cz + 0.05, -0.03 - 0.55 * sips, 0, -s * 0.035);
    }];
  },
  /** Two of them, with something to tell each other: the one tells it with both hands, and the other has to laugh. */
  duo(fig) {
    const [a, b] = [fig({ tone: ROLE.nurse }), fig({ tone: '#93a5cf' })];
    return [[a, b], ({ d, clock, look }) => {
      const it = habit('duo', d / KINDS.duo.pace);
      const [L, whispers, answers] = [it.lasts, it('whispers'), it('answers')];
      const story = it.is === 'tells' ? 1 : 0;
      const tells = story * span(it.k, 0, 0.8, L - 2.8, L - 2.2);
      const large = story * span(it.k, L - 4.4, L - 3.9, L - 3.4, L - 2.8); // this large!
      const laughs = Math.max(story * span(it.k, L - 2.9, L - 2.4, L - 1.0, L), 0.6 * whispers * span(it.k, 1.6, 2, L - 0.8, L));
      const shakes = laughs * Math.sin(clock * 11);
      const w = Math.sin(clock * 4.2);
      const free = [[-0.4, 0.55, 0.12], [0.4, 0.55, 0.12]];
      a.go(d, clock, {
        x: -0.5 + 0.02 * laughs + 0.02 * whispers, turn: 0.22 * tells + 0.2 * whispers, look: mix(look, 0.75, Math.max(tells, 0.7 * laughs, whispers, 0.8 * answers)), n: 1, lift: 0.055, tall: 1 + 0.06 * large, lean: 0.12 - 0.3 * large, roll: 0.08 * laughs - 0.09 * whispers, swing: 0,
        held: [blend(blend(free[0], [-0.3, 0.8 + 0.09 * w, 0.4], tells), [-0.72, 1.1, 0.26], large), blend(blend(blend(free[1], [0.28, 0.84 - 0.09 * w, 0.42], tells), [0.42, 1.04, 0.52], large), [0.24, 1.1, 0.42], whispers)],
      });
      b.go(d, clock, {
        x: 0.5, z: -0.1, turn: -0.12 * tells, look: mix(look, -0.8, Math.max(tells, 0.4 * laughs, answers)), down: 0.05 + 0.5 * laughs + 0.22 * tells * Math.max(0, Math.sin(clock * 3)), lean: 0.12 + 0.6 * laughs, n: 1.35, y: 0.012 * shakes, tall: 1 - 0.03 * laughs + 0.012 * shakes, roll: 0.05 * laughs,
        held: laughs + answers > 0.001 ? [blend(blend(free[0], [-0.3, 0.82 - 0.08 * w, 0.42], answers), [-0.12, 0.98, 0.4], laughs), blend(blend(free[1], [0.28, 0.76 + 0.08 * w, 0.4], answers), [0.2, 0.62, 0.36], laughs)] : null, swing: 0,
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
      put(pill(0.022, 0.62, white), 0, 0.66, -1.18, 0, 0, flat), ...[-0.3, 0.3].map((x) => put(pill(0.018, 0.12, white), x, 0.66, -1.11, Math.PI / 2)),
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
      const it = habit('bed', d / KINDS.bed.pace);
      const [eases, bends, heaves] = [it('eases'), it('bends'), it('heaves')]; // it rolls by itself now; are you all right there?; and on
      p.go(d, clock, { z: -1.86 - 0.08 * Math.max(bends, heaves) - 0.02 * s * s, step: 0.46, lift: 0.03, give: 0.045, sway: 0.06, look: look * 0.8 * (1 - bends), down: 0.3 * (1 - eases) + 0.45 * bends + 0.1 * bends * Math.sin(it.k * 5), lean: 0.6 - 0.35 * eases + 0.25 * heaves + 0.05 * bends, tall: 0.96 + 0.05 * eases - 0.05 * heaves, grip: [[-0.26, 0.67, -1.2], [0.26, 0.67, -1.2]] });
    }];
  },
  /** Taken along by someone of their own; the one who sits says where to. */
  wheelchair(fig, one) {
    const blue = clay('#8ea0ee');
    const steel = clay('#c5d2ea');
    const things = one(
      put(slab(0.56, 0.5, 0.09, blue, { r: 0.1 }), 0, 0.46, 0, flat), put(slab(0.56, 0.3, 0.08, blue, { r: 0.1 }), 0, 0.58, -0.3, -0.1),
      ...[-1, 1].flatMap((s) => [put(pill(0.022, 0.34, steel), s * 0.31, 0.61, 0.02, Math.PI / 2), wheel(s * 0.26, 0.38, 0.08), put(pill(0.02, 0.34, steel), s * 0.24, 0.68, -0.48, Math.PI / 2), put(slab(0.16, 0.22, 0.04, steel, { r: 0.04 }), s * 0.14, 0.14, 0.5, flat)]),
      put(pill(0.17, 0.18, clay('#e4ebfb')), 0, 0.46, 0.22, Math.PI / 2, 0, 0),
    );
    const spoke = (x, a) => put(mesh(new THREE.BoxGeometry(0.016, 0.58, 0.022), steel), x, 0, 0, a);
    const wheels = one(...[-0.34, 0.34].flatMap((x) => [put(hoop(0.3, 0.025, clay('#5f74cf')), x, 0, 0, 0, Math.PI / 2), ...[0, 1, 2].map((i) => spoke(x, (i * Math.PI) / 3))]));
    const sits = fig({ tone: GOWN, hair: HAIR.grey, size: 0.86 });
    const p = fig({ tone: ROLE.other, hair: HAIR.dark });
    return [[things, wheels, sits, p], ({ d, clock, look }) => {
      put(wheels, 0, 0.325, -0.08, d / 0.325);
      const it = habit('wheelchair', d / KINDS.wheelchair.pace);
      const points = it('points'); // there, on the left
      const asks = Math.max(points * seg(it.k, 0.4, 1), it('back')); // where?
      const [cheers, back_] = [it('hands'), it('back')]; // faster!; and something to say, over the shoulder
      const nods = 0.2 * points * Math.sin(clock * 4);
      sits.go(0, clock, {
        y: 0.22, look: mix(mix(look, 0.35, points), 0.95, back_), down: nods * 0.6 - 0.2 * cheers - 0.15 * back_, lean: 0.75 * points - 0.2 * cheers, tall: 1 + 0.05 * cheers, n: 2, give: 0, lift: 0, sway: 0,
        grip: [blend([-0.33, 0.66, 0.16], [-0.44, 1.54 + 0.05 * Math.sin(it.k * 7), 0.16], cheers), blend(blend([0.33, 0.66, 0.16], [0.4, 0.9 + 0.1 * nods, 0.72], points), [0.44, 1.54 + 0.05 * Math.sin(it.k * 7 + 1), 0.16], cheers)],
      });
      // The first push of every step is the hard one; and to hear them they bend over.
      p.go(d, clock, { z: -1.2 - 0.16 * asks, step: 0.48, look: mix(look * 0.7, 0.3, asks), down: 0.1 + 0.55 * asks, lean: 0.4 + 0.3 * asks, roll: -0.09 * asks, give: 0.035, sway: 0.045, grip: [[-0.24, 0.69, -0.63], [0.24, 0.69, -0.63]] });
    }];
  },
  /** For a breath of air, with the stand along: it goes first, and they come after it. */
  drip(fig, one) {
    const p = fig({ tone: GOWN, hair: HAIR.fair });
    const stand = one(...drip(0, 0), put(pill(0.025, 0.02, clay(INK.slate)), 0, 0.02, 0.18), put(pill(0.025, 0.02, clay(INK.slate)), 0, 0.02, -0.18));
    const hangs = one(...bag());
    const tube = one(line([[0.1, 1.42, 0.0], [0.1, 1.0, 0.16], [-0.16, 0.6, 0.2], [-0.72, 0.5, 0.1]], INK.mint));
    stand.add(hangs, tube);
    return [[p, stand], ({ d, clock, look }) => {
      const every = 0.84;
      const u = (d / every) * TAU;
      const goes = rests(d, every) - d; // they
      const first = 0.05 * Math.sin(u); // and it, ahead of them
      const it = habit('drip', d / KINDS.drip.pace, 0.7);
      const [rest, checks, shakes] = [it('breathes'), it('checks'), it('shakes')]; // a breath; is there still something in it?; and the shoulders
      stand.position.set(0.5, 0, 0.5 + first);
      hangs.position.set(0.1, 1.76, 0);
      hangs.rotation.set(-0.13 * Math.cos(u - 0.9), 0, 0.03 * Math.sin(clock * 1.9));
      p.go(d + goes, clock, {
        z: goes, step: every / 2, lift: 0.025, sway: 0.05, look: mix(look, 0.5, checks), down: 0.25 - 0.45 * rest - 0.75 * checks, lean: 0.45 + 0.25 * Math.sin(u) - 0.4 * rest - 0.25 * checks, tall: 0.985 + 0.05 * rest + 0.03 * shakes, roll: 0.05 * shakes * Math.sin(it.k * 5),
        grip: [[-0.22, 0.5, 0.6 + first], [0.5, 0.78, 0.48 + first]],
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
    const old = fig({ tone: '#cfe6ee', hair: HAIR.grey, bun: true, size: 0.86 });
    const helps = fig({ tone: ROLE.nurse, size: 0.88 });
    things.scale.y = 0.64; // (as high as her hands are)
    return [[things, old, helps], ({ d, clock, look, wall = 1 }) => {
      const every = 0.6; // two steps; and after four of those they stand up straight, and breathe
      const u = (d / every) * TAU;
      const goes = rests(d, every) - d;
      const push = 0.05 * Math.sin(u) + 0.03;
      const it = habit('rollator', d / KINDS.rollator.pace, 0.6);
      const [rest, waves, chats] = [it('breathes'), it('waves'), it('chats')]; // that hand is not needed, thank you
      things.position.z = push + 0.1;
      old.go(d + goes, clock, {
        z: goes - 0.17, step: every / 2, lift: 0.02, sway: 0.07 * (1 - rest), give: 0.03, look: mix(look * 0.6, -0.8, Math.max(chats, waves)), down: 0.45 - 0.55 * rest - 0.4 * Math.max(chats, waves), lean: 0.6 + 0.2 * Math.sin(u) - 0.45 * rest, tall: 0.95 + 0.07 * rest,
        grip: [blend([-0.27, 0.56, 0.42 + push], [-0.52, 0.98 + 0.05 * Math.sin(it.k * 8), 0.24], waves), [0.27, 0.56, 0.42 + push]],
      });
      // Where they lean, there the hands go.
      const near = 0.05 * Math.sin(u / 2);
      const [up, back] = [Math.max(rest, waves), Math.sqrt(Math.max(1 - wall * wall, 0))];
      const mine = Math.sin(clock * 0.5) > 0.4 ? mix(0.6 * wall, look, seg(Math.sin(clock * 0.5), 0.4, 0.7)) : 0.6 * wall;
      const [near_, far_] = [blend([-0.2, 0.8 + near, 0.44], [-0.12, 0.66, 0.38], up), blend([0.3, 0.82 + near, 0.42], [0.12, 0.68, 0.4], up)];
      const other = ([x, y, z]) => [-x, y, z];
      helps.go(d, clock, {
        x: -0.6 * wall, z: -0.86 - 0.36 * back, turn: 0.6 * wall, step: 0.3, lift: 0.03, sway: 0.05, look: mine * (1 - back), down: 0.25 + 0.12 * Math.max(rest, chats) * Math.sin(it.k * 5), lean: 0.4 - 0.4 * up, n: 1,
        held: [blend(other(far_), near_, (1 + wall) / 2), blend(other(near_), far_, (1 + wall) / 2)],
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
    sign.position.set(0.86, 0, 0.25);
    return [[p, stick, pad, wet, cart, sign], ({ clock, look }) => {
      // Stroke after stroke, until: into the bucket, twice down; or lean on it for a moment; or there is a spot.
      const it = habit('janitor', clock + 3, 0.01);
      const [K, L] = [it.k, it.lasts];
      const on = (name, up_, down_) => (it.is === name ? span(K, 0, up_, L - down_, L) : 0);
      const [dipping, leans, rubs] = [on('dips', 0.5, 0.7), on('leans', 0.7, 0.7), on('rubs', 0.6, 0.6)];
      const mops = 1 - Math.max(dipping, leans, rubs);
      const dip = (...t) => (it.is === 'dips' ? span(K, ...t) : 0);
      const dips = dip(0.4, 1.4, L - 1.8, L - 0.9);
      const dunk = Math.max(dip(1.45, 1.75, 1.8, 2.15), dip(2.2, 2.5, 2.55, 2.9));
      const w = clock * 1.9;
      const s = Math.sin(w) * mops;
      const late = Math.sin(w - 0.45) * mops; // the pad comes after the stick
      const lifts = Math.max(dip(0.3, 0.8, 1.05, 1.45), dip(L - 2.0, L - 1.5, L - 1.2, L - 0.85));
      const foot = blend([0.12 + 0.44 * late + 0.2 * rubs + 0.055 * rubs * Math.sin(K * 9), 0, 0.82 + 0.07 * Math.cos(2 * w) * mops], [-0.78, 0.54 - 0.14 * dunk, -0.21], dips);
      // (And round himself with it, not through.)
      const round = Math.sin(Math.PI * dips);
      foot[0] -= 0.42 * round;
      foot[2] += 0.3 * round;
      foot[1] += 0.32 * lifts;
      const top = blend([0.12 + 0.2 * s + 0.12 * rubs, 1.2, 0.6 - 0.02 * leans], [-0.6, 1.75 - 0.14 * dunk, 0.1], dips);
      top[0] -= 0.3 * round;
      top[2] += 0.3 * round;
      top[1] += 0.3 * lifts;
      pole(stick, foot, top);
      put(pad, ...foot, 0, -0.45 * Math.cos(w - 0.45) * mops, 0);
      put(cart, -0.78, 0, -0.26);
      const pressed = 1 - 0.1 * dunk;
      cart.scale.set(1 / Math.sqrt(pressed), pressed, 1 / Math.sqrt(pressed));
      aim.set(...top).sub(from.set(...foot)).normalize();
      const grip = (h) => [foot[0] + aim.x * h, foot[1] + aim.y * h, foot[2] + aim.z * h];
      const sees = clamp(Math.abs(look) * 4 - 0.6) * (0.5 + 0.5 * Math.sin(clock * 0.4));
      p.go(0, clock, {
        x: 0.1 * s - 0.12 * dips, turn: 0.22 * s - 0.75 * dips, look: mix(0.45 * late - 0.2 * dips + 0.5 * leans * Math.sin(K * 0.9), look, sees), down: (0.5 + 0.3 * rubs) * (1 - sees) * (1 - 0.9 * leans), lean: 0.3 + 0.08 * Math.cos(2 * w) * mops + 0.2 * dunk + 0.2 * rubs + 0.1 * leans, roll: -0.09 * s + 0.05 * leans, tall: 1 + 0.05 * lifts - 0.1 * dunk - 0.04 * rubs, lift: 0, give: 0, sway: 0,
        grip: [grip(0.8 - 0.22 * dips + 0.32 * leans), grip(1.12 - 0.26 * dips + 0.08 * leans)],
      });
      put(wet, 0.12, 0.016, 0.82);
      const [dries] = settles(clock, { seed: 77, every: [5, 9], takes: 3 });
      wet.scale.set(0.68 + 0.08 * dries, 1, 0.22 + 0.03 * dries);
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
      const it = habit('kids', d / KINDS.kids.pace, 0.45);
      const [runs, aside] = settles(d, { seed: 61, every: [2.4, 4.5], takes: 2.2, many: 2 });
      const ahead = 0.42 * runs;
      const turns = it('turns');
      const leaps = it('leaps');
      const ua = ((d + ahead) / 0.54) * Math.PI;
      const ax = 0.06 + 0.13 * aside;
      a.go(d + ahead, clock, { x: ax, y: (0.13 + 0.12 * leaps) * Math.abs(Math.sin(ua)), z: 0.8 + ahead, turn: Math.PI * turns, look: mix(look, 0.3, turns), step: 0.54, lift: 0, give: 0.07, sway: 0.1, lean: 0.75 - 0.75 * turns, tall: 1 + 0.05 * Math.sin(ua * 2), swing: 0.3, held: [null, [0.56, 1.05, 0.04]] });
      a.updateMatrix();
      const hand = aim.set(...onBody([0.56, 1.05, 0.04])).applyMatrix4(a.matrix);
      // It is pulled along, and comes after.
      put(balloon, hand.x, hand.y, hand.z, -0.36 - 0.1 * leaps + 0.07 * Math.sin(ua * 2 - 1), 0, 0.12 * Math.sin(clock * 1.2));
      const ub = (d / 0.5) * Math.PI;
      const proper = it('shows'); // for once they walk as they should, and show what they have
      const hop = skip(ub) * (1 - 0.8 * proper);
      const by = 0.2 * hop;
      const bz = -0.28 + 0.07 * Math.sin(ub * 2 - 0.6);
      // One hand in the other: it goes up with each hop, and takes an arm along.
      const both = [-0.05, 0.58 + 0.55 * by, bz + 0.12];
      b.go(d, clock, { x: -0.4, y: by, z: bz, turn: 0.1, look: mix(look, 0.7, 0.5 + 0.5 * Math.sin(clock * 0.7)), down: -0.25 - 0.2 * proper, step: 0.5, lift: 0, give: 0, tall: 0.93 + 0.2 * hop, sway: 0.13, lean: 0.4 - 0.5 * hop, held: [blend([-0.5, 0.62 + 0.5 * hop, -0.1 + 0.2 * Math.sin(ub)], [-0.2, 1.15, 0.5], proper), null], grip: [null, [both[0] - 0.03, both[1], both[2]]] });
      p.go(d, clock, { x: 0.24, z: -0.76, look: mix(look * 0.5, -0.5, 0.5 + 0.5 * Math.sin(clock * 0.45 + 1)), down: 0.35, lean: 0.2 + 0.25 * hop, roll: 0.05 * hop + 0.02, n: 0.6, held: [null, [0.28, 0.66, 0.36]], grip: [[both[0] + 0.03, both[1] + 0.02, both[2]], null] });
    }];
  },
  /** And then the balloon got away. It is just out of reach; whoever jumps for it gives it a push. With the flowers: whoever has to run after that child. */
  loose(fig, one) {
    const [a, p] = [fig({ tone: INK.mint, hair: HAIR.dark, size: 0.62 }), fig({ tone: '#e9eef8', hair: HAIR.dark })];
    const balloon = one(put(ball(0.2, clay('#7f95f2')), 0, 0.82, 0), put(ball(0.035, clay('#7f95f2')), 0, 0.61, 0), put(pill(0.012, 0.6, clay('#7f95f2')), 0, 0.3, 0));
    const flowers = bunch(one);
    p.add(flowers);
    return [[a, p, balloon], ({ d, clock, look }) => {
      const u = (d / 1.9) % 1;
      const jumps = Math.sin(Math.PI * clamp((u - 0.42) / 0.34));
      const away = span(u, 0.52, 0.64, 0.7, 1);
      a.go(d, clock, { z: 0.35 + 0.18 * jumps, y: 0.42 * jumps, look: look * 0.3, down: -0.55, step: 0.5, lift: 0.05, give: 0.07, sway: 0.09, lean: 0.55 - 0.5 * jumps, tall: 1 + 0.12 * jumps, held: [[-0.3, 0.95 + 0.35 * jumps, 0.42], [0.3, 1.05 + 0.4 * jumps, 0.46]] });
      put(balloon, 0.04 + 0.1 * Math.sin(clock * 1.7), 1.12 + 0.34 * away + 0.05 * Math.sin(clock * 2.3), 0.98 + 0.3 * away, -0.3 - 0.35 * away, 0, 0.14 * Math.sin(clock * 1.9));
      flowers.position.set(...onBody([0.42, 0.95, 0.3]));
      flowers.rotation.set(0.1, 0, -0.25 + 0.12 * Math.sin(d * 5));
      p.go(d, clock, { x: 0.12, z: -1.05, look: 0, down: 0.15, step: 0.62, lift: 0.06, sway: 0.08, lean: 0.6, held: [[-0.34, 0.7, 0.5], [0.44, 0.84, 0.24]] });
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
      // At every stop something else: are they still fresh? Is this the door? Or both; or only a breath.
      const stop = Math.floor(d / every + 0.5);
      const what = rnd(stop * 3.1 + 8);
      const smells = what < 0.65 ? span(m, -0.38, -0.22, -0.13, -0.02) : 0;
      const seeks = what > 0.35 ? span(m, -0.05, 0.02, 0.1, 0.18) : 0;
      const stands = (0.5 + 0.5 * Math.cos(m * TAU)) ** 3;
      const s = Math.sin(((d + goes) / 0.5) * Math.PI);
      const at = blend([0.2, 0.74 - 0.02 * s * s, 0.5], [0.05, 0.86, 0.66], smells);
      flowers.position.set(...onBody(at));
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
  doctor: { pace: 1.15, long: 0.4, takes: [0.55, 0.65] },
  duo: { pace: 0.8, long: 0.5, takes: [1.2, 0.75] },
  bed: { pace: 0.85, long: 1.9, takes: [0.7, 2.25] },
  wheelchair: { pace: 0.75, long: 1.1, takes: [0.62, 1.55] },
  drip: { pace: 0.4, long: 0.6, takes: [0.65, 0.7] },
  rollator: { pace: 0.3, long: 0.8, takes: [1.3, 0.8] },
  janitor: { pace: 0, long: 1.1, takes: [1.15, 1.15] },
  kids: { pace: 1.0, long: 1.4, takes: [1.0, 1.6] },
  visitor: { pace: 0.7, long: 0.4, takes: [0.55, 1.0] },
  loose: { pace: 1.6, long: 1.5, takes: [0.7, 1.7], rare: true }, // (only when it happens: building.js, `HURRIES`)
};

export function passer(kind, stuff, { shade = false } = {}) {
  const g = new THREE.Group();
  g.name = `passer ${kind}`; // (scripts/travelling-clips.mjs)
  const one = (...parts) => {
    const m = once(() => together(...parts));
    m.material = stuff;
    return m;
  };
  made = SHAPES[kind] ??= { all: [] };
  made.next = 0;
  copies(made.all.length > 0);
  const [parts, act] = MADE[kind]((how) => figure(stuff, how), one);
  copies(false);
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
