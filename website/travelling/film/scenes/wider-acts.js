/**
 * The three small pieces of `wider`: by the bed, between the bars, and how
 * to hold a child. Each is `(into) => { play(s, clock, jolt) }`: `s` seconds
 * since it began (below nought they wait, and it is already plain who is
 * who; from `ENDS` on they are done and it is quiet), `jolt` 0..1: their
 * screen has just landed, and so have they.
 *
 * They are acted as at the desk (acting.js): they gather, stretch, squash
 * and settle; what they hold they really hold. In each it is the one with
 * the camera who is a little funny, never who they look after.
 *
 * AFTER THAT it goes on (improv.js): `LIVES`, a handful of small things for each
 * screen, and `wider.js` picks: one at a time over all three, so there is one
 * place to look, and long rests. `play(s, clock, jolt, act)`: `act` is what is
 * going on in this screen now, or null.
 */
import * as THREE from 'three';
import { HAIR, HEAD, INK, PALM, ROLE, breath, clamp, clay, ease, infant, mesh, mix, onBody, person, seg, span, v3, asDrawn } from '../kit.js';
import { chat } from './asks.js';
import { hold, poses, wide } from '../acting.js';
import { glances, improv, whole } from '../improv.js';
import { worn } from '../thinker.js';
import { ball, pill, put, slab } from '../light.js';
import { bake, together } from './changed-bits.js';

/** Where what the patient says hangs, from their mouth: over the bed, between the two. */
const SAID = new THREE.Vector3(-0.12, 0.3, 0.1);

export const LIVES = {
  bedside: { chuckles: [3.2, 4.4], sinks: [6.6, 7.6], papers: [4.4, 5.6], large: [4, 5.4], pats: [2.4, 3.2] },
  walking: { steps: [4.8, 6], one: [4.6, 6], sits: [4.8, 6.4], five: [2.6, 3], looks: [3.2, 4.6] },
  holding: { rocks: [3.6, 5.4], finds: [3.8, 5.4], yawns: [3.2, 4.2], peeks: [3.2, 4.6], shows: [3.6, 5] },
};
/** `it(name)`: how much of that is on, 0..1; `it.t(name, a, b, c, d)`: up and down in it, below nought from its end. */
const playing = (act) => {
  const w = act ? whole(act, 0.6) : 0;
  const it = (name) => (act?.is === name ? w : 0);
  it.k = act ? act.k : 0;
  it.r = act ? act.r : () => 0;
  it.t = (name, ...at) => (act?.is === name ? span(act.k, ...at.map((s) => (s < 0 ? act.lasts + s : s))) : 0);
  it.s = (name, a, b, how) => (act?.is === name ? seg(act.k, a < 0 ? act.lasts + a : a, b < 0 ? act.lasts + b : b, how) : 0);
  return it;
};
const near = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const { out: quick, in: falls, io } = ease;
const lerp = (a, b, k) => a.map((v, i) => mix(v, b[i], k));

/** Grey, and still to be told from the face under it. */
const REST = { x: 0, y: 0, z: 0, turn: 0, lean: 0, roll: 0, tall: 1, down: 0, size: 0.79 };
const [FREE_L, FREE_R] = [[-0.4, 0.55, 0.12], [0.4, 0.55, 0.12]];
/** Someone in there. `see`: which way they look, in the room and not from their own shoulders. */
function actor(how, n) {
  const p = person(how);
  const { body, head, left, right } = p.parts;
  const row = body.geometry.parameters.points;
  body.geometry = new THREE.LatheGeometry(row.filter((_, i) => i % 2 === 0 || i === row.length - 1), 34);
  head.geometry = new THREE.SphereGeometry(HEAD.r, 32, 22);
  left.geometry = right.geometry = new THREE.SphereGeometry(PALM, 16, 12);
  let s = REST;
  const at = v3();
  return {
    p,
    put(to, clock) {
      s = { ...REST, ...to };
      const [w, h] = [s.size * wide(s.tall), s.size * s.tall];
      p.position.set(s.x, s.y, s.z);
      p.look(s.see == null ? 0 : clamp(near(s.see - s.turn), -1.3, 1.3), s.down).lean(s.lean).bob(clock, n);
      p.rotation.y = s.turn;
      p.rotation.z = s.roll;
      p.scale.set(w, h, w);
      p.updateMatrix();
      back.copy(p.matrix).invert();
      p.userData.back = (p.userData.back || new THREE.Matrix4()).copy(back);
      return this;
    },
    /** A place in the room, for one of their hands. */
    to: (place) => asDrawn(at.set(...place).applyMatrix4(p.userData.back).toArray()),
    /** A place on them, in the room. */
    on: (place) => at.set(...onBody(place)).applyMatrix4(p.matrix).toArray(),
    /** Which way `place` is. */
    toward: ([x, , z]) => Math.atan2(x - s.x, z - s.z),
  };
}
const back = new THREE.Matrix4();
const flat = -Math.PI / 2;
/** Up and down again at `at`, for so long. */
const beat = (s, at, long = 0.3) => Math.sin(Math.PI * clamp((s - at) / long));

// ── by the bed ───────────────────────────────────────────────────────
/**
 * They stand and read about someone who is lying right there, and who has
 * something to say. They look up. The papers go down on the blanket, a
 * stool comes over; up they hop, and now they sit even higher. So down it
 * goes, slowly, until their eyes are level. A hand on a hand. And another
 * on top of that, which is the patient's. (The papers are large and before their face: held low they were behind the end
 * of the bed, and without them nobody could say what was going on. 2026-12-30.)
 */
const BED = { y: 0.38, z: 0.2 };
const HELD = [0.09, 0.68, 0.2]; // where their hands meet, on the blanket
const HIGH = 0.5;
const LOW = 0.2;
const AT_BED = { x: -0.68, z: -0.06 };
const bedMoves = poses([
  [0, { x: -0.72, z: 0, y: 0, turn: 0.95, see: 0.95, down: 0.3, lean: 0.12, roll: 0, tall: 1 }],
  [1.7, { see: 0.95, down: 0.3, lean: 0.12 }], [1.95, { see: 1.4, down: 0.2, lean: 0, tall: 1.05 }, quick], [2.4, { tall: 1, see: 1.4, down: 0.2 }],
  // Away with that.
  [2.55, { lean: -0.2, down: 0.1 }], [2.9, { lean: 0.12, down: 0.4, tall: 0.97 }], [3.15, { lean: 0.12, down: 0.4 }], [3.45, { lean: 0, down: 0.1, tall: 1.03 }, quick],
  // The stool: a hand behind them, and a pull.
  [3.6, { x: -0.72, z: 0, see: 1.4, turn: 0.95 }], [3.95, { x: -0.8, z: 0.1, see: 2.4, turn: 1.3, down: 0.5, lean: 0.5, tall: 0.94 }], [4.15, { lean: 0.55 }], [4.5, { x: -0.84, lean: -0.35, tall: 1.05, down: 0.4, see: 2.0 }, quick], [4.75, { see: 1.6, lean: 0, tall: 1, x: -0.9, z: 0.1, y: 0 }],
  // And up.
  [5.0, { tall: 0.84, lean: -0.2, down: 0.1, y: 0, x: -0.94 }], [5.22, { tall: 1.17, y: 0.7, lean: 0.1, down: 0, x: -0.75, z: 0, turn: 1.1 }, quick], [5.42, { ...AT_BED, y: HIGH, tall: 1.06 }, falls],
  [5.52, { tall: 0.84, y: HIGH - 0.03 }, quick], [5.72, { tall: 1.05, y: HIGH }], [5.9, { tall: 1, see: 1.4 }],
  // Hm. That is higher. They look at us with it.
  [6.15, { see: 1.45, down: 0.75, lean: 0.1 }], [6.6, { see: 1.45, down: 0.75 }], [6.85, { see: 0.0, down: 0 }, quick], [7.45, { see: 0.0, down: 0, roll: 0, lean: 0.1 }], [7.7, { see: 1.4, down: 0.3, roll: 0.1, lean: 0.3 }],
  [7.85, { y: HIGH }], [9.15, { y: LOW }, (k) => k ** 1.3], [9.22, { tall: 1, roll: 0.1 }], [9.32, { tall: 0.94, roll: 0 }, quick], [9.55, { tall: 1, see: 1.42, down: 0.02, lean: 0.3 }],
  // There they are.
  [9.9, { lean: 0.3 }], [10.4, { lean: 0.75, see: 1.42, down: 0.05, ...AT_BED, y: LOW, tall: 1, roll: 0, turn: 1.1 }],
]);
const stoolMoves = poses([[4.15, { x: -0.2, z: -0.26, h: HIGH, spin: 0 }], [4.62, { x: AT_BED.x + 0.05, z: AT_BED.z, spin: 1.2 }, quick], [4.8, { ...AT_BED, h: HIGH }], [5.42, { h: HIGH }], [5.52, { h: HIGH - 0.06 }, quick], [5.72, { h: HIGH }], [7.85, { h: HIGH }], [9.15, { h: LOW, spin: 1.2 }, (k) => k ** 1.3]]);

export function bedside(into) {
  const [white, steel, frame] = [clay('#ffffff'), clay('#c5d2ea'), clay('#aebcf0')];
  const lies = -0.5; // how far back they lie
  const backrest = put(slab(0.4, 0.56, 0.1, clay('#e3eafb'), { r: 0.1 }), 0.74, 0.5, BED.z, flat, -1.07, 0);
  const things = [
    put(slab(1.42, 0.56, 0.14, white, { r: 0.12 }), 0.36, BED.y, BED.z, flat), put(slab(1.42, 0.52, 0.18, steel, { r: 0.08 }), 0.36, BED.y - 0.15, BED.z, flat),
    put(slab(0.07, 0.3, 0.54, frame, { r: 0.03 }), 1.1, 0.46, BED.z), put(slab(0.07, 0.26, 0.54, frame, { r: 0.03 }), -0.36, 0.44, BED.z),
    ...[-0.22, 0.94].flatMap((x) => [-0.18, 0.18].map((z) => put(pill(0.026, 0.18, steel), x, 0.12, BED.z + z))),
    backrest,
  ];
  const [legs, knees] = [pill(0.2, 0.5, clay('#a9bbf2')), ball(0.22, clay('#a9bbf2'))];
  put(legs, 0.1, 0.48, BED.z, 0, 0, Math.PI / 2).scale.set(0.72, 1, 1.12);
  put(knees, 0.1, 0.51, BED.z).scale.set(1.3, 0.75, 1.02);
  const patient = actor({ tone: '#b9dfe6', hair: HAIR.grey }, 2);
  const one = actor({ tone: ROLE.doctor }, 1);
  worn(one.p);
  const board = bake(together(slab(0.27, 0.36, 0.025, white, { r: 0.04 }), put(slab(0.11, 0.05, 0.05, clay(INK.indigo), { r: 0.02, bevel: 0.01 }), 0, 0.17, 0.01), ...[0.07, 0, -0.07].map((y, i) => put(slab(0.18 - 0.05 * (i === 2), 0.018, 0.012, clay(INK.sky), { r: 0.006, bevel: 0.003 }), -0.01, y, 0.016))));
  board.scale.setScalar(1.25);
  const stool = new THREE.Group();
  const seat = mesh(new THREE.CylinderGeometry(0.21, 0.19, 0.06, 32), white);
  const column = mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 16), steel);
  const lever = put(pill(0.016, 0.12, clay(INK.indigo)), 0.2, 0, 0.06, 0, 0, 1.35);
  const foot = mesh(new THREE.CylinderGeometry(0.08, 0.19, 0.05, 28), steel);
  foot.position.y = 0.03;
  stool.add(seat, column, lever, foot);
  const talk = chat(0.62);
  into.add(bake(together(...things, legs, knees)), patient.p, one.p, board, stool, talk);
  const [a, q] = [new THREE.Quaternion(), new THREE.Quaternion()];
  const e = new THREE.Euler();

  const talks = improv({ tells: [2.4, 6] }, { seed: 14, pause: [1.6, 6] });
  return (since, clock, jolt, act) => {
    const s = since - 1; // (first one has to see that they read)
    const it = playing(act);
    const listens = seg(s, 10.9, 11.3);
    // They have something to say; not now, it seems; and then they have.
    const tries = span(s, 0.25, 0.6, 1.0, 1.5);
    const story = it.t('large', 0.4, 1.0, -1.0, -0.4);
    const tells = Math.max(whole(talks(Math.max(s - 10.9, 0)), 0.5) * listens * (1 - Math.max(it('sinks'), it('papers'))), story);
    const laugh = Math.max(it.t('chuckles', 0.8, 1.3, -0.9, -0.2), 0.6 * it.t('sinks', -1.2, -0.9, -0.5, -0.1));
    const chuckle = Math.max(span(s, 7.9, 8.3, 9.2, 9.8), laugh);
    const m = bedMoves(s);
    const nod = 0.16 * tells * Math.max(0, Math.sin(clock * 2.3));
    // The stool gives, slowly; they go on listening, lower and lower. Then they notice. Two strokes of the lever.
    const slow = it.s('sinks', 0.5, 3.6, (k) => k ** 1.2);
    const pumps = 0.5 * it.s('sinks', -2.5, -2.2, quick) + 0.5 * it.s('sinks', -1.95, -1.65, quick);
    const gives = -0.15 * slow * (1 - pumps);
    const notices = it.t('sinks', -3.7, -3.35, -2.8, -2.5);
    const pumping = it.t('sinks', -2.85, -2.6, -1.6, -1.2);
    const [papers, away_] = [it.t('papers', 0.6, 1.7, -2.0, -1.65), it.t('papers', -1.9, -1.6, -1.0, -0.3)];
    // Mostly they look at who they are with; now and then at the hands.
    const [side, low] = quietly(s) ? glances(s - 13, [[0, 0], [0.12, 0.35], [0, 0.05], [-0.1, -0.05]], { seed: 71, every: [2.5, 6] }) : [0, 0];
    one.put({ ...m, see: mix(m.see + side * 0.8, 0.1, notices), down: m.down + nod + low * 0.7 + 0.5 * papers - 0.1 * slow * (1 - pumps) - 0.12 * notices, y: m.y + gives + jolt * 0.12 + 0.016 * laugh * Math.sin(clock * 11), tall: m.tall + 0.03 * notices + 0.05 * beat(it.k, act ? act.lasts - 2.5 : 1e9, 0.4) + 0.05 * beat(it.k, act ? act.lasts - 1.95 : 1e9, 0.4) + 0.03 * story, lean: m.lean - 0.5 * story - 0.35 * away_ + 0.1 * papers - 0.2 * laugh }, clock);
    const level = seg(s, 7.8, 9.2);
    patient.put({
      x: 0.4, y: 0.29 + 0.012 * chuckle * Math.sin(clock * 11) + 0.07 * jolt, z: BED.z, turn: -1.42, size: 0.75, tall: 0.96 + 0.03 * tries + 0.02 * breath(clock), lean: lies / 0.3 + 0.35 * tries + 0.25 * seg(s, 10.6, 11.2) + 0.25 * story,
      see: -1.35 + 0.25 * tells + 0.1 * side, down: 0.35 - 0.3 * tries + 0.35 * span(s, 1.2, 1.7, 2.0, 2.4) - 0.5 * seg(s, 5.2, 5.6) * (1 - level) - 0.15 * level + 0.1 * chuckle + 0.3 * slow * (1 - pumps) + 0.3 * papers - 0.12 * away_ - 0.12 * story,
    }, clock);

    // The stool, with whoever is on it.
    const c = { ...stoolMoves(s) };
    c.h += gives;
    stool.position.set(c.x, 0, c.z);
    stool.rotation.y = c.spin * 2;
    seat.position.y = c.h - 0.03 + 0.03 * (1 - seg(s, 5.3, 5.45)) + 0.012;
    lever.position.y = seat.position.y - 0.05;
    column.scale.y = Math.max(seat.position.y - 0.05, 0.01);
    column.position.y = 0.04 + column.scale.y / 2;

    // Their hands: the board, the stool, the lever; and then the other's.
    const reads = 1 - seg(s, 3.0, 3.2);
    const [lh, rh] = [[-0.25, 1.1, 0.96], [0.25, 1.1, 0.96]];
    const down = seg(s, 2.6, 2.98);
    const lies_ = [-0.1, 0.66, 0.27];
    const held = lerp(one.on([0, 1.2, 1.0]), lies_, down);
    a.setFromEuler(e.set(-0.2, 0, 0)).premultiply(q.setFromEuler(e.set(one.p.rotation.x, one.p.rotation.y, 0, 'YXZ')));
    board.quaternion.copy(a).slerp(q.setFromEuler(e.set(-1.42, 0, 1.45, 'YXZ')), down);
    board.position.set(...held);
    board.position.y += 0.1 * Math.sin(Math.PI * down) + 0.06 * jolt;
    const pat = beat(s, 11.75) + beat(s, 12.15) + beat(s, 12.55) + (act?.is === 'pats' ? beat(it.k, 0.7) + beat(it.k, 1.1) + (it.r(3) > 0.5 ? beat(it.k, 1.5) : 0) : 0);
    const rim_ = [stool.position.x + 0.05, seat.position.y + 0.02, stool.position.z + 0.12];
    const [atBoard, take, pulls] = [reads * down, seg(s, 10.1, 10.7), span(s, 3.65, 4.05, 4.6, 4.8)];
    const falls_ = span(s, 5.02, 5.2, 5.4, 5.75); // up go the arms
    one.p.hands(
      hold(FREE_L, [[reads, lh], [atBoard, one.to([lies_[0] - 0.17, lies_[1] + 0.03, lies_[2] + 0.02])], [falls_, [-0.6, 0.95, 0.1]], [seg(s, 9.5, 10.2), [-0.3, 0.66, 0.36]], [papers, one.to([lies_[0] - 0.06, lies_[1] + 0.06, lies_[2] + 0.02])], [away_, [-0.42, 0.9, 0.2]]]),
      hold(FREE_R, [[reads, rh], [atBoard, one.to([lies_[0] + 0.17, lies_[1] + 0.03, lies_[2] - 0.04])], [pulls, one.to(rim_)], [falls_, [0.6, 0.95, 0.1]], [span(s, 7.55, 7.8, 9.2, 9.5), one.to([stool.position.x + 0.24, seat.position.y - 0.03, stool.position.z + 0.2])], [take, one.to([HELD[0], HELD[1] + 0.045 - 0.02 * pat, HELD[2]])], [pumping, one.to([stool.position.x + 0.24, seat.position.y - 0.03 + 0.05 * (beat(it.k, act ? act.lasts - 2.5 : 1e9) + beat(it.k, act ? act.lasts - 1.95 : 1e9)), stool.position.z + 0.2])]])
    );
    const over = seg(s, 11.2, 11.75);
    const grows = it.s('large', 1.2, 2.6); // and it was this large
    patient.p.hands(
      hold(patient.to([0.2, 0.66, 0.4]), [[tries, patient.to([0.2, 0.94 + 0.03 * Math.sin(s * 9), 0.42])], [over, patient.to([HELD[0] + 0.02, HELD[1] + 0.14 - 0.03 * pat + 0.12 * Math.sin(Math.PI * over), HELD[2] + 0.03])], [story, patient.to([-0.02 - 0.12 * grows, 0.94 + 0.04 * Math.sin(it.k * 5), 0.42])]]),
      hold(patient.to([0.16, 0.67, 0.1]), [[seg(s, 9.7, 10.1), patient.to([HELD[0] + 0.02, HELD[1] - 0.035, HELD[2]])], [story, patient.to([0.3 + 0.1 * grows, 1.06 + 0.1 * grows + 0.04 * Math.sin(it.k * 5), 0.42])]])
    );
    // It is the patient who talks.
    talk.say(v3(...patient.on([0, 1.14, 0.36])).add(SAID), Math.max(tells, tries));
    talk.scale.x *= -1; // its tail to the one who talks
  };
}

// ── learning to walk again ───────────────────────────────────────────
/**
 * Between two bars, hand over hand. Someone walks backwards before them,
 * hands out, not touching; also when it nearly goes wrong. Then it goes
 * better and better, and whoever walks backwards does not see what is
 * behind them. And there it is the patient who holds out both hands. Only
 * then do they notice that they have let go.
 */
const RAIL = { y: 0.46, front: 0.4, back: -0.4, from: -1.4, to: 0.18 };
const APART = 0.12; // (heads as large as these want some room between them)
const BALL = { x: 1.1, z: -0.04, r: 0.26 };
const BACK = 0.14; // (and whoever learns to walk stays this much further off: head to head the two seemed to kiss)
/** Where a step or a hand is then. (By the wall there is no room behind them: hardly.) */
const off = (x) => x - mix(0.03, BACK, clamp((x + 1.14) / 0.6));
const steps = [[1.35, -0.97], [2.2, -0.79], [3.05, -0.6], [5.45, -0.41], [6.05, -0.23], [6.55, -0.06]].map(([at, x]) => [at, off(x)]);
const walkRows = [[1.1, { x: off(-1.14) }]];
steps.forEach(([at, x], i) => walkRows.push([at, { x: i ? steps[i - 1][1] : off(-1.14) }], [at + (i < 3 ? 0.62 : 0.42), { x }]));
const walks = poses([
  ...walkRows, [7.5, { x: -0.06 - BACK }], [7.85, { x: 0.05 - BACK }, quick],
]);
const mood = poses([
  [0, { down: 0.8, lean: 0.35, tall: 0.96, roll: 0, see: 1.5, y: 0 }], [0.5, { down: 0.8 }], [0.8, { down: 0 }], [1.05, { tall: 1, lean: 0.1, down: 0 }], [1.3, { tall: 0.93, lean: 0.35, down: 0.6 }],
  [3.6, { roll: 0, lean: 0.35, tall: 0.95 }], [3.85, { roll: 0.17, lean: 0.45, tall: 0.97 }, quick], [4.05, { roll: -0.1, lean: 0.1 }], [4.25, { roll: 0.06, lean: 0.5, tall: 0.88 }], [4.45, { roll: 0, lean: 0.4, down: 0.6 }],
  // Nobody moves. Then: a breath, and chin up.
  [4.75, { tall: 0.9, lean: 0.4, down: 0.6 }], [5.2, { tall: 1.05, lean: -0.1, down: -0.12 }, io], [5.45, { tall: 1, lean: 0.2, down: 0 }], [7.0, { lean: 0.22, down: 0, tall: 1.02 }],
  // Oh! And hands out.
  [7.2, { lean: -0.3, tall: 1.05 }, quick], [7.55, { lean: 0.75, tall: 0.97, down: 0.2 }, quick], [9.1, { lean: 0.65, tall: 0.97, down: 0.2 }],
  // Their own two hands. Nothing in them.
  [9.4, { down: 0.75, lean: 0.25, tall: 1 }], [10.1, { down: 0.75, tall: 1 }], [10.4, { down: -0.15, lean: -0.1, tall: 1.1 }, quick], [10.75, { tall: 0.9, lean: 0.1 }], [11.0, { tall: 1.12, lean: 0.35, down: -0.1 }, quick], [11.35, { tall: 0.97, lean: 0 }], [11.7, { tall: 1, down: 0, lean: 0.08, see: 1.5 }],
]);
const guides = poses([
  [0, { gap: 0.86, down: 0.1, lean: 0.15, tall: 1, roll: 0, y: 0, see: -1.5, z: 0 }], [0.8, { down: 0.1 }], [1.0, { down: 0.5 }], [1.2, { down: 0.1 }],
  [3.65, { lean: 0.15, tall: 1, gap: 0.86 }], [3.88, { lean: 0.1, tall: 0.86, gap: 0.96 }, quick], [4.75, { lean: 0.1, tall: 0.86, gap: 0.96 }], [5.2, { lean: 0.05, tall: 1.02, gap: 0.84 }, io], [6.0, { gap: 0.84 }], [6.97, { lean: 0.05, tall: 1.04, y: 0, gap: 0.76 }],
]);
/** From where the ball is on: `x`, in the room. */
const lands = poses([
  [6.97, { x: 0.7, y: 0, lean: 0.05, tall: 1.04, roll: 0, down: 0, see: -1.5, z: 0 }], [7.1, { lean: -0.1, tall: 0.94 }, quick],
  [7.35, { x: 0.86, y: 0.52, lean: -0.55, tall: 1.12, down: -0.3 }, quick], [7.6, { x: 0.94, y: 0.36, lean: -0.3, tall: 0.86 }, falls], [7.85, { y: 0.52, tall: 1.06, lean: 0.3 }, quick], [8.1, { y: 0.38, tall: 0.94, lean: -0.1, down: 0 }, falls], [8.3, { y: 0.44, tall: 1 }, quick], [8.5, { y: 0.41, roll: 0, lean: 0.05 }],
  [8.75, { down: 0.05 }], [9.0, { down: 0.65 }], [9.4, { down: 0.65 }], [9.65, { down: -0.05 }, quick], [9.85, { x: 0.94, z: 0, tall: 1, y: 0.41, lean: 0 }],
  // Off, and up with both hands.
  [10.05, { tall: 0.84, y: 0.36, lean: 0.5 }], [10.28, { x: 0.9, y: 0.62, z: 0.08, tall: 1.16, lean: 0.1 }, quick], [10.5, { x: 0.86, z: 0.12, y: 0, tall: 1.05 }, falls], [10.6, { tall: 0.82 }, quick], [10.8, { tall: 0.92, lean: -0.2 }], [11.0, { tall: 1.13, lean: 0.35 }, quick], [11.35, { tall: 0.96, lean: 0 }], [11.7, { tall: 1, lean: 0.1, see: -1.5 }],
]);
/** Hand over hand: [from, till, where]; `s` seconds in. */
const LEFT = [[1.3, 1.75, -0.74], [3.0, 3.45, -0.35], [5.95, 6.25, 0.0]].map(([a, b, x]) => [a, b, off(x - 0.2) + 0.2]); // on the bar behind
const RIGHT = [[2.15, 2.6, -0.56], [5.4, 5.75, -0.17], [6.45, 6.75, 0.13]].map(([a, b, x]) => [a, b, off(x - 0.2) + 0.2]); // on the one before us
const along = (rows, first, s, z) => {
  let [x, y] = [first, RAIL.y + 0.05];
  for (const [a, b, to] of rows) {
    const k = seg(s, a, b);
    x = mix(x, to, k);
    y += 0.09 * Math.sin(Math.PI * k);
  }
  return [x, y, z];
};

export function walking(into) {
  const [steel, white] = [clay(INK.sky), clay('#ffffff')];
  const middle = (RAIL.from + RAIL.to) / 2;
  const bars = [RAIL.back, RAIL.front].flatMap((z) => [
    put(pill(0.03, RAIL.to - RAIL.from, white), middle, RAIL.y, z, 0, 0, Math.PI / 2),
    ...[RAIL.from + 0.12, RAIL.to - 0.12].flatMap((x) => [put(pill(0.028, RAIL.y - 0.08, steel), x, RAIL.y / 2, z), put(slab(0.2, 0.12, 0.04, steel, { r: 0.04, bevel: 0.012 }), x, 0.03, z, flat)]),
  ]);
  const round = ball(BALL.r, clay('#8ea0ee'));
  const walker = actor({ tone: '#b9cdf4', hair: HAIR.grey }, 2);
  const guide = actor({ tone: ROLE.nurse }, 5);
  worn(guide.p);
  into.add(bake(together(...bars)), round, walker.p, guide.p);
  return (s, clock, jolt, act) => {
    const it = playing(act);
    const w = walks(s);
    const m = mood(s);
    const quiet = seg(s, 12.4, 13.6);
    // Now and then they look back along the bars: all of that. Or one more step, with nothing to hold.
    const proud = it('looks');
    const [there_, free] = [it.s('steps', 0.8, 1.35) - it.s('steps', -1.6, -1.05), it.t('steps', 0.2, 0.7, -1.0, -0.4)];
    // Look: on one foot. So the other tries it as well.
    const [stands_, copies] = [it.t('one', 0.4, 0.9, -1.4, -0.9), it.t('one', 1.7, 2.3, -1.1, -0.6)];
    const wobbles = copies * Math.sin(it.k * 4.4);
    // Once more on that ball, and now on purpose.
    const [up_, down_] = [it.s('sits', 0.5, 0.95, (k) => k), it.s('sits', -1.15, -0.7, (k) => k)];
    const sits = up_ - down_;
    const makesWay = 0.05 * free;
    const air = Math.sin(Math.PI * up_) + Math.sin(Math.PI * down_);
    const bounces = sits > 0.99 ? 0.05 * (1 - Math.cos((it.k - 0.95) * 5.2)) * (1 - it.s('sits', -1.7, -1.2)) : 0;
    const [look1, low1] = quietly(s) ? glances(s - 13, [[0, 0], [0.5, 0.3], [0, 0.1], [0.25, 0]], { seed: 72, every: [2.5, 6] }) : [0, 0];
    const [look2, low2] = quietly(s) ? glances(s - 13, [[0, 0], [0, 0.35], [-0.5, 0.05], [0.9, 0.3]], { seed: 73, every: [2.2, 6] }) : [0, 0];
    const fives = it.t('five', 0.5, 0.95, -1.2, -0.7);
    // Done: side by side, and out to us. (Forehead to forehead they seemed to kiss; `travelling-heads.mjs --pairs`.) To each other only for what they do together.
    const five1 = it.t('five', 0.2, 0.7, -0.8, -0.2);
    const outward = quiet * (1 - Math.max(five1, 0.7 * stands_, 0.6 * free));
    const going = steps.reduce((k, [at], i) => k + beat(s, at, i < 3 ? 0.62 : 0.42), 0);
    const foot = steps.reduce((k, [at], i) => k + (i % 2 ? -1 : 1) * beat(s, at, i < 3 ? 0.62 : 0.42), 0);
    walker.put({ ...m, x: w.x + 0.08 * there_, z: 0, turn: mix(mix(1.25, 0.5, outward), 0.75, proud * (1 - outward)), y: 0.035 * going + 0.12 * jolt, roll: m.roll + 0.06 * foot + 0.16 * stands_, down: m.down + 0.12 * proud + low1 * (1 - proud) + 0.35 * free - 0.1 * sits, see: mix(mix(m.see, 0.4, outward) - 0.6 * look1, -1.2, proud), tall: m.tall + 0.03 * stands_ + 0.06 * fives, lean: m.lean + 0.15 * fives }, clock);

    const on = s > 6.97;
    const g = on ? lands(s) : guides(s);
    if (!on) g.x = w.x + BACK + g.gap;
    g.x += APART;
    const nods = 0.35 * it.t('looks', 1.4, 1.7, 1.9, 2.3) + 0.3 * it.t('steps', -1.0, -0.7, -0.5, -0.1);
    Object.assign(g, { x: g.x + makesWay + 0.16 * ease.sine(clamp(sits)), z: g.z - 0.36 * ease.sine(clamp(sits)), y: g.y + 0.41 * clamp(sits) + 0.26 * air + bounces, tall: g.tall + 0.1 * air - 0.09 * it.t('sits', 0.25, 0.42, 0.45, 0.55) - 0.08 * it.t('sits', -1.4, -1.25, -1.2, -1.05) - 0.12 * it.t('sits', -0.7, -0.62, -0.58, -0.35) + 0.6 * (bounces - 0.03 * (sits > 0.99 ? 1 : 0)) + 0.05 * fives, roll: g.roll + 0.1 * copies + 0.08 * wobbles, lean: g.lean + 0.05 * free + 0.15 * fives, down: g.down + low2 + 0.2 * stands_ - 0.1 * sits, see: mix(g.see, -0.35, outward) + 0.7 * look2 });
    guide.put({ ...g, turn: mix(-1.2, -0.45, outward), y: g.y + (on ? 0 : 0.03 * going) + 0.12 * jolt, roll: g.roll - (on ? 0.05 * Math.sin((s - 7.3) * 7) * (1 - seg(s, 7.4, 8.6)) : 0.05 * foot), down: g.down + nods }, clock);

    // The ball gives, and comes back; and afterwards it rolls aside.
    const under = on ? clamp((guide.p.position.y - 0.41) / 0.3 + 0.12, -0.3, 0) * span(s, 7.3, 7.6, 10.0, 10.15) : 0;
    const sat = Math.max(span(s, 7.4, 7.6, 10.0, 10.2), it.t('sits', 0.9, 1.05, -1.2, -1.05) * (1 - 5 * bounces));
    const rolls = seg(s, 10.1, 11.1, quick);
    const pushed = 0.03 * beat(s, 6.95, 0.35);
    const h = 1 - 0.2 * sat + under;
    round.scale.set(1 / Math.sqrt(h), h, 1 / Math.sqrt(h));
    round.position.set(BALL.x + 0.08 * rolls + pushed, BALL.r * h + 0.05 * jolt, BALL.z - 0.22 * rolls);

    // The rail is held; then it is not; and it is not even missed.
    const lets = seg(s, 7.15, 7.5, quick);
    const own = span(s, 9.2, 9.6, 10.15, 10.4);
    const lifts = seg(s, 10.35, 10.7);
    const claps = seg(s, 10.86, 11.0, falls);
    const parts = seg(s, 11.05, 11.5);
    const meet = (z) => [(w.x + 0.86 + APART) / 2, 1.34 - 0.02 * claps, z];
    const ready = 1 - seg(s, 11.7, 12.3);
    // (Again. It was good.) Up, back a little, and together.
    const high = (z, me) => [mix(me < 0 ? w.x + 0.12 : 0.78, (w.x + 0.86 + APART) / 2 + 0.055 * me, it.t('five', 0.95, 1.15, 1.3, 1.6)), 1.34, z];
    walker.p.hands(
      hold(walker.to(along(LEFT, -0.97, s, RAIL.back)), [[lets, walker.to([w.x + 0.44, 0.46, -0.2])], [own, walker.to([w.x + 0.42, 0.5, -0.12])], [lifts, walker.to([w.x + 0.03, 1.36, -0.22])], [claps, walker.to(meet(-0.1).map((v, i) => v - (i ? 0 : 0.055)))], [parts, [-0.52, 0.9, 0.3]], [1 - ready, [-0.4, 0.55, 0.14]], [Math.max(free, stands_), [-0.6, 0.86, 0.12]], [five1, walker.to(high(-0.1, -1))]]),
      hold(walker.to(along(RIGHT, -0.95, s, RAIL.front)), [[lets, walker.to([w.x + 0.44, 0.46, 0.26])], [own, walker.to([w.x + 0.42, 0.5, 0.14])], [lifts, walker.to([w.x + 0.03, 1.36, 0.36])], [claps, walker.to(meet(0.2).map((v, i) => v - (i ? 0 : 0.055)))], [parts, [0.52, 0.9, 0.3]], [seg(s, 11.7, 12.3), walker.to([0.12, RAIL.y + 0.05, RAIL.front])], [Math.max(free, stands_), [0.6, 0.86, 0.12]], [five1, walker.to(high(0.2, -1))]])
    );
    const dart = span(s, 3.66, 3.88, 4.8, 5.3);
    const shows = span(s, 5.0, 5.35, 6.6, 6.95); // both palms: that was all you
    const flung = span(s, 7.05, 7.3, 8.1, 8.6);
    const [lift2, clap2] = [seg(s, 10.1, 10.45), seg(s, 10.86, 11.0, falls)];
    const beckon = 0.05 * Math.sin(s * 6) * span(s, 0.7, 0.9, 1.4, 1.6);
    const gx = guide.p.position.x;
    const base = (k) => [k * 0.3, 0.74, 0.46 + beckon];
    const calm = seg(s, 11.7, 12.4);
    guide.p.hands(
      hold(base(-1), [[dart, guide.to([w.x + 0.28, 0.5, 0.36])], [shows, [-0.42, 0.95, 0.34]], [flung, [-0.62, 1.15 + 0.08 * Math.sin(s * 12), 0.05]], [span(s, 8.3, 8.7, 10.0, 10.2), [-0.34, 0.36, 0.2]], [lift2, guide.to([gx - 0.03, 1.36, 0.36])], [clap2, guide.to(meet(0.2).map((v, i) => v + (i ? 0 : 0.055)))], [parts, [-0.52, 0.9, 0.3]], [calm, [-0.09, 0.62, 0.42]], [free, guide.to([w.x + 0.4 + 0.1 * there_, 0.66, 0.3])], [Math.max(copies, 0.8 * clamp(air)), [-0.62, 0.92 + 0.08 * wobbles, 0.12]], [clamp(sits) * (1 - clamp(air)), [-0.3, 0.42, 0.3]], [five1, guide.to(high(0.2, 1))]]),
      hold(base(1), [[dart, guide.to([w.x + 0.28, 0.52, -0.32])], [shows, [0.42, 0.95, 0.34]], [flung, [0.62, 1.15 + 0.08 * Math.sin(s * 12 + 1), 0.05]], [span(s, 8.3, 8.7, 10.0, 10.2), [0.34, 0.36, 0.2]], [lift2, guide.to([gx - 0.03, 1.36, -0.22])], [clap2, guide.to(meet(-0.1).map((v, i) => v + (i ? 0 : 0.055)))], [parts, [0.52, 0.9, 0.3]], [calm, [0.09, 0.63, 0.43]], [free, guide.to([w.x + 0.4 + 0.1 * there_, 0.68, -0.26])], [Math.max(copies, 0.8 * clamp(air)), [0.62, 0.92 - 0.08 * wobbles, 0.12]], [clamp(sits) * (1 - clamp(air)), [0.3, 0.42, 0.3]], [five1, guide.to(high(-0.1, 1))]])
    );
  };
}

// ── how to hold them ─────────────────────────────────────────────────
/**
 * "Who, me?" You. The child goes over, slowly, with four hands under it;
 * then with three; with two. The new parent does not dare to breathe. So
 * they are shown, with empty arms: like this. It loosens; a very small hand
 * comes out and finds a face. And the other one goes off on their toes,
 * and is still rocking nothing at all.
 */
const nurses = poses([
  [0, { x: -0.56, z: 0.0, turn: 0.75, see: 0.75, down: 0.7, lean: 0.1, tall: 1, y: 0 }], [0.5, { see: 0.75, down: 0.7 }], [0.8, { see: 1.45, down: 0 }, quick], [1.7, { down: 0, tall: 1 }], [1.9, { down: 0.45 }], [2.15, { down: 0 }],
  [2.9, { lean: 0.05, turn: 0.75 }], [3.1, { tall: 0.96, down: 0.5 }], [4.4, { lean: 0.4, turn: 1.0, tall: 1, down: 0.45, x: -0.48 }, io], [5.0, { lean: 0.4, x: -0.48 }], [5.5, { lean: 0, turn: 0.95, down: 0, see: 1.45, x: -0.56, tall: 1.02 }],
  [6.6, { down: 0 }], [6.9, { down: 0.3 }], [7.3, { down: 0 }], [8.9, { x: -0.56, z: 0, tall: 1, down: 0 }], [9.1, { tall: 1.12 }], [10.3, { x: -0.82, z: -0.12, tall: 1.12, turn: 0.95 }, (k) => k], [10.5, { tall: 1 }],
  // Still rocking. Oh.
  [11.5, { see: 1.4, down: 0.05 }], [11.8, { see: 1.0, down: 0.8 }, quick], [12.4, { see: 1.0, down: 0.8 }], [12.65, { see: 0.2, down: -0.05, tall: 1.05 }, quick], [13.4, { see: 0.2, down: -0.05, tall: 1.05 }], [13.75, { see: 1.4, down: 0.1, tall: 1, turn: 0.95, lean: 0.05 }],
]);
const parents = poses([
  [0, { x: 0.54, z: 0.0, turn: -0.62, see: -1.3, down: 0.5, lean: 0.3, tall: 1, y: 0 }], [0.85, { see: -1.35, down: 0.5, lean: 0.3 }], [1.1, { down: -0.1, lean: -0.45, tall: 1.07 }, quick], [1.8, { down: -0.1, lean: -0.4, tall: 1.05 }], [2.2, { lean: 0.05, tall: 0.96, down: 0.5 }], [2.7, { down: 0.5, tall: 1.0 }], [2.95, { tall: 1.05, down: 0.2 }], [3.2, { tall: 0.98, down: 0.5, lean: 0.2, see: -1.1 }],
  // Do not. Breathe.
  [4.4, { lean: 0.15, tall: 1.0, see: -0.7, down: 0.6 }], [4.8, { tall: 1.1, lean: -0.35, down: 0.35 }, quick], [6.2, { tall: 1.1, lean: -0.35, down: 0.35, see: -0.7 }], [6.45, { see: -1.35, down: -0.05 }], [7.4, { see: -1.35, down: 0 }], [7.7, { tall: 1.07, lean: -0.2, down: 0.1 }], [8.5, { tall: 0.96, lean: 0.12, see: -0.62, down: 0.62 }, io], [9.0, { tall: 1, down: 0.7 }],
  [9.4, { down: 0.75, lean: 0.12 }], [9.9, { down: 1.15, lean: 0.35, tall: 0.97 }], [11.2, { down: 1.15, lean: 0.35 }], [12.0, { down: 0.85, lean: 0.2, tall: 1 }],
]);
const HEAD_AT = [-0.34, 0.06, 0.11]; // under its head, and under its bottom (on the child)
const REAR_AT = [0.34, 0.05, 0.12];

export function holding(into) {
  const parent = actor({ tone: '#d3def6', hair: HAIR.dark, bun: true }, 3);
  const nurse = actor({ tone: ROLE.guide }, 4);
  worn(nurse.p);
  const child = infant({ size: 0.62 });
  child.rotation.order = 'YXZ';
  const fist = ball(0.062, child.parts.head.material);
  child.add(fist);
  into.add(parent.p, nurse.p, child);
  const point = v3();
  return (s, clock, jolt, act) => {
    const it = playing(act);
    const sway = Math.sin(clock * 1.5);
    const [n, p] = [nurses(s), parents(s)];
    const [first, shown] = [1 - seg(s, 2.6, 3.0), span(s, 5.7, 6.3, 12.0, 12.35)];
    const again = it('rocks'); // it is in the arms
    const peeks = it.t('peeks', 0.3, 1.1, -1.0, -0.4);
    const [shows, yawns] = [it('shows'), it.t('yawns', 0.5, 1.1, -1.1, -0.5)];
    const finds2 = it('finds');
    const [look1, low1] = quietly(s) ? glances(s - 13, [[0, 0], [0.1, 0.35], [0, 0.1], [0, 0.3], [0, 0]], { seed: 74, every: [2.4, 6] }) : [0, 0];
    const [look2, low2] = quietly(s) ? glances(s - 13, [[0, 0], [0, 0.1], [-0.65, -0.75], [0, 0]], { seed: 75, every: [3, 7] }) : [0, 0];
    const rocks = seg(s, 7.4, 9.2);
    const tiptoe = span(s, 9.0, 9.2, 10.2, 10.4) * Math.abs(Math.sin((s - 9) * 7.5));
    nurse.put({ ...n, x: n.x + 0.13 * peeks, tall: n.tall + 0.09 * peeks, lean: n.lean + 0.45 * peeks, see: n.see + look1, down: n.down + low1 + 0.35 * peeks + 0.12 * shows * Math.sin(it.k * 4) + 0.3 * yawns, size: 0.8, y: 0.05 * tiptoe + 0.12 * jolt, roll: 0.075 * sway * Math.max(0.7 * first, shown, 0.6 * again) + 0.05 * tiptoe * Math.sin((s - 9) * 7.5) }, clock);
    parent.put({ ...p, turn: p.turn + 0.42 * shows, see: mix(p.see + look2, 0.1, shows * it.t('shows', 0.7, 1.2, -1.3, -0.8)), down: mix(p.down + low2 + 0.3 * finds2, 0.12, Math.max(0.9 * shows * it.t('shows', 0.7, 1.2, -1.3, -0.8), 0)) + 0.15 * yawns, lean: p.lean + 0.2 * finds2 - 0.3 * shows, tall: p.tall + 0.03 * yawns - 0.02 * finds2, size: 0.83, y: 0.12 * jolt, roll: 0.065 * sway * rocks * (1 - 0.8 * yawns) }, clock);

    // From the one's arms into the other's, along a slow line, and never without two hands under it.
    const over = seg(s, 3.2, 4.5);
    const [a, b] = [nurse.on([0.04, 0.62, 0.53]), parent.on([0.0, 0.6, 0.54])];
    const c = lerp(a, b, over);
    child.position.set(c[0], c[1] - 0.05 + 0.07 * Math.sin(Math.PI * over), c[2] + 0.02);
    child.rotation.set(0.3, mix(0.25, -0.22, over), mix(-0.12, -0.1, over) + mix(nurse.p.rotation.z, parent.p.rotation.z, over));
    child.breathe(breath(clock, 3));
    // A very small hand.
    const finds = Math.max(span(s, 9.5, 10.0, 11.5, 12.1), it.t('finds', 0.8, 1.4, -1.2, -0.5));
    child.updateMatrix();
    point.set(...parent.on([-0.06, 1.0, 0.44])).applyMatrix4(back.copy(child.matrix).invert());
    const idle = [-0.1, 0.36, 0.16];
    const up = lerp(idle, point.toArray(), finds).map((v, i) => mix(v, [-0.16, 0.66, 0.16][i], yawns)); // (or straight up: a yawn)
    up[2] += 0.02 * Math.sin(clock * 3) * finds;
    fist.position.set(...up);
    const under = (q) => point.set(...q).applyMatrix4(child.matrix).toArray();

    const [headN, rearN] = [1 - seg(s, 4.85, 5.2), 1 - seg(s, 4.55, 4.85)];
    const bed = (k) => [k * 0.24, 0.64 + 0.03 * k * sway, 0.46]; // arms with nothing in them
    const [me, wipes] = [span(s, 1.0, 1.25, 1.8, 2.1), span(s, 2.15, 2.3, 2.6, 2.8)];
    const calm = seg(s, 13.4, 14.0);
    const folded = (k) => [k * 0.08, 0.6, 0.42];
    const empty = Math.max(seg(s, 5.5, 5.9) * (1 - calm), again);
    const wow = span(s, 12.3, 12.6, 13.3, 13.6);
    nurse.p.hands(
      hold(hold([-0.38, 0.6, 0.2], [[headN, nurse.to(under(HEAD_AT))]]), [[calm, folded(-1)], [empty, bed(-1)], [wow, [-0.3, 0.72, 0.42]]]),
      hold(hold([0.38, 0.6, 0.2], [[rearN, nurse.to(under(REAR_AT))]]), [[calm, folded(1)], [empty, bed(1)], [wow, [0.3, 0.72, 0.42]]])
    );
    const [headP, rearP] = [seg(s, 3.35, 4.0), seg(s, 3.75, 4.45)];
    const wipe = 0.09 * Math.sin((s - 2.15) * 12);
    // Half out, half back: they would, if they knew how.
    const dares = 0.06 * Math.sin(s * 2.2);
    parent.p.hands(
      hold([-0.3, 0.68, 0.36 + dares], [[me, [-0.06, 0.84, 0.36]], [wipes, [-0.36, 0.5 + wipe, 0.16]], [span(s, 2.75, 3.0, 9, 10), [-0.32, 0.62, 0.5]], [headP, parent.to(under([HEAD_AT[0] - 0.03, HEAD_AT[1] - 0.01, HEAD_AT[2] - 0.1]))]]),
      hold([0.3, 0.68, 0.36 + dares], [[me, [0.3, 0.9, 0.3]], [wipes, [0.36, 0.5 - wipe, 0.16]], [span(s, 2.75, 3.0, 9, 10), [0.3, 0.6, 0.5]], [rearP, parent.to(under([REAR_AT[0] + 0.05, REAR_AT[1], REAR_AT[2] + 0.02]))]])
    );
  };
}

/** The piece is over, and everybody is at rest. */
function quietly(s) {
  return s > 13;
}
/** When each of them is done. */
export const ENDS = { bedside: 15, walking: 13.6, holding: 16 };
