/**
 * seat.js — people who sit, for the scenes with an audience
 * (`firstlook`, `room`).
 *
 * THE SEAT is one shell of porcelain, low at the arms and higher at the
 * back, round a cushion. THE WAY TO SIT: nobody climbs on anything. You
 * come to your place, the seat rises out of the floor behind you, and you
 * settle into it, a little shorter and rounder. Getting up is the same
 * backwards.
 *
 * `crowd(n)` draws up to n people and n seats in six draw calls, and one for every way to tie a cap (ties.js), in the
 * same shapes and tones as `person` in kit.js. Whoever is pointed at raises a hand and has something to ask, and the ones beside them look (notice.js).
 */
import * as THREE from 'three';
import { ON, crowded } from '../outline.js';
import { SIGNS, balloon } from './asks.js';
import { TIES } from '../ties.js';
import { BODY, HEAD, INK, PALM, TRUNK, capGeometry, clamp, clay, mix, rnd, seg, v3 } from '../kit.js';

/** Height of the cushion: how far one is lifted while sitting. */
const LIFT = 0.14;
/** From the top of the body to the middle of the head. */
const NECK = HEAD.y - BODY.top;
/** Where a raised hand is, from the middle of their head: clear of it. */
const HAND = [HEAD.r + 0.16, HEAD.r * 0.75, 0.05];
/** A little under porcelain, or it burns out in the light from above. */
const SEAT = '#e6edf7';

function shellGeometry(fine) {
  const [half, around, ring] = [2.02, fine ? 40 : 20, fine ? 12 : 8];
  const [pos, index] = [[], []];
  for (let i = 0; i <= around; i += 1) {
    const u = (i / around) * 2 - 1;
    const a = u * half;
    // Highest behind, sinking to the arms, round at the two ends.
    const tall = (0.3 + 0.27 * (0.5 + 0.5 * Math.cos(Math.PI * Math.min(Math.abs(u) * 1.1, 1)))) * Math.sqrt(Math.max(1 - Math.abs(u) ** 9, 0));
    for (let j = 0; j < ring; j += 1) {
      const w = (j / ring) * Math.PI * 2;
      const [c, s] = [Math.cos(w), Math.sin(w)];
      const y = 0.02 + tall * (0.5 + 0.5 * Math.sign(s) * Math.abs(s) ** 0.45);
      const r = 0.455 + 0.07 * y + 0.034 * Math.sign(c) * Math.abs(c) ** 0.8;
      pos.push(-Math.sin(a) * r, y, -Math.cos(a) * r);
      const [p, q] = [i * ring + j, i * ring + ((j + 1) % ring)];
      if (i < around) index.push(p, q, p + ring, q, q + ring, p + ring);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}
const lathe = (points, steps, sides) => new THREE.LatheGeometry(new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(steps), sides);

/**
 * People and seats. `.set(i, who, clock)`, every i every frame, then `.done()`.
 *   x, z, y, turn    where, and which way they face (0 is toward +z)
 *   id               whose small life it is (else its number)
 *   on, size, wide   how much of them is there; how large; how broad
 *   slim             1, or less: drawn in to its own middle, so that it can
 *                    come up unseen inside someone who is leaving
 *   tone             THREE.Color
 *   tie              which way their cap is tied (ties.js; else: another than their neighbour's)
 *   sit              0 standing, 1 seated (the seat rises with it)
 *   seat             the seat apart from its person, 0..1 (else: `sit`)
 *   at               where the seat is if not under them: { x, z, turn }
 *   lean, look, nod  as `person`: forward, head sideways, head down
 *   tip              the head to one side, as one does at a mirror
 *   tall             1, or a little more or less: a straight back, or none
 *   reach            [left, right] 0..1: a hand raised
 *   walk             metres gone: they rock a little as they go
 */
export function crowd(n, { fine = false } = {}) {
  const g = new THREE.Group();
  const [a, b] = fine ? [16, 26] : [11, 18];
  const many = (geometry, count, color = '#ffffff') => {
    const m = new THREE.InstancedMesh(geometry, clay(color), count);
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    g.add(m);
    return m;
  };
  const body = many(lathe(TRUNK, a, b), n);
  const head = many(new THREE.SphereGeometry(HEAD.r, 34, 20), n);
  const cap = many(capGeometry(10, 34, null), n);
  // Everybody ties it their own way, and whoever sits next to them another.
  const ties = TIES.map((tied) => many(tied(), n));
  const palm = many(new THREE.SphereGeometry(PALM, 18, 12), n * 2);
  crowded(body);
  crowded(head, { pale: true });
  [cap, ...ties].forEach((m) => crowded(m, { on: ON.cap }));
  crowded(palm, { pale: true });
  const shell = many(shellGeometry(fine), n, SEAT);
  const cushion = many(lathe([[0, 0], [0.3, 0.004], [0.395, 0.03], [0.41, 0.1], [0.38, 0.175], [0.25, 0.2], [0, 0.205]], fine ? 14 : 7, fine ? 28 : 16), n, INK.sky);

  const [o, base, part, pos, size, quat, turn] = [new THREE.Object3D(), new THREE.Matrix4(), new THREE.Matrix4(), v3(), v3(), new THREE.Quaternion(), new THREE.Euler()];
  const [pale, white] = [new THREE.Color(), new THREE.Color('#ffffff')];
  const [still, gaze] = [new THREE.Quaternion(), new THREE.Quaternion()];
  const put = (m, i, x, y, z, sx, sy = sx, sz = sx) => m.setMatrixAt(i, part.compose(pos.set(x, y, z), still, size.set(sx, sy, sz)).premultiply(base));
  let [bodies, seats] = [0, 0];
  let [heads, seen, was] = [[], [], 0]; // where their heads are: as it is made, and as it was drawn
  const raised = new Map(); // who has a hand up, or looks at who has: how far, 0..1; and which way
  const tied = ties.map(() => 0);
  g.set = (n, who, clock = 0) => {
    const { x = 0, y = 0, z = 0, turn: way = 0, on = 1, size: big = 1, wide = 1, slim = 1, tone = white, sit = 0, seat = sit * on, at = null, lean = 0, look = 0, nod = 0, tip = 0, tall = 1, reach = null, walk = 0 } = who ?? { on: 0, seat: 0 };
    if (on > 0.004) someone(who.id ?? n, bodies++, clock, { tie: who.tie, x, y, z, way, on, big, wide, slim, tone, sit, lean, look, nod, tip, stretch: tall, reach, walk });
    if (seat <= 0.004) return;
    // The seat comes up out of the floor.
    const up = clamp(seat);
    o.position.set(at?.x ?? x, (at?.y ?? y) - 0.02, at?.z ?? z);
    o.rotation.y = at?.turn ?? way;
    const round = big * slim * Math.max(wide * 0.98, 1) * mix(0.72, 1, up); // it fits whoever sits in it
    o.scale.set(round, up * big, round);
    o.updateMatrix();
    shell.setMatrixAt(seats, o.matrix);
    cushion.setMatrixAt(seats, o.matrix);
    seats += 1;
  };
  const someone = (n, i, clock, { tie, x, y, z, way, on, big, wide, slim, tone, sit, lean, look, nod, tip, stretch, reach, walk }) => {
    const k = Math.max(on, 0.0001) * big;
    const mine = raised.get(n);
    const [hand, turns] = [mine?.up ?? 0, mine?.looks ?? 0];
    stretch += 0.32 * hand; // (half out of their seat)
    if (turns) look += clamp(swing(way, mine.to, 1) - way - look, -1.2, 1.2) * turns * 0.75;
    const life = Math.sin(clock * (0.9 + rnd(n) * 0.5) + n * 2.1);
    const step = (1 - sit) * Math.sin(walk * 5.2);
    base.compose(pos.set(x, y + LIFT * sit * big, z), quat.setFromEuler(turn.set(lean * 0.3 - 0.05 * sit, way, step * 0.055, 'YXZ')), size.set(k * slim, k, k * slim));
    const tall = mix(1, 0.64, sit) * stretch + life * 0.008;
    const broad = wide * mix(1, 1.08, sit);
    const top = BODY.top * tall + NECK + life * 0.012;
    put(body, i, 0, 0, 0, broad, tall, broad);
    // The cap is on the head, and turns with it.
    part.compose(pos.set(Math.sin(look) * 0.05 + tip * 0.07, top - nod * 0.04 - Math.abs(tip) * 0.03, Math.cos(look) * 0.03 + nod * 0.09), gaze.setFromEuler(turn.set(nod * 0.5, look, -tip * 0.42, 'YXZ')), size.set(1, 1, 1)).premultiply(base);
    head.setMatrixAt(i, part);
    if (on > 0.5) heads.push({ n, x: part.elements[12], y: part.elements[13], z: part.elements[14], r: HEAD.r * k });
    cap.setMatrixAt(i, part);
    const kind = tie ?? (n + Math.floor(n / 6)) % ties.length;
    ties[kind].setMatrixAt(tied[kind], part);
    ties[kind].setColorAt(tied[kind]++, tone);
    [-1, 1].forEach((s, j) => {
      const up = reach?.[j] ?? 0;
      const asks = j ? hand : 0;
      const low = mix(0.62 * BODY.top * tall + 0.01, 0.2, sit);
      const [px, py, pz] = [s * mix(mix(0.4, 0.17, sit), 0.36, up) * mix(1, wide, 0.8), mix(low, top - 0.05, up) + life * 0.012, mix(mix(0.12, 0.37, sit) + step * s * 0.1, 0.34, up)];
      // (Round the head, not through it.)
      put(palm, i * 2 + j, mix(px, HAND[0], asks) + 0.3 * Math.sin(Math.PI * clamp(asks)), mix(py, top + HAND[1], asks), mix(pz, HAND[2], asks), 1 + 0.25 * asks);
    });
    pale.copy(tone).lerp(white, 0.72);
    body.setColorAt(i, tone);
    cap.setColorAt(i, tone);
    head.setColorAt(i, pale);
    palm.setColorAt(i * 2, pale);
    palm.setColorAt(i * 2 + 1, pale);
  };
  const asks = balloon({ asks: SIGNS.asks });
  asks.visible = false;
  g.add(asks);
  g.done = () => {
    const who = [...raised].find(([, it]) => it.up > 0.03 && it.asks);
    const h = who && heads.find((one) => one.n === who[0]);
    asks.visible = !!h;
    if (h) {
      asks.draw({ x: 0, z: 0 }, { asks: clamp(who[1].up) }, 0.95);
      asks.position.set(h.x, h.y + h.r + 0.12, h.z);
    }
    for (const [m, count] of [[body, bodies], [head, bodies], [cap, bodies], [palm, bodies * 2], [shell, seats], [cushion, seats], ...ties.map((m, k) => [m, tied[k]])]) {
      m.count = count;
      m.visible = count > 0;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
    bodies = seats = 0;
    [seen, heads] = [heads, []];
    tied.fill(0);
    return g;
  };
  // For notice.js: whose head is where (in `g`), and who is pointed at (`n`; null: nobody).
  g.userData.audience = {
    heads: () => seen,
    busy: () => raised.size > 0,
    points(n, t) {
      const step = clamp(t - was, 0, 0.1);
      was = t;
      const one = n == null ? null : seen.find((h) => h.n === n);
      const beside = one ? seen.filter((h) => h !== one).sort((a, b) => Math.hypot(a.x - one.x, a.z - one.z) - Math.hypot(b.x - one.x, b.z - one.z)).slice(0, 3) : [];
      if (one && !raised.has(n)) raised.set(n, { up: 0, looks: 0, to: 0 });
      for (const h of beside) {
        const it = raised.get(h.n) ?? { up: 0, looks: 0, to: 0 };
        it.to = facing(h.x, h.z, one.x, one.z);
        raised.set(h.n, it);
      }
      for (const [who, it] of raised) {
        const [up, looks] = [who === n ? 1 : 0, beside.some((h) => h.n === who) ? 1 : 0];
        // (Up quickly, a little too far; and down again when it is seen that nobody asks.)
        it.v = (it.v ?? 0) + ((up - it.up) * (up ? 170 : 60) - (it.v ?? 0) * (up ? 17 : 15)) * step;
        it.up += it.v * step;
        it.asks = up > 0 || (it.asks && one == null); // (one at a time)
        it.looks += clamp(looks - it.looks, -2.5 * step, 4 * step);
        if (!up && !looks && it.up < 0.01 && it.looks < 0.01) raised.delete(who);
      }
    },
  };
  /** About where the head of `who` is, for a line that starts or ends there. */
  g.crown = (who, out = v3(), above = 0.3) => out.set(who.x, (who.y ?? 0) + (mix(HEAD.y, LIFT + BODY.top * 0.64 + NECK, who.sit ?? 0) + above + HEAD.r - 0.31) * (who.size ?? 1), who.z);
  return g;
}

/** Which way to turn at (x, z) to face (tx, tz). */
export const facing = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
/** From one direction to another, the short way round. */
export const swing = (a, b, k) => {
  const d = ((((b - a + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;
  return a + d * k;
};

/** A soft patch of light on the floor. `.lay(x, z, w, d, k)` */
export function pool(color = '#ffffff') {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { c: { value: new THREE.Color(color) }, k: { value: 1 } },
      vertexShader: 'varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform vec3 c; uniform float k; varying vec2 p; void main(){ float d=1.-smoothstep(0.,1.,length(p)); gl_FragColor=vec4(c,d*d*(3.-2.*d)*k);
        #include <colorspace_fragment>
        }`,
    })
  );
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = 1;
  m.lay = (x, z, w, d, k) => {
    m.position.set(x, 0.012, z);
    m.scale.set(w, d, 1);
    m.material.uniforms.k.value = k;
    m.visible = k > 0.004;
    return m;
  };
  return m;
}

/**
 * Small screens on a foot, for far away, with the recording of one of the four units (headcam.js) on each.
 * `.set({ x, y, z, s, ry, take }, k)` for each, `k` of the way up out of the floor, then `.done()`; `.takes` is which of them are to be recorded.
 */
export function copies(film, n) {
  const g = new THREE.Group();
  const round = (w, h, r, Kind = THREE.Shape) => {
    const s = new Kind();
    [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]].forEach(([x, y, a]) => s.absarc(x * (w / 2 - r), y * (h / 2 - r), r, (a * Math.PI) / 180, ((a + 90) * Math.PI) / 180));
    return s;
  };
  const cut = (shape, depth) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1, curveSegments: 4 }).translate(0, 0, -depth / 2);
  const edge = round(3.24, 2.1, 0.34);
  edge.holes.push(round(2.96, 1.82, 0.2, THREE.Path));
  const many = (geometry, color) => {
    const m = new THREE.InstancedMesh(geometry, clay(color), n);
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    g.add(m);
    return m;
  };
  const [frame, back] = [many(cut(edge, 0.24), SEAT), many(cut(round(3.1, 1.96, 0.3), 0.05).translate(0, 0, -0.1), SEAT)];
  const [pole, foot] = [many(new THREE.CylinderGeometry(0.07, 0.07, 1, 10).translate(0, 0.5, 0), INK.sky), many(new THREE.CylinderGeometry(0.5, 0.56, 0.09, 24).translate(0, 0.045, 0), SEAT)];
  const panes = Array.from({ length: n }, () => {
    const pane = film.panes[1].clone();
    pane.scale.set(3, 1.86, 1);
    pane.position.z = 0.03;
    const at = new THREE.Group().add(pane);
    g.add(at);
    return { at, pane };
  });
  const o = new THREE.Object3D();
  let count = 0;
  g.takes = new Set();
  g.set = ({ x, y: high, z, s: large, ry = 0, take = 1 }, k = 1) => {
    const [y, s] = [high * k, large * k];
    if (s <= 0.004) return;
    o.position.set(x, y, z);
    o.rotation.y = ry;
    o.scale.setScalar(s);
    o.updateMatrix();
    [frame, back].forEach((m) => m.setMatrixAt(count, o.matrix));
    const { at, pane } = panes[count];
    at.position.copy(o.position);
    at.rotation.copy(o.rotation);
    at.scale.copy(o.scale);
    pane.material = film.panes[take].material;
    g.takes.add(take);
    o.position.y = 0;
    o.updateMatrix();
    foot.setMatrixAt(count, o.matrix);
    o.scale.y = Math.max(y - s, 0.001);
    o.updateMatrix();
    pole.setMatrixAt(count, o.matrix);
    count += 1;
  };
  g.done = () => {
    [frame, back, pole, foot].forEach((m) => {
      m.count = count;
      m.visible = count > 0;
      m.instanceMatrix.needsUpdate = true;
    });
    panes.forEach(({ at }, i) => (at.visible = i < count));
    count = 0;
    return g;
  };
  return g;
}

/**
 * How much of a scene is there when the visitor comes back to it from the
 * other side: it then begins well past its start, with everyone in place,
 * and they should not all be there at once. `late` waits a little longer.
 */
export const returning = (t, entered, late = 0) => (t - entered > 1 ? seg(entered, 0.35 + late, 1.25 + late) : 1);
