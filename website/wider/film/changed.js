/**
 * Acts for "What changed because of it?". Leiden, paper 3 (Table 1 and Fig. 3).
 *
 * gloves   four moments of one small history: they lie by the water; it is written up that they shouldn't;
 *          they still do; it is said again, and they lie somewhere dry
 * stacks   120 points as 120 notes, in the four piles they went to: 84, 20, 10 and 6. The heights are true.
 * words    one word, two things held up
 * stop     everybody's hands off, before it begins
 */
import * as THREE from 'three';
import { INK, ROLE, ball, clay, hand, infant, mesh, person, pill, rnd, slab, v3, asDrawn } from '../../travelling/film/kit.js';

const at = v3();
/** A place in the act, for a hand of `p` as they stand now. */
const near = (p, x, y, z) => {
  p.updateWorldMatrix(true, true);
  return asDrawn(p.parts.upper.worldToLocal(at.set(x, y, z)).toArray());
};
const put = (p, x, z, turn = 0, look = 0, down = 0, lean = 0) => {
  p.position.set(x, 0, z);
  p.rotation.y = turn;
  return p.look(look, down).lean(lean).hands();
};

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
  return g;
}
/** A sheet with a drawing on it: gloves, and water; a bar between them. */
function sheet() {
  const g = new THREE.Group();
  const paper = slab(0.62, 0.8, 0.025, clay('#ffffff'), { r: 0.05 });
  const drop = ball(0.075, clay(INK.iris));
  drop.scale.set(1, 1.25, 0.25);
  drop.position.set(-0.17, 0.12, 0.03);
  const glove = slab(0.17, 0.15, 0.03, clay(INK.teal), { r: 0.04 });
  glove.position.set(0.17, 0.12, 0.025);
  const bar = pill(0.018, 0.26, clay(INK.slate));
  bar.position.set(0, 0.12, 0.035);
  // It hangs on a board on a foot: nothing floats.
  const board = slab(0.86, 1.02, 0.05, clay(INK.sky), { r: 0.07 });
  board.position.z = -0.05;
  const pole = pill(0.035, 1.1, clay(INK.sky));
  pole.position.set(0, -1.05, -0.08);
  const base = mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.05, 32), clay(INK.sky));
  base.position.set(0, -1.5, -0.08);
  g.add(board, pole, base, paper, drop, glove, bar, ...[0.36, 0.4, 0.26].map((w, i) => {
    const line = slab(w, 0.03, 0.02, clay(INK.sky), { r: 0.014 });
    line.position.set((w - 0.42) / 2, -0.11 - i * 0.085, 0.02);
    return line;
  }));
  return g;
}

/** t: 0, 1, 2, 3 are the four moments. */
export function gloves() {
  const group = new THREE.Group();
  const [sink, side, dry, pack, note] = [basin(), table(0.62), table(0.62), box(), sheet()];
  sink.position.set(-1.1, 0, 0.25);
  side.position.set(-0.4, 0, 0.25);
  dry.position.set(1.55, 0, 0.15);
  const [nurse, doctor] = [person({ tone: ROLE.nurse }), person({ tone: ROLE.doctor })];
  const drops = [...Array(7)].map((_, i) => {
    // Off the hands, over the edge, onto the box: thinner and further apart as they go.
    const [far, r] = [i / 6, 0.05 - 0.022 * rnd(i)];
    const d = ball(r, clay(INK.iris));
    d.scale.set(1 + 0.5 * far, 1, 1);
    d.position.set(-0.86 + 0.62 * far + 0.07 * rnd(i + 3), 0.92 + 0.2 * Math.sin(Math.PI * (0.15 + 0.7 * far)) + 0.16 * (rnd(i + 5) - 0.5), 0.42);
    return d;
  });
  group.add(sink, side, dry, pack, note, nurse, doctor, ...drops);
  return {
    group,
    cam: { x: 0.2, y: 1.9, z: 6.6, ty: 0.98 },
    update(t) {
      const n = Math.round(t);
      drops.forEach((d) => (d.visible = n === 0 || n === 2));
      pack.position.set(n === 3 ? 1.55 : -0.4, 0.47, 0.25);
      pack.scale.setScalar(0.9);
      note.visible = n === 1 || n === 2;
      note.position.set(0.9, 1.55, -0.6);
      doctor.visible = n === 1 || n === 3;
      dry.visible = n === 3;
      const wash = () => nurse.hands(near(nurse, -1.24, 0.8, 0.3), near(nurse, -1.0, 0.8, 0.34));
      put(nurse, -0.72, -0.5, 0.0, n === 0 ? 0.1 : n === 3 ? 0.55 : 0.0, 0.45, 0.35);
      if (n === 1) {
        put(nurse, -0.75, -0.55, 0.55, 0.35, -0.1);
        put(doctor, 1.75, -0.35, -0.55, -0.35, -0.1);
        doctor.hands(near(doctor, 1.24, 1.3, -0.45), [0.4, 0.55, 0.12]);
      } else wash();
      if (n === 2) put(nurse, -0.72, -0.5, -0.15, -0.1, 0.45, 0.35) && wash();
      if (n === 3) {
        put(doctor, 0.55, -0.55, 0.5, 0.35, 0.3);
      }
    },
  };
}

export function stacks() {
  const group = new THREE.Group();
  const THICK = 0.026;
  const piles = [[84, INK.iris, -1.5], [20, INK.teal, -0.3], [10, INK.indigo, 0.65], [6, INK.slate, 1.6]];
  const geo = slab(0.66, 0.5, THICK * 0.72, clay('#ffffff'), { r: 0.06, bevel: 0.004 }).geometry;
  piles.forEach(([n, tone, x], k) => {
    for (let i = 0; i < n; i += 1) {
      const leaf = mesh(geo, i === n - 1 || i % 2 === 0 ? clay('#ffffff') : clay(new THREE.Color(tone).lerp(new THREE.Color('#ffffff'), 0.35)));
      leaf.rotation.set(-Math.PI / 2, 0, (rnd(i + k * 200) - 0.5) * 0.22);
      leaf.position.set(x + (rnd(i * 3 + k) - 0.5) * 0.05, THICK * (i + 0.6), (rnd(i * 5 + k) - 0.5) * 0.05);
      group.add(leaf);
    }
  });
  const [nurse, doctor] = [person({ tone: ROLE.nurse }), person({ tone: ROLE.doctor })];
  group.add(nurse, doctor);
  return {
    group,
    cam: { x: 0, y: 2.1, z: 10.6, ty: 1.12 },
    update() {
      put(nurse, -2.5, 0.1, 0.8, 0.2, -0.55);
      put(doctor, 2.45, 0.05, -0.8, -0.2, 0.35);
      const leaf = near(doctor, 2.0, 0.55, 0.3);
      doctor.hands(leaf, [0.4, 0.55, 0.12]);
    },
  };
}

function tube() {
  const way = new THREE.CatmullRomCurve3([v3(-0.17, -0.13, 0), v3(-0.04, -0.12, 0), v3(0.09, 0, 0), v3(0.12, 0.16, 0)]);
  const g = new THREE.Group();
  const end = mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.06, 20), clay(INK.indigo));
  end.position.set(0.122, 0.17, 0);
  g.add(mesh(new THREE.TubeGeometry(way, 24, 0.035, 10), clay(INK.teal)), end);
  g.scale.setScalar(1.5);
  return g;
}
function cup() {
  const g = new THREE.Group();
  const top = mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 18), clay(INK.iris));
  top.position.y = 0.19;
  const edge = mesh(new THREE.TorusGeometry(0.15, 0.032, 14, 40), clay('#ffffff'));
  edge.rotation.x = Math.PI / 2;
  g.add(mesh(new THREE.SphereGeometry(0.15, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), clay(INK.sky)), edge, top);
  g.scale.setScalar(1.35);
  return g;
}
export function words() {
  const group = new THREE.Group();
  const [caller, a, b, one, other] = [person({ tone: ROLE.doctor }), person({ tone: ROLE.nurse }), person({ tone: ROLE.guide }), tube(), cup()];
  group.add(caller, a, b, one, other);
  return {
    group,
    cam: { y: 1.9, z: 7, ty: 0.86 },
    update() {
      put(caller, 0, -0.5, 0, -0.35, 0.1);
      caller.hands([-0.42, 0.78, 0.3], [0.42, 0.78, 0.3]);
      put(a, -1.35, 0.2, 0.75, 0.1);
      put(b, 1.35, 0.2, -0.75, -0.1);
      a.hands([-0.4, 0.55, 0.12], near(a, -0.72, 0.72, 0.85));
      b.hands(near(b, 0.72, 0.72, 0.85), [0.4, 0.55, 0.12]);
      one.position.set(-0.7, 0.92, 0.92);
      other.position.set(0.72, 0.8, 0.92);
    },
  };
}
export function stop() {
  const group = new THREE.Group();
  const bed = table(1.15);
  const child = infant({ size: 0.7 });
  child.position.set(0, 0.48, 0.1);
  bed.position.z = 0.1;
  const folk = [ROLE.nurse, ROLE.doctor, ROLE.guide].map((tone) => person({ tone }));
  group.add(bed, child, ...folk);
  return {
    group,
    cam: { y: 1.9, z: 7, ty: 0.86 },
    update() {
      put(folk[0], -1.15, 0, 0.75, 0.15);
      put(folk[1], 0, -0.75, 0, 0, 0.1);
      put(folk[2], 1.15, 0, -0.75, -0.15);
      folk[1].hands([-0.5, 1.0, 0.35], [0.5, 1.0, 0.35]);
      [0, 2].forEach((i) => folk[i].hands([-0.46, 0.8, 0.3], [0.46, 0.8, 0.3]));
    },
  };
}
