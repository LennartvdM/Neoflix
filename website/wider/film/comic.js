/**
 * comic.js — the researcher's own strip, played by the story's people: "Roadmap for organizing multicenter video review sessions", figure 1 of
 * Heesters and others, Children 2026 (CC BY). Four panels, in her order, with what is in hers: Leiden in blue and Vienna in green, very large heads without a face,
 * a coat each. Hers was there first: the heads of the whole story come from drawings like this one.
 *
 *   same    two units, the same procedure, each in its own picture
 *   list    from two guidelines one list; three ticks, and room for what somebody adds
 *   day     a day that suits both. Each is so kind as to take the other's.
 *   chairs  two who lead it, one from each unit, in a director's chair. They shake hands, and somewhat longer than one does.
 *
 * What they do between the first moment and the last is ours; so is the colour of what is red in hers. An act: see changed.js.
 */
import * as THREE from 'three';
import { INK, ROLE, asDrawn, ball, clay, ease, grow, mesh, mix, person, pill, seg, slab, span, v3 } from '../../travelling/film/kit.js';
import { hold } from '../../travelling/film/acting.js';
import { tick } from '../../travelling/film/blind.js';
import { makeCot } from '../../travelling/film/cot.js';
import { idly, life } from '../../travelling/film/life.js';

const [BLUE, GREEN] = [ROLE.doctor, ROLE.nurse];
const DEEP = [INK.indigo, INK.teal];
const [LH, RH] = [[-0.4, 0.55, 0.12], [0.4, 0.55, 0.12]];
const at = v3();
/** A place in the act, for a hand of `p` as they are now. */
const near = (p, x, y, z) => {
  p.updateWorldMatrix(true, true);
  return asDrawn(p.parts.upper.worldToLocal(at.set(x, y, z)).toArray());
};
/** Somebody is there, with a life of their own as far as `free`. */
function is(p, { x, y = 0, z = 0, turn = 0, look = 0, down = 0, lean = 0, tall = 1 }, t, seed, free = 1) {
  const own = life(t, seed);
  p.position.set(x, y, z);
  p.rotation.set(0, turn, own.roll * free);
  p.scale.set(1 / Math.sqrt(tall), tall * (1 + (own.tall - 1) * free), 1 / Math.sqrt(tall));
  p.look(look + own.look * free, down + own.down * free).lean(lean);
  p.rest = idly(LH, RH, own, free);
  p.hands(...p.rest);
  return p;
}
const bump = (t, a, d = 0.35) => span(t, a, a + d * 0.45, a + d * 0.55, a + d);
const put = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const two = () => [person({ tone: BLUE }), person({ tone: GREEN })];

// ── 1. the same procedure, recorded in both ──────────────────────────
/** What a camera shows of its edge: four corners; and a light that says it's on. */
function finder(w, h) {
  const g = new THREE.Group();
  const [ink, L] = [clay(INK.slate), 0.34];
  const corners = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sy]) => {
    const c = new THREE.Group();
    const [a, b] = [pill(0.028, L, ink), pill(0.028, L, ink)];
    a.rotation.z = Math.PI / 2;
    c.add(put(a, -sx * L / 2, 0, 0), put(b, 0, -sy * L / 2, 0));
    g.add(c);
    return [c, sx, sy];
  });
  g.traverse((o) => (o.castShadow = false));
  g.draw = (k) => corners.forEach(([c, sx, sy]) => {
    const out = 1 + 0.16 * (1 - k);
    grow(c, seg(k, 0.1, 0.7));
    c.position.set((sx * w) / 2, (sy * h * out) / 2, 0);
  });
  return g;
}
function monitor(tone) {
  const g = new THREE.Group();
  const [screen, face] = [slab(0.5, 0.4, 0.07, clay('#ffffff'), { r: 0.06 }), slab(0.41, 0.31, 0.03, clay(tone), { r: 0.04 })];
  const way = new THREE.CatmullRomCurve3([[-0.15, 0], [-0.07, 0], [-0.03, 0.08], [0.03, -0.07], [0.07, 0], [0.15, 0]].map(([x, y]) => v3(x, y, 0)));
  const beat = mesh(new THREE.TubeGeometry(way, 40, 0.012, 8), clay('#ffffff'));
  const [pole, foot] = [pill(0.028, 1.0, clay(INK.sky)), mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.045, 28), clay(INK.sky))];
  g.add(put(screen, 0, 1.32, 0), put(face, 0, 1.32, 0.035), put(beat, 0, 1.32, 0.06), put(pole, 0, 0.6, -0.03), put(foot, 0, 0.025, -0.03));
  return g;
}
export function same() {
  const group = new THREE.Group();
  const [folk, W, H] = [two(), 2.42, 2.02];
  const sides = folk.map((p, i) => {
    const s = i ? 1 : -1;
    const [cot, stand, edge, on] = [makeCot({ seed: 5 + i }), monitor(DEEP[i]), finder(W, H), ball(0.062, clay(DEEP[i]))];
    cot.scale.setScalar(0.84);
    cot.child.parts.wrap.material.color.set(i ? '#a9dccf' : '#a9c4f7');
    put(cot, s * 1.32 + 0.38, 0, 0.12);
    put(stand, s * 1.32 + 0.82, 0, -0.55);
    put(edge, s * 1.32, 0.93, 0.62);
    put(on, s * 1.32 - W / 2 + 0.24, 0.93 + H / 2 - 0.2, 0.62);
    on.castShadow = false;
    group.add(p, cot, stand, edge, on);
    return { cot, edge, on, mid: s * 1.32, s };
  });
  return {
    group,
    cam: { y: 1.72, z: 8.3, ty: 0.92 },
    still: 2.35,
    lasts: 6.4,
    update(t) {
      const frames = seg(t, 0.1, 1.0, ease.io);
      // Two hospitals, and the same hand at the same moment. Then they see each other, from picture to picture.
      const works = span(t, 1.2, 1.8, 3.4, 3.9);
      const sees = span(t, 3.9, 4.3, 5.9, 6.4);
      sides.forEach(({ cot, edge, on, mid, s }, i) => {
        edge.draw(frames);
        grow(on, seg(t, 0.9, 1.15) * (1 - 0.75 * span(t, 1.9, 2.0, 2.2, 2.3)));
        cot.sleeps(t + 3);
        const p = folk[i];
        is(p, { x: mid - 0.66, z: -0.12, turn: 0.55 * works + 0.12, look: 0.25 * works - s * 0.95 * sees, down: 0.5 * works, lean: 0.35 * works }, t, 71 + i, (1 - works) * (1 - sees) * 0.6);
        const pat = 0.035 * (bump(t, 2.3, 0.5) + bump(t, 2.8, 0.5));
        const wave = i ? span(t, 4.9, 5.2, 5.7, 6.1) : span(t, 4.35, 4.65, 5.5, 5.9);
        const waves = [s * -0.66 + 0.07 * Math.sin(t * 9), 1.3, 0.22];
        const [l, r] = p.rest;
        const [a, b] = [hold(l, [[works, near(p, mid - 0.04, 0.55, 0.42)]]), hold(r, [[works, near(p, mid + 0.5, 0.86 - pat, 0.2)]])];
        // (The hand on the other's side: that is the one they see.)
        p.hands(s > 0 ? hold(a, [[wave, waves]]) : a, s < 0 ? hold(b, [[wave, waves]]) : b);
      });
    },
  };
}

// ── 2. one list out of two guidelines ────────────────────────────────
function board(w, h, y) {
  const g = new THREE.Group();
  const [back, page] = [slab(w, h, 0.07, clay(INK.sky), { r: 0.1 }), slab(w - 0.16, h - 0.16, 0.03, clay('#ffffff'), { r: 0.06 })];
  const [pole, foot] = [pill(0.04, y - h / 2, clay(INK.sky)), mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.05, 32), clay(INK.sky))];
  g.add(put(back, 0, y, 0), put(page, 0, y, 0.045), put(pole, 0, (y - h / 2) / 2 + 0.05, -0.04), put(foot, 0, 0.03, -0.04));
  return g;
}
const stripe = (w, tone, h = 0.05) => slab(w, h, 0.02, clay(tone), { r: h / 2.1 });
function sheet(tone) {
  const g = new THREE.Group();
  g.add(slab(0.5, 0.64, 0.028, clay('#ffffff'), { r: 0.05 }), ...[0.3, 0.34, 0.22, 0.3].map((w, i) => put(stripe(w, tone, 0.04), (w - 0.34) / 2, 0.18 - i * 0.12, 0.022)));
  return g;
}
export function list() {
  const group = new THREE.Group();
  const [folk, Y] = [two(), 1.12];
  const wall = board(1.5, 1.72, Y);
  wall.position.z = -0.3;
  const rows = [0, 1, 2].map((i) => {
    const [box, line, more, yes] = [slab(0.2, 0.2, 0.025, clay(INK.mist), { r: 0.04 }), stripe(0.62, DEEP[i % 2]), stripe(0.4, INK.sky), tick(clay(INK.teal))];
    const y = Y + 0.5 - i * 0.37;
    group.add(put(box, -0.44, y, -0.23), put(line, 0.12, y + 0.05, -0.23), put(more, 0.01, y - 0.06, -0.23), put(yes, -0.42, y + 0.04, -0.17));
    return { box, line, more, yes };
  });
  const [mine, slip] = [folk.map((_, i) => sheet(DEEP[i])), new THREE.Group()];
  slip.add(slab(0.78, 0.24, 0.025, clay('#d3eff1'), { r: 0.04 }), put(stripe(0.5, INK.teal, 0.045), 0, 0, 0.02));
  group.add(wall, ...folk, ...mine, slip);
  return {
    group,
    cam: { y: 1.85, z: 6.5, ty: 0.96 },
    still: 3.5,
    lasts: 6.8,
    update(t) {
      const gives = seg(t, 0.7, 1.7, ease.io);
      const gone = seg(t, 1.45, 1.8);
      const adds = seg(t, 4.3, 5.1, ease.io);
      const has = span(t, 3.8, 4.15, 5.15, 5.55);
      folk.forEach((p, i) => {
        const s = i ? 1 : -1;
        const nods = bump(t, 3.05) + (i ? 0 : bump(t, 5.6) + bump(t, 5.95));
        is(p, { x: s * 1.42, z: 0.12, turn: -s * 0.62, look: s * 0.42 * (1 - gone) - s * 0.5 * gone, down: 0.4 * nods + 0.1 }, t, 81 + i, gone * (1 - (i ? has : 0)) * 0.5);
        const [x, y, z] = [mix(s * 0.98, s * 0.3, gives), mix(0.6, Y + 0.1, gives) + 0.06 * Math.sin(Math.PI * gives), mix(0.62, 0.0, gives)];
        put(mine[i], x, y, z).rotation.set(-0.12 * (1 - gives), -s * 0.3 * (1 - gives), 0);
        grow(mine[i], 1 - gone);
        const lets = 1 - seg(t, 1.35, 1.8);
        const grip = near(p, x + s * 0.24, y - 0.12, z + 0.05);
        const [l, r] = p.rest;
        // One more thing, from the one on the right: that goes on it as well.
        const put2 = near(p, mix(1.0, 0.42, adds), mix(0.8, Y - 0.66, adds), mix(0.62, -0.1, adds));
        const holds = i ? hold(l, [[has, put2]]) : l;
        p.hands(i ? hold(holds, [[lets, near(p, x + 0.05, y - 0.3, z + 0.08)]]) : hold(l, [[lets, grip]]), i ? hold(r, [[lets, grip]]) : hold(r, [[lets, near(p, x - 0.05, y - 0.3, z + 0.08)]]));
      });
      rows.forEach(({ box, line, more, yes }, i) => {
        const k = seg(t, 1.6 + 0.12 * i, 1.95 + 0.12 * i);
        [box, line, more].forEach((o) => grow(o, k));
        grow(yes, seg(t, 2.15 + 0.4 * i, 2.5 + 0.4 * i, ease.land), 0.85);
      });
      grow(slip, seg(t, 3.9, 4.15));
      put(slip, mix(0.8, 0, adds), mix(0.86, Y - 0.62, adds) + 0.1 * Math.sin(Math.PI * adds), mix(0.7, -0.2, adds)).rotation.z = 0.05 * adds;
    },
  };
}

// ── 3. a day that suits both ─────────────────────────────────────────
export function day() {
  const group = new THREE.Group();
  const [folk, Y, W, H] = [two(), 1.16, 1.9, 1.62];
  const wall = board(W, H, Y);
  wall.position.z = -0.35;
  const top = put(slab(W, 0.28, 0.09, clay(INK.iris), { r: 0.08 }), 0, Y + H / 2 - 0.1, -0.33);
  group.add(wall, top, ...[-0.5, 0.5].map((x) => put(pill(0.045, 0.16, clay(INK.slate)), x, Y + H / 2 + 0.06, -0.31)));
  const cell = (c, r) => [(c - 2) * 0.33, Y + 0.26 - r * 0.37];
  for (let r = 0; r < 3; r += 1) for (let c = 0; c < 5; c += 1) group.add(put(slab(0.25, 0.27, 0.025, clay(INK.mist), { r: 0.045 }), ...cell(c, r), -0.28));
  const [dots, yes] = [DEEP.map((tone) => ball(0.095, clay(tone))), tick(clay(INK.teal))];
  group.add(...folk, ...dots, yes);
  const WAY = [[[1, 0], [4, 2]], [[4, 2], [1, 0]], [[3, 1], [3, 1]]]; // his and hers; each the other's; and the one in between
  return {
    group,
    cam: { y: 1.85, z: 6.7, ty: 1.02 },
    still: 5.6,
    lasts: 6.8,
    update(t) {
      const [a, b] = [seg(t, 1.9, 2.6, ease.io), seg(t, 4.0, 4.6, ease.io)];
      const both = seg(t, 4.6, 4.95);
      const oh = span(t, 2.75, 3.05, 3.75, 4.0); // a second in which they look at each other
      folk.forEach((p, i) => {
        const s = i ? 1 : -1;
        const xy = [0, 1].map((n) => mix(mix(cell(...WAY[0][i])[n], cell(...WAY[1][i])[n], a), cell(...WAY[2][i])[n], b));
        // (They go past each other, one over and one under.)
        const y = xy[1] + s * 0.16 * Math.sin(Math.PI * a);
        put(dots[i], xy[0], y, -0.2 + 0.05 * i * Math.sin(Math.PI * a));
        grow(dots[i], seg(t, 0.4 + 0.25 * i, 0.75 + 0.25 * i) * (1 - both));
        const nods = bump(t, 5.6 + 0.12 * i);
        const points = span(t, 0.15 + 0.25 * i, 0.6 + 0.25 * i, 4.9, 5.4);
        const far = Math.max(0, 1 - Math.abs(xy[0] - s * 1.4) / 2.4);
        is(p, { x: s * 1.55, z: 0.15, turn: -s * 0.6, look: -s * mix(0.55, 0.25, oh), down: 0.1 + 0.4 * nods - 0.1 * oh, lean: 0.12 * (1 - far) * points }, t, 91 + i, (1 - points) * 0.6);
        const [l, r] = p.rest;
        const to = near(p, mix(s * 1.02, xy[0], 0.2), mix(0.95, y, 0.55), 0.42);
        p.hands(i ? hold(l, [[points, to]]) : l, i ? r : hold(r, [[points, to]]));
      });
      const [x, y] = cell(...WAY[2][0]);
      grow(put(yes, x + 0.02, y + 0.03, -0.17), both, 1.05);
    },
  };
}

// ── 4. two who lead it ───────────────────────────────────────────────
const SEAT = 0.5;
function chair(tone) {
  const g = new THREE.Group();
  const [wood, cloth] = [clay(new THREE.Color(tone).lerp(new THREE.Color('#ffffff'), 0.2)), clay(new THREE.Color(tone).lerp(new THREE.Color('#ffffff'), 0.68))];
  const beam = (x1, y1, x2, y2, z, r = 0.032) => {
    const o = pill(r, Math.hypot(x2 - x1, y2 - y1), wood);
    o.position.set((x1 + x2) / 2, (y1 + y2) / 2, z);
    o.rotation.z = Math.atan2(x1 - x2, y2 - y1);
    return o;
  };
  for (const z of [-0.24, 0.26]) g.add(beam(-0.4, 0.03, 0.4, SEAT - 0.03, z), beam(0.4, 0.03, -0.4, SEAT - 0.03, z));
  for (const s of [-1, 1]) {
    g.add(beam(s * 0.44, SEAT - 0.02, s * 0.44, SEAT + 0.27, 0.24), beam(s * 0.44, SEAT - 0.02, s * 0.44, SEAT + 0.74, -0.27));
    const arm = slab(0.11, 0.66, 0.05, wood, { r: 0.04 });
    arm.rotation.x = -Math.PI / 2;
    g.add(put(arm, s * 0.44, SEAT + 0.3, 0));
  }
  const seat = slab(0.88, 0.58, 0.07, cloth, { r: 0.06 });
  seat.rotation.x = -Math.PI / 2;
  g.add(put(seat, 0, SEAT, 0), put(slab(0.96, 0.32, 0.06, cloth, { r: 0.05 }), 0, SEAT + 0.6, -0.3));
  return g;
}
/** What is clapped before a take; `shut` 0 to 1. */
function clapper(tone) {
  const g = new THREE.Group();
  const [ink, white] = [clay(tone), clay('#ffffff')];
  const bar = () => {
    const b = new THREE.Group();
    b.add(put(slab(0.62, 0.11, 0.06, ink, { r: 0.02 }), 0.31, 0, 0), ...[0.12, 0.31, 0.5].map((x) => {
      const o = put(slab(0.07, 0.115, 0.066, white, { r: 0.01 }), x, 0, 0);
      o.rotation.z = -0.4;
      return o;
    }));
    return b;
  };
  const arm = put(bar(), -0.31, 0.56, 0);
  g.add(put(slab(0.62, 0.42, 0.06, white, { r: 0.04 }), 0, 0.23, 0), put(bar(), -0.31, 0.47, 0), arm, ...[0.44, 0.3].map((w, i) => put(stripe(w, tone, 0.035), (w - 0.44) / 2, 0.28 - i * 0.12, 0.04)));
  g.shut = (k) => { arm.rotation.z = 0.5 * (1 - k); arm.position.y = 0.58; return g; };
  return g.shut(0);
}
export function chairs() {
  const group = new THREE.Group();
  const folk = two();
  const boards = DEEP.map(clapper);
  folk.forEach((p, i) => {
    const s = i ? 1 : -1;
    const c = put(chair([BLUE, GREEN][i]), s * 1.02, 0, 0);
    c.rotation.y = -s * 0.22;
    boards[i].rotation.set(-0.16, -s * 0.12, 0);
    put(boards[i], s * 2.02, 0.01, 0.42);
    group.add(c, p, boards[i]);
  });
  return {
    group,
    cam: { y: 1.7, z: 7.1, ty: 0.9 },
    still: 2.2,
    lasts: 7,
    update(t) {
      const meet = span(t, 0.7, 1.4, 4.6, 5.2);
      // Three shakes, a pause in which neither lets go, and one more.
      const shake = 0.075 * Math.sin((t - 1.5) * 9.5) * Math.max(span(t, 1.5, 1.7, 2.9, 3.2), 0.6 * span(t, 3.85, 3.95, 4.3, 4.5));
      const looks = span(t, 3.2, 3.5, 3.7, 4.0);
      folk.forEach((p, i) => {
        const s = i ? 1 : -1;
        const us = seg(t, 5.0, 5.5);
        is(p, { x: s * 1.02, y: SEAT + 0.03, z: 0.02, turn: -s * 0.22, look: -s * (0.6 * meet - 0.15 * us), down: 0.12 + 0.42 * looks + 0.2 * bump(t, 1.6, 0.6), lean: 0.1 * meet }, t, 101 + i, (1 - meet) * 0.5);
        const [l, r] = p.rest;
        const lap = (x) => near(p, s * 1.02 + x * 0.42, SEAT + 0.36, 0.3);
        const hand = near(p, s * 0.085, 0.98 + shake, 0.44 + 0.03 * i);
        const [a, b] = [lap(-1), lap(1)];
        p.hands(i ? hold(a, [[meet, hand]]) : a, i ? b : hold(b, [[meet, hand]]));
        // And off it goes.
        boards[i].shut(seg(t, 5.7 + 0.1 * i, 5.85 + 0.1 * i, ease.in) * (1 - seg(t, 9, 10)));
      });
    },
  };
}
