/**
 * corridors.js — a hospital without an end, for whoever wears the camera.
 *
 * The owner, 2026-12-22: "the doctor can roam the corridors at random in a
 * loop until the user scrolls forwards, then the doctor finds the closest
 * door where miraculously the operating floor is and he can start."
 *
 * It is one crossing, over and over, and at each of them they go left,
 * right or on. Where they are is a plain function of the clock, so it goes
 * on as long as anyone looks and never comes to a wall. Any door will do:
 * `door` picks the nearest one ahead, and then it is the building that is
 * laid against the operating room (which stays where it is, headcam.js),
 * with that door exactly in front of it.
 *
 *   const halls = corridors({ near, end })   the wall the door is in, and how far in they walk
 *   halls.roam(clock, walk)                  walk: { at, ahead, yaw, dip }, where they are and look
 *   const way = halls.door(clock)            the nearest door; way.T: how long it takes them
 *   halls.enter(way, e, clock, walk)         e seconds after they chose it; walk.inside 0..1, walk.aims: looks at it
 */
import * as THREE from 'three';
import { INK, ROLE, clamp, clay, ease, glow, grow, mesh, mix, person, seg, slab, span, v3 } from './kit.js';
import { bake, together } from './scenes/changed-bits.js';
import { jumps } from './handheld.js';
import { KINDS, passer } from './passers.js';
import { paint, portraits } from './portrait.js';
import { HALLS, PASSERS, colour, develops, inColour } from './footage.js';

const D = 14; // from crossing to crossing
const [W, H] = [1.75, 2.9]; // half the width; the height
const WALL = 0.3;
const LAP = 0.03; // pieces overlap, or the light shines through between them
const DOORS = [2.7, 5.35, D - 5.35, D - 2.7]; // along a corridor; both sides
const DOOR = { w: 1.24, h: 1.95 };
const PACE = 1.22; // not in a rush
const SPARE = 0.95; // room they leave between their own middle and anyone's side
const BEND = 1.1; // how early they cut a corner
const GLANCE = 1.5; // every so many seconds they look at something else
/** Whom they meet, in turn. */
const MEET = { toward: ['kids', 'doctor', 'wheelchair', 'visitor'], along: ['drip', 'janitor', 'rollator'], across: ['bed', 'duo'] };
const TONES = [ROLE.nurse, ROLE.other, ROLE.doctor, ROLE.guide];

/** Between the two pairs of doors, across from whoever stands there, the great doctors of the house (portrait.js): in every other corridor. */
const HIGH = 1.62;
const hung = (k) => (k > 0 && k % 2 ? 1 + (((k - 1) / 2) % 3) : 0);

const dice = (n) => {
  const x = Math.sin(n * 127.1 + 3.7) * 43758.5453;
  return x - Math.floor(x);
};
/** How far they have come. Where they meet people, half way every corridor, they slow down; in the empty stretches they make up for it. */
const place = (clock) => {
  const s = clock * PACE + 5;
  return s + (0.28 * D * Math.sin((2 * Math.PI * (s - 9.4)) / D + Math.PI)) / (2 * Math.PI);
};
const speed = (clock) => (place(clock + 0.05) - place(clock - 0.05)) / 0.1;
/** When they are there. */
const when = (there) => {
  let [a, b] = [(there - 6) / PACE - 1, (there - 4) / PACE + 1];
  for (let i = 0; i < 22; i += 1) {
    const m = (a + b) / 2;
    if (place(m) < there) a = m;
    else b = m;
  }
  return a;
};

export function corridors({ near, end }) {
  const group = new THREE.Group();
  const cut = new THREE.Plane(new THREE.Vector3(0, 0, 1), 1e5); // what is behind the chosen door gives way
  // Only what is behind it AND in sight through the opening (left, right, above): beside it the corridor round the corner is as whole as ever. (The owner, 2026-12-28: "the inside of the surgery room shows
  // inside the perpendicular adjacent corridor … It's allowed to be larger on the inside … as long as it doesn't show from the outside.")
  const sight = [0, 1, 2].map(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), -1e5));
  const cuts = (m) => Object.assign(m, { clippingPlanes: [cut, ...sight], clipIntersection: true });

  // ── one crossing with half a corridor each way ──
  const [wall, low, white] = [clay('#cfdcf3'), clay('#b7c4f6'), clay('#f6f9fe')];
  const parts = [];
  const lamps = [];
  const above = [];
  const doors = [];
  const HALF = D / 2;
  /** `sides`: which faces it has (x, y, z). Where two pieces meet there are none, or their edges shine through. */
  const block = (list, turn, w, h, d, m, x, y, z, sides = 'xyz') => {
    const geo = new THREE.BoxGeometry(w, h, d);
    geo.setIndex([...geo.index.array].filter((_, i) => sides.includes('xyz'[Math.floor(i / 12)])));
    geo.clearGroups();
    geo.userData.asIs = true;
    const o = mesh(geo, m);
    const g = new THREE.Group();
    o.position.set(x, y, z);
    g.add(o);
    g.rotation.y = turn;
    list.push(g);
  };
  for (let arm = 0; arm < 4; arm += 1) {
    const turn = (arm * Math.PI) / 2;
    for (const side of [-1, 1]) {
      const x = side * (W + WALL / 2);
      const own = DOORS.filter((z) => z < HALF);
      const edges = [W, ...own.flatMap((z) => [z - DOOR.w / 2, z + DOOR.w / 2]), HALF];
      for (let i = 0; i < edges.length; i += 2) {
        const [a, b] = [edges[i], edges[i + 1]];
        block(parts, turn, WALL, H + 0.1, b - a + LAP, wall, x, H / 2, (a + b) / 2, 'x');
        block(parts, turn, 0.05, 0.62, b - a + LAP, low, side * W, 0.31, (a + b) / 2, 'xy');
        block(parts, turn, 0.08, 0.09, b - a + LAP, white, side * (W - 0.05), 0.78, (a + b) / 2, 'xy');
      }
      own.forEach((z, i) => {
        block(parts, turn, WALL, H - DOOR.h + 0.1, DOOR.w + LAP, wall, x, (H + DOOR.h) / 2, z, 'x');
        block(parts, turn, WALL + 0.12, 0.13, DOOR.w + 0.24, white, x, DOOR.h + 0.03, z);
        for (const e of [-1, 1]) block(parts, turn, WALL + 0.12, DOOR.h, 0.12, white, x, DOOR.h / 2, z + e * (DOOR.w / 2 + 0.02));
        const at = v3(x, 0, z).applyAxisAngle(v3(0, 1, 0), turn);
        doors.push({ x: at.x, z: at.z, turn: turn + Math.PI / 2, light: (i + arm + (side > 0 ? 1 : 0)) % 2 });
      });
      // The post on the corner.
      block(parts, turn, WALL + 0.1, H, WALL + 0.1, white, x, H / 2, W + WALL / 2);
    }
    block(above, turn, 2 * W + 0.6, 0.2, HALF - W + LAP, white, 0, H + 0.1, (HALF + W) / 2, 'y');
    block(parts, turn, 2 * W + 0.6, 0.1, HALF - W + LAP, clay('#aebfe2'), 0, -0.05, (HALF + W) / 2, 'y');
    block(lamps, turn, 1.0, 0.04, 1.6, white, 0, H - 0.02, 4.6);
  }
  block(above, 0, 2 * W + LAP, 0.2, 2 * W + LAP, white, 0, H + 0.1, 0, 'y');
  block(parts, 0, 2 * W + LAP, 0.1, 2 * W + LAP, clay('#aebfe2'), 0, -0.05, 0, 'y');
  block(lamps, 0, 1.5, 0.04, 1.5, white, 0, H - 0.02, 0);

  // Two crossings on in every direction is as far as one sees.
  const TILES = [[0, 0], [1, 0], [2, 0], [-1, 0], [-2, 0], [0, 1], [0, 2], [0, -1], [0, -2]];
  const many = (geo, material, n) => {
    const o = new THREE.InstancedMesh(geo, cuts(material), n);
    o.frustumCulled = false;
    group.add(o);
    return o;
  };
  const shell = bake(together(...parts));
  const walls = many(shell.geometry, shell.material.clone(), TILES.length);
  const light = many(bake(together(...lamps)).geometry, glow('#ffffff', 0.8), TILES.length);
  const ceiling = many(bake(together(...above)).geometry, glow('#d3dff5', 0.42), TILES.length);
  const leaf = slab(DOOR.w, DOOR.h, 0.1, clay('#ffffff'), { r: 0.06, many: true });
  const window_ = slab(0.42, 0.62, 0.13, clay('#ffffff'), { r: 0.12, many: true });
  const leaves = many(leaf.geometry, clay('#ffffff'), TILES.length * doors.length);
  const panes = many(window_.geometry, glow('#e6fbf6', 0.45), TILES.length * doors.length);
  const [plain, pale] = [new THREE.Color(), new THREE.Color()];

  const painted = paint();
  const hangs = portraits().map((geo) => many(geo, painted, 3));

  // The one that opens.
  const gate = new THREE.Group();
  const glass = new THREE.Mesh(window_.geometry, panes.material);
  glass.position.y = 0.42;
  gate.add(new THREE.Mesh(leaf.geometry, clay('#aab9f3')), glass);
  const sign = slab(0.9, 0.2, 0.08, glow(INK.mint, 0.9), { r: 0.08 });
  group.add(gate, sign);

  // Whoever is about: one in every corridor.
  const people = [0, 1, 2].map(() => {
    const p = person({ tone: ROLE.other });
    const shade = mesh(new THREE.CircleGeometry(0.42, 28), new THREE.MeshBasicMaterial({ color: '#7f93c9', transparent: true, opacity: 0.28, depthWrite: false }), { cast: false, take: false });
    shade.rotation.x = -Math.PI / 2;
    shade.position.y = 0.012;
    p.add(shade);
    p.traverse((o) => (o.castShadow = o.receiveShadow = false));
    group.add(p);
    return p;
  });

  // And who is on their way, as anywhere in a hospital: in every corridor one comes toward them, one
  // they catch up with, and at its end one crosses. No two of a kind in sight, so there is one of each.
  const cloth = clay('#ffffff', { vertexColors: true });
  const about = {};
  for (const kind of Object.values(MEET).flat()) {
    about[kind] = passer(kind, cloth, { shade: true });
    about[kind].visible = false;
    about[kind].userData.kind = kind;
    group.add(about[kind]);
  }

  // All of this is on film (footage.js), whoever is in it and whatever hangs there.
  const crowd = new Set(people);
  develops(group, HALLS, { skip: (o) => crowd.has(o) || !!o.userData.kind })(true);
  Object.values(about).forEach((o) => develops(o, PASSERS)(true));
  const dressed = people.map((p) => develops(p, PASSERS));
  dressed.forEach((paints) => paints(true));

  // ── their way ──
  const nodes = [{ x: 0, z: 0, dx: 0, dz: -1 }];
  const node = (k) => {
    for (let i = nodes.length; i <= k; i += 1) {
      const a = nodes[i - 1];
      const d = dice(i);
      const [dx, dz] = d < 0.28 ? [a.dx, a.dz] : d < 0.64 ? [-a.dz, a.dx] : [a.dz, -a.dx];
      nodes.push({ x: a.x + a.dx * D, z: a.z + a.dz * D, dx, dz });
    }
    return nodes[Math.max(k, 0)];
  };
  const raw = (s, o) => {
    const k = Math.floor(s / D);
    const n = node(k);
    return o.set(n.x + n.dx * (s - k * D), 0, n.z + n.dz * (s - k * D));
  };
  const [a, b, c, up] = [v3(), v3(), v3(), v3(0, 1, 0)];
  /** On the way `q` at `s`: corners are cut, and one looks where one will be. */
  const follow = (q, s, walk) => {
    walk.at.set(0, 0, 0);
    for (let i = -4; i <= 4; i += 1) walk.at.addScaledVector(q(s + (i / 4) * BEND, a), (Math.abs(i) === 4 ? 0.5 : 1) / 8);
    walk.ahead.copy(q(s + BEND, b)).sub(q(s - BEND * 0.6, c)).normalize();
  };
  /** Who stands in corridor `k`, and where along it. */
  const stands = (k) => ({ side: dice(k + 50) < 0.5 ? -1 : 1, at: k * D + 7 + (dice(k + 90) - 0.5) * 0.9 });
  /** What they look at in glance `m`: ahead, a door, someone, or round the corner. */
  const glance = (m) => {
    const s = place(m * GLANCE);
    const k = Math.floor(s / D);
    const who = stands(k);
    const far = who.at - s;
    const wall = k * D + HALF - s;
    if (hung(k) && wall > 1.1 && wall < 3) return [who.side * Math.atan2(W, wall), 0.03];
    if (far > 0.9 && far < 4.6) return [-who.side * Math.atan2(1.1, far - 0.5), 0.02];
    const left = D - (s - k * D);
    if (left > 1.6 && left < 4) return [(dice(m + 7) < 0.5 ? -1 : 1) * 0.6, 0];
    const d = dice(m + 300);
    return d < 0.45 ? [(d - 0.22) * 0.7, -0.06] : [(d < 0.72 ? -1 : 1) * (0.25 + 0.4 * dice(m + 500)), -0.03 - 0.16 * dice(m + 700)];
  };
  const looks = (clock, walk) => {
    const m = Math.floor(clock / GLANCE);
    const [yaw, dip] = jumps(clock - (m - 2) * GLANCE, [[0, glance(m - 3)], [0.001, glance(m - 2)], [GLANCE, glance(m - 1)], [2 * GLANCE, glance(m)]], { pace: 6.5 });
    Object.assign(walk, { yaw, dip });
  };

  // ── round whoever is there ──
  /** Who is about just now, and which side of the way they are on (1 the right). */
  let round = [];
  const [inv, right, off3] = [new THREE.Matrix4(), v3(), v3()];
  /** What they take up on the floor, corner by corner, in their own space. */
  const sizes = new Map([...people, ...Object.values(about)].map((o) => {
    o.act?.({ d: 0, clock: 0, look: 0 });
    o.updateMatrixWorld(true);
    inv.copy(o.matrixWorld).invert();
    const all = new THREE.Box3();
    o.traverse((m) => {
      if (!m.isMesh || m.geometry.type === 'CircleGeometry') return;
      const { position } = m.geometry.attributes;
      for (let i = 0; i < position.count; i += 3) all.expandByPoint(off3.fromBufferAttribute(position, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv));
    });
    const { min, max } = all;
    return [o, [[min.x, min.z], [min.x, max.z], [max.x, min.z], [max.x, max.z]]];
  }));
  /** Beside grandmother is who helps her, now on this side, now on that. */
  const corners = (p) => (p.userData.wall === -1 && p.userData.kind === 'rollator' ? sizes.get(p).map(([x, z]) => [-x, z]) : sizes.get(p));
  /**
   * They see them from afar, keep to the other side in time, and come back once they are past. Somebody on either side: through the middle.
   * `way_`: on their way to a door they don't go back to the middle first.
   */
  const steer = (walk, k = 1, way_ = null, dir = walk.ahead) => {
    right.set(-dir.z, 0, dir.x);
    const room = W - 0.42;
    let [lo, hi] = [-room, room];
    for (const { p, side } of round) {
      if (p.scale.x < 0.05) continue;
      const [sin, cos] = [Math.sin(p.rotation.y), Math.cos(p.rotation.y)];
      let [l, r, back, front] = [9, -9, 9, -9];
      for (const [x, z] of corners(p)) {
        off3.set(p.position.x + x * cos + z * sin, 0, p.position.z - x * sin + z * cos).sub(walk.at);
        const [aside, far] = [off3.dot(right), off3.dot(dir)];
        [l, r, back, front] = [Math.min(l, aside), Math.max(r, aside), Math.min(back, far), Math.max(front, far)];
      }
      // Round the corner somebody is far off to the wrong side: that is no one to make way for yet.
      const mid = (side * (l + r)) / 2;
      const near = (1 - ease.sine(clamp(back > 0 ? (back - 0.9) / 3.4 : (-front - 0.3) / (way_ && side !== way_.side ? 6 : 1.3)))) * ease.sine(clamp((mid + 1.1) / 1.0)) * p.scale.x;
      if (side < 0) lo = Math.max(lo, mix(-0.2, Math.max(Math.min(r + SPARE, room), -0.2), near));
      else hi = Math.min(hi, mix(0.2, Math.min(Math.max(l - SPARE, -room), 0.2), near));
    }
    walk.at.addScaledVector(right, (lo > hi ? (lo + hi) / 2 : clamp(0, lo, hi)) * k);
  };

  let laid = '';
  let coloured = null;
  const matrix = new THREE.Matrix4();
  const none = new THREE.Matrix4().makeScale(0, 0, 0);
  const turned = new THREE.Quaternion();
  const one = v3(1, 1, 1);
  const chosen = v3();
  /** Lays the crossings round where they are, without the door that opens. */
  const lay = (s, way) => {
    const n = node(Math.round(s / D));
    const key = `${n.x},${n.z},${way ? way.sd : ''}`;
    if (key === laid && coloured === inColour()) return;
    [laid, coloured] = [key, inColour()];
    plain.set(colour('wood'));
    pale.set(colour('deepWood'));
    let i = 0;
    TILES.forEach(([tx, tz], j) => {
      const [ox, oz] = [n.x + tx * D, n.z + tz * D];
      matrix.makeTranslation(ox, 0, oz);
      walls.setMatrixAt(j, matrix);
      light.setMatrixAt(j, matrix);
      ceiling.setMatrixAt(j, matrix);
      doors.forEach((o) => {
        const [x, z] = [ox + o.x, oz + o.z];
        const gone = way && Math.hypot(x - way.P.x, z - way.P.z) < 0.5;
        turned.setFromAxisAngle(up, o.turn);
        leaves.setMatrixAt(i, gone ? none : matrix.compose(a.set(x, DOOR.h / 2, z), turned, one));
        panes.setMatrixAt(i, gone ? none : matrix.compose(a.set(x, DOOR.h / 2 + 0.42, z), turned, one));
        leaves.setColorAt(i, o.light ? plain : pale);
        i += 1;
      });
    });
    // Where they will come, and where they came from: round the corners nobody looks.
    hangs.forEach((o) => (o.count = 0));
    const here = Math.round(s / D);
    for (let k = here - 2; k <= here + 3; k += 1) {
      if (!hung(k)) continue;
      const o = hangs[hung(k) - 1];
      const side = -stands(k).side;
      const { dx, dz } = node(k);
      turned.setFromAxisAngle(up, Math.atan2(dz * side, -dx * side));
      raw(k * D + HALF, a);
      o.setMatrixAt(o.count, matrix.compose(a.set(a.x - dz * side * W, HIGH, a.z + dx * side * W), turned, one));
      o.count += 1;
    }
    [walls, light, ceiling, leaves, panes, ...hangs].forEach((o) => (o.instanceMatrix.needsUpdate = true));
    leaves.instanceColor.needsUpdate = true;
  };
  const meet = (s, clock, at) => {
    round = [];
    const k = Math.floor(s / D);
    people.forEach((p, i) => {
      p.visible = true;
      const n = Math.max(k - 1 + i, 0);
      const { side, at: where } = stands(n);
      raw(where, a);
      const { dx, dz } = node(n);
      p.position.set(a.x - dz * side * 1.18, 0, a.z + dx * side * 1.18);
      const turn = Math.atan2(dz * side, -dx * side);
      p.rotation.y = turn;
      round.push({ p, side });
      dressed[i].whoever(p, TONES[Math.floor(dice(n + 20) * TONES.length)]);
      const to = Math.atan2(at.x - p.position.x, at.z - p.position.z) - turn;
      const sees = 1 - seg(Math.abs(where - s), 3.4, 4.4);
      p.look(clamp(Math.atan2(Math.sin(to), Math.cos(to)), -1.2, 1.2) * sees, 0.25 * (1 - sees) + 0.5 * span(where - s, 1.3, 1.7, 1.9, 2.3)).bob(clock, n);
    });
  };

  /**
   * Everyone goes straight on, at their own pace, and so that they are met where there is room: a plain
   * function of the clock, as all of this. `w`: the door that was chosen; whoever stands before it gives way.
   */
  const passBy = (s, clock, at, w = null) => {
    Object.values(about).forEach((p) => (p.visible = false));
    const k = Math.floor(s / D);
    for (let n = Math.max(k - 1, 0); n <= k + 1; n += 1) {
      const { x, z, dx, dz } = node(n);
      const { side } = stands(n);
      const turns = node(n + 1);
      const right = turns.dx * -dz + turns.dz * dx; // which way they go at its end: 1, -1, or on
      for (const [how, kinds] of Object.entries(MEET)) {
        const kind = kinds[n % kinds.length];
        const { pace, long } = KINDS[kind];
        const p = about[kind];
        let [far, off, turn, at_] = [0, 0, 0, 0];
        p.userData.along = how === 'across' ? null : { x, z, dx, dz, half: W }; // (for scripts/travelling-corridors.mjs)
        if (how === 'across') {
          // At the crossing ahead, out of the way they will take.
          const to = right > 0 ? -1 : right < 0 ? 1 : dice(n + 610) < 0.5 ? -1 : 1;
          const gone = pace * (clock - when((n + 1) * D - 7));
          if (Math.abs(gone) > 13) continue;
          far = D + (to > 0 ? 0.8 : -0.8);
          off = to * gone;
          at_ = to;
          turn = Math.atan2(-dz * to, dx * to);
        } else {
          const there = n * D + (how === 'toward' ? 4.7 : kind === 'janitor' ? 9.9 : 10.6) + (dice(n + 400) - 0.5) * 0.5;
          const v = how === 'toward' ? -pace : pace;
          const gone = v * (clock - when(there));
          far = there - n * D + gone;
          if (Math.abs(gone) > 15) continue;
          at_ = how === 'toward' ? -side : side;
          turn = how === 'toward' ? Math.atan2(-dx, -dz) : kind === 'janitor' ? Math.atan2(dz * side, -dx * side) : Math.atan2(dx, dz);
          // As near the wall as they can go, everything they push and everyone with them; whoever is with them walks on the open side.
          p.userData.wall = how === 'toward' ? at_ : -at_;
          const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
          const wide = Math.max(...corners(p).map(([a, b]) => at_ * (-dz * (a * cos + b * sin) + dx * (b * cos - a * sin))));
          off = at_ * Math.min(1.24, W - 0.06 - wide);
          // Somebody stands on that side: round them, a head is as wide as half the way.
          if (how === 'along' && pace) off -= at_ * 1.02 * (1 - ease.sine(clamp((Math.abs(n * D + far - stands(n).at) - 0.45 - 0.6 * long) / 0.9)));
        }
        // `off`: to the right of where they are going.
        p.position.set(x + dx * far - dz * off, 0, z + dz * far + dx * off);
        const room = w ? seg(Math.hypot(p.position.x - w.P.x, p.position.z - w.P.z), 1.5 + long, 2.4 + long) : 1;
        if (w && (p.position.x - w.P.x) * w.nx + (p.position.z - w.P.z) * w.nz > 0) continue;
        grow(p, room);
        p.rotation.y = turn;
        round.push({ p, side: at_ });
        const to = Math.atan2(at.x - p.position.x, at.z - p.position.z) - turn;
        const eyes = Math.atan2(Math.sin(to), Math.cos(to));
        const near = 1 - seg(Math.hypot(at.x - p.position.x, at.z - p.position.z), 3.6, 5.2);
        p.act({ d: pace * clock, clock, look: Math.abs(eyes) < 1.9 ? eyes * near : 0, wall: p.userData.wall });
      }
    }
  };

  let way = null;
  return {
    group,
    /** What is to be seen through the open door by who is at `eye` (after `enter`): lays the cut round that, and gives the four corners of the opening; null: nothing, or they are in it already. */
    through(eye) {
      sight.forEach((o) => o.setComponents(0, 0, 1, -1e5));
      const z = near - WALL / 2 - 0.02;
      if (cut.constant > 1e4 || eye.z - z < 0.12) return null;
      const [l, r, h] = [-DOOR.w / 2, DOOR.w / 2, DOOR.h];
      const [a_, b_] = [v3(l, 0, z), v3(l, h, z)];
      const [c_, d_] = [v3(r, h, z), v3(r, 0, z)];
      // (Each looks away from the middle of the opening: what is on the near side of all of them is cut.)
      [[a_, b_], [d_, c_], [b_, c_]].forEach(([p, q], i) => {
        const o = sight[i].setFromCoplanarPoints(eye, p, q);
        if (o.distanceToPoint(off3.set(0, h / 2, z)) > 0) o.negate();
      });
      return [a_, b_, c_, d_];
    },
    people: () => [...people, ...Object.values(about)],
    roam(clock, walk) {
      const s = place(clock);
      follow(raw, s, walk);
      looks(clock, walk);
      lay(s, null);
      meet(s, clock, walk.at);
      passBy(s, clock, walk.at);
      steer(walk);
      gate.visible = sign.visible = false;
      cut.constant = 1e5;
      group.rotation.y = 0;
      group.position.set(0, 0, 0);
      group.visible = true;
      walk.turned = 0;
      walk.inside = 0;
    },
    door(clock) {
      if (way && clock >= way.since && clock - way.since < 0.5) return way;
      const s0 = place(clock);
      let sd = 0;
      let k = Math.floor((s0 + 1.7) / D);
      for (; !sd; k += 1) sd = DOORS.map((d) => k * D + d).find((d) => d >= s0 + 1.7) || 0;
      k = Math.floor(sd / D);
      const n = node(k);
      const side = -stands(k).side; // not the side where somebody is busy
      const [nx, nz] = [-n.dz * side, n.dx * side]; // through the door
      const Q = raw(sd, v3());
      const P = v3(Q.x + nx * (W + WALL / 2), 0, Q.z + nz * (W + WALL / 2));
      const turn = Math.atan2(nx, -nz);
      const all = sd - s0 + W + WALL / 2 + near - end;
      way = { since: clock, s0, sd, k, side, nx, nz, Q, P, turn, all, T: clamp(all / 1.5, 3.2, 7) };
      way.shift = chosen.copy(P).applyAxisAngle(up, turn).multiplyScalar(-1).add(v3(0, 0, near)).clone();
      way.path = (s, o) => (s <= sd ? raw(s, o) : o.set(Q.x + nx * (s - sd), 0, Q.z + nz * (s - sd)));
      return way;
    },
    enter(w, e, clock, walk) {
      const u = clamp(e / w.T);
      const s = w.s0 + speed(w.since) * w.T * (u - 2 * u * u + u ** 3) + w.all * (3 * u * u - 2 * u ** 3);
      const past = s - w.sd; // the door itself is W further on
      follow(w.path, s, walk);
      looks(clock, walk);
      const calm = 1 - seg(e, 0, 0.5);
      walk.yaw *= calm;
      walk.dip *= calm;
      // Once they are in its corridor their eyes are on it.
      walk.aims = seg(e, 0.15, 0.7) * seg(s, w.k * D - 0.6, w.k * D + 0.8) * seg(past, -5.5, -4);
      lay(Math.min(s, w.sd), w);
      meet(Math.min(s, w.sd), clock, walk.at);
      passBy(Math.min(s, w.sd), clock, walk.at, w);
      const in_ = node(w.k);
      steer(walk, 1 - seg(past, -0.4, 1.0, ease.sine), w, s > w.k * D + 1.5 ? c.set(in_.dx, 0, in_.dz) : walk.ahead);
      // Whoever stands beyond that door makes way for the room.
      people.forEach((p) => (p.visible = (p.position.x - w.P.x) * w.nx + (p.position.z - w.P.z) * w.nz < 0));
      // Its light goes on, it slides aside, and what is behind it is there.
      const open = seg(past, -1.5, 0.3);
      sign.visible = gate.visible = true;
      gate.rotation.y = sign.rotation.y = Math.atan2(-w.nx, -w.nz);
      const [n, aside] = [node(w.k), open * (DOOR.w + 0.1) * (w.sd - w.k * D < D / 2 ? 1 : -1)]; // away from the corner
      gate.position.set(w.P.x + n.dx * aside, DOOR.h / 2, w.P.z + n.dz * aside);
      sign.position.set(w.P.x - w.nx * 0.22, DOOR.h + 0.3, w.P.z - w.nz * 0.22);
      grow(sign, seg(e, 0.15, 0.4));
      cut.constant = open > 0.001 ? -(near - WALL / 2 - 0.02) : 1e5;
      group.rotation.y = w.turn;
      group.position.copy(w.shift);
      group.position.y = 0.008; // the room's floor goes on under this one, at the same height: where they meet it flickered
      group.visible = past < W + 0.7;
      walk.at.applyAxisAngle(up, w.turn).add(w.shift);
      walk.ahead.applyAxisAngle(up, w.turn);
      walk.inside = seg(past, 0.6, W + 0.8);
      walk.open = open > 0.001;
      walk.turned = w.turn * (1 - walk.inside);
    },
  };
}
