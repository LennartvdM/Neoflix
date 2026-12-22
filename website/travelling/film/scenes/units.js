/**
 * Four units: "Four neonatal units film their care and watch it back
 * together. Ask them how."
 *
 * JOURNEY. The recording and those before it go back from us, and more
 * room comes into view: another recording beside it, and another, and
 * another. It was one of four. In each the hands do the same work, each
 * in its own way: another order, another tempo, another shape.
 * PLACE. The four stand round one floor. A thread leaves one of them,
 * crosses to the next, and that one's leaves for the third: they watch
 * each other's, until the circle is closed. Then one of the four, each
 * round another, turns to us with everyone before it: ask. And the
 * other three, recordings and all, lean over to see how those do it.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { HEAD, INK, ROLE, capGeometry, breath, clamp, clay, ease, glow, hand, infant, mix, person, rim, seg, slab, span, thread, v3 } from '../kit.js';
import { BOX } from '../hero.js';
import { OPEN, WATCHERS, facing } from './onfilm.js';

const JOURNEY = 5;
const LOOP = 14;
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

/** The same work, done differently: the way the hand goes, how fast, whose hands. */
const WAYS = {
  0: { cuff: ROLE.nurse, tempo: 8, start: 0.3, path: (a, o) => o.set(Math.sin(a) * 0.62 + 0.02, 0.3 + 0.3 * Math.cos(a), 0.2 + 0.16 * Math.sin(a)) },
  2: { cuff: ROLE.other, tempo: 7.2, start: 0.6, path: (a, o) => o.set(Math.sin(a) * 0.6 + 0.24 * Math.sin(2 * a), 0.3 + 0.28 * Math.sin(a * 2 + 0.4) * Math.cos(a * 0.5) ** 2 + 0.16 * Math.cos(a), 0.22 + 0.14 * Math.cos(a)) },
  3: { cuff: ROLE.guide, tempo: 9, start: 0.1, path: (a, o) => o.set(-Math.sin(a) * 0.5 + 0.18 * Math.sin(3 * a), 0.3 + 0.27 * Math.cos(a) + 0.1 * Math.cos(3 * a), 0.22 + 0.12 * Math.sin(2 * a)) },
};

/** Bakes a small actor into one mesh, with fewer facets: a copy need not cost what the hero costs. */
function bake(root, material) {
  root.updateMatrixWorld(true);
  const parts = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    const { parameters: q, type } = o.geometry;
    let g;
    if (type === 'CapsuleGeometry') g = new THREE.CapsuleGeometry(q.radius, q.height ?? q.length, 4, 10);
    else if (type === 'SphereGeometry') g = new THREE.SphereGeometry(q.radius, 20, 14, q.phiStart, q.phiLength, q.thetaStart, q.thetaLength);
    else if (type === 'LatheGeometry') g = new THREE.LatheGeometry(q.points.filter((_, i) => i % 3 === 0 || i === q.points.length - 1), 18);
    else g = o.geometry.clone();
    if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    g.applyMatrix4(o.matrixWorld);
    const c = o.material.color;
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).map((_, i) => [c.r, c.g, c.b][i % 3]), 3));
    parts.push(g);
  });
  const m = new THREE.Mesh(mergeGeometries(parts), material);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** Another unit's recording: the hero in small, in eight meshes. */
function copy(way, stuff) {
  const g = new THREE.Group();
  const { w, h, d } = BOX;
  const shell = new THREE.Group();
  const back = slab(w - 0.02, h - 0.02, 0.07, clay(INK.mist), { r: 0.3 });
  back.position.z = -d / 2 + 0.04;
  shell.add(rim(w, h, d, 0.11, clay('#eef3fb'), { r: 0.3 }), back);
  const box = bake(shell, stuff);

  const calm = new THREE.Group();
  const bed = slab(1.62, 0.78, 0.14, clay(INK.mist), { r: 0.3, bevel: 0.05 });
  bed.rotation.x = -Math.PI / 2;
  bed.position.y = 0.09;
  const child = infant();
  child.position.y = 0.14;
  child.remove(child.parts.heart);
  calm.add(bed, child);
  const lying = bake(calm, stuff);
  const heart = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 14), glow(INK.mint, 0.9));
  heart.position.set(0.02, 0.44, 0);

  const [left, right] = [-1, 1].map((side) => bake(hand({ side, cuff: way.cuff, size: 1.2 }).pose(side > 0 ? { curl: 0.38, spread: 0.35, pinch: 0.8 } : { curl: 0.32, spread: 0.45, pinch: 0.15 }), stuff));
  const line = thread({ r: 0.036, steps: 110 });
  const points = Array.from({ length: 33 }, () => v3());
  const doing = new THREE.Group();
  doing.position.set(0, -h / 2 + 0.12, -0.2);
  doing.add(lying, heart, left, right, line);
  g.add(box, doing);

  const [tip, next, dir] = [v3(), v3(), v3()];
  const where = (k, o) => {
    way.path(k * Math.PI * 2, o);
    o.y += 0.62;
    return o;
  };
  const reach = (m, at, turn, dip, roll) => {
    m.rotation.set(-dip, turn, roll, 'YXZ');
    m.position.copy(at).addScaledVector(dir.set(0, 0, -1).applyEuler(m.rotation), -0.7);
  };
  g.live = (clock) => {
    const at = (((clock / way.tempo + way.start) % 1) + 1) % 1;
    where(at, tip);
    where(at + 0.03, next);
    const [dx, dy] = [next.x - tip.x, next.y - tip.y];
    reach(right, tip, 0.86 + dx * 1.2, 0.6 - dy * 1.3, 0.2 + dx);
    reach(left, tip.set(-0.28, 0.47 + 0.02 * Math.sin(clock * 1.1 + way.start * 9), 0.24), -0.86, 0.42 + 0.03 * Math.sin(clock * 0.8), -0.2);
    points.forEach((p, i) => where(at + (i - 32) / 32, p));
    line.run(points).show(0, 1, 1);
    heart.scale.setScalar(0.75 + 0.35 * breath(clock + way.start * 5));
    return g;
  };
  return g;
}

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
  // The four of the scene before, who came along with the hero.
  ...WATCHERS.map((p, i) => ({ of: HERO, tone: p.tone, was: p.to, at: [[-0.42, 1.25], [0.62, 1.75], [1.12, 1.3], [0.06, 1.75]][i] })),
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

export default function units() {
  const group = new THREE.Group();
  const stuff = clay('#ffffff', { vertexColors: true });
  const boxes = PLACES.map((_, i) => {
    if (i === HERO) return null;
    const b = copy(WAYS[i], stuff);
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

  const now4 = PLACES.map(() => ({ x: 0, y: 0, z: 0, turn: 0, s: 1, ask: 0 }));
  const way = v3();

  return {
    group,
    along: 'onfilm',
    journey: JOURNEY,
    still: 13.5,
    update({ t, entered: e, out, clock, hero, cam }) {
      const again = t - e > 0.5; // from the other side
      const now = Math.max(t - JOURNEY, 0);
      const beat = now % LOOP;
      const turnOf = [2, 0, 3, 1][Math.floor(now / LOOP) % 4];
      const asked = span(beat, 8.6, 9.9, 12.7, 13.8) * (1 - out);
      // Nothing, for a moment. Then: how do they do that? And at once nobody was looking.
      const nosy = (n) => span(beat, 10.5 + n * 0.18, 11.3 + n * 0.18, 12.4, 12.9) * (1 - out);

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
          if (b.visible) b.live(clock);
        }
      });
      const h = now4[HERO];
      Object.assign(hero, { x: h.x, y: h.y, z: h.z, ry: h.turn, rz: h.tilt, s: h.s, glass: 0.7, light: 0.35 });
      // It drifts while the threads go round, and stands still when one is asked.
      Object.assign(cam, {
        x: mix(-0.05, 0, wide) + 0.5 * Math.sin(seg(beat, 0, 8.4, ease.sine) * Math.PI * 2),
        y: mix(2.55, 3.9, wide),
        z: mix(11.7, 14.9, wide),
        ty: mix(1.4, 1.7, wide),
      });

      // ── they watch each other's ──
      visits.forEach((line, i) => {
        const [a, b] = VISITS[i];
        const [from, to] = [now4[a], now4[b]];
        const goes = seg(beat, 0.4 + i * 1.6, 2.4 + i * 1.6, ease.sine) * (now > 0 ? 1 : 0);
        const lets = seg(beat, 8.2 + i * 0.2, 9.7 + i * 0.2, ease.sine);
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
      PEOPLE.forEach(({ of, at, was }, i) => {
        const o = now4[of];
        const [x, z] = at;
        const [c, s] = [Math.cos(o.turn), Math.sin(o.turn)];
        way.set(o.x + x * c + z * s, 0, o.z - x * s + z * c);
        const size = SMALL * (1 + 0.04 * o.ask);
        // They watch theirs; the one whose turn it is to be asked, turns with everyone.
        let turn = facing([way.x, way.z], [o.x, o.z]);
        // Those who came along are simply still there.
        const grown = was && !again ? seg(e, 0, 0.26, ease.out) : seg(e, again ? 0.4 : 0, again ? 1.3 : 0.9);
        let px = way.x;
        let pz = way.z;
        let big = size;
        if (was) {
          px = mix(was[0], way.x, go);
          pz = mix(was[1], way.z, go);
          big = mix(1, size, go);
          const then = facing(was, i === 3 ? [0.2, 1.5] : [0, 0.2]);
          turn = then + near(turn - then) * go;
        }
        // A visitor's thread arrives: they look at where it came from.
        let look = 0;
        let down = 0.1;
        VISITS.forEach(([a, b], n) => {
          if (b !== of) return;
          const k = span(beat, 1.8 + n * 1.6, 2.6 + n * 1.6, 3.6 + n * 1.6, 4.4 + n * 1.6) * (now > 0 ? 1 : 0);
          down -= 0.8 * k;
          const to = facing([px, pz], [now4[a].x, now4[a].z]);
          const by = near(to - turn);
          look += by * 0.6 * k;
        });
        if (o.ask > 0) {
          const us = facing([px, pz], [0, 15]);
          const by = near(us - turn);
          turn += by * o.ask;
        }
        // Whoever is not asked cranes round to see.
        if (o.nosy > 0) {
          const to = facing([px, pz], [now4[turnOf].x, now4[turnOf].z]);
          const by = near(to - turn);
          turn += by * 0.45 * o.nosy;
          look += by * 0.55 * o.nosy;
        }
        folk.put(i, { x: px, z: pz, turn, lean: mix(0.3, 0.18, go) * (1 - o.ask) + 0.75 * o.nosy, look, down, raise: o.ask * [1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0][i], size: Math.abs(o.x) > 8 ? 0 : big * grown * (1 - seg(out, was ? 0 : 0.4, was ? 0.7 : 1)) }, clock);
      });
      folk.done();
      folk.visible = out < 0.99;
    },
  };
}
