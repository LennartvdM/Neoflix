/**
 * The family sees it: "Can the family see it?"
 *
 * JOURNEY. A few steps on, in the hall of the chapter it closes (CHAPTER in places.js). The
 * same two parents, and now they sit there with their child. The recording, hands and
 * child only, slows down, and all but turns its head. Will it turn round?
 * Somebody is with the recording, in all four: the answer is theirs to give.
 * LEIDEN. It turns to them and its light falls on them. A small copy goes
 * over his head and into his lap, and there it stays. They say something; it is
 * written down, and the note goes on the edge of the screen. (Until 2026-12-23 a
 * line came out of a mouth and wound round the screen.)
 * VIENNA. It turns to them, and we sit behind them: they watch together, and
 * who stands beside it tells. And every so often the child goes up between them,
 * into the air, to see itself (`UPS`): that is the "with" in their answer.
 * PHILADELPHIA. It stops beside them, and they have the child itself. One
 * asks; the answer is no, and whoever is with it turns it away from them.
 * Now and then one asks again: a shake of the head.
 * MELBOURNE. It is further on still, small, turned away, a hand on it; and we
 * have come close to the three of them. The breath in the arms is what glows.
 *
 * Going from one unit to another is going round the recording: the pair is
 * placed by an angle and a distance from the middle, so it never crosses it.
 * What there is to tell runs from when a unit was chosen (`loop`), also in the
 * one that is being left; and it is told again, but not on the beat (`reel`): in
 * between they sit there with it, and with each other.
 *
 * `melt`, `blend`, `present` and `loop` are used by other scenes too.
 */
import * as THREE from 'three';
import { gives } from '../notice.js';
import { leads } from '../pointing.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { asDrawn, HAIR, INK, breath, clamp, clay, ease, grow, infant, mesh, mix, person, seg, span, v3, ROLE, ball, slab } from '../kit.js';
import { BOX, HOME } from '../hero.js';
import { headcam } from '../headcam.js';
import { brings } from '../brings.js';
import { plays, screenOf } from '../carry.js';
import { grasp } from '../acting.js';
import { NEAR, SIGNS, balloon } from './asks.js';
import { improv, settles, whole } from '../improv.js';
import { life, reel } from '../life.js';

/** Everything in `group` in one mesh per colour, a little coarser (for what never moves in itself). */
export function melt(group) {
  group.updateMatrixWorld(true);
  const by = new Map();
  group.traverse((o) => {
    if (!o.isMesh) return;
    const { type, parameters: q } = o.geometry;
    const coarse = {
      CapsuleGeometry: () => new THREE.CapsuleGeometry(q.radius, q.height, 5, 12),
      SphereGeometry: () => new THREE.SphereGeometry(q.radius, 24, 16),
      ExtrudeGeometry: () => new THREE.ExtrudeGeometry(q.shapes, { ...q.options, bevelSegments: 3, curveSegments: 9 }).center(),
      LatheGeometry: () => new THREE.LatheGeometry(q.points.filter((_, i) => i % 2 === 0), 32),
    };
    const geo = ((g) => (g.index ? g.toNonIndexed() : g.clone()))(coarse[type]?.() ?? o.geometry).applyMatrix4(o.matrixWorld);
    for (const name of Object.keys(geo.attributes)) if (!['position', 'normal'].includes(name)) geo.deleteAttribute(name);
    const key = o.material.color.getHexString();
    if (!by.has(key)) by.set(key, { material: o.material, all: [] });
    by.get(key).all.push(geo);
  });
  const out = new THREE.Group();
  by.forEach(({ material, all }) => out.add(mesh(mergeGeometries(all), material)));
  return out;
}

/** Mixes two layouts, field by field (numbers, one level of objects). */
export function blend(a, b, k) {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const out = {};
  for (const f in b) out[f] = typeof b[f] === 'object' ? blend(a[f], b[f], k) : mix(a[f], b[f], k);
  return out;
}

// ── the places ───────────────────────────────────────────────────────
const DEG = Math.PI / 180;
const JOURNEY = 3.6;
const LAP = 13; // seconds in which it is told
const AGAIN = [
  null,
  reel((n, r) => [[0, 8.6, mix(9, 16, r(1))], [8.6, LAP, mix(2.5, 5, r(2))]], { seed: 12 }), // they watch it
];
/** One of them looks up after it, now and then; or the one looks at the other. */
const LOOKS = [2, 3].map((n) => improv({ looks: [3, 4.8] }, { seed: 20 + n, pause: [4.5, 11] }));
const PAIR = improv({ asks: [3, 4.6] }, { seed: 24, pause: [4, 10] });
/** Vienna: the child goes up to see; the first time soon, or who walks on has never seen it. */
const UPS = improv({ up: [6.6, 8.4] }, { seed: 31, pause: [8, 15] });
const firstUp = (() => {
  let at = 0;
  while (!UPS(at).is) at += 0.05;
  return at - UPS(at).k;
})();
const UP = { soon: 2.2, x: 0.02, y: 1.62, z: 0.5, by: 0.17 }; // between their heads and over them, in the pair's own space; `by`: a hand on either side
const UPRIGHT = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -Math.PI / 2, -Math.PI / 2, 'YXZ')); // (its face to the screen)
/**
 * pair: where the parents are, `a` degrees round the middle (0 = right,
 *   90 = towards us) at distance `r`, facing `f` (degrees, 0 = towards us)
 * light: how much of the picture falls on them; down: they look at the child
 */
const WAIT = { pair: { a: -16, r: 2.75, f: -30, wide: 1 }, hero: { x: 0, y: 1.42, z: 0, ry: 0.2, s: 1 }, cam: { x: 0, y: 2.5, z: 12.4, tx: 0, ty: 1.32 }, light: 0, down: 0.5 };
const PLACES = [
  { pair: { a: 4, r: 2.2, f: -34, wide: 1.2 }, hero: { x: -1.3, y: 1.5, z: -0.15, ry: 0.74, s: 1 }, cam: { x: 0.7, y: 2.6, z: 11, tx: 0.05, ty: 1.3 }, light: 1, down: 0 },
  { pair: { a: 90, r: 2.6, f: 180, wide: 1.5 }, hero: { x: 0, y: 2.3, z: -0.7, ry: 0, s: 1.15 }, cam: { x: 0.5, y: 3.3, z: 12.2, tx: 0, ty: 1.62 }, light: 1, down: 0 },
  { pair: { a: 196, r: 2.75, f: 36, wide: 1.12 }, hero: { x: 1.22, y: 1.42, z: 0.1, ry: 0.12, s: 0.9 }, cam: { x: -0.5, y: 2.5, z: 12, tx: -0.1, ty: 1.3 }, light: 0, down: 1 },
  { pair: { a: 112, r: 3.0, f: 14, wide: 1.08 }, hero: { x: 2.1, y: 1.8, z: -3.6, ry: 2.1, s: 1 }, cam: { x: -0.7, y: 2.1, z: 10.8, tx: 0.15, ty: 1.2 }, light: 0, down: 1 },
];
/** The same angle, written as near to `from` as it can be. */
const near = (from, to) => to - 360 * Math.round((to - from) / 360);
function step(a, b, k) {
  const to = { ...b, pair: { ...b.pair, a: near(a.pair.a, b.pair.a), f: near(a.pair.f, b.pair.f) } };
  return blend(a, to, k);
}
/** How much of a scene is there: it goes with `out`; who comes back to it from the other side finds it growing in. */
export const present = ({ t, entered, out }) => (1 - out) * (t > entered + 0.01 ? seg(entered, 0, 1.1) : 1);
/**
 * Seconds the loop of unit `n` has been running: from the end of the
 * journey, or, chosen later, from `wait` seconds into the passage.
 */
export function loop({ t, unit, prev, since, prevSince }, n, journey, wait = 1.4) {
  if (n !== unit && n !== prev) return 0;
  const ago = n === unit ? since : prevSince;
  const first = ago >= t - journey * 0.6 - 0.002; // it was there when the visitor came
  return Math.max(first ? t - journey : Math.min(ago - wait, t - journey), 0);
}
const only = (unit, n) => (unit === n ? 1 : 0);

/**
 * Somebody is with the recording, everywhere: the answer is theirs to give.
 * Leiden's hands the copy over, listens, and sticks what was said on the screen;
 * `[from, which parent]`, seconds after they have sat down. The notes stay.
 */
const NURSE = 1.14;
const NOTED = [[5.8, 0], [17, 1], [30, 0], [47, 1]];
const NOTE = { talks: [0, 0.4, 2.4, 2.8], writes: [1.4, 1.8, 3.6, 3.9], sticks: [4.0, 5.0], back: [5.3, 6] };
/** Where they stand: Vienna, Philadelphia, Melbourne; what the free hand is on. */
// From the one unit to the other whoever stands there walks round it all, and the screen turns: how far round (to the back is less than 0),
// and in how many seconds. Round the back of the pair; between Vienna and Melbourne round the front. (Tried out with travelling-clips.)
const ROUND = { 12: [-2.9, 2], 20: [-3, 1.9], '02': [-2.4, 2.2], 30: [-2.4, 2.2], 13: [2.6, 2.2], 31: [2.6, 2.2] };
const STANDS = [null, { x: 2.4, z: 0.35, turn: -0.55 }, { x: -0.95, z: -0.75, turn: -1.3 }, { x: 0.75, z: -3.65, turn: -0.35 }];
/**
 * Philadelphia's: when one of them first asks, whoever is with it says no, goes to its near edge
 * and turns it away from them; and stays there. After that a shake of the head is enough. In
 * seconds after the question began. `away`: how far it is turned; `by`: where they stand, from that edge.
 */
const TURNS = { goes: [2.4, 3.3], turns: [3.3, 5], back: [5.1, 5.9], away: 0.84, by: [-0.76, -0.34], faces: 1.12, then: -1.42 };
const RIM = BOX.d / 2 - 0.12; // how far to the front the screen itself hangs
const FIRST = (() => {
  let at = 0;
  while (!LOOKS[0](at).is) at += 0.05;
  return at - LOOKS[0](at).k;
})();
/** The time their asking goes by: Philadelphia's first one comes at once, or who walks on never sees the answer given. */
const SOON = 1.2;
const timeOf = (now, n) => loop(now, n, JOURNEY) + (n === 2 ? FIRST - SOON : 0);
const ends = (t, [a, b, c, d]) => span(t, a, b, c, d);

/** Three dots: somebody is talking. */
const DOTS = () => new THREE.Group().add(...[-0.18, 0, 0.18].map((x) => {
  const dot = ball(0.055, clay(INK.indigo));
  dot.position.x = x;
  return dot;
}));
/** Leiden's copy, `k` of the way from who gives it, over his head, into his lap; in the pair's own space. */
const copyAt = (k, out) => out.set(mix(0.42, 0.6, seg(k, 0, 0.5)), k < 0.5 ? mix(1.35, 2.25, seg(k, 0, 0.4)) : mix(2.25, 0.64, seg(k, 0.5, 1)), k < 0.5 ? mix(-0.5, 0.2, seg(k, 0.1, 0.5)) : mix(0.2, 0.7, seg(k, 0.5, 0.75)));
const hold2 = (hands, k, to) => (k > 0.001 ? to().map((one, i) => one.map((v, n) => mix(hands[i][n], v, k))) : hands);

export default function shown({ scene }) {
  const group = new THREE.Group();
  const film = headcam(scene);
  const by = brings(scene, group);
  const lens = { ...film, of: 'shown', on: false, whole: false };

  // The parents, each on a seat, their child in the arms of the first.
  const pair = new THREE.Group();
  const seatStuff = clay(INK.sky);
  const seatShape = new THREE.LatheGeometry(new THREE.SplineCurve([[0, 0], [0.36, 0.005], [0.43, 0.05], [0.44, 0.2], [0.4, 0.3], [0, 0.32]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(40), 48);
  const parents = [0, 1].map((i) => {
    const seat = mesh(seatShape, seatStuff);
    const p = person({ tone: '#d7e2f3', hair: i ? HAIR.fair : HAIR.dark, bun: !i });
    p.position.y = 0.3;
    const one = new THREE.Group();
    one.add(seat, p);
    pair.add(one);
    return { one, p };
  });
  const child = infant({ size: 0.8 });
  child.parts.wrap.material.color.set('#c0d0ee'); // wrapped, so it is seen against their white
  parents[0].p.parts.upper.add(child);
  group.add(pair);

  // What falls on them.
  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      uniforms: { k: { value: 0 } },
      transparent: true,
      depthWrite: false,
      vertexShader: 'varying vec2 vP; void main(){ vP=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform float k; varying vec2 vP; void main(){ float o=pow(max(1.-dot(vP,vP),0.),1.6)*k; if(o<.004) discard; gl_FragColor=vec4(.95,1.,1.,o); }',
    })
  );
  pool.rotation.x = -Math.PI / 2;
  pool.renderOrder = 1;
  group.add(pool);

  // Leiden: the copy, and what comes of what they say. And who is with it.
  const copy = leads(gives(screenOf(film, 0), 'rocks'), 'copy');
  const box = new THREE.Object3D();
  const nurse = person({ tone: ROLE.nurse });
  const notes = NOTED.map((_, i) => {
    const g = new THREE.Group();
    g.add(slab(0.36, 0.34, 0.03, clay([INK.mint, '#ffffff', INK.sky, '#ffffff'][i]), { r: 0.03, bevel: 0.01 }));
    [0.07, 0, -0.07].forEach((y, l) => {
      const line = slab(l === 2 ? 0.13 : 0.22, 0.022, 0.012, clay(INK.indigo), { r: 0.01, bevel: 0.002 });
      line.position.set(l === 2 ? -0.045 : 0, y, 0.026);
      line.castShadow = false;
      g.add(line);
    });
    return g;
  });
  const [theirs, answer] = [balloon({ ...SIGNS, talk: DOTS }), balloon({ ...SIGNS, talk: DOTS })];
  group.add(copy, box, nurse, ...notes, theirs, answer);
  const [a, b, c, d] = [v3(), v3(), v3(), v3()];
  const tips = new THREE.Quaternion();
  const wags = new THREE.Euler();

  return {
    group,
    lens,
    rides: true,
    journey: JOURNEY,
    near: NEAR,
    turn: 2.2,
    still: (u) => JOURNEY + [14.4, 11.4, 14.4, 9.9][u], // with their own copy; explained; no; no
    update(now) {
      // What stands here is measured by where it is in the world, and put in the room: so with the room in the middle of it.
      const shifted = group.position.x;
      group.position.x = 0;
      const { t, unit, prev, since, out, clock, hero, cam } = now;
      const here = present(now);
      // Where everything is: on the way in, round the question, or there.
      const come = seg(t, 1.1, 2.9, ease.sine);
      const round = prev === null ? 1 : seg(since, 0, 1.9, ease.sine);
      const from = prev === null ? PLACES[unit] : PLACES[prev];
      const there = round < 1 ? step(from, PLACES[unit], round) : PLACES[unit];
      // They sit there already; and past Philadelphia's, who sit on this side, it goes by the front.
      const at = { ...step({ ...WAIT, pair: there.pair }, there, come), pair: there.pair };
      const far = now.left || t - now.entered > 0.5 ? 0 : now.away ?? 0;
      const past = unit === 2 ? span(t, 0.1, 0.9, 2.3, JOURNEY) : 0;
      const how = (n) => (prev === null ? only(unit, n) : mix(only(prev, n), only(unit, n), round)) * come;
      const [L, V, P, M] = [how(0), how(1), how(2), how(3)];
      const turnOf = (n) => AGAIN[n](loop(now, n, JOURNEY));
      const lapOf = (n) => turnOf(n).p;
      const T = loop(now, 0, JOURNEY); // Leiden's: once, and what is done stays done

      // The recording: on its way, slower, all but a turn of the head.
      const doubt = span(t, 1.5, 2.1, 2.2, 2.9);
      const going = 1 - seg(t, 1.0, 2.3);
      const { x, y, z, s } = at.hero;
      const since2 = timeOf(now, 2) - FIRST; // Philadelphia's: since it was asked
      const ry = at.hero.ry + TURNS.away * seg(since2, ...TURNS.turns, ease.sine) * P;
      const start = seg(t, 0, 1.1);
      const on = 0.09 * settles(clock, { seed: 25, every: [5, 10], takes: 2.4 })[0] * (P + M);
      Object.assign(hero, {
        x: mix(HOME.x, x, start) + on,
        y: y + 0.035 * Math.sin(clock * 0.8),
        z: z - on * M * 2 + 1.5 * past,
        ry: ry * start + 0.22 * doubt,
        rz: -0.035 * start * going,
        s,
      });
      Object.assign(hero, plays(film, lens, group, now, { stand: 1, says: 0, alone: 1 }));
      by.goes(now, hero, { stops: 3.1, lane: -2.6, clear: { z: -2.5 } }); // (deep: behind who and what stands in the room that is left)
      Object.assign(cam, there.cam); // the room's own picture, from the door on

      // The parents: they come by from the right as it reaches them.
      const w = at.pair.a * DEG;
      pair.position.set(Math.cos(w) * at.pair.r + far + out * 0.6 * Math.cos(w), 0, Math.sin(w) * at.pair.r);
      pair.rotation.y = at.pair.f * DEG;
      grow(pair, seg(here, 0.05, 0.9), 1.1);

      // Leiden, beat by beat.
      const lean = span(T, 2.6, 3.6, 5, 6);
      const touch = seg(T, 3.6, 4.8);
      const over = seg(T, 0.5, 2.8, ease.sine); // the copy, from behind him into his hands
      const beat = NOTED.findLastIndex(([at_]) => T >= at_);
      const said = beat < 0 ? -1 : T - NOTED[beat][0];
      const speaker = beat < 0 ? 0 : NOTED[beat][1];
      const talk = ends(said, NOTE.talks);
      const gaze = Math.max(span(T, 2.4, 3.2, 4.9, 5.7), 0.9 * whole(PAIR(Math.max(T - 7, 0)), 0.9) * (1 - ends(said, [0, 0.6, 5.5, 6.1])));
      // Vienna: one turns to the other, and the child is lifted to see.
      const lift = span(lapOf(1), 1.5, 3.4, 9.4, 11.4) * V;
      const aside = Math.max(span(lapOf(1), 4.2, 5.4, 6.8, 8), 0.8 * whole(PAIR(loop(now, 1, JOURNEY)), 0.9) * turnOf(1).rest) * V;
      const up_ = UPS(loop(now, 1, JOURNEY) + firstUp - UP.soon);
      const high_ = up_.is && loop(now, 1, JOURNEY) > 0 ? span(up_.k, 0, 2, up_.lasts - 2.2, up_.lasts, ease.sine) * V : 0;
      // No: once a round one of them looks up after it, and back to the child.
      const looks = (n) => whole(LOOKS[n - 2](timeOf(now, n)), 1.1);
      const up = looks(2) * P + looks(3) * M;
      const down = at.down;
      const wide = at.pair.wide;
      const b1 = breath(clock);
      parents.forEach(({ one, p }, i) => {
        const side = i ? 1 : -1;
        one.position.x = (side * wide) / 2;
        one.rotation.y = -side * (0.16 + 0.12 * down) + (i ? -0.1 : 0.1) * V;
        const turn = i ? (-0.75 * talk) * L - 0.9 * aside - 0.75 * down * (1 - up) + 0.5 * up : 0.55 * gaze * L + 0.35 * aside + 0.2 * down - 0.5 * talk * L;
        const bow = i ? 0.95 * gaze * L + 0.75 * down * (1 - up) : 0.55 * gaze * L + 0.95 * down;
        const sees = (v_, to) => mix(v_, to, high_); // both of them look at the child, not at the screen
        // And small things: how one sits, where one looks. The hands have the child.
        const own = life(t, 400 + i, { at: [[0, 0], [0.12, 0.1], [-0.1, 0], [0.05, 0.18], [-0.05, -0.08]], every: [2.5, 6.5] });
        p.rotation.z = own.roll * come;
        p.scale.y = 1 + (own.tall - 1) * 0.7 * come;
        p.look(sees(turn + own.look * come, i ? -0.75 : 0.75), sees(bow + own.down * 0.6 * come, -0.25)).lean(0.12 + 0.34 * lean * L + 0.2 * lift + 0.14 * down * (1 - (i ? up : 0))).bob(clock, i + 7);
      });
      const rock = 0.05 * Math.sin(clock * 0.7);
      child.position.set(0.06 + rock, 0.22 + 0.2 * lift + 0.015 * b1, 0.5 + 0.04 * lift);
      child.rotation.set(0.75 + 0.15 * down, -0.42, -0.2 + rock);
      const [p0, p1] = [parents[0].p, parents[1].p];
      if (high_ > 0) {
        // In front of them first, and then up: never past a face.
        const [fore, rises] = [clamp(high_ * 2.2), seg(high_, 0.25, 1)];
        p0.parts.upper.updateWorldMatrix(true, false);
        p0.parts.upper.worldToLocal(pair.localToWorld(c.set(UP.x, UP.y + 0.05 * Math.sin(up_.k * 2.6) * rises, UP.z)));
        child.position.set(mix(child.position.x, c.x, rises), mix(child.position.y, c.y, rises), mix(child.position.z, c.z, rises) + 0.34 * fore * (1 - rises));
        wags.set(0, 0, 0.13 * Math.sin(up_.k * 5.2) * rises); // it wriggles: that is me!
        child.quaternion.slerp(tips.setFromEuler(wags).multiply(UPRIGHT), rises);
      }
      child.breathe(b1);
      child.parts.heart.scale.multiplyScalar(1.25);
      const free = (1 - high_) * Math.max(touch * L, span(lapOf(1), 1, 2.6, 10, 12) * V, 0.75 * down); // the first one's free hand goes to the other
      const reachX = wide - 0.33;
      let held = [[-0.2, 0.52 + 0.26 * lift, 0.52], [mix(0.32, reachX * 0.86, free * (1 - down)), mix(0.52, 0.5, free) + 0.3 * lift * (1 - free), mix(0.5, 0.46, free)]];
      if (high_ > 0) {
        const { x: cx, y: cy, z: cz } = child.position;
        held = hold2(held, seg(high_, 0, 0.3), () => [-1, 1].map((n) => asDrawn([cx + n * UP.by, cy - 0.06, cz + 0.02])));
      }
      p0.hands(...held);
      // He takes it over his head, and it stays in his lap.
      const takes = seg(T, 1.3, 1.8) * L;
      const lap = seg(over, 0.55, 1);
      copyAt(over, d);
      const high = asDrawn([d.x - wide / 2, d.y - 0.34, d.z]); // (on this body)
      const rest = [[mix(-0.32, -0.66 * wide, down * 0.95), mix(0.5, 0.56, down), mix(0.44, 0.5, down)], [0.34 + 0.02 * down, 0.48, 0.44]];
      const says_ = talk * (speaker === 1 ? 1 : 0) * L;
      p1.hands(
        rest[0].map((v, n) => mix(v, [high[0] - 0.42, high[1] - 0.02, high[2]][n], takes)),
        rest[1].map((v, n) => mix(v, [high[0] + 0.42 + 0.1 * says_, high[1] - 0.02 + 0.22 * says_, high[2] + 0.05 * says_][n], takes))
      );

      // The light on them.
      box.position.set(x, y, z);
      box.rotation.y = ry;
      box.scale.setScalar(s);
      box.updateMatrixWorld();
      box.localToWorld(a.set(0, 0.1, 1.15));
      const [mx, mz] = [mix(a.x, pair.position.x, 0.42), mix(a.z, pair.position.z, 0.42)];
      pool.position.set(mx, 0.012, mz);
      pool.scale.set(4.6, 3, 1);
      pool.material.uniforms.k.value = at.light * here * (0.8 + 0.12 * b1);
      pool.visible = at.light * here > 0.01;

      // ── who is with it ──
      pair.updateWorldMatrix(true, false);
      const goes = seg(T, 3.2, 5.0, ease.sine);
      pair.localToWorld(a.set(0.42, 0, -1.0)).setY(0);
      a.x -= far; // (the pair has it already, and it is added below for whoever stands here)
      box.localToWorld(b.set(BOX.w / 2 + 0.72, 0, 0.35)).setY(0);
      const toThem = (px, pz) => Math.atan2(pair.position.x - px, pair.position.z - pz);
      const spot = (n) => {
        if (n === 2) {
          const [near_, back] = [seg(since2, ...TURNS.goes, ease.sine), seg(since2, ...TURNS.back, ease.sine)];
          box.localToWorld(c.set(-BOX.w / 2, 0, RIM)); // (`a` and `b` are where Leiden's walks: from here to there both are asked)
          const there_ = [c.x + TURNS.by[0], c.z + TURNS.by[1]];
          return { x: mix(STANDS[2].x, there_[0], near_), z: mix(STANDS[2].z, there_[1], near_), turn: mix(mix(STANDS[2].turn, TURNS.faces, near_), TURNS.then, back) };
        }
        if (n) return STANDS[n];
        const [px, pz] = [mix(a.x, b.x, goes), mix(a.z, b.z, goes)];
        const round = 0.7 * Math.sin(Math.PI * goes); // (behind them: not through whoever sits on that side)
        return { x: px - round * Math.sin(at.pair.f * DEG), z: pz - round * Math.cos(at.pair.f * DEG), turn: mix(at.pair.f * DEG, toThem(px, pz), goes) - 0.9 * Math.sin(Math.PI * goes) };
      };
      const [s0, s1] = [spot(prev ?? unit), spot(unit)];
      const [by_, long] = ROUND[`${prev}${unit}`] ?? [-2, 2.2];
      const mine = prev === null ? 1 : seg(since, 0, long, ease.sine);
      const detour = prev === null ? 0 : by_ * Math.sin(Math.PI * mine);
      const me = { x: mix(s0.x, s1.x, mine) + far, z: mix(s0.z, s1.z, mine) + detour, turn: mix(s0.turn, s1.turn, mine) };
      const onWay = Math.max(Math.sin(Math.PI * goes) * L, 0.7 * span(since2, TURNS.goes[0], TURNS.goes[0] + 0.3, TURNS.turns[1] - 0.3, TURNS.turns[1]) * P, prev === null ? 0 : Math.sin(Math.PI * mine));
      const paces = (goes * 1.9 + mine * 2 + 1.6 * clamp((since2 - TURNS.goes[0]) / (TURNS.turns[1] - TURNS.goes[0])) * P) * Math.PI * 1.6;
      const own = life(t, 431, { at: [[0, 0], [0.16, 0.08], [-0.14, 0], [0.05, 0.16]], every: [2.5, 6] });
      const writes = ends(said, NOTE.writes) * L;
      const sticks = ends(said, [...NOTE.sticks, ...NOTE.back]) * L;
      const asked = (n) => LOOKS[n - 2](timeOf(now, n));
      const denies = Math.max(...[2, 3].map((n) => { const q = asked(n); return q.is ? span(q.k, 1.7, 2.1, q.lasts - 0.5, q.lasts) * how(n) : 0; }));
      const shows = V * whole(PAIR(loop(now, 1, JOURNEY)), 0.7);
      nurse.position.set(me.x, 0.07 * Math.abs(Math.sin(paces)) * onWay, me.z);
      nurse.rotation.set(0, me.turn, 0.05 * Math.sin(paces) * onWay + own.roll);
      grow(nurse, seg(here, 0.05, 0.9), NURSE);
      const nods = 0.3 * talk * L * Math.max(Math.sin(said * 5), 0);
      nurse.look((0.32 * Math.sin(clock * 6.5) * denies) + own.look * (1 - writes) + 0.5 * sticks * L, own.down * 0.6 + 0.8 * writes + nods + 0.5 * (1 - over) * L).lean(0.1 + 0.3 * span(T, 0.3, 1.1, 2, 2.9) * L).bob(clock, 3);
      const stand = { x: me.x, y: nurse.position.y, z: me.z, turn: me.turn, lean: nurse.rotation.x / 0.3 };
      const reach = (p) => grasp(stand, [p.x, p.y, p.z], NURSE);

      // The copy is in their hands, goes over his head, and is his.
      copy.visible = L * here > 0.01;
      const gives = L * (1 - seg(T, 1.9, 2.6));
      if (copy.visible) {
        pair.localToWorld(c.copy(copyAt(over, d)));
        copy.position.copy(c);
        copy.rotation.set(-0.5 * lap, at.pair.f * DEG, 0);
        copy.scale.setScalar(Math.max(0.27 * L * here, 0.001));
        copy.follow();
      }
      const hands_ = [[-0.36, 0.55, 0.2], [0.36, 0.55, 0.2]];
      const side = (dx) => pair.localToWorld(copyAt(over, d).add(b.set(dx, -0.02, -0.04)));
      let [lh, rh] = hold2(hands_, gives, () => [reach(side(-0.4)), reach(side(0.4))]);
      // What is said is written down, and what is written goes on the screen.
      notes.forEach((note, i) => {
        const k = T - NOTED[i][0];
        note.visible = L * here > 0.01 && k > NOTE.writes[0];
        if (!note.visible) return;
        const put_ = seg(k, ...NOTE.sticks);
        const front = nurse.localToWorld(b.set(-0.4, 0.46, 0.44));
        box.localToWorld(c.set(BOX.w / 2 - 0.13 - 0.05 * (i % 2), 0.62 - i * 0.42, BOX.d / 2 + 0.06));
        note.position.lerpVectors(front, c, put_);
        note.position.y += 0.1 * Math.sin(Math.PI * put_);
        note.rotation.set(-0.5 * (1 - put_), mix(me.turn, ry, put_), 0.07 * (i % 2 ? 1 : -1) * put_);
        note.scale.setScalar(Math.max(seg(k, NOTE.writes[0], NOTE.writes[1]) * L * here, 0.001));
        if (i !== beat) return;
        const jot = 0.032 * writes;
        const at_ = reach(d.copy(note.position));
        lh = lh.map((v_, n) => mix(v_, [at_[0] - 0.13, at_[1] - 0.06, at_[2]][n], writes * (1 - put_)));
        rh = rh.map((v_, n) => mix(v_, [at_[0] + 0.05 + jot * Math.sin(k * 17), at_[1] + jot * 0.5 * Math.sin(k * 11), at_[2] + 0.07][n], Math.max(writes, sticks)));
      });
      // At the screen's edge, elsewhere; and there it is, look.
      const edge = (n, dx, dy) => reach(box.localToWorld(c.set(dx, dy, BOX.d / 2 + 0.05)));
      if (V > 0.01) rh = rh.map((v_, n) => mix(v_, edge(1, BOX.w / 2 - 0.02, -0.3)[n], shows));
      if (M > 0.01) lh = lh.map((v_, n) => mix(v_, reach(box.localToWorld(c.set(BOX.w / 2 + 0.02, -0.5, 0.5)))[n], M));
      const holds = span(since2, TURNS.goes[1] - 0.5, TURNS.turns[0], TURNS.turns[1], TURNS.turns[1] + 0.4) * P;
      if (holds > 0.001) {
        const on_ = (dy) => reach(box.localToWorld(c.set(-BOX.w / 2 - 0.07, dy, RIM + 0.1)));
        [lh, rh] = hold2([lh, rh], holds, () => [on_(-0.86), on_(-0.56)]);
      }
      nurse.hands(lh, rh);

      // ── who says what ──
      const asks = Math.max(...[2, 3].map((n) => { const q = asked(n); return q.is ? span(q.k, 0.5, 0.9, 1.7, 2.1) * how(n) : 0; }));
      const speaks = Math.max(talk * L, asks) * here;
      const who = asks > talk * L ? 1 : speaker;
      parents[who].p.updateWorldMatrix(true, false);
      theirs.draw({ x: 0, z: 0 }, asks > talk * L ? { asks: speaks } : { talk: speaks }, 0.85);
      theirs.position.copy(parents[who].p.localToWorld(b.set(0.05, 1.42, 0.1)));
      answer.draw({ x: 0, z: 0 }, denies > shows ? { no: denies * here } : { talk: shows * here }, 0.9);
      answer.position.copy(nurse.localToWorld(b.set(0.05, 1.42, 0.1)));
      group.position.x = shifted;
    },
  };
}
