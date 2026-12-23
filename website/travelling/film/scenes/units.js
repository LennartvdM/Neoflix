/**
 * Four units: "Who may see it? How long is it kept? Four neonatal units had
 * to decide. Ask them how." (The owner, 2026-12-22: once it is passed on
 * come "all the data and consent questions that arise".) Over each of the
 * four stands that question, until their threads begin.
 *
 * JOURNEY. They fetch the recording from behind the whiteboard, come out at
 * its other end with it over their head, and carry it to where the others
 * are: three such recordings, each on its foot with its own people before it,
 * and one foot still bare. They hang it on that, and step back among theirs.
 * It was one of four. On each a unit's own head camera, all still running:
 * the same work, each in its own way, other hands, another tempo.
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
import { HEAD, INK, ROLE, capGeometry, clamp, clay, ease, grow, mesh, mix, person, pill, query, seg, span, thread, v3 } from '../kit.js';
import { headcam } from '../headcam.js';
import { blend, grips, overhead, placed, screenOf, strides } from '../carry.js';
import { poses } from '../acting.js';
import { glances, improv } from '../improv.js';
import { MEETS, thinker } from '../thinker.js';
import { bake, together } from './changed-bits.js';
import { facing } from './together.js';

const JOURNEY = 6.9;
const WAITS = 1.75; // till they have it, behind the board
const ARRIVES = 3.2;
const WALK = [0.1, WAITS + ARRIVES + 0.1];
const HANGS = [5.05, 5.75];
const ROUND = 14; // the first: their threads go round, and one is asked
const ASKED = 2.2; // the threads begin when that has been said
const S = 0.7; // how large the four are

/** Where the four stand, left to right; the second is the hero. */
const PLACES = [
  { x: -3.5, y: 2.2, z: 1.0, turn: 0.5 },
  { x: -1.25, y: 2.55, z: -1.2, turn: 0.12 },
  { x: 1.25, y: 2.55, z: -1.2, turn: -0.12 },
  { x: 3.5, y: 2.2, z: 1.0, turn: -0.5 },
];
const HERO = 1;
/** Whose thread goes to whom, in turn; together they go all the way round. */
const VISITS = [[1, 2], [2, 0], [0, 3], [3, 1]];

const LIVES = improv({
  round: [10, 12.5],
  asked: [5.4, 7],
  answer: [6.4, 8],
  guest: [7.5, 9.5],
}, { seed: 5, pause: [2, 5] });
/** Who goes and has a look at the neighbours', and where they stand then. */
const GUEST = 1;
const LOOKS_IN = { x: 0.22, z: 1.15 };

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
  { of: HERO, tone: ROLE.nurse, at: [-0.82, 1.45] },
  { of: HERO, tone: ROLE.guide, at: [0.8, 1.55] },
  { of: 0, tone: ROLE.nurse, at: [-0.46, 1.75] },
  { of: 0, tone: ROLE.doctor, at: [0.46, 1.9] },
  { of: 2, tone: ROLE.other, at: [-0.4, 1.5] },
  { of: 2, tone: ROLE.guide, at: [0.55, 1.4] },
  { of: 3, tone: ROLE.other, at: [-0.46, 1.9] },
  { of: 3, tone: ROLE.nurse, at: [0.46, 1.75] },
  { of: HERO, tone: ROLE.doctor, at: [0, 1.75] }, // the one we came with
];
const OURS = PEOPLE.length - 1;
const SMALL = 0.94; // (as everybody is, a little further off)
/** His way: behind the board, out at its other end with it over his head, and to the one foot that is still bare. */
const BOARD = { x: 0.75, y: 2.45, z: -1.75 };
const way_ = poses([
  [0, { x: -2.35, z: -0.1 }], [0.55, { x: -2.75, z: -1.5 }, ease.sine], [0.75, { x: -2.4, z: -1.75 }], [WAITS - 0.15, { x: BOARD.x, z: BOARD.z }, ease.sine], [WAITS + 0.1, {}],
  [WAITS + 0.8, { x: 0.8, z: BOARD.z }], [WAITS + 1.9, { x: 0.1, z: -0.3 }, ease.sine], [WALK[1] - 0.7, { x: -0.5, z: -0.2 }], [WALK[1], { x: PLACES[1].x, z: -0.55 }, ease.sine],
]);
const walksX = (t) => way_(t).x;
const walksZ = (t) => way_(t).z;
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
  const who = thinker(scene);
  // Each on its own foot: nothing hangs in the air.
  const feet = PLACES.map((p) => {
    const g = new THREE.Group();
    const pole = pill(0.05, p.y, clay(INK.sky));
    pole.position.y = p.y / 2;
    const foot = mesh(new THREE.CylinderGeometry(0.25, 0.28, 0.07, 40), clay(INK.sky));
    foot.position.y = 0.035;
    g.add(bake(together(pole, foot)));
    group.add(g);
    return g;
  });
  const folk = crowd(PEOPLE.slice(0, OURS));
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
    alone: 'back',
    journey: JOURNEY,
    arrive: ARRIVES,
    waits: WAITS,
    still: 15.4,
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

      // ── they bring it ──
      const there = left ? 0 : away; // all of it stands there when they come
      const f = strides(t, WALK[0], WALK[1], clock);
      const hung = again ? 1 : seg(t, ...HANGS);
      const back_ = again ? 1 : seg(t, HANGS[1] + 0.1, JOURNEY - 0.15, ease.sine);
      const mine = PLACES[HERO];
      let bears = null;
      let screen = { ...mine, x: mine.x + there, ry: mine.turn, s: S };
      if (!again) {
        const [x, z] = [walksX(t), walksZ(t)];
        const toe = span(t, HANGS[0] - 0.25, HANGS[0] + 0.3, HANGS[1] - 0.1, HANGS[1] + 0.2);
        const dips = span(t, WAITS - 0.35, WAITS - 0.15, WAITS - 0.12, WAITS + 0.15);
        bears = {
          x, z, y: f.y, roll: f.roll, tall: 1 - 0.12 * dips + 0.1 * toe, lean: 0.12,
          turn: mix(mix(mix(1.2, Math.PI / 2, seg(t, 0.3, 0.8)), Math.PI + 0.12, seg(t, WALK[1] - 0.5, WALK[1] + 0.1)), 0, 0),
        };
        const over_ = overhead({ x, y: f.y + 0.12 * toe, z }, { tilt: f.tilt, s: S });
        const picks = seg(t, WAITS - 0.2, WAITS + 0.05);
        screen = blend(blend({ x: BOARD.x, y: BOARD.y, z: BOARD.z, s: S }, over_, picks), screen, hung);
      }
      feet.forEach((g, i) => g.position.set(PLACES[i].x + there - 0.12 * Math.sin(PLACES[i].turn), 0, PLACES[i].z - 0.12 * Math.cos(PLACES[i].turn)));
      PLACES.forEach((p, i) => {
        const o = now4[i];
        o.ask = i === turnOf ? asked : 0;
        Object.assign(o, { x: p.x, y: p.y, z: p.z, turn: p.turn, s: S });
        // The others lean over to the one that is asked, as one does over a fence.
        const over = Math.sign(PLACES[turnOf].x - p.x);
        o.nosy = i === turnOf ? 0 : nosy(Math.abs(turnOf - i));
        o.tilt = -0.09 * over * o.nosy;
        // Asked: it turns to us on its foot, and grows a little.
        const toUs = Math.atan2(-o.x, 15 - o.z);
        o.turn = mix(o.turn, toUs, 0.85 * o.ask);
        o.s *= 1 + 0.08 * o.ask;
        if (boxes[i]) {
          const b = boxes[i];
          // (Who leaves has nothing recorded any more: what was not there yet does not come.)
          b.visible = out < 0.99 && (!left || film.has(TAKE[i]));
          b.position.set(o.x + there, o.y, o.z);
          b.rotation.set(0, o.turn, o.tilt);
          b.scale.setScalar(o.s);
          wanted.need[TAKE[i]] = b.visible;
        }
      });
      const h = now4[HERO];
      Object.assign(hero, placed({ ...screen, ry: mix(screen.ry ?? 0, h.turn, hung), rz: mix(screen.rz ?? 0, h.tilt, hung), s: screen.s * (h.s / S) }));
      // The picture that was on, goes on.
      const came = out ? 0 : film.take(group);
      const melt = Math.max(came * (1 - seg(e, 0.4, 1.2)) * (again ? 1 : 0), clamp(out * 3));
      const holds = film.holds(group);
      lens.on = out < 0.99;
      wanted.need[0] = holds && melt < 0.995;
      wanted.first = hung < 1;
      if (holds) {
        film.on(clock);
        film.show({ melt, lit: 0, noted: 3 * (1 - clamp(out * 3)) });
      }
      // (Whoever holds the camera: operator.js.)
      const wide = again ? 1 : seg(t, WAITS + 1.2, WAITS + ARRIVES + 0.2, ease.sine); // four of them take more room than one
      Object.assign(cam, { x: 0, y: mix(2.5, 3.7, wide), z: mix(12.4, 14.2, wide), ty: mix(1.5, 1.75, wide) });

      // ── what they all had to decide ──
      asks.forEach((o, i) => {
        const at = now4[i];
        o.position.set(at.x + there, at.y + 1.32 * at.s + 0.1 + 0.04 * Math.sin(clock * 1.6 + i), at.z + 0.1);
        o.rotation.y = 0.35 * Math.sin(clock * 0.8 + i * 1.3);
        grow(o, (again ? 0 : seg(t, JOURNEY - 1.3 + i * 0.25, JOURNEY - 0.8 + i * 0.25, ease.out) * (1 - seg(now, 2.2 + i * 0.15, 2.8 + i * 0.15))) * (1 - clamp(out * 4)), 1.15);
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
        const high = Math.max(from.y, to.y) + 1.15 + far * 0.12;
        line.position.x = there;
        [0.2, 0.5, 0.8].forEach((u, n) => {
          p[n + 1].copy(p[0]).lerp(p[4], u);
          p[n + 1].y = mix(p[n + 1].y, high, [0.72, 1, 0.72][n]);
        });
        line.run(p).show(lets * 1.3 - 0.3 + 0.0001, goes, k, 0.3);
      });

      // ── those before them ──
      if (!left && !again) who.take(group, clock);
      else if (!left && e > MEETS) who.take(group, clock, 0.01);
      PEOPLE.forEach(({ of, at }, i) => {
        const o = now4[of];
        const [x, z] = at;
        const [c, s] = [Math.cos(o.turn), Math.sin(o.turn)];
        way.set(o.x + x * c + z * s, 0, o.z - x * s + z * c);
        const size = SMALL * (1 + 0.04 * o.ask);
        // They watch theirs; the one whose turn it is to be asked, turns with everyone.
        let turn = facing([way.x, way.z], [o.x, o.z]);
        let [px, pz] = [way.x, way.z];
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
          const sees = span(act.k, 2.0 + (i - 4) * 0.35, 2.6 + (i - 4) * 0.35, 3.4 + (i - 4) * 0.2, 4.1 + (i - 4) * 0.2);
          look = mix(look, clamp(near(facing([px, pz], [LOOKS_IN.x, LOOKS_IN.z]) - turn), -1.2, 1.2), sees);
          if (i === 4) px += 0.16 * calls;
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
        if (i === OURS) {
          // He steps back from it, and stands there with them.
          if (!who.holds(group)) return;
          const s = { x: px + there, y, z: pz, turn, lean: 0.1 * (1 - o.ask) + 0.4 * o.nosy, look, down, roll: 0, tall: 1, size: 1 };
          const hands = { lx: -0.4, ly: 0.55, lz: 0.12, rx: 0.4 + 0.06 * o.ask, ry: 0.55 + 0.62 * o.ask, rz: 0.12 + 0.1 * o.ask };
          if (bears) {
            const holds = seg(t, WAITS - 0.45, WAITS - 0.15) * (1 - seg(t, HANGS[1], HANGS[1] + 0.3));
            const g = grips(bears, screen, 0.25 * hung);
            for (const q in hands) hands[q] = mix(hands[q], g[q], holds);
            for (const q of ['x', 'y', 'z', 'turn', 'lean', 'roll', 'tall']) s[q] = mix(bears[q], q === 'turn' ? bears.turn + near(s.turn - bears.turn) : s[q], back_);
            s.y += 0.07 * Math.abs(Math.sin(Math.PI * 2 * back_));
            for (const q of ['look', 'down']) s[q] *= back_;
            s.down -= 0.35 * hung * (1 - back_);
          }
          who.put({ ...s, ...hands, bubble: 0, cam: 0, mask: 0 }, clock);
          return;
        }
        folk.put(i, { x: px, y, z: pz, turn, lean: 0.18 * (1 - o.ask) + 0.75 * o.nosy, look, down, raise: o.ask * [1, 0, 1, 0, 0, 1, 0, 1][i], size }, clock);
      });
      folk.position.x = there;
      folk.done();
      folk.visible = out < 0.99;
    },
  };
}
