/**
 * Four units: "Who may see it? How long is it kept? Four neonatal units had
 * to decide. Ask them how." (The owner, 2026-12-22: once it is passed on
 * come "all the data and consent questions that arise".) Over each of the
 * four stands that question, until their threads begin.
 *
 * JOURNEY. The recording goes back from us, and more
 * room comes into view: another recording beside it, and another, and
 * another. It was one of four. On each a unit's own head camera, all still
 * running: the same work, each in its own way, other hands, another tempo.
 * PLACE. The four stand round one floor. A thread leaves one of them,
 * crosses to the next, and that one's leaves for the third: they watch
 * each other's, until the circle is closed. Then one of the four, each
 * round another, turns to us with everyone before it: ask. And the
 * other three, recordings and all, lean over to see how those do it.
 * AFTER THAT it goes on, now this, now that (`LIVES`, improv.js): the threads
 * go round again, from another one on and the other way; one of the four
 * is asked; one thread goes over and is answered; someone walks over to the
 * neighbours to have a look for themselves, and is made room for.
 */
import * as THREE from 'three';
import { HEAD, ROLE, capGeometry, clamp, clay, ease, grow, mix, person, query, seg, span, thread, v3 } from '../kit.js';
import { SCREEN_DEEP } from '../hero.js';
import { OPEN, headcam } from '../headcam.js';
import { screenOf } from '../carry.js';
import { glances, improv } from '../improv.js';
import { facing } from './together.js';

const JOURNEY = 5;
const ROUND = 14; // the first: their threads go round, and one is asked
const ASKED = 2.2; // the threads begin when that has been said
const S = 0.8; // how large the four are

/** Where the four stand, left to right; the second is the hero. */
const PLACES = [
  { x: -3.0, y: 1.12, z: 1.7, turn: 0.66 },
  { x: -1.5, y: 2.2, z: -1.4, turn: 0.16 },
  { x: 1.5, y: 2.2, z: -1.4, turn: -0.16 },
  { x: 3.0, y: 1.12, z: 1.7, turn: -0.66 },
];
const HERO = 1;
const COMES = [1.8, 0, 1.2, 2.3];
/** Whose thread goes to whom, in turn; together they go all the way round. */
const VISITS = [[1, 2], [2, 0], [0, 3], [3, 1]];

const LIVES = improv({
  round: [10, 12.5],
  asked: [5.4, 7],
  answer: [6.4, 8],
  guest: [7.5, 9.5],
}, { seed: 5, pause: [2, 5] });
/** Who goes and has a look at the neighbours', and where they stand then. */
const GUEST = 3;
const LOOKS_IN = { x: -0.12, z: 1.15 };

/** Whose recording is on which: the second goes on from the scene before. */
const TAKE = [1, 0, 2, 3];
/** Many people in few meshes. */
function crowd(who) {
  const g = new THREE.Group();
  const lathe = person().parts.body.geometry.parameters.points.filter((_, i) => i % 2 === 0);
  const make = (geometry, n) => {
    const m = new THREE.InstancedMesh(geometry, clay('#ffffff'), n);
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    g.add(m);
    return m;
  };
  const bodies = make(new THREE.LatheGeometry(lathe, 28), who.length);
  const heads = make(new THREE.SphereGeometry(HEAD.r, 26, 18), who.length);
  const caps = make(capGeometry(8, 22), who.length);
  const hands = make(new THREE.SphereGeometry(0.085, 14, 10), who.length * 2);
  const c = new THREE.Color();
  who.forEach(({ tone }, i) => {
    bodies.setColorAt(i, c.set(tone));
    caps.setColorAt(i, c);
    c.lerp(new THREE.Color('#ffffff'), 0.72);
    heads.setColorAt(i, c);
    hands.setColorAt(i * 2, c);
    hands.setColorAt(i * 2 + 1, c);
  });
  const [root, part] = [new THREE.Object3D(), new THREE.Object3D()];
  root.rotation.order = 'YXZ';
  const out = new THREE.Matrix4();
  part.rotation.order = 'YXZ';
  const put = (mesh, i, x, y, z, turn = 0, dip = 0) => {
    part.position.set(x, y, z);
    part.rotation.set(dip, turn, 0);
    part.updateMatrix();
    mesh.setMatrixAt(i, out.multiplyMatrices(root.matrix, part.matrix));
  };
  /** Puts person i somewhere, `turn`ed, leaning, the head `look`ing sideways and `down`, `size` large. */
  g.put = (i, { x, y = 0, z, turn, lean = 0, look = 0, down = 0, raise = 0, size }, clock) => {
    const bob = Math.sin(clock * (0.9 + (i % 5) * 0.1) + i * 2.1) * 0.018;
    root.position.set(x, y, z);
    root.rotation.set(lean * 0.3, turn, 0);
    root.scale.setScalar(Math.max(size, 0.0001));
    root.updateMatrix();
    put(bodies, i, 0, 0, 0);
    for (const m of [heads, caps]) put(m, i, Math.sin(look) * 0.05, HEAD.y - down * 0.04 + bob, Math.cos(look) * 0.03 + down * 0.09, look, down * 0.5);
    put(hands, i * 2, -0.4, 0.55 + bob, 0.12);
    put(hands, i * 2 + 1, 0.4 + 0.06 * raise, 0.55 + bob + 0.62 * raise, 0.12 + 0.1 * raise);
  };
  g.done = () => [bodies, heads, caps, hands].forEach((m) => { m.instanceMatrix.needsUpdate = true; });
  return g;
}

/** Who stands before which: a place on the floor from the middle of their recording, in its own direction. */
const PEOPLE = [
  { of: HERO, tone: ROLE.other, at: [-0.42, 1.25] },
  { of: HERO, tone: ROLE.nurse, at: [0.62, 1.75] },
  { of: HERO, tone: ROLE.guide, at: [1.12, 1.3] },
  { of: HERO, tone: ROLE.doctor, at: [0.06, 1.75] },
  { of: 0, tone: ROLE.nurse, at: [-0.55, 1.35] },
  { of: 0, tone: ROLE.doctor, at: [0.4, 1.5] },
  { of: 2, tone: ROLE.other, at: [-1.0, 1.4] },
  { of: 2, tone: ROLE.nurse, at: [-0.4, 1.75] },
  { of: 2, tone: ROLE.guide, at: [0.22, 1.4] },
  { of: 3, tone: ROLE.doctor, at: [-0.45, 1.5] },
  { of: 3, tone: ROLE.nurse, at: [0.5, 1.35] },
];
const SMALL = 0.66; // people, beside the recordings
/** The short way round. */
const near = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** How far each has to turn to face us, as they stand; whoever stands with their back to us keeps to that side. */
const ROUND_BY = PEOPLE.map(({ of, at: [x, z] }) => {
  const p = PLACES[of];
  const [c, s] = [Math.cos(p.turn), Math.sin(p.turn)];
  const here = [p.x + x * c + z * s, p.z - x * s + z * c];
  return near(Math.atan2(-here[0], 15 - here[1]) - Math.atan2(p.x - here[0], p.z - here[1]));
});

export default function units({ scene }) {
  const group = new THREE.Group();
  const film = headcam(scene);
  const lens = { ...film, of: 'units', on: false, record: (...all) => film.record(...all, wanted) };
  const wanted = { need: [true, false, false, false], first: true };
  const boxes = PLACES.map((_, i) => {
    if (i === HERO) return null;
    const b = screenOf(film, TAKE[i]);
    group.add(b);
    return b;
  });
  const folk = crowd(PEOPLE);
  group.add(folk);
  const visits = VISITS.map(() => {
    const line = thread({ r: 0.026, steps: 90 });
    line.points = Array.from({ length: 5 }, () => v3());
    group.add(line);
    return line;
  });

  const asks = PLACES.map(() => {
    const o = query();
    group.add(o);
    return o;
  });
  const now4 = PLACES.map(() => ({ x: 0, y: 0, z: 0, turn: 0, s: 1, ask: 0 }));
  const way = v3();

  return {
    group,
    lens,
    rides: true,
    journey: JOURNEY,
    still: 13.5,
    update({ t, entered: e, out, left, clock, hero, cam, away }) {
      const again = t - e > 0.5; // from the other side
      const now = Math.max(t - JOURNEY, 0);
      // The first round is as it is told; and then it goes on as it comes.
      const told = now - ASKED;
      const life = told - ROUND;
      const act = LIVES(Math.max(life, 0));
      const is = (what) => life > 0 && act.is === what;
      const T = act.lasts;
      const turnOf = is('asked') ? Math.floor(act.r(1) * 3.99) : 2;
      const [ask, off] = life <= 0 ? [told - 8.6, 5.2] : is('asked') ? [act.k, T] : [-1, 5];
      const asked = span(ask, 0, 1.3, off - 1.1, off) * (1 - out);
      // Nothing, for a moment. Then: how do they do that? And at once nobody was looking.
      const nosy = (n) => span(ask, 1.9 + n * 0.18, 2.7 + n * 0.18, off - 1.4, off - 0.9) * (1 - out);
      /** Thread `i`: who sends it, to whom, and in which second it goes, and lets go. */
      const sent = (i) => {
        if (life <= 0) return [...VISITS[i], told - 0.4 - i * 1.6, told - 8.2 - i * 0.2];
        if (is('round')) {
          // From another one on; and the one time this way round, the other time that.
          const n = (i + Math.floor(act.r(2) * 3.99)) % 4;
          const [a, b] = VISITS[act.r(3) < 0.5 ? n : 3 - n];
          return [...(act.r(3) < 0.5 ? [a, b] : [b, a]), act.k - i * ((T - 4.4) / 4), act.k - (T - 2.2) - i * 0.2];
        }
        if (is('answer') && i < 2) {
          const [a, b] = VISITS[Math.floor(act.r(1) * 3.99)];
          return [...(i ? [b, a] : [a, b]), act.k - i * 2.4, act.k - (T - 1.8) - i * 0.25];
        }
        return [...VISITS[i], -1, -1];
      };
      const sends = VISITS.map((_, i) => sent(i));
      const calls = is('guest') ? span(act.k, 0.3, 2.2, T - 2.3, T - 0.3) : 0; // someone is over there

      // ── it goes back from us ──
      const go = seg(t, 0.2, 3.6, ease.sine);
      const wide = seg(t, 0, 4.4, ease.sine);
      PLACES.forEach((p, i) => {
        const o = now4[i];
        o.ask = i === turnOf ? asked : 0;
        const lift = 0.02 * Math.sin(clock * 0.6 + i * 1.7);
        if (i === HERO) {
          o.x = mix(0, p.x, go);
          o.y = mix(OPEN.y, p.y, go) + lift * go;
          o.z = mix(0, p.z, go);
          o.turn = mix(0, p.turn, go);
          o.s = mix(OPEN.s, S, go);
        } else {
          // From outside, already as large as it is, and out that way again.
          const k = (again ? seg(e, 0.15, 1.5, ease.out) : seg(t, COMES[i], COMES[i] + 2.7, ease.out)) - 1.15 * out;
          const side = Math.sign(p.x);
          o.x = p.x + side * 5.2 * (1 - k);
          o.y = p.y + lift;
          o.z = p.z + 1.2 * clamp(1 - k);
          o.turn = p.turn;
          o.s = S;
        }
        // The others lean over to the one that is asked, as one does over a fence.
        const over = Math.sign(PLACES[turnOf].x - p.x);
        o.nosy = i === turnOf ? 0 : nosy(Math.abs(turnOf - i));
        o.tilt = -0.09 * over * o.nosy;
        // Asked: it turns to us, and comes a little nearer.
        const toUs = Math.atan2(-o.x, 15 - o.z);
        o.turn = mix(o.turn, toUs, 0.85 * o.ask);
        o.z += (Math.abs(p.x) < 2 ? 1.1 : 0.5) * o.ask;
        o.x *= 1 - (Math.abs(p.x) < 2 ? 0.15 : 0.06) * o.ask;
        o.s *= 1 + 0.1 * o.ask;
        if (boxes[i]) {
          const b = boxes[i];
          b.visible = out < 0.99 && Math.abs(o.x) < 8;
          b.position.set(o.x, o.y, o.z);
          b.rotation.set(0, o.turn, o.tilt);
          b.scale.setScalar(o.s);
          wanted.need[TAKE[i]] = b.visible;
        }
      });
      const h = now4[HERO];
      Object.assign(hero, { x: h.x, y: h.y, z: h.z, ry: h.turn, rz: h.tilt, s: h.s, glass: 0, light: 0, deep: SCREEN_DEEP, doing: 0, hands: 0 });
      // The picture that was on, goes on.
      const came = out ? 0 : film.take(group);
      const melt = Math.max(came * (1 - seg(e, 0.4, 1.2)), clamp(out * 3));
      const holds = film.holds(group);
      lens.on = out < 0.99;
      wanted.need[0] = holds && melt < 0.995;
      wanted.first = go < 1;
      if (holds) {
        film.on(clock);
        film.show({ melt, lit: 0, noted: 3 * (1 - clamp(out * 3)) });
      }
      // (Whoever holds the camera: operator.js.)
      Object.assign(cam, {
        x: mix(-0.05, 0, wide),
        y: mix(2.55, 3.9, wide),
        z: mix(11.7, 14.9, wide),
        ty: mix(1.4, 1.7, wide),
        holds: life > 0,
        beat: [0, 2.4, 5.6, 8.6, 10.6, 13].filter((at) => told > at).length,
      });

      // ── what they all had to decide ──
      asks.forEach((o, i) => {
        const at = now4[i];
        o.position.set(at.x, at.y + 1.32 * at.s + 0.1 + 0.04 * Math.sin(clock * 1.6 + i), at.z + 0.1);
        o.rotation.y = 0.35 * Math.sin(clock * 0.8 + i * 1.3);
        grow(o, (again ? 0 : seg(t, 3.0 + i * 0.25, 3.7 + i * 0.25, ease.out) * (1 - seg(now, 2.2 + i * 0.15, 2.8 + i * 0.15))) * (1 - clamp(out * 4)), 1.15);
      });

      // ── they watch each other's ──
      visits.forEach((line, i) => {
        const [a, b, s, ends] = sends[i];
        const [from, to] = [now4[a], now4[b]];
        const goes = seg(s, 0, 2, ease.sine);
        const lets = seg(ends, 0, 1.5, ease.sine);
        const k = goes > 0 ? 1 - clamp(out * 4) : 0;
        line.visible = k > 0.004 && lets < 1;
        if (!line.visible) return;
        // Out of the top of the one, high over, and down into the other.
        const p = line.points;
        const side = (n) => (n < 0 ? -1 : 1);
        const top = (o, other, y, q) => q.set(o.x + side(other.x - o.x) * 0.25, o.y + y * o.s, o.z);
        top(from, to, 1.0, p[0]);
        top(to, from, 1.0, p[4]);
        const far = Math.abs(from.x - to.x);
        const high = Math.max(from.y, to.y) + 0.95 + far * (far > 5 ? 0.33 : 0.2);
        [0.2, 0.5, 0.8].forEach((u, n) => {
          p[n + 1].copy(p[0]).lerp(p[4], u);
          p[n + 1].y = mix(p[n + 1].y, high, [0.72, 1, 0.72][n]);
        });
        line.run(p).show(lets * 1.3 - 0.3 + 0.0001, goes, k, 0.3);
      });

      // ── those before them ──
      PEOPLE.forEach(({ of, at }, i) => {
        // Before the hero they stand waiting: it comes to them.
        const o = of === HERO && !again && t < 3.6 ? { ...now4[of], ...PLACES[HERO], s: S } : now4[of];
        const [x, z] = at;
        const [c, s] = [Math.cos(o.turn), Math.sin(o.turn)];
        way.set(o.x + x * c + z * s, 0, o.z - x * s + z * c);
        const size = SMALL * (1 + 0.04 * o.ask);
        // They watch theirs; the one whose turn it is to be asked, turns with everyone.
        let turn = facing([way.x, way.z], [o.x, o.z]);
        const grown = again ? seg(e, 0.4, 1.3) : of === HERO ? 1 : seg(t, COMES[of], COMES[of] + 0.35);
        let [px, pz] = [way.x + (of === HERO && !left && !again ? away : 0), way.z];
        // A visitor's thread arrives: they look at where it came from.
        // Between times each looks now at one thing, now at another.
        let [look, down] = life > 0 ? glances(life, [[0, 0.1], [0.45, 0], [0, 0.25], [-0.45, 0], [0.05, -0.15]], { seed: 80 + i, every: [3, 10], takes: 0.7 }) : [0, 0.1];
        [look, down] = [mix(look, 0, Math.max(o.ask, o.nosy)), mix(down, 0.1, o.nosy)];
        sends.forEach(([a, b, s]) => {
          if (b !== of) return;
          const k = span(s, 1.4, 2.2, 3.2, 4.0);
          down -= 0.8 * k;
          const to = facing([px, pz], [now4[a].x, now4[a].z]);
          const by = near(to - turn);
          look += by * 0.6 * k;
        });
        let y = 0;
        if (i === GUEST && calls) {
          // Over to the neighbours, and back again: with their back to nobody.
          const goes = Math.sin(Math.PI * calls);
          px = mix(px, LOOKS_IN.x, calls);
          pz = mix(pz, LOOKS_IN.z, calls) + 0.25 * goes;
          y = 0.05 * Math.sin(Math.PI * 2 * calls) ** 2;
          const there = facing([px, pz], [now4[2].x, now4[2].z]);
          const ahead = act.k < T / 2 ? 1.5 : -1.5;
          turn += near(there - turn) * calls;
          turn += near(ahead - turn) * 0.8 * goes ** 0.5;
          look *= 1 - calls;
        }
        if (of === 2 && is('guest')) {
          // Someone is behind them: the nearest looks round, and makes room.
          const sees = span(act.k, 2.0 + (i - 6) * 0.35, 2.6 + (i - 6) * 0.35, 3.4 + (i - 6) * 0.2, 4.1 + (i - 6) * 0.2);
          look = mix(look, clamp(near(facing([px, pz], [LOOKS_IN.x, LOOKS_IN.z]) - turn), -1.2, 1.2), sees);
          if (i === 6) px += 0.16 * calls;
        }
        if (o.ask > 0) {
          const us = facing([px, pz], [0, 15]);
          turn += (ROUND_BY[i] + near(us - turn - ROUND_BY[i])) * o.ask;
        }
        // Whoever is not asked cranes round to see.
        if (o.nosy > 0) {
          const to = facing([px, pz], [now4[turnOf].x, now4[turnOf].z]);
          const by = near(to - turn);
          turn += by * 0.45 * o.nosy;
          look += by * 0.55 * o.nosy;
        }
        folk.put(i, { x: px, y, z: pz, turn, lean: mix(0.3, 0.18, go) * (1 - o.ask) + 0.75 * o.nosy, look, down, raise: o.ask * [1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0][i], size: Math.abs(o.x) > 8 ? 0 : size * grown * (1 - seg(out, 0.4, 1)) }, clock);
      });
      folk.done();
      folk.visible = out < 0.99;
    },
  };
}
