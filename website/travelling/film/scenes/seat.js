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
 * `crowd(n)` draws up to n people and n seats in six draw calls, in the
 * same shapes and tones as `person` in kit.js.
 */
import * as THREE from 'three';
import { HEAD, INK, capGeometry, clamp, clay, mix, rnd, seg, thread, v3 } from '../kit.js';

/** Height of the cushion: how far one is lifted while sitting. */
const LIFT = 0.2;
/** From the top of the body to the middle of the head. */
const NECK = HEAD.y - 0.965;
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
  const body = many(lathe([[0, 0], [0.2, 0.005], [0.33, 0.04], [0.365, 0.16], [0.345, 0.42], [0.28, 0.7], [0.19, 0.88], [0.08, 0.955], [0, 0.965]], a, b), n);
  const head = many(new THREE.SphereGeometry(HEAD.r, b, fine ? 20 : 12), n);
  const cap = many(fine ? capGeometry(8, 24) : capGeometry(7, 18), n);
  const palm = many(new THREE.SphereGeometry(0.085, 10, 7), n * 2);
  const shell = many(shellGeometry(fine), n, SEAT);
  const cushion = many(lathe([[0, 0], [0.3, 0.004], [0.395, 0.03], [0.41, 0.1], [0.38, 0.175], [0.25, 0.2], [0, 0.205]], fine ? 14 : 7, fine ? 28 : 16), n, INK.sky);

  const [o, base, part, pos, size, quat, turn] = [new THREE.Object3D(), new THREE.Matrix4(), new THREE.Matrix4(), v3(), v3(), new THREE.Quaternion(), new THREE.Euler()];
  const [pale, white] = [new THREE.Color(), new THREE.Color('#ffffff')];
  const [still, gaze] = [new THREE.Quaternion(), new THREE.Quaternion()];
  const put = (m, i, x, y, z, sx, sy = sx, sz = sx) => m.setMatrixAt(i, part.compose(pos.set(x, y, z), still, size.set(sx, sy, sz)).premultiply(base));
  let [bodies, seats] = [0, 0];
  g.set = (n, who, clock = 0) => {
    const { x = 0, y = 0, z = 0, turn: way = 0, on = 1, size: big = 1, wide = 1, slim = 1, tone = white, sit = 0, seat = sit * on, at = null, lean = 0, look = 0, nod = 0, tip = 0, tall = 1, reach = null, walk = 0 } = who ?? { on: 0, seat: 0 };
    if (on > 0.004) someone(who.id ?? n, bodies++, clock, { x, y, z, way, on, big, wide, slim, tone, sit, lean, look, nod, tip, stretch: tall, reach, walk });
    if (seat <= 0.004) return;
    // The seat comes up out of the floor.
    const up = clamp(seat);
    o.position.set(at?.x ?? x, y - 0.02, at?.z ?? z);
    o.rotation.y = at?.turn ?? way;
    const round = big * slim * Math.max(wide * 0.98, 1) * mix(0.72, 1, up); // it fits whoever sits in it
    o.scale.set(round, up * big, round);
    o.updateMatrix();
    shell.setMatrixAt(seats, o.matrix);
    cushion.setMatrixAt(seats, o.matrix);
    seats += 1;
  };
  const someone = (n, i, clock, { x, y, z, way, on, big, wide, slim, tone, sit, lean, look, nod, tip, stretch, reach, walk }) => {
    const k = Math.max(on, 0.0001) * big;
    const life = Math.sin(clock * (0.9 + rnd(n) * 0.5) + n * 2.1);
    const step = (1 - sit) * Math.sin(walk * 5.2);
    base.compose(pos.set(x, y + LIFT * sit * big, z), quat.setFromEuler(turn.set(lean * 0.3 - 0.05 * sit, way, step * 0.055, 'YXZ')), size.set(k * slim, k, k * slim));
    const tall = mix(1, 0.64, sit) * stretch + life * 0.008;
    const broad = wide * mix(1, 1.08, sit);
    const top = 0.965 * tall + NECK + life * 0.012;
    put(body, i, 0, 0, 0, broad, tall, broad);
    // The cap is on the head, and turns with it.
    part.compose(pos.set(Math.sin(look) * 0.05 + tip * 0.07, top - nod * 0.04 - Math.abs(tip) * 0.03, Math.cos(look) * 0.03 + nod * 0.09), gaze.setFromEuler(turn.set(nod * 0.5, look, -tip * 0.42, 'YXZ')), size.set(1, 1, 1)).premultiply(base);
    head.setMatrixAt(i, part);
    cap.setMatrixAt(i, part);
    [-1, 1].forEach((s, j) => {
      const up = reach?.[j] ?? 0;
      const low = mix(0.55 * tall + 0.01, 0.31, sit);
      put(palm, i * 2 + j, s * mix(mix(0.4, 0.17, sit), 0.36, up) * mix(1, wide, 0.8), mix(low, top - 0.05, up) + life * 0.012, mix(mix(0.12, 0.37, sit) + step * s * 0.1, 0.34, up), 1);
    });
    pale.copy(tone).lerp(white, 0.72);
    body.setColorAt(i, tone);
    cap.setColorAt(i, tone);
    head.setColorAt(i, pale);
    palm.setColorAt(i * 2, pale);
    palm.setColorAt(i * 2 + 1, pale);
  };
  g.done = () => {
    for (const [m, count] of [[body, bodies], [head, bodies], [cap, bodies], [palm, bodies * 2], [shell, seats], [cushion, seats]]) {
      m.count = count;
      m.visible = count > 0;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
    bodies = seats = 0;
    return g;
  };
  /** About where the head of `who` is, for a line that starts or ends there. */
  g.crown = (who, out = v3(), above = 0.3) => out.set(who.x, (who.y ?? 0) + (mix(HEAD.y, LIFT + 0.965 * 0.64 + NECK, who.sit ?? 0) + above) * (who.size ?? 1), who.z);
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

/** Something said by one to one other: a line that rises from the first and comes down on the second. */
export function word({ arch = 0.35, ...more } = {}) {
  const line = thread({ r: 0.022, steps: 46, ...more });
  const pts = [v3(), v3(), v3(), v3(), v3()];
  /** `s` seconds since it was said; it is over after 2.6. Returns how much of it has landed, 0..1. */
  line.say = (from, to, s, k = 1) => {
    if (s <= 0 || s >= 2.6 || k <= 0.004) {
      line.visible = false;
      return 0;
    }
    const high = arch + 0.16 * from.distanceTo(to);
    pts.forEach((p, i) => {
      const u = i / 4;
      p.lerpVectors(from, to, u).y += high * 4 * u * (1 - u);
    });
    line.run(pts);
    line.show(seg(s, 0.9, 2.5) * 1.02, seg(s, 0, 1.4), k * (1 - seg(s, 2.1, 2.6)), 0.4);
    return seg(s, 1.1, 1.5);
  };
  return line;
}

/** Small copies of the recording, for far away: a frame, its picture and a loop of the thread. `.set(x, y, z, s, turn)` for each, then `.done()` */
export function copies(n) {
  const g = new THREE.Group();
  const round = (w, h, r, Kind = THREE.Shape) => {
    const s = new Kind();
    [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]].forEach(([x, y, a]) => s.absarc(x * (w / 2 - r), y * (h / 2 - r), r, (a * Math.PI) / 180, ((a + 90) * Math.PI) / 180));
    return s;
  };
  const cut = (shape, depth) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1, curveSegments: 4 }).translate(0, 0, -depth / 2);
  const edge = round(3.24, 2.1, 0.34);
  edge.holes.push(round(2.9, 1.76, 0.2, THREE.Path));
  const parts = [[cut(edge, 0.7), SEAT, 0], [cut(round(3.1, 1.96, 0.3), 0.05), INK.sky, -0.3], [new THREE.TorusGeometry(0.52, 0.075, 6, 24).scale(1.25, 0.9, 1), INK.iris, 0.15]].map(([geometry, color, z]) => {
    const m = new THREE.InstancedMesh(geometry.translate(0, 0, z), clay(color), n);
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    g.add(m);
    return m;
  });
  const o = new THREE.Object3D();
  let count = 0;
  g.set = (x, y, z, s, turn = 0) => {
    if (s <= 0.004) return;
    o.position.set(x, y, z);
    o.rotation.y = turn;
    o.scale.setScalar(s);
    o.updateMatrix();
    parts.forEach((m) => m.setMatrixAt(count, o.matrix));
    count += 1;
  };
  g.done = () => {
    parts.forEach((m) => {
      m.count = count;
      m.visible = count > 0;
      m.instanceMatrix.needsUpdate = true;
    });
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
