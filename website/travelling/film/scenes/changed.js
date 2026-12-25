/**
 * What changed: "What changed because of it?"
 *
 * What changes is what people do: here they do it. (Until 2026-12-23 a thread came out
 * of the recording and ran through shapes, arcs and boxes. The owner, of the gates in
 * `staff`: "very cerebral".)
 *
 * JOURNEY. Somebody pushes the recording there (brings.js). They stand there already.
 *
 * Leiden         Three things at once in one room, and one after the other each changes.
 *                Somebody takes the box of gloves from beside the water to a dry
 *                table. A word is said, and two hold up two different things; it is
 *                said again, and both hold up the same. Two are at work over a
 *                child; one says stop, all hands halt, and on they go. Somebody
 *                with the camera on comes by, and has a look at each: is it so now?
 * Vienna         The recording of Leiden and their own. Somebody from Leiden takes three
 *                things from their trolley, one by one, and shows on the table what
 *                each does; somebody from Vienna puts them on theirs.
 * Philadelphia   Their answer is not here yet. Somebody has seen the recording, and pins a clean
 *                sheet on the board: there is the place for it. They come back to hang it straight.
 * Melbourne      Nor is theirs. Something is growing, in a box on a table: somebody waters it, and
 *                it is a little larger after every visit. (Until 2026-12-23 one looked behind an empty board, the
 *                other shook an empty box, and both shrugged. The owner, of the words with it: "like a
 *                riddle or an accusation".)
 *
 * In those two, two others stay before the recording all the time, and talk about what they see: they are at it.
 *
 * What has changed stays so: nothing is told twice. Afterwards everybody goes on
 * with it (reel, life): a hand still goes to where the gloves always were, Vienna
 * tries one of the three once more, the camera comes by again.
 */
import * as THREE from 'three';
import { HAIR, INK, ROLE, ball, breath, clamp, clay, ease, glow, grow, hand, hoop, infant, mesh, mix, motes, onBody, person, pill, rnd, seg, slab, span, v3, veil, asDrawn } from '../kit.js';
import { headcam } from '../headcam.js';
import { brings } from '../brings.js';
import { worn } from '../thinker.js';
import { FLAT, monitored, screenOf } from '../carry.js';
import { hold, poses } from '../acting.js';
import { improv, whole } from '../improv.js';
import { idly, life, onFoot, reel } from '../life.js';
import { bake, together } from './changed-bits.js';
import { balloon, chat } from './asks.js';

const JOURNEY = 5.2;
const BEGINS = 3; // seconds after a unit was chosen its story starts: everybody is there then

// ── where everything stands, per unit ────────────────────────────────
const HERO = [
  { x: 0, y: 2.5, z: -1.5, ry: 0, s: 0.62 },
  { x: 2.55, y: 1.72, z: -0.75, ry: -0.42, s: 0.72 },
  { x: -0.45, y: 1.85, z: -0.7, ry: 0.1, s: 0.86 },
  { x: -1.05, y: 1.85, z: -0.7, ry: 0.22, s: 0.86 },
];
const CAM = [
  { x: 0, y: 3.0, z: 12.1, tx: 0, ty: 1.4, tz: 0 },
  { x: 0, y: 2.7, z: 13, tx: 0, ty: 1.02, tz: 0 },
  { x: 0, y: 2.9, z: 12.4, tx: 0, ty: 1.4, tz: 0 },
  { x: 0, y: 2.9, z: 12.4, tx: 0, ty: 1.4, tz: 0 },
];
const START = { x: 0, y: 1.95, z: 0, ry: 0, s: 1.4 };

// ── people ───────────────────────────────────────────────────────────
const [LH, RH] = [[-0.4, 0.55, 0.12], [0.4, 0.55, 0.12]];
const at = v3();
/** A place in the room (or in `of`), for a hand of `p` as they stand now. */
const near = (p, of, x, y, z) => {
  p.updateWorldMatrix(true, true);
  of.updateWorldMatrix(true, false);
  return asDrawn(p.parts.upper.worldToLocal(of.localToWorld(at.set(x, y, z))).toArray());
};
/** Somebody stands there: turned, on foot as far as `walks`, with a life of their own as far as `free`. */
function stands(p, { x, z, turn, walks = 0, look = 0, down = 0, lean = 0 }, own, free = 0) {
  p.position.set(x, 0, z);
  p.rotation.set(0, turn, 0.045 * walks * Math.sin((x + z) * 1.9) + own.roll * free);
  p.scale.setScalar(p.size);
  p.scale.y *= 1 + (own.tall - 1) * free;
  p.look(look + own.look * free, down + own.down * free).lean(lean + 0.17 * walks);
  p.rest = idly(LH, RH, own, free);
  return p.hands(...p.rest);
}
const actor = (more) => Object.assign(person(more), { size: more.size ?? 1 });
/** How fast somebody goes who follows `way`: 0 stands still, 1 walks. */
const pace = (way, t) => {
  const [a, b] = [way(t - 0.08), way(t + 0.08)];
  return clamp(Math.hypot(b.x - a.x, b.z - a.z) / 0.16 / 0.7);
};

// ── Leiden: gloves, words, a time-out ────────────────────────────────
const AT = [-2.3, 0, 2.3]; // the three
const DEEP = 0.85; // and how far to the front they stand
const FROM = [0.3, 3.6, 8]; // when each begins
/** That hand keeps coming for where the box always was. */
const HABITS = improv({ comes: [4.7, 4.7] }, { seed: 42, pause: [4, 11] });
const CALLS = improv({ says: [3.4, 3.4] }, { seed: 43, pause: [6, 13] });

const SAFE = 0.68; // where the box goes: dry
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
  box.scale.setScalar(0.8);
  g.add(basin, table, box);
  const p = actor({ tone: ROLE.nurse, size: 0.74 });
  g.add(p);
  g.folk = [p];
  const drops = motes(22, INK.iris, 0.032);
  g.add(drops);
  g.draw = (v, clock, free) => {
    const k = seg(v, 1.1, 2.3);
    const up = span(v, 0.75, 1.1, 2.3, 2.6);
    box.position.set(mix(0.06, SAFE, k), 0.41 + 0.16 * up, -0.02);
    box.rotation.z = -0.05 * Math.sin(Math.PI * k);
    // Afterwards: comes for them, pats where the box was, once more; nothing; and over to where it is.
    const h = HABITS(v - 4);
    const does = v > 4 && h.is ? h.k : 0;
    const pat = span(does, 0.75, 0.95, 1.0, 1.2) + span(does, 1.25, 1.45, 2.4, 2.7);
    const over = seg(does, 2.65, 3.35);
    const looks = span(does, 0, 0.6, 4.1, 4.6);
    const own = life(clock, 640);
    const x = mix(0.32, 0.12, k) - 0.08 * span(does, 0, 0.6, 2.7, 3.4); // (beside it, not behind it)
    stands(p, { x, z: -0.62, turn: 0.15 * (1 - k), down: 0.55 * Math.max(up, seg(v, 0.2, 0.7) * (1 - seg(v, 2.8, 3.3))) + 0.6 * looks, look: 0.4 * over * looks, lean: 0.5 * up + 0.6 * looks }, own, free * (1 - looks));
    const both = span(v, 0.4, 0.8, 2.6, 3);
    const reach = near(p, g, mix(0.06, SAFE, over), mix(0.6, 0.78, over) - 0.18 * pat - 0.06 * span(does, 3.35, 3.55, 3.7, 3.9), 0.02);
    p.hands(
      hold(p.rest[0], [[both, near(p, g, box.position.x - 0.25, box.position.y + 0.17, -0.02)]]),
      hold(p.rest[1], [[both, near(p, g, box.position.x + 0.25, box.position.y + 0.17, -0.02)], [span(does, 0.1, 0.75, 3.9, 4.5), reach]])
    );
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

/** What goes into a throat: a bent tube. And what goes over a mouth. */
function tube(stuff = clay(INK.teal)) {
  const way = new THREE.CatmullRomCurve3([v3(-0.17, -0.13, 0), v3(-0.04, -0.12, 0), v3(0.09, 0, 0), v3(0.12, 0.16, 0)]);
  const g = new THREE.Group();
  const end = mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.06, 20), clay(INK.indigo));
  end.position.set(0.122, 0.17, 0);
  g.add(mesh(new THREE.TubeGeometry(way, 24, 0.032, 10), stuff), end);
  return g;
}
function cup() {
  const g = new THREE.Group();
  const dome = mesh(new THREE.SphereGeometry(0.15, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), clay(INK.sky));
  const edge = hoop(0.15, 0.032, clay('#ffffff'));
  edge.rotation.x = Math.PI / 2;
  const top = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 18), clay(INK.iris));
  top.position.y = 0.19;
  g.add(dome, edge, top);
  return g;
}

function words() {
  const g = new THREE.Group();
  const caller = actor({ tone: ROLE.doctor, size: 0.74 });
  const says = balloon({ tube: () => { const t = tube(); t.scale.setScalar(1.15); return new THREE.Group().add(t); } });
  const two = [-1, 1].map((s) => {
    const p = actor({ tone: s < 0 ? ROLE.nurse : ROLE.other, size: 0.74 });
    const [wrong, right] = [s < 0 ? cup() : null, tube()];
    if (wrong) g.add(wrong);
    g.add(p, right);
    return { p, s, wrong, right };
  });
  g.add(caller, says);
  g.folk = [caller, ...two.map(({ p }) => p)];
  g.draw = (v, clock, free) => {
    const a = v - FROM[1];
    const c = CALLS(a - 5);
    const more = a > 5 && c.is ? c.k : 0;
    // Said; and one of the two comes up with something else. That is not it. Said once more.
    const word = Math.max(span(a, 0, 0.3, 1.3, 1.6), span(a, 2.4, 2.7, 4.2, 4.5), span(more, 0.01, 0.3, 1.9, 2.2));
    const own = life(clock, 600);
    const sees = span(a, 0.9, 1.3, 1.5, 1.8);
    const other = span(a, 1.6, 1.9, 2.3, 2.6);
    const good = span(a, 3.4, 3.6, 3.7, 4.0) + 0.8 * span(a, 4.0, 4.2, 4.25, 4.6) + span(more, 1.6, 1.8, 1.9, 2.2);
    const busy = Math.max(span(a, -0.2, 0.1, 4.5, 5), span(more, 0.01, 0.3, 2.6, 3));
    stands(caller, { x: 0, z: -0.36, turn: 0, look: -0.95 * other + 0.8 * sees, down: 0.45 * good, lean: 0.25 * word }, own, free * (1 - busy));
    caller.hands(hold(caller.rest[0], [[word, [-0.36, 0.8, 0.36]], [other, [-0.5, 0.78, 0.2]]]), hold(caller.rest[1], [[word, [0.36, 0.8, 0.36]]]));
    says.draw({ x: 0, z: -0.36, size: 0.74 }, { tube: word }, 0.62);
    two.forEach(({ p, s, wrong, right }, i) => {
      const late = 0.12 * i;
      const first = span(a, 0.6 + late, 1.0 + late, 2.35, 2.75);
      const same = Math.max(span(a, 2.95 + late, 3.35 + late, 4.7 + late, 5.2 + late), span(more, 0.6 + late, 1.0 + late, 2.5 + late, 3 + late));
      const shows = Math.max(first, same);
      const mine = life(clock, 601 + i);
      // Each looks at what the other has: oh.
      const oh = span(a, 1.5, 1.8, 2.3, 2.6) * (s < 0 ? 1 : 0.6);
      stands(p, { x: s * 0.58, z: 0.12, turn: -s * 0.85, look: -s * 0.2 * oh, down: 0.3 * oh, lean: 0.1 * shows }, mine, free * (1 - Math.max(shows, oh)));
      const up = [s * 0.46, mix(0.5, 0.66, shows), 0.42];
      p.hands(...(s < 0 ? [hold(p.rest[0], [[shows, up]]), p.rest[1]] : [p.rest[0], hold(p.rest[1], [[shows, up]])]));
      // In their hand; it comes from behind them, and goes back there.
      p.updateWorldMatrix(true, true);
      const inHand = p.parts[s < 0 ? 'left' : 'right'];
      g.worldToLocal(inHand.getWorldPosition(at));
      const put = (o, k) => {
        o.position.copy(at).add(v3(0, 0.1, 0.05));
        o.rotation.set(0, s < 0 ? 0 : Math.PI, 0);
        grow(o, seg(k, 0.15, 0.7), 0.9);
      };
      if (wrong) put(wrong, first);
      put(right, wrong ? same : shows);
    });
  };
  return g;
}

function timeout() {
  const g = new THREE.Group();
  const bed = slab(0.98, 0.5, 0.1, clay(INK.sky), { r: 0.2, bevel: 0.035 });
  bed.rotation.x = -Math.PI / 2;
  bed.position.y = 0.42;
  const legs = [-0.28, 0.28].map((x) => {
    const leg = pill(0.04, 0.34, clay(INK.sky));
    leg.position.set(x, 0.2, 0);
    return leg;
  });
  const child = infant({ size: 0.62 });
  child.position.set(0, 0.46, 0);
  const says = balloon({
    stop: () => new THREE.Group().add(...[-0.09, 0.09].map((x) => {
      const bar = pill(0.05, 0.2, clay(INK.indigo));
      bar.position.x = x;
      return bar;
    })),
  });
  const two = [-1, 1].map((s) => ({ p: actor({ tone: s < 0 ? ROLE.nurse : ROLE.doctor, size: 0.74 }), s }));
  g.add(bed, ...legs, child, says, ...two.map(({ p }) => p));
  g.folk = two.map(({ p }) => p);
  const c = v3();
  g.draw = (v, clock, free) => {
    const a = v - FROM[2];
    const halt = span(a, 0.35, 0.8, 4.6, 5.2);
    const says_ = span(a, 0.1, 0.45, 2.2, 2.6);
    // Everybody waits. One of them looks: is it over?
    const asks = span(a, 3.0, 3.3, 3.9, 4.2);
    const nods = span(a, 4.0, 4.15, 4.2, 4.5);
    two.forEach(({ p, s }, i) => {
      const own = life(clock, 610 + i);
      stands(p, { x: s * 0.66, z: -0.3, turn: -s * 0.72, look: -s * (0.5 * span(a, 0.7, 1.1, 2.4, 2.8) + 0.55 * asks * i), down: 0.75 * (1 - halt) + 0.5 * nods, lean: 0.45 * (1 - halt) }, own, free * 0.5);
      // At work over the child; and then up, and off.
      const w = clock * (1.1 + i * 0.2) + i * 2;
      const hands = [-1, 1].map((n) => {
        const work = near(p, g, s * 0.1 + n * 0.11 + 0.04 * Math.sin(w + n), 0.72 + 0.03 * Math.sin(w * 1.3 + n * 2), 0.02 + 0.03 * Math.cos(w + n));
        return hold(work, [[halt, [n * 0.32, i ? 0.92 : 0.8, 0.34]]]);
      });
      p.hands(...hands);
    });
    says.draw({ x: 0.66, z: -0.3, size: 0.74 }, { stop: says_ }, 0.62);
    child.breathe(breath(clock));
  };
  return g;
}

/** With the camera on: comes by, and has a look at each. From the left to the right; the next time the other way. */
const LANE = -0.62;
const STOPS = [AT[0] - 0.42, 0.36, AT[2]];
const COMES = 7.4;
const checks = (dir) => {
  const [a, b, c] = dir > 0 ? STOPS : [...STOPS].reverse();
  return poses([[0, { x: -COMES * dir, z: LANE }], [2.9, { x: a }], [4.6, { x: a }], [6.6, { x: b }], [8.3, { x: b }], [9.9, { x: c }], [13.2, { x: c }], [16.4, { x: COMES * dir }]]);
};
const CHECKS = [checks(1), checks(-1)];
const ROUNDS = reel((n, r) => [[0, 16.4, mix(9, 20, r(1))]], { seed: 44 });

function leiden() {
  const g = new THREE.Group();
  const stages = [gloves(), words(), timeout()];
  stages.forEach((it, i) => {
    it.position.set(AT[i], 0, DEEP);
    g.add(it);
  });
  const eye = actor({ tone: ROLE.guide, size: 0.88 });
  const cam = worn(eye);
  g.add(eye);
  g.draw = (gone, comes, u, clock) => {
    g.visible = gone < 0.999;
    if (!g.visible) return;
    stages.forEach((it, i) => {
      it.draw(u, clock, 1); // (told once; after that each goes on by itself, without end)
      // Everybody from the right and back there: one group after the other. What they stand at rolls along with them.
      it.position.x = AT[i] + 8.2 * gone ** 1.5;
      it.folk.forEach((p) => {
        const x = p.position.x;
        onFoot(p, gone, 1, comes);
        p.position.x = x;
        p.visible = true;
        p.scale.setScalar(p.size);
      });
    });
    const { p: c, n } = ROUNDS(Math.max(u - 0.2, 0));
    const way = CHECKS[n % 2];
    const w = pace(way, c);
    const { x } = way(c);
    const dir = n % 2 ? -1 : 1;
    const looks = 1 - w;
    eye.visible = Math.abs(x) < COMES - 0.01 && gone < 0.5;
    const ends = [4.6, 8.3, 13.2].reduce((m, e) => Math.max(m, span(c, e - 0.75, e - 0.55, e - 0.5, e - 0.2)), 0); // so it is
    stands(eye, { x, z: LANE, turn: dir * (Math.PI / 2) * seg(w, 0, 0.6), walks: w, down: 0.62 * looks + 0.3 * ends, lean: 0.35 * looks }, life(clock, 630), 0.4 * looks);
    cam.lit(0.6 + 0.4 * looks);
    return FROM.findIndex((f, i) => u > f && u < (FROM[i + 1] ?? 14));
  };
  return g;
}

// ── Vienna: what it saw in Leiden ────────────────────────────────────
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
  g.grip = v3();
  g.draw = (a) => {
    const up = span(a, 0.5, 0.95, 3.2, 3.7);
    swing.position.y = mix(0.22, 0.5, up);
    grow(fan, up);
    bars.forEach((b) => grow(b, up));
    // It looks one way, the other, and there it is.
    const look = mix(mix(0.42, -0.72, seg(a, 0.9, 1.75, ease.sine)), aim, seg(a, 1.85, 2.5, ease.sine));
    swing.rotation.z = look * up;
    g.grip.set(0, 0.3, 0.12).applyAxisAngle(v3(0, 0, 1), look * up).add(swing.position);
    const k = seg(a, 2.35, 2.75) * up;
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
  const [w, h, d] = [0.56, 0.4, 0.05];
  const cloth = clay('#a9c3ea');
  const inside = clay(INK.porcelain);
  /** A quarter of it: only the corner that is a corner of the whole is round. */
  const leaf = (x, y, w2, h2, deep, stuff) => {
    const soft = 0.014;
    const [a, b, c] = [w2 / 2 - soft, h2 / 2 - soft, 0.11];
    const shape = new THREE.Shape();
    shape.moveTo(-a, -b);
    shape.lineTo(a, -b);
    shape.lineTo(a, b - c);
    shape.absarc(a - c, b - c, c, 0, Math.PI / 2);
    shape.lineTo(-a, b);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: Math.max(deep - 2 * soft, 0.001), bevelEnabled: true, bevelSize: soft, bevelThickness: Math.min(soft, deep / 2), bevelSegments: 4, curveSegments: 16 });
    geo.center();
    const m = mesh(geo, stuff);
    m.rotation.set(y < 0 ? Math.PI : 0, x < 0 ? Math.PI : 0, 0);
    return m;
  };
  const quarter = (x, y) => {
    const q = new THREE.Group();
    const lining = leaf(x, y, w - 0.05, h - 0.05, 0.006, inside);
    lining.position.z = -d / 2 - 0.002;
    q.add(leaf(x, y, w, h, d, cloth), lining);
    q.position.set(w / 2, (y * h) / 2, 0);
    return q;
  };
  const half = (x) => {
    const s = new THREE.Group();
    const low = new THREE.Group();
    low.position.z = 0.0275;
    const q = quarter(x, -1);
    q.position.z = -0.0275;
    low.add(q);
    s.add(quarter(x, 1), low);
    return { s, low };
  };
  const [left, right] = [half(-1), half(1)];
  left.s.position.x = -w;
  const hinge = new THREE.Group();
  right.s.position.z = -0.085;
  hinge.position.z = 0.085;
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
  // And the list itself: three things, in this order.
  const list = new THREE.Group();
  const paper = slab(0.4, 0.54, 0.03, clay('#ffffff'), { r: 0.05, bevel: 0.01 });
  const clip = slab(0.2, 0.08, 0.05, clay(INK.iris), { r: 0.03, bevel: 0.01 });
  clip.position.set(0, 0.26, 0.01);
  const steps = [0, 1, 2].map((i) => {
    const m = ball(0.045, glow(INK.mint, 0));
    m.position.set(-0.11, 0.12 - i * 0.15, 0.03);
    const row = slab(0.17, 0.035, 0.012, clay(INK.sky), { r: 0.015, bevel: 0.004 });
    row.position.set(0.06, 0.12 - i * 0.15, 0.02);
    list.add(m, row);
    return m;
  });
  list.add(paper, clip);
  g.add(list);
  const [pale, lit] = [new THREE.Color(INK.sky), new THREE.Color(INK.mint)];
  g.draw = (a) => {
    // Side, down, opening: always in that order; and folded again to travel.
    const shut = seg(a, 3.25, 3.95);
    const k = [seg(a, 0.95, 1.55), seg(a, 1.6, 2.2), seg(a, 2.25, 2.7)].map((x) => x * (1 - shut));
    hinge.rotation.y = -Math.PI * (1 - k[0]);
    left.low.rotation.x = right.low.rotation.x = -Math.PI * 0.995 * (1 - k[1]);
    sheet.position.x = (w / 2) * (1 - k[0]) + 0.2 * k[0];
    sheet.position.y = mix(0.12 - h / 2, 0.12, k[1]);
    grow(gap, k[2]);
    steps.forEach((m, i) => {
      m.material.color.copy(pale).lerp(lit, k[i]);
      m.material.emissive.copy(lit);
      m.material.emissiveIntensity = 0.75 * k[i];
      m.scale.setScalar(1 + 0.3 * k[i]);
    });
    // It opens over the table; the list stands beside it.
    const flat = Math.max(k[0], k[1]);
    list.position.set(mix(0, -0.62, flat), -0.13, mix(0.1, 0.22, flat));
    list.rotation.set(-0.15, 0.25 * flat, 0);
    sheet.rotation.x = -0.12 - 0.75 * flat;
  };
  return g;
}


const TABLE = { x: 0, y: 0.4, z: 1.0 };
const TROLLEY = { x: 2.35, y: 0.5, z: 1.15 };
const STAND = { x: 1.14, z: 0.62 };
const EVERY = 5.6; // so long after one the next is fetched
const TRIP = 7.3; // from the one trolley to the table and on to the other
const LATER = 2 * EVERY + TRIP + 3;
/** In between nothing is fetched; and then Vienna tries one of them again. */
const TRIES = reel((n, r) => [[0, TRIP, mix(4, 9, r(1))]], { seed: 45 });
const FOOT = [0.49, 0.44, 0.42]; // from their middle to what they stand on
const [SMALL, HELD, LARGE] = [0.5, 0.58, 0.8];

function vienna(film) {
  const g = new THREE.Group();
  const theirs = screenOf(film, 1); // the same work, by others
  const things = [detectors(), ultrasound(), drape()];
  g.add(theirs, ...things);
  const flat = (w, d, y, tone) => {
    const top = slab(w, d, 0.06, clay('#ffffff'), { r: 0.12, bevel: 0.02 });
    top.rotation.x = -Math.PI / 2;
    top.position.y = y - 0.03;
    const legs = [-1, 1].map((s) => {
      const leg = pill(0.035, y - 0.1, clay(tone));
      leg.position.set(s * (w / 2 - 0.16), y / 2 - 0.02, 0);
      return leg;
    });
    return bake(together(top, ...legs));
  };
  const table = flat(1.5, 0.66, TABLE.y, INK.sky);
  const trolleys = [-1, 1].map((s) => {
    const t = flat(1.25, 0.5, TROLLEY.y, INK.iris);
    t.at = { ...TROLLEY, x: s * TROLLEY.x };
    return t;
  });
  g.add(table, ...trolleys);
  const [from, to] = [actor({ tone: ROLE.nurse, size: 0.94 }), actor({ tone: ROLE.doctor, size: 0.94 })];
  g.add(from, to);
  const [a, b, c] = [v3(), v3(), v3()];
  g.draw = (far, gone, comes, u, clock, before = 0) => {
    g.visible = gone < 0.999;
    if (!g.visible) return -1;
    // What stands there comes on its wheels, each from its own side.
    const off = 7 * gone ** 1.5;
    const h = HERO[1];
    theirs.position.set(-h.x + far - off, h.y, h.z + 0.55 * before); // (`before`: the other one still has to come by, behind it)
    theirs.rotation.y = -h.ry;
    theirs.scale.setScalar(h.s);
    table.position.set(TABLE.x + far + off * 1.3, 0, TABLE.z);
    trolleys.forEach((t, i) => t.position.set(t.at.x + far + (i ? 1 : -1) * off, 0, t.at.z));

    // Who fetches what, and how far that is.
    const again = TRIES(Math.max(u - LATER, 0));
    const trips = [0, 1, 2].map((i) => ({ i, by: from, p: u - i * EVERY }));
    if (u > LATER) trips.push({ i: Math.floor(again.r(3) * 3) % 3, by: to, p: again.p });
    const at_ = (p) => span(p, 0, 0.8, 1.15, 1.95); // at the trolley, to fetch
    const back = (p) => span(p, 5.35, 6.15, 6.5, 7.2);
    const [w, goes] = [[0, 0], [0, 0]];
    trips.forEach(({ by, p }) => {
      const who = by === from ? 0 : 1;
      w[who] = Math.max(w[who], at_(p));
      w[1] = Math.max(w[1], back(p));
      goes[who] = Math.max(goes[who], span(p, 0, 0.2, 0.6, 0.8), span(p, 1.15, 1.35, 1.75, 1.95));
      goes[1] = Math.max(goes[1], span(p, 5.35, 5.55, 5.95, 6.15), span(p, 6.5, 6.7, 7, 7.2));
    });
    const now = trips.find(({ p }) => p > 1.95 && p < 5.35);
    const demo = now ? span(now.p, 1.95, 2.3, 5, 5.3) : 0;
    const nods = now ? 0.5 * span(now.p, 4.3, 4.5, 4.6, 4.9) : 0;
    [from, to].forEach((p, n) => {
      const s = n ? 1 : -1;
      const own = life(clock, 620 + n);
      const busy = Math.max(w[n], demo, ...trips.map((t) => span(t.p, 1.9, 2.0, 5.3, 5.4)));
      stands(p, { x: s * mix(STAND.x, 1.72, w[n]) + far - s * 0.16 * demo * (1 - n), z: STAND.z, turn: s * mix(-1.05, 0.85, w[n]), walks: 0.7 * goes[n], look: 0, down: 0.5 * busy + nods * n, lean: 0.3 * demo }, own, 1 - busy);
      onFoot(p, gone, s, comes);
    });
    // And the things themselves.
    things.forEach((it, i) => {
      const one = trips.find((t) => t.i === i && t.p > 0 && t.p < TRIP);
      const p = one?.p ?? 0;
      const side = u > i * EVERY + 6 ? 1 : -1;
      const spot = (s, into) => into.set(s * TROLLEY.x + (i - 1) * 0.4 + far + s * off, TROLLEY.y + FOOT[i] * SMALL, TROLLEY.z);
      const inHands = (who, into) => into.set(who.position.x + Math.sin(who.rotation.y) * 0.56, 0.86, who.position.z + Math.cos(who.rotation.y) * 0.56);
      let size = SMALL;
      let held = 0;
      let by = null;
      if (!one) it.position.copy(spot(side, a));
      else if (p < 3.6) {
        by = one.by;
        const [lift, puts] = [seg(p, 0.8, 1.15), seg(p, 1.95, 2.35)];
        spot(by === from ? -1 : 1, a);
        inHands(by, b);
        c.set(TABLE.x + far + off, TABLE.y + FOOT[i] * LARGE, TABLE.z);
        it.position.copy(a).lerp(b, lift).lerp(c, puts);
        size = mix(mix(SMALL, HELD, lift), LARGE, puts);
        held = seg(p, 0.6, 0.9) * (1 - seg(p, 2.35, 2.6));
      } else {
        by = to;
        const [lift, puts] = [seg(p, 5.05, 5.4), seg(p, 6.15, 6.5)];
        a.set(TABLE.x + far + off, TABLE.y + FOOT[i] * LARGE, TABLE.z);
        inHands(by, b);
        spot(1, c);
        it.position.copy(a).lerp(b, lift).lerp(c, puts);
        size = mix(mix(LARGE, HELD, lift), SMALL, puts);
        held = seg(p, 4.85, 5.1) * (1 - seg(p, 6.5, 6.75));
      }
      it.scale.setScalar(size);
      it.draw(one ? clamp(p - 1.35, 0, 4) : 0, clock);
      if (held > 0.01) {
        const r = 0.36 * size + 0.1;
        const [cos, sin] = [Math.cos(by.rotation.y), Math.sin(by.rotation.y)];
        const grip = (s) => near(by, g, it.position.x + s * r * cos, it.position.y, it.position.z - s * r * sin);
        by.hands(hold(by.rest[0], [[held, grip(-1)]]), hold(by.rest[1], [[held, grip(1)]]));
      }
      // The probe does not look by itself.
      if (one && i === 1) {
        const k = span(p, 1.8, 2.3, 4.6, 5);
        const who = one.by;
        const hand_ = who === from ? 'left' : 'right';
        const q = near(who, it, it.grip.x, it.grip.y, it.grip.z);
        who.parts[hand_].position.set(...hold(who.parts[hand_].position.toArray(), [[k, q]]));
      }
    });
    const i = trips.findIndex(({ p }) => p > 1.2 && p < 6);
    return i < 0 ? -1 : trips[i].i;
  };
  return g;
}

// ── not here yet: somebody who sees to it ─────────────────────────────
/** They stay with it for a good while; then they go, and for some time there is nobody. */
const VISIT = 17.5;
const WATERS = 20; // (theirs goes all the way back)
const VISITS = [[46, VISIT], [47, WATERS]].map(([seed, long]) => reel((n, r) => [[0, long, mix(4, 9, r(1))]], { seed }));
/** `x`, `y`, `z` as whoever stands like `s` has it, in the room. */
const from = (s, x, y, z) => [s.x + x * Math.cos(s.r) + z * Math.sin(s.r), onBody([x, y, z])[1], s.z - x * Math.sin(s.r) + z * Math.cos(s.r)];

/** Whoever walks off (`gone`) takes along what they had in their hand: `o`, to `x`, `y`, `z` of theirs. */
function takes(p, o, gone, x, y, z) {
  const k = seg(gone, 0, 0.1);
  if (k <= 0) return;
  const to = from({ x: p.position.x, z: p.position.z, r: p.rotation.y }, x, y, z);
  o.position.set(...o.position.toArray().map((c, i) => mix(c, to[i], k)));
  o.rotation.set(o.rotation.x * (1 - k), p.rotation.y + (1 - k) * Math.atan2(Math.sin(o.rotation.y - p.rotation.y), Math.cos(o.rotation.y - p.rotation.y)), o.rotation.z * (1 - k));
  o.visible = o.visible && p.visible;
}

const BOARD = { x: 2.0, z: -0.1, ry: -0.18 };
function board() {
  const g = new THREE.Group();
  const what = new THREE.Group();
  const back = slab(1.3, 1.0, 0.08, clay('#c9d5f3'), { r: 0.08, bevel: 0.02 });
  back.position.y = 1.5;
  const [frame, stuff] = [clay('#ffffff'), clay(INK.teal)];
  const edges = [[0, 2.0, 1.36, 0.09], [0, 1.0, 1.36, 0.09], [-0.65, 1.5, 0.09, 1.0], [0.65, 1.5, 0.09, 1.0]].map(([x, y, w, h]) => {
    const o = slab(w, h, 0.13, frame, { r: 0.04, bevel: 0.02 });
    o.position.set(x, y, 0);
    return o;
  });
  const pins = [[-0.36, 1.78], [0.06, 1.82], [0.4, 1.74]].map(([x, y], i) => {
    const o = mesh(new THREE.SphereGeometry(0.045, 16, 12), i % 2 ? stuff : clay(INK.iris));
    o.position.set(x, y, 0.07);
    return o;
  });
  const legs = [-0.5, 0.5].map((x) => {
    const leg = pill(0.045, 1.0, clay(INK.sky));
    leg.position.set(x, 0.5, 0);
    return leg;
  });
  const feet = [-0.5, 0.5].map((x) => {
    const foot = slab(0.12, 0.6, 0.07, clay(INK.sky), { r: 0.05, bevel: 0.02 });
    foot.rotation.x = -Math.PI / 2;
    foot.position.set(x, 0.04, 0);
    return foot;
  });
  what.add(back, ...edges, ...pins, ...legs, ...feet);
  const p = actor({ tone: ROLE.other, hair: HAIR.dark, bun: true });
  g.add(what, p);
  const sheet = slab(0.62, 0.72, 0.02, clay('#ffffff'), { r: 0.03, bevel: 0.006 });
  const pin = mesh(new THREE.SphereGeometry(0.05, 16, 12), stuff);
  pin.position.set(0, 0.29, 0.03);
  sheet.add(pin);
  sheet.rotation.order = 'YXZ';
  g.add(sheet);
  // The recording; the board; a step aside, for us to see it; and back out.
  const way = poses([
    [0, { x: 6.6, z: 1.75 }], [3.2, { x: 0.8, z: 1.55 }], [5.2, { x: 0.8, z: 1.55 }], [6.5, { x: 2.8, z: 0.8 }], [9.2, { x: 2.8, z: 0.8 }], [10.2, { x: 3.3, z: 0.75 }], [14.2, { x: 3.3, z: 0.75 }], [VISIT, { x: 6.6, z: 1.3 }],
  ]);
  const turn = poses([
    [0, { r: -1.57 }], [2.7, { r: -1.57 }], [3.4, { r: -2.7 }], [5.1, { r: -2.7 }], [5.6, { r: -4.4 }], [6.0, { r: -4.4 }], [6.7, { r: -2.45 }], [9.2, { r: -2.45 }], [10.4, { r: -0.35 }], [14.1, { r: -0.35 }], [14.7, { r: 1.57 }],
  ]);
  const to = v3();
  g.draw = (far, [off, comes], u, clock) => {
    const inK = 1 - off;
    g.visible = inK > 0.002;
    if (!g.visible) return;
    what.position.set(BOARD.x + far + 6.5 * (1 - inK), 0, BOARD.z);
    what.rotation.y = BOARD.ry;
    what.updateMatrixWorld(true);
    const { p: v, n } = VISITS[0](u);
    const s = { ...way(v), ...turn(v) };
    const w = pace(way, v);
    const own = life(clock, 650);
    const first = n === 0;
    const hangs = first ? seg(v, 6.7, 7.5) : 1;
    const press = span(v, 7.4, 7.6, 7.75, 8.0); // the pin goes in
    const looks = span(v, 7.9, 8.2, 8.8, 9.1);
    const shows = span(v, 10.7, 11.2, 13.4, 13.9);
    const nods = span(v, 11.6, 11.8, 11.9, 12.2) + 0.7 * span(v, 12.2, 12.4, 12.5, 12.8);
    stands(p, { x: s.x, z: s.z, turn: s.r, walks: w, look: 0.3 * looks * Math.sin((v - 7.9) * 5) - 0.55 * span(v, 10.9, 11.2, 11.4, 11.7), down: -0.2 * press + 0.4 * nods, lean: 0.3 * press - 0.25 * looks + 0.1 * shows }, own, (1 - w) * (1 - Math.max(press, shows, looks)));
    p.scale.y *= 1 + 0.06 * press;
    // It hangs a little askew each time they come, and straight when they go.
    const askew = 0.12 * (first ? 1 - seg(v, 8.0, 8.7) : 1 - seg(v, 7.3, 8.2));
    what.localToWorld(to.set(-0.04, 1.44, 0.1));
    const mine = from(s, 0, 0.78, 0.5);
    sheet.position.set(...mine.map((c, i) => mix(c, [to.x, to.y, to.z][i], hangs)));
    // (Its front towards whoever has it: so it hangs with that side to us, and they never let go of its edges.)
    sheet.rotation.set(0.25 * (1 - hangs), mix(s.r + Math.PI, BOARD.ry, hangs), askew * hangs);
    sheet.visible = inK > 0.02 && (hangs === 1 || s.x < 6.4);
    pin.visible = !first || v > 7.6;
    const has = first ? 1 - seg(v, 7.55, 8.1) : span(v, 6.9, 7.4, 8.2, 8.7);
    const pins = first ? span(v, 7.2, 7.55, 7.7, 8.1) : 0;
    p.hands(
      hold(p.rest[0], [[has, near(p, sheet, 0.31, -0.05, 0.03)], [shows, [-0.62, 1.0, 0.1]]]),
      hold(p.rest[1], [[has, near(p, sheet, -0.31, -0.05, 0.03)], [pins, near(p, sheet, 0, 0.29, 0.08)]]),
    );
    p.visible = s.x < 6.5 && inK > 0.02;
    onFoot(p, off, 1, comes);
    if (hangs < 0.5) takes(p, sheet, off, 0, 0.78, 0.5);
    return shows * inK;
  };
  return g;
}

const CRATE = { x: 1.0, y: 0.34, z: 1.3 };
function crate() {
  const g = new THREE.Group();
  const what = new THREE.Group();
  const top = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 40), clay('#ffffff'));
  top.position.y = CRATE.y - 0.03;
  const leg = pill(0.05, CRATE.y - 0.15, clay(INK.sky));
  leg.position.y = CRATE.y / 2;
  const foot = mesh(new THREE.CylinderGeometry(0.27, 0.31, 0.06, 32), clay(INK.sky));
  foot.position.y = 0.03;
  const box = new THREE.Group();
  const [out, inn] = [clay(INK.iris), clay('#dfe7fb')];
  const [W, H, D, T] = [0.56, 0.4, 0.42, 0.035];
  [[W, H, 0, 0, D / 2, 0], [W, H, 0, 0, -D / 2, 0], [D, H, W / 2, 0, 0, Math.PI / 2], [D, H, -W / 2, 0, 0, Math.PI / 2]].forEach(([w, h, x, y, z, ry]) => {
    const [a, b] = [slab(w, h, T, out, { r: 0.03, bevel: 0.01 }), slab(w - 0.06, h - 0.03, T, inn, { r: 0.02, bevel: 0.005 })];
    a.position.set(x, y, z);
    b.position.set(x * 0.93, y + 0.012, z * 0.93);
    a.rotation.y = b.rotation.y = ry;
    box.add(a, b);
  });
  const floor = slab(W, D, T, inn, { r: 0.03, bevel: 0.01 });
  floor.rotation.x = Math.PI / 2;
  floor.position.y = -H / 2 + T;
  const under = slab(W, D, T, out, { r: 0.03, bevel: 0.01 });
  under.rotation.x = Math.PI / 2;
  under.position.y = -H / 2;
  box.add(floor, under);
  what.add(top, leg, foot, box);
  const p = actor({ tone: ROLE.guide, hair: HAIR.fair });
  g.add(what, p);
  box.position.y = CRATE.y + H / 2 + T / 2;
  const soil = slab(W - 0.05, D - 0.05, 0.05, clay('#8fa3d8'), { r: 0.03, bevel: 0.01 });
  soil.rotation.x = Math.PI / 2;
  soil.position.y = H / 2 - 0.07;
  box.add(soil);
  // What grows in it: a stem, and leaves on either side of it, one after another.
  const plant = new THREE.Group();
  const green = clay(INK.teal);
  const stem = pill(0.034, 0.86, green);
  stem.position.y = 0.43;
  plant.add(stem);
  const leaves = [[0.3, 1], [0.44, -1], [0.6, 1], [0.74, -1], [0.88, 1]].map(([y, side], i) => {
    const leaf = new THREE.Group();
    const blade = mesh(new THREE.SphereGeometry(0.21, 22, 14), clay(i % 2 ? INK.mint : INK.teal));
    blade.scale.set(1, 0.22, 0.6);
    blade.position.x = 0.2;
    leaf.add(blade);
    leaf.position.y = y;
    leaf.rotation.set(0, side > 0 ? -0.35 : Math.PI + 0.35, 0.5);
    plant.add(leaf);
    return leaf;
  });
  plant.position.y = H / 2 - 0.06;
  box.add(plant);
  const can = new THREE.Group();
  const tin = clay('#ffffff');
  const pot = mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.24, 30), tin);
  const spout = pill(0.026, 0.26, tin);
  spout.position.set(0, 0.03, 0.25);
  spout.rotation.x = 0.95;
  const rose = mesh(new THREE.CylinderGeometry(0.06, 0.035, 0.05, 20), clay(INK.sky));
  rose.position.set(0, 0.12, 0.37);
  rose.rotation.x = 0.95;
  const grip = mesh(new THREE.TorusGeometry(0.11, 0.022, 10, 24, Math.PI), clay(INK.sky));
  grip.rotation.set(0, Math.PI / 2, 0);
  grip.position.y = 0.12;
  can.add(pot, spout, rose, grip);
  can.scale.setScalar(1.3);
  can.rotation.order = 'YXZ';
  const water = motes(16, INK.iris, 0.024);
  g.add(can, water);
  const tip = v3();
  // From the left, past the recording, round the table; the box; and back the way they came (on the right are the words: they went straight through the links).
  const way = poses([
    [0, { x: -7, z: 2.6 }], [3.4, { x: -0.55, z: 2.05 }], [5.0, { x: -0.55, z: 2.05 }], [5.9, { x: CRATE.x - 0.7, z: 0.25 }, ease.sine], [6.7, { x: CRATE.x + 0.75, z: 0.25 }, (k) => k], [7.2, { x: CRATE.x + 1.27, z: 0.95 }, ease.out], [14.0, { x: CRATE.x + 1.27, z: 0.95 }], [15.1, { x: CRATE.x + 0.85, z: 2.5 }, ease.sine], [15.7, { x: CRATE.x + 0.1, z: 2.75 }, (k) => k], [WATERS, { x: -7, z: 2.6 }, (k) => k],
  ]);
  const turn = poses([
    [0, { r: 1.57 }], [2.9, { r: 1.57 }], [3.6, { r: 3.4 }], [4.9, { r: 3.4 }], [5.4, { r: 2.2 }], [6.4, { r: 1.5 }], [7.2, { r: -1.05 }], [13.2, { r: -1.05 }], [13.5, { r: 0.1 }], [13.9, { r: 0.1 }], [14.3, { r: -0.25 }], [14.9, { r: -0.35 }], [15.6, { r: -1.5 }], [WATERS, { r: -1.57 }],
  ]);
  g.draw = (far, [off, comes], u, clock) => {
    const inK = 1 - off;
    g.visible = inK > 0.002;
    if (!g.visible) return;
    what.position.set(CRATE.x + far + 6.5 * (1 - inK), 0, CRATE.z);
    const { p: v, n } = VISITS[1](u);
    const s = { ...way(v), ...turn(v) };
    const w = pace(way, v);
    const own = life(clock, 660);
    const lifts = span(v, 7.1, 7.8, 10.4, 11.1);
    const pours = span(v, 7.7, 8.2, 9.9, 10.4);
    const sees = span(v, 11.0, 11.5, 12.7, 13.2); // is it any larger? It is
    const glad = span(v, 12.0, 12.2, 12.4, 12.7);
    // It takes its time, and gets there: never larger than there is room for.
    const size = 1.15 - 0.65 * 0.72 ** (n + seg(v, 9.4, 12.2, ease.out));
    plant.scale.setScalar(size);
    plant.rotation.z = 0.05 * Math.sin(clock * 0.9) + 0.05 * pours * Math.sin(v * 9);
    leaves.forEach((leaf, i) => grow(leaf, seg(size, 0.2 + i * 0.12, 0.42 + i * 0.13)));
    stands(p, { x: s.x, z: s.z, turn: s.r, walks: w, look: 0.35 * pours, down: 0.45 * Math.max(lifts, 0) + 0.5 * sees * (1 - glad), lean: 0.18 * lifts + 0.45 * sees * (1 - glad) }, own, (1 - w) * (1 - Math.max(lifts, sees)));
    p.scale.y *= 1 + 0.07 * glad;
    // In their hand, spout ahead; and over the box.
    const carried = from(s, 0.44, 0.52, 0.2);
    const over = [CRATE.x + 0.62, 1.15 + 0.6 * size, CRATE.z + 0.02];
    can.position.set(...carried.map((c, i) => mix(c, over[i], lifts)));
    can.position.y += w * 0.02 * Math.sin((s.x + s.z) * 3.8);
    can.rotation.set(0.95 * pours, mix(s.r, -1.57, lifts), 0);
    can.visible = inK > 0.02 && Math.abs(s.x) < 6.8;
    can.updateMatrixWorld(true);
    can.localToWorld(tip.set(0, 0.14, 0.4));
    water.set((i, at_) => {
      const k = (v * 1.7 + i / 16) % 1;
      const fell = v - k / 1.7; // when this drop left
      if (fell < 7.95 || fell > 10.0 || inK < 0.95) return 0;
      at_.set(tip.x - 0.12 * k + (rnd(i) - 0.5) * 0.12, tip.y - (tip.y - CRATE.y - H) * k * k, tip.z + (rnd(i + 9) - 0.5) * 0.1);
      return seg(k, 0, 0.12) * (inK > 0.02 ? 1 : 0);
    });
    p.hands(p.rest[0], hold(near(p, can, 0, 0.24, 0), []));
    p.visible = Math.abs(s.x) < 6.9 && inK > 0.02;
    onFoot(p, off, 1, comes); // (to the right, as the table does: to the left they went through it)
    takes(p, can, off, 0.44, 0.52, 0.2);
    if (off > 0) p.hands(p.rest[0], hold([0.44, 0.76, 0.2], []));
    return Math.max(pours, sees) * inK;
  };
  return g;
}

// ── and who is still watching ─────────────────────────────────────────
/** Philadelphia and Melbourne: they have not got there yet, but they are at it. Two before the recording, and they talk about what they see. */
const WATCH = [{ x: -2.22, z: 0.52, r: 2.1, tone: ROLE.nurse }, { x: -1.42, z: 1.12, r: 2.6, tone: ROLE.other }];
const TALK = improv({ asks: [3.4, 4.6], points: [3.6, 5], tells: [3.8, 5.4], nods: [2.2, 3] }, { seed: 48, pause: [1.2, 3.6] });
function watchers() {
  const g = new THREE.Group();
  const two = WATCH.map((who, i) => actor({ tone: who.tone, size: i ? 1.04 : 0.98 }));
  const says = two.map(() => chat(0.72));
  g.add(...two, ...says);
  const to = v3();
  /** `aside`: how far to the left the recording stands; `calls`: over there something is to be seen. */
  g.draw = (far, [off, comes], aside, clock, calls, screen) => {
    g.visible = off < 0.999;
    if (!g.visible) return;
    const it = TALK(clock);
    const w = whole(it, 0.5, 0.6);
    const one = it.r(3) < 0.5 ? 0 : 1; // whose turn it is
    const is = (name) => (it.is === name ? w * (1 - calls) * (1 - clamp(off * 6)) : 0);
    two.forEach((p, i) => {
      const who = WATCH[i];
      const own = life(clock, 670 + i);
      const mine = i === one;
      const speaks = is('asks') + is('tells');
      // To each other when one speaks; to the board, or the plant, when there is something.
      const other = (i ? 0.95 : -0.95) * (mine ? 0.75 : 1) * speaks;
      const there = (i ? -0.9 : -0.6) * calls;
      const nod = is('nods') * 0.35 * Math.max(0, Math.sin(it.k * 6)) + (mine ? 0 : is('tells') * 0.3 * Math.max(0, Math.sin(it.k * 5)) * seg(it.k, 1.4, 2));
      const points = mine ? is('points') : 0;
      const busy = clamp(speaks + points + calls + is('nods'));
      stands(p, { x: who.x - aside + far, z: who.z, turn: who.r + 0.25 * other + 0.3 * there, look: 0.75 * other + 0.7 * there, down: nod, lean: 0.35 * points + 0.2 * (mine ? 0 : is('points')) + 0.15 * (mine ? is('asks') : 0) }, own, 1 - busy);
      const hand = i ? 1 : 0;
      p.updateMatrixWorld(true);
      const spot = p.parts.upper.worldToLocal(to.set(screen.x - 0.35 + far, 1.75, screen.z + 0.3).add(g.getWorldPosition(v3())));
      const reach = asDrawn(spot.setLength(1.0).toArray());
      p.hands(
        hold(p.rest[0], [[hand ? 0 : points, reach], [mine ? is('tells') : 0, [-0.42, 0.8 + 0.05 * Math.sin(it.k * 4.2), 0.42]]]),
        hold(p.rest[1], [[hand ? points : 0, reach], [mine ? is('asks') : 0, [0.42, 0.85, 0.42]]]),
      );
      onFoot(p, off, -1, comes);
      says[i].say(to.set(p.position.x, 1.5 * p.size, p.position.z + 0.1), mine ? speaks : 0);
    });
  };
  return g;
}

// ── together ─────────────────────────────────────────────────────────
export default function changed({ scene }) {
  const group = new THREE.Group();
  const film = headcam(scene);
  const by = brings(scene, group);
  const wanted = { need: [true, false, false, false], first: false };
  const lens = { ...film, of: 'changed', on: false, whole: false, record: (...all) => film.record(...all, wanted) };
  const places = [leiden(), vienna(film), board(), crate()];
  const still = watchers();
  group.add(...places, still);

  return {
    group,
    lens,
    rides: true,
    journey: JOURNEY,
    still: 12.4,
    turn: 2.1,
    update(now) {
      const { t, entered, unit, prev, since, prevSince, out, left, clock, hero, cam, tells = {} } = now;
      const turn = prev === null ? 1 : seg(since, 0, 1.8);
      const W = HERO.map((_, u) => (u === unit ? turn : 0) + (u === prev ? 1 - turn : 0));
      // Seconds in the story of unit `u`. (Who comes back from the other side was, says the stage, here a minute.)
      const own = (u) => {
        const s = u === unit ? since : u === prev ? prevSince : 0;
        return Math.max(t - s < 0 ? s - 60 - 1.2 : s - BEGINS, 0);
      };
      // It all stands there when we arrive; from one unit to the other it comes, or goes.
      const far = left || t - entered > 0.5 ? 0 : now.away ?? 0;
      const here = (u) => (out > 0.99 ? 0 : W[u]);
      const gone = (u) => {
        if (out > 0.99) return [1, false];
        if (prev === null || (u !== unit && u !== prev)) return [u === unit ? 0 : 1, false];
        return u === unit ? [1 - seg(since, 0.9, 3, ease.sine), true] : [seg(since, 0, 1.7, ease.sine), false];
      };

      const g = seg(t, 1.2, 3.4);
      const of = (list, f) => list.reduce((sum, h, i) => sum + h[f] * W[i], 0);
      for (const f of ['x', 'y', 'z', 'ry', 's']) hero[f] = mix(START[f], of(HERO, f), g);
      Object.assign(hero, { ...FLAT, glass: 0, light: 0, stand: 1 });
      by.goes(now, hero, { stops: 3.4, lane: -2.6, clear: { z: -2.0 } }); // (deep: behind whoever still sits in the room that is left)
      const came = left ? 0 : film.take(group);
      const melt = Math.max(came * (1 - seg(entered, 0.2, 0.9)), clamp(out * 3));
      lens.on = film.holds(group) && melt < 0.995;
      if (film.holds(group)) {
        if (!left) film.on(clock);
        film.show({ melt, lit: 0, ink: 0, pale: true, monitor: monitored(unit, prev, since) });
      }
      wanted.need[1] = here(1) > 0.002;
      for (const f of ['x', 'y', 'z', 'tx', 'ty', 'tz']) cam[f] = of(CAM, f);

      const [l, back] = gone(0);
      places[0].position.x = far;
      const one = places[0].draw(l, back, own(0), clock);
      const two = places[1].draw(far, ...gone(1), own(1), clock, left || t - entered > 0.5 ? 0 : 1 - seg(t, 3.1, 4.2, ease.sine));
      if (unit < 2 && t > JOURNEY && gone(unit)[0] < 0.05) tells.now = (unit ? two : one) ?? -1;
      // Whoever wants to know comes on foot by themselves; in the middle of it they leave when we do.
      const calls = Math.max((places[2].draw(far, gone(2), own(2), clock) ?? 0) * W[2], (places[3].draw(far, gone(3), own(3), clock) ?? 0) * W[3]);
      const stay = unit > 1 && prev > 1; // from the one to the other: the same two
      still.draw(far, stay && out < 0.99 ? [0, false] : unit > 1 ? gone(unit) : prev > 1 ? gone(prev) : [1, false], 0.6 * (W[3] / Math.max(W[2] + W[3], 0.01)), clock, calls, hero);
    },
  };
}
