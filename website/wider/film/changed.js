/**
 * Acts for "What changed because of it?". Leiden, paper 3 (Table 1 and Fig. 3).
 *
 * An act is a small piece with a beginning and an end: `lasts` seconds. After that they go on with it, quietly
 * (life.js), and whoever has a habit does it again now and then, never on the beat. `still`: the one moment that tells it best.
 *
 * stacks   120 points as 120 sheets, in the four piles they went to: 84, 20, 10 and 6. The heights are true. The last sheet
 *          is laid down very carefully, and it is the other pile that sways.
 * same     84 of them: the same thing, done another way. Two boxes; each sees how the other does it, and tries that.
 * gloves1  the box lies by the water, and water goes where it likes
 * gloves2  it is written up: not there. Yes, yes.
 * gloves3  the next recording. Then a look at the notice.
 * gloves4  the box goes somewhere dry; a hand still comes for where it always was
 * words    "lift": two with the same laryngoscope; one lifts it, the other tips it. Said again, and both lift
 * stop     about to begin; one says wait; each says what is theirs to do; and only then they do
 *
 * What they hold up, and how one carries a box, is ours, to show what is meant: the paper names other things.
 */
import * as THREE from 'three';
import { HEAD, INK, ROLE, ball, breath, clamp, clay, ease, grow, hand, infant, mesh, mix, person, pill, rnd, seg, slab, span, v3, asDrawn } from '../../travelling/film/kit.js';
import { hold } from '../../travelling/film/acting.js';
import { improv } from '../../travelling/film/improv.js';
import { idly, life } from '../../travelling/film/life.js';
import { balloon } from '../../travelling/film/scenes/asks.js';

const [LH, RH] = [[-0.4, 0.55, 0.12], [0.4, 0.55, 0.12]];
const at = v3();
/** A place in the act, for a hand of `p` as they stand now. */
const near = (p, x, y, z) => {
  p.updateWorldMatrix(true, true);
  return asDrawn(p.parts.upper.worldToLocal(at.set(x, y, z)).toArray());
};
/** Somebody stands there, with a life of their own as far as `free`. */
function stands(p, { x, z = 0, turn = 0, look = 0, down = 0, lean = 0, walks = 0, tall = 1 }, t, seed, free = 1) {
  const own = life(t, seed);
  p.position.set(x, 0, z);
  p.rotation.set(0, turn, 0.05 * walks * Math.sin(x * 6) + own.roll * free);
  p.scale.set(1 / Math.sqrt(tall), tall * (1 + (own.tall - 1) * free), 1 / Math.sqrt(tall));
  p.look(look + own.look * free, down + own.down * free).lean(lean + 0.12 * walks);
  p.rest = idly(LH, RH, own, free);
  p.hands(...p.rest);
  return p;
}
const bump = (t, a, d = 0.35) => span(t, a, a + d * 0.45, a + d * 0.55, a + d);

function basin() {
  const g = new THREE.Group();
  const bowl = mesh(new THREE.LatheGeometry(new THREE.SplineCurve([[0, 0.4], [0.2, 0.42], [0.33, 0.52], [0.36, 0.62], [0.33, 0.625], [0.27, 0.54], [0.14, 0.48], [0, 0.47]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(40), 40), clay('#ffffff'));
  const foot = mesh(new THREE.CylinderGeometry(0.09, 0.17, 0.42, 28), clay(INK.sky));
  foot.position.y = 0.21;
  const pipe = pill(0.034, 0.52, clay(INK.slate));
  pipe.position.set(0, 0.72, -0.34);
  const bend = mesh(new THREE.TorusGeometry(0.13, 0.034, 12, 24, Math.PI), clay(INK.slate));
  bend.rotation.y = Math.PI / 2;
  bend.position.set(0, 0.98, -0.21);
  g.add(bowl, foot, pipe, bend);
  return g;
}
function table(w = 0.8) {
  const g = new THREE.Group();
  const top = slab(w, 0.46, 0.06, clay(INK.sky), { r: 0.1 });
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.44;
  g.add(top, ...[-1, 1].map((s) => {
    const leg = pill(0.03, 0.36, clay(INK.sky));
    leg.position.set(s * w * 0.36, 0.21, 0);
    return leg;
  }));
  return g;
}
function box() {
  const g = new THREE.Group();
  const pack = slab(0.42, 0.3, 0.3, clay(INK.teal), { r: 0.07 });
  pack.position.y = 0.15;
  const glove = hand({ side: 1, cuff: INK.porcelain, size: 0.55 }).pose({ curl: 0.12, spread: 0.75, pinch: 0 });
  glove.remove(glove.parts.sleeve);
  glove.rotation.x = Math.PI / 2;
  glove.position.y = 0.38;
  g.add(pack, glove);
  g.scale.setScalar(0.9);
  return g;
}
/** On a board on a foot, a sheet: water, a bar, gloves. */
function notice() {
  const g = new THREE.Group();
  const board = slab(0.86, 1.02, 0.05, clay(INK.sky), { r: 0.07 });
  board.position.z = -0.05;
  const pole = pill(0.035, 1.1, clay(INK.sky));
  pole.position.set(0, -1.05, -0.08);
  const base = mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.05, 32), clay(INK.sky));
  base.position.set(0, -1.5, -0.08);
  const paper = slab(0.62, 0.8, 0.025, clay('#ffffff'), { r: 0.05 });
  const drop = ball(0.075, clay(INK.iris));
  drop.scale.set(1, 1.25, 0.25);
  drop.position.set(-0.17, 0.12, 0.03);
  const glove = slab(0.17, 0.15, 0.03, clay(INK.teal), { r: 0.04 });
  glove.position.set(0.17, 0.12, 0.025);
  const bar = pill(0.018, 0.26, clay(INK.slate));
  bar.position.set(0, 0.12, 0.035);
  g.add(board, pole, base, paper, drop, glove, bar, ...[0.36, 0.4, 0.26].map((w, i) => {
    const line = slab(w, 0.03, 0.02, clay(INK.sky), { r: 0.014 });
    line.position.set((w - 0.42) / 2, -0.11 - i * 0.085, 0.02);
    return line;
  }));
  g.position.set(0.9, 1.55, -0.6);
  return g;
}

// ── the gloves ───────────────────────────────────────────────────────
const SIDE = 0.05; // where the box always was: beside the sink, and not in front of anybody's face
const DRY = 1.55;
/** Off the hands, over the edge, onto where the box is or was: `since` they were shaken. A few stay. */
function splash() {
  const g = new THREE.Group();
  const all = [...Array(11)].map((_, i) => ball(0.052 - 0.024 * rnd(i), clay(INK.iris)));
  g.add(...all);
  g.draw = (since, low = 0) => all.forEach((d, i) => {
    const k = clamp((since - 0.16 * rnd(i + 20)) / (0.5 + 0.2 * rnd(i + 30)));
    const stays = i % 2 ? 0 : 1;
    d.visible = since > 0 && k > 0 && (k < 1 || stays > 0);
    const to = [SIDE - 0.2 + 0.4 * rnd(i + 3), mix(0.68 + 0.07 * rnd(i + 5), 0.475, low), 0.25 + mix(0.13, 0.2 * rnd(i + 7), low)];
    d.position.set(mix(-0.98, to[0], k), mix(0.86, to[1], k) + 0.42 * Math.sin(Math.PI * k) * (0.7 + 0.5 * rnd(i + 9)), mix(0.34, to[2], k));
    const flat = k >= 1 ? 1 : 0;
    d.scale.set(1 + 0.25 * flat, mix(1, 0.55, flat), 1).multiplyScalar(1 - seg(since, 6 + i * 0.4, 7 + i * 0.4));
  });
  return g;
}
const AGAIN = improv({ shakes: [2.6, 2.6] }, { seed: 7, pause: [4, 9] });
function byTheSink(what) {
  const group = new THREE.Group();
  const [sink, side, pack, wet] = [basin(), table(0.62), box(), splash()];
  sink.position.set(-1.1, 0, 0.25);
  side.position.set(SIDE, 0, 0.25);
  pack.position.set(SIDE, 0.47, 0.25);
  const nurse = person({ tone: ROLE.nurse });
  group.add(sink, side, pack, wet, nurse);
  /** At the water; `shook`: since when the hands were shaken. */
  const washes = (t, shook, more = {}, low = 0) => {
    const up = span(shook, -0.35, -0.08, 0.12, 0.45);
    stands(nurse, { x: -0.8, z: -0.5, down: 0.42 * (1 - (more.away ?? 0)), lean: 0.33 * (1 - (more.away ?? 0)) - 0.15 * up, tall: 1 + 0.05 * up, ...more }, t, 11, 0.25);
    const rub = [0.045 * Math.sin(t * 7), 0.03 * Math.cos(t * 7)];
    const jerk = 0.09 * up * Math.sin(shook * 26);
    nurse.hands(near(nurse, -1.21 + rub[0], 0.79 + rub[1] + 0.2 * up + jerk, 0.32), near(nurse, -1.0 - rub[0], 0.79 - rub[1] + 0.2 * up - jerk, 0.36));
    wet.draw(shook, low);
  };
  return { group, cam: { x: 0.2, y: 1.9, z: 6.6, ty: 0.98 }, nurse, pack, washes, ...what };
}
/** Since when: in the piece at `first`; and afterwards now and then. */
const shaken = (t, first, lasts) => {
  if (t < lasts + 2) return t - first;
  const it = AGAIN(t - lasts - 2);
  return it.is ? it.k - 0.5 : 99;
};

export function gloves1() {
  const s = byTheSink({ still: 2.55, lasts: 5 });
  s.update = (t) => {
    // Shakes them, looks at where it went; then at us.
    const sees = span(t, 3.1, 3.5, 4.4, 4.9);
    s.washes(t, shaken(t, 2.1, 5), { look: 0.75 * sees - 0.4 * span(t, 3.9, 4.1, 4.4, 4.9), away: sees * 0.5 });
  };
  return s;
}
export function gloves2() {
  const s = byTheSink({ still: 2.15, lasts: 4.6 });
  const doctor = person({ tone: ROLE.doctor });
  s.group.add(notice(), doctor);
  s.update = (t) => {
    const comes = seg(t, 0, 1.3, ease.sine);
    const taps = bump(t, 1.9) + bump(t, 2.35);
    const nods = bump(t, 3.0) + bump(t, 3.4);
    s.washes(t, 99, { turn: 0.5, look: 0.35, down: -0.05 + 0.45 * nods, away: 1, lean: 0, x: -0.8 });
    s.nurse.hands(...s.nurse.rest);
    stands(doctor, { x: mix(3.4, 1.78, comes), z: -0.35, turn: mix(-1.5, -0.55, seg(t, 0.8, 1.4)), look: mix(0, -0.35, seg(t, 1.1, 1.5)) + 0.35 * span(t, 2.7, 3, 3.6, 4), walks: 1 - seg(t, 1, 1.4) }, t, 12, 0.5 * seg(t, 4, 5));
    const points = span(t, 1.3, 1.75, 4.0, 4.6);
    doctor.hands(hold(doctor.rest[0], [[points, near(doctor, 1.2 - 0.05 * taps, 1.42, -0.42 - 0.1 * taps)]]), doctor.rest[1]);
  };
  return s;
}
export function gloves3() {
  const s = byTheSink({ still: 3.55, lasts: 6 });
  s.group.add(notice());
  s.update = (t) => {
    // A second in which nothing happens. Then the head goes round, to what hangs there; and back to us.
    const sees = span(t, 3.2, 3.7, 5.6, 6.2);
    const us = span(t, 4.6, 4.9, 5.6, 6.2);
    s.washes(t, shaken(t, 1.7, 6), { look: 1.0 * sees * (1 - us) + 0.1 * us, away: sees });
  };
  return s;
}
export function gloves4() {
  const s = byTheSink({ still: 1.0, lasts: 6.2 });
  const dry = table(0.62);
  dry.position.set(DRY, 0, 0.15);
  const doctor = person({ tone: ROLE.doctor });
  s.group.add(dry, doctor);
  s.still = 5;
  s.update = (t) => {
    const k = seg(t, 0.8, 2.1, ease.io);
    const up = span(t, 0.45, 0.8, 2.1, 2.45);
    s.pack.position.set(mix(SIDE, DRY, k), 0.47 + 0.16 * up, mix(0.25, 0.15, k));
    // It is dry there: the water falls on an empty table. And the hand comes for where the box always was.
    const comes = span(t, 3.7, 4.2, 5.4, 5.9);
    const pats = bump(t, 4.2, 0.3) + bump(t, 4.6, 0.3);
    s.washes(t, shaken(t, 2.9, 6.2), { look: 0.55 * comes + 0.45 * span(t, 4.9, 5.2, 5.7, 6.1), away: 0.5 * comes }, 1);
    if (comes > 0) s.nurse.hands(near(s.nurse, -1.21, 0.79, 0.32), hold(near(s.nurse, -1.0, 0.79, 0.36), [[comes, near(s.nurse, SIDE, 0.66 - 0.11 * pats, 0.3)]]));
    const both = span(t, 0.1, 0.45, 2.35, 2.7);
    const x = mix(0.72, 0.78, k);
    stands(doctor, { x, z: -0.62, turn: mix(-0.45, 0.75, k) * (0.4 + 0.6 * both), look: mix(0, -0.8, seg(t, 4.3, 4.7) * (1 - seg(t, 6, 6.5))), down: 0.35 * both, lean: 0.2 * both, walks: span(t, 0.8, 1, 1.9, 2.1) }, t, 13, 1 - both);
    const { x: bx, y, z } = s.pack.position;
    doctor.hands(hold(doctor.rest[0], [[both, near(doctor, bx - 0.23, y + 0.14, z)]]), hold(doctor.rest[1], [[both, near(doctor, bx + 0.23, y + 0.14, z)]]));
  };
  return s;
}

// ── 120 sheets ───────────────────────────────────────────────────────
export function stacks() {
  const group = new THREE.Group();
  const THICK = 0.026;
  const piles = [[84, INK.iris, -1.5], [20, INK.teal, -0.3], [10, INK.indigo, 0.65], [6, INK.slate, 1.6]];
  const geo = slab(0.66, 0.5, THICK * 0.72, clay('#ffffff'), { r: 0.06, bevel: 0.004 }).geometry;
  const white = clay('#ffffff');
  const tall = [];
  let last = null;
  piles.forEach(([n, tone, x], k) => {
    const pale = clay(new THREE.Color(tone).lerp(new THREE.Color('#ffffff'), 0.35));
    for (let i = 0; i < n; i += 1) {
      const leaf = mesh(geo, i === n - 1 || i % 2 === 0 ? white : pale);
      leaf.rotation.set(-Math.PI / 2, 0, (rnd(i + k * 200) - 0.5) * 0.22);
      leaf.position.set(x + (rnd(i * 3 + k) - 0.5) * 0.05, THICK * (i + 0.6), (rnd(i * 5 + k) - 0.5) * 0.05);
      leaf.userData.home = leaf.position.clone();
      group.add(leaf);
      if (!k) tall.push(leaf);
      if (k === 3) last = leaf;
    }
  });
  const [nurse, doctor] = [person({ tone: ROLE.nurse }), person({ tone: ROLE.doctor })];
  group.add(nurse, doctor);
  const SWAYS = improv({ sways: [3.4, 3.4] }, { seed: 21, pause: [6, 14] });
  return {
    group,
    cam: { x: 0, y: 2.1, z: 10.6, ty: 1.12 },
    still: 5.4,
    lasts: 5.4,
    update(t) {
      const lays = seg(t, 0.3, 1.6);
      const { home } = last.userData;
      last.position.set(home.x, home.y + 0.42 * (1 - lays), home.z);
      const it = SWAYS(t - 6);
      const s = t < 6 ? t - 1.7 : it.is ? it.k : -1; // since it sways
      const sway = s > 0 ? Math.sin(s * 3.1) * 0.24 * (1 - seg(s, 1.0, 2.2)) * seg(s, 0, 0.4) : 0;
      tall.forEach((leaf, i) => (leaf.position.x = leaf.userData.home.x + sway * (i / 84) ** 2));
      const holds = span(s, 0.55, 0.95, 2.9, 3.4);
      stands(nurse, { x: mix(-2.5, -2.32, holds), z: 0.1, turn: 0.9, look: 0.1, down: -0.55 + 0.3 * holds, lean: 0.2 * holds, tall: 1 + 0.06 * holds }, t, 31, 1 - holds);
      const top = -1.83 + sway * 0.5;
      nurse.hands(hold(nurse.rest[0], [[holds, near(nurse, top, 1.3, 0.24)]]), hold(nurse.rest[1], [[holds, near(nurse, top, 1.12, 0.0)]]));
      const lets = 1 - seg(t, 1.7, 2.1);
      const looks = seg(s, 0.4, 0.7) * (1 - seg(s, 2.6, 3.2));
      stands(doctor, { x: 2.45, z: 0.05, turn: -0.85, look: -0.45 * looks, down: 0.4 - 0.4 * looks, lean: 0.1 * lets }, t, 32, 1 - lets);
      doctor.hands(hold(doctor.rest[0], [[lets, near(doctor, home.x + 0.1, last.position.y + 0.02, 0.27)]]), hold(doctor.rest[1], [[lets, near(doctor, home.x + 0.34, last.position.y + 0.02, 0.0)]]));
    },
  };
}

// ── the same, another way ────────────────────────────────────────────
export function same() {
  const group = new THREE.Group();
  const folk = [person({ tone: ROLE.nurse }), person({ tone: ROLE.guide })];
  const crates = folk.map(() => {
    const g = new THREE.Group();
    const [a, b] = [slab(0.56, 0.4, 0.42, clay(INK.sky), { r: 0.06 }), slab(0.12, 0.41, 0.43, clay('#ffffff'), { r: 0.02 })];
    g.add(a, b);
    return g;
  });
  group.add(...folk, ...crates);
  const TOP = HEAD.y + HEAD.r + 0.17;
  return {
    group,
    cam: { y: 2, z: 7.4, ty: 1.12 },
    still: 1.2,
    lasts: 5.4,
    update(t) {
      const swap = seg(t, 2.6, 3.7, ease.io);
      folk.forEach((p, i) => {
        const s = i ? 1 : -1;
        const high = i ? swap : 1 - swap;
        const sees = Math.max(span(t, 0.6 + 0.3 * i, 1 + 0.3 * i, 2.1, 2.5), span(t, 4.2, 4.5, 5.0, 5.4));
        const moves = Math.sin(Math.PI * swap);
        stands(p, { x: s * 0.95, turn: -s * 0.25, look: -s * 0.75 * sees, down: -0.12 * high * sees, lean: -0.1 * (1 - high), tall: 1 - 0.06 * high + 0.08 * moves }, t, 41 + i, 0.3);
        const [c, z] = [p.position.x, mix(0.52, 0.02, seg(high, 0.35, 1)) + 0.25 * moves];
        const y = mix(0.44, TOP * p.scale.y + 0.05, high) + 0.02 * Math.sin(t * 2 + i);
        crates[i].position.set(c - s * 0.1 * (1 - high), y, z);
        crates[i].rotation.set(0, -s * 0.25, 0.05 * high * Math.sin(t * 2.3 + i));
        const [bx, bz] = [crates[i].position.x, crates[i].position.z];
        p.hands(near(p, bx - 0.33, y - 0.04, bz + 0.1), near(p, bx + 0.33, y - 0.04, bz + 0.1));
      });
    },
  };
}

// ── what they hold up ────────────────────────────────────────────────
function tube(size = 1.5) {
  const way = new THREE.CatmullRomCurve3([v3(-0.17, -0.13, 0), v3(-0.04, -0.12, 0), v3(0.09, 0, 0), v3(0.12, 0.16, 0)]);
  const g = new THREE.Group();
  const end = mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.06, 20), clay(INK.indigo));
  end.position.set(0.122, 0.17, 0);
  g.add(mesh(new THREE.TubeGeometry(way, 24, 0.035, 10), clay(INK.teal)), end);
  g.scale.setScalar(size);
  return new THREE.Group().add(g);
}
function cup(size = 1.35) {
  const g = new THREE.Group();
  const top = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 18), clay(INK.iris));
  top.position.y = 0.19;
  const edge = mesh(new THREE.TorusGeometry(0.15, 0.032, 14, 40), clay('#ffffff'));
  edge.rotation.x = Math.PI / 2;
  g.add(mesh(new THREE.SphereGeometry(0.15, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), clay(INK.sky)), edge, top);
  g.scale.setScalar(size);
  return new THREE.Group().add(g);
}
const dots = () => new THREE.Group().add(...[-0.18, 0, 0.18].map((x) => {
  const d = ball(0.06, clay(INK.indigo));
  d.position.x = x;
  return d;
}));
const halt = () => new THREE.Group().add(...[-0.09, 0.09].map((x) => {
  const d = pill(0.05, 0.2, clay(INK.indigo));
  d.position.x = x;
  return d;
}));
/** A laryngoscope: a handle, and a curved blade that points to `side`. */
function scope(side, size = 0.98) {
  const g = new THREE.Group();
  const grip = pill(0.062, 0.4, clay(INK.indigo));
  grip.position.y = 0.16;
  const way = new THREE.CatmullRomCurve3([v3(0, -0.09, 0), v3(0.12, -0.12, 0), v3(0.26, -0.1, 0), v3(0.38, -0.02, 0)]);
  const blade = mesh(new THREE.TubeGeometry(way, 24, 0.036, 10), clay(INK.sky));
  const tip = ball(0.036, clay(INK.sky));
  tip.position.set(0.38, -0.02, 0);
  g.add(grip, blade, tip);
  g.scale.set(side * size, size, size);
  g.position.y = -0.17 * size; // (held by the handle)
  return new THREE.Group().add(g);
}
/** What the monitor draws. */
const line = () => new THREE.Group().add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.28, 0], [-0.17, 0.1], [-0.06, -0.09], [0.06, 0.1], [0.17, -0.09], [0.28, 0]].map(([x, y]) => v3(x, y, 0))), 50, 0.03, 8), clay(INK.teal)));

export function words() {
  const group = new THREE.Group();
  const [caller, a, b] = [person({ tone: ROLE.doctor }), person({ tone: ROLE.nurse }), person({ tone: ROLE.guide })];
  const [one, two] = [scope(1), scope(-1)];
  const says = balloon({ dots });
  group.add(caller, a, b, one, two, says);
  const AGAIN2 = improv({ says: [3.6, 3.6] }, { seed: 51, pause: [5, 12] });
  return {
    group,
    cam: { y: 2.05, z: 7.6, ty: 1.12 },
    still: 2.1,
    lasts: 7,
    update(t) {
      const it = AGAIN2(t - 8);
      const m = t > 8 && it.is ? it.k : -1;
      const word = Math.max(span(t, 0.2, 0.45, 1.2, 1.5), span(t, 3.7, 3.95, 4.7, 5), span(m, 0, 0.3, 0.9, 1.2));
      const [left, first] = [Math.max(span(t, 0.9, 1.3, 3.5, 3.9), span(t, 4.4, 4.8, 6.6, 7.1), span(m, 0.7, 1.1, 2.9, 3.4)), span(t, 1.1, 1.5, 3.2, 3.6)];
      const then = Math.max(span(t, 4.6, 5.0, 6.7, 7.2), span(m, 0.9, 1.3, 3, 3.5));
      // They see what the other has. The one in between looks at the one, at the other; and says it again.
      const oh = span(t, 1.8, 2.1, 3.0, 3.4);
      const good = bump(t, 5.4) + bump(m, 1.8);
      stands(caller, { x: 0, z: -0.5, look: 0.75 * (span(t, 2.0, 2.3, 2.5, 2.8) * -1 + span(t, 2.6, 2.9, 3.2, 3.5)), down: 0.1 + 0.4 * good }, t, 52, 0.6 * (1 - Math.max(word, oh)));
      caller.hands(hold(caller.rest[0], [[word, [-0.44, 0.76, 0.3]]]), hold(caller.rest[1], [[word, [0.44, 0.76, 0.3]]]));
      says.draw({ x: 0, z: -0.5 }, { dots: word }, 0.62);
      stands(a, { x: -1.52, z: 0.2, turn: 0.75, look: 0.05 + 0.15 * oh, down: 0.05 }, t, 53, 0.3 * (1 - left));
      stands(b, { x: 1.52, z: 0.2, turn: -0.75, look: -0.05 - 0.15 * oh, down: 0.25 * span(t, 2.6, 2.9, 3.4, 3.7) }, t, 54, 0.3 * (1 - Math.max(first, then)));
      // Both have the same thing in their hand. "Lift": one lifts it straight up, the other tips it back. Said again, and both lift.
      a.hands(a.rest[0], near(a, -0.84, 0.56 + 0.4 * left, 0.8));
      b.hands(near(b, 0.84, 0.56 + 0.4 * then + 0.06 * first, 0.8), b.rest[1]);
      const put = (o, p, which, tips) => {
        group.worldToLocal(p.parts[which].getWorldPosition(at));
        o.position.copy(at).add(v3(0, 0, 0.09));
        o.rotation.z = tips;
      };
      a.updateWorldMatrix(true, true);
      b.updateWorldMatrix(true, true);
      put(one, a, 'right', 0);
      put(two, b, 'left', -1.05 * first);
    },
  };
}

export function stop() {
  const group = new THREE.Group();
  const bed = table(1.15);
  const child = infant({ size: 0.7 });
  child.position.set(0, 0.48, 0.1);
  bed.position.z = 0.1;
  const AT = [[-1.2, 0, 0.75], [0, -0.75, 0], [1.2, 0, -0.75]];
  const folk = [ROLE.nurse, ROLE.doctor, ROLE.guide].map((tone) => person({ tone }));
  const says = [balloon({ mine: () => cup(1.05) }), balloon({ halt, mine: () => tube(1.1) }), balloon({ mine: line })];
  group.add(bed, child, ...folk, ...says);
  return {
    group,
    cam: { y: 2.05, z: 7.6, ty: 1.14 },
    still: 4.9,
    lasts: 8,
    update(t) {
      // Their hands are on the way there, and stop. (It is before the work, not in it.)
      const stops = 1 - Math.max(0.55 * span(t, 0.4, 1.2, 1.35, 1.65), seg(t, 6.8, 7.5));
      const mine = [span(t, 3.0, 3.3, 5.9, 6.3), span(t, 3.8, 4.1, 5.9, 6.3), span(t, 4.6, 4.9, 5.9, 6.3)];
      // Whoever speaks is looked at.
      const who = -0.6 * span(t, 2.9, 3.2, 3.7, 4.0) + 0.6 * span(t, 4.5, 4.8, 5.5, 5.8);
      const nods = bump(t, 6.2);
      folk.forEach((p, i) => {
        const [x, z, turn] = AT[i];
        const s = i - 1;
        const look = i === 1 ? who : (i === 0 ? 0.25 : -0.25) * seg(t, 1.5, 1.8) * (1 - seg(t, 5.8, 6.4));
        stands(p, { x, z, turn, look, down: 0.6 * (1 - stops) + 0.4 * nods, lean: 0.3 * (1 - stops) }, t, 61 + i, 0.4 * stops);
        const work = [-1, 1].map((n) => near(p, s * 0.32 + n * 0.12 + 0.03 * Math.sin(t * 2 + n + i), 0.76 + 0.025 * Math.sin(t * 2.6 + n * 2 + i), i === 1 ? -0.02 : 0.2 + 0.06 * n));
        // One of them holds up a hand: wait. The others only let go.
        const up = i === 1 ? [0.44, 1.02, 0.3].map((v, j) => mix([0.42, 0.56, 0.22][j], v, span(t, 1.3, 1.65, 2.7, 3.1))) : [0.42, 0.58, 0.24];
        p.hands(hold(work[0], [[stops, [-0.42, 0.56, 0.22]]]), hold(work[1], [[stops, up]]));
      });
      says.forEach((b, i) => b.draw({ x: AT[i][0], z: AT[i][1] }, { mine: mine[i], ...(i === 1 ? { halt: span(t, 1.4, 1.7, 2.6, 2.9) } : {}) }, 0.56));
      child.breathe(breath(t));
    },
  };
}
