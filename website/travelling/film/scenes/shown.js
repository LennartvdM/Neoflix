/**
 * The family sees it: "Can the family see it?"
 *
 * JOURNEY. The picture comes on in the box, and it is a screen: the recording
 * itself (headcam.js), hands and child only, as Leiden's parents get to see
 * it. It goes on, over stepping stones, and comes past two
 * seats where the parents wait with their child. It slows down there, and
 * all but turns its head. Will it turn round?
 * LEIDEN. It turns to them and its light falls on them. A small copy comes
 * loose, lands in their hands, and in the end goes with them, to the heart.
 * What they say goes back to the screen and winds round its edge.
 * VIENNA. It turns to them, and we sit behind them: they watch together.
 * PHILADELPHIA. It goes past with its plain back to them. They have the
 * child itself.
 * MELBOURNE. It is further on still, small, turned away; and we have come
 * close to the three of them. The breath in the arms is what glows.
 *
 * Going from one unit to another is going round the recording: the pair is
 * placed by an angle and a distance from the middle, so it never crosses it.
 * Every unit's loop runs from when it was chosen (`loop`), also the one
 * that is being left.
 *
 * `recording()` is a light copy of the hero; `kept` uses it too.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { INK, ROLE, breath, capGeometry, clamp, clay, ease, grow, hand, infant, mesh, mix, person, rim, seg, slab, span, thread, v3, voice, wave } from '../kit.js';
import { BOX, HOME, ROUND, SCREEN_DEEP, path } from '../hero.js';
import { headcam } from '../headcam.js';
import { screenOf } from '../carry.js';

// ── a light copy of the recording ────────────────────────────────────
const LOOP = Array.from({ length: 40 }, (_, i) => path(i / 40).add(v3(0, -BOX.h / 2 + 0.74, -0.2)));

/** Everything in `group` in one mesh per colour, a little coarser (for what never moves in itself). */
export function melt(group) {
  group.updateMatrixWorld(true);
  const by = new Map();
  group.traverse((o) => {
    if (!o.isMesh) return;
    const { type, parameters: q } = o.geometry;
    const coarse = {
      CapsuleGeometry: () => new THREE.CapsuleGeometry(q.radius, q.height, 5, 12),
      SphereGeometry: () => new THREE.SphereGeometry(q.radius, 24, 16),
      ExtrudeGeometry: () => new THREE.ExtrudeGeometry(q.shapes, { ...q.options, bevelSegments: 3, curveSegments: 9 }).center(),
      LatheGeometry: () => new THREE.LatheGeometry(q.points.filter((_, i) => i % 2 === 0), 32),
    };
    const geo = ((g) => (g.index ? g.toNonIndexed() : g.clone()))(coarse[type]?.() ?? o.geometry).applyMatrix4(o.matrixWorld);
    for (const name of Object.keys(geo.attributes)) if (!['position', 'normal'].includes(name)) geo.deleteAttribute(name);
    const key = o.material.color.getHexString();
    if (!by.has(key)) by.set(key, { material: o.material, all: [] });
    by.get(key).all.push(geo);
  });
  const out = new THREE.Group();
  by.forEach(({ material, all }) => out.add(mesh(mergeGeometries(all), material)));
  return out;
}

/**
 * The hero at a fraction of its cost, same measures, its middle at 0.
 *   .play(t)     the work goes on in it
 *   .heads       two people bent over the bed (only `withHeads`)
 */
export function recording({ withHeads = false } = {}) {
  const g = new THREE.Group();
  const { w, h, d } = BOX;
  const walls = rim(w, h, d, 0.11, clay('#eef3fb'), { r: 0.3 });
  const back = slab(w - 0.02, h - 0.02, 0.07, clay(INK.mist), { r: 0.3 });
  back.position.z = -d / 2 + 0.04;
  const doing = new THREE.Group();
  doing.position.set(0, -h / 2 + 0.12, -0.2);
  const bed = slab(1.62, 0.78, 0.14, clay(INK.mist), { r: 0.3, bevel: 0.05 });
  bed.rotation.x = -Math.PI / 2;
  bed.position.y = 0.09;
  const child = infant();
  child.position.y = 0.14;
  const [left, right] = [-1, 1].map((side) => {
    const one = hand({ side });
    one.pose(side < 0 ? { curl: 0.34, spread: 0.45, pinch: 0.15 } : { curl: 0.36, spread: 0.35, pinch: 0.8 });
    const m = melt(one);
    m.scale.setScalar(1.2);
    return m;
  });
  let heads = new THREE.Group();
  if (withHeads) {
    [-1, 1].forEach((s) => {
      const p = person({ tone: s < 0 ? ROLE.doctor : ROLE.nurse, size: 0.92 }).lean(0.5).look(-s * 0.7, 0.8);
      p.hands([-0.34, 0.5, 0.2], [0.34, 0.5, 0.2]);
      p.position.set(s * 0.98, 0.02, -0.36);
      p.parts.cap.geometry = capGeometry(6, 24);
      p.parts.cap.geometry.type = 'Cap'; // it is turned: not to be made anew
      heads.add(p);
    });
    heads = melt(heads);
  }
  doing.add(bed, child, left, right, heads);
  const line = thread({ r: 0.036, closed: true, steps: 110 }).run(LOOP).show(0, 1, 1);
  // Coloured from the hand back, as the hero's is.
  const head = { value: 0 };
  line.children.forEach((m) => {
    m.material.uniforms.head = head;
    m.material.fragmentShader = m.material.fragmentShader
      .replace('uniform float a,b,k,alpha,tail;', 'uniform float a,b,k,alpha,tail,head;')
      .replace('mix(c1,c2,smoothstep(0.,1.,vU))', 'mix(c2,c1,smoothstep(0.,1.,mod(head-vU,1.)))');
  });
  g.add(walls, back, doing, line);
  const [tip, near, way] = [v3(), v3(), v3()];
  const reach = (one, at, turn, dip, roll) => {
    one.rotation.set(-dip, turn, roll, 'YXZ');
    way.set(0, 0, -1).applyEuler(one.rotation);
    one.position.copy(at).addScaledVector(way, -0.7);
  };
  g.parts = { walls, back, doing, line, heads };
  g.play = (t) => {
    const at = (((t / ROUND) % 1) + 1) % 1;
    head.value = at;
    child.breathe(breath(t));
    path(at, tip);
    path(at + 0.03, near);
    const [dx, dy] = [near.x - tip.x, near.y - tip.y];
    tip.y += 0.62;
    reach(right, tip, 0.86 + dx * 1.2, 0.6 - dy * 1.3, 0.2 + dx);
    reach(left, tip.set(-0.28, 0.47 + 0.02 * Math.sin(t * 1.1), 0.24), -0.86, 0.42 + 0.03 * Math.sin(t * 0.8), -0.2);
    return g;
  };
  return g.play(0);
}

/** Mixes two layouts, field by field (numbers, one level of objects). */
export function blend(a, b, k) {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const out = {};
  for (const f in b) out[f] = typeof b[f] === 'object' ? blend(a[f], b[f], k) : mix(a[f], b[f], k);
  return out;
}

// ── the places ───────────────────────────────────────────────────────
const DEG = Math.PI / 180;
const LAP = 13; // seconds of a loop
/**
 * pair: where the parents are, `a` degrees round the middle (0 = right,
 *   90 = towards us) at distance `r`, facing `f` (degrees, 0 = towards us)
 * light: how much of the picture falls on them; down: they look at the child
 */
const WAIT = { pair: { a: -16, r: 2.75, f: -30, wide: 1 }, hero: { x: 0, y: 1.42, z: 0, ry: 0.2, s: 1 }, cam: { x: 0, y: 2.5, z: 12.4, tx: 0, ty: 1.32 }, light: 0, down: 0.5 };
const PLACES = [
  { pair: { a: 4, r: 2.2, f: -34, wide: 1.2 }, hero: { x: -1.3, y: 1.5, z: -0.15, ry: 0.74, s: 1 }, cam: { x: 0.7, y: 2.6, z: 11, tx: 0.05, ty: 1.3 }, light: 1, down: 0 },
  { pair: { a: 90, r: 2.6, f: 180, wide: 1.5 }, hero: { x: 0, y: 2.3, z: -0.7, ry: 0, s: 1.15 }, cam: { x: 0.5, y: 3.3, z: 12.2, tx: 0, ty: 1.62 }, light: 1, down: 0 },
  { pair: { a: 196, r: 2.4, f: 36, wide: 1.12 }, hero: { x: 1.15, y: 1.5, z: 0.1, ry: 0.5, s: 1 }, cam: { x: -0.5, y: 2.5, z: 12, tx: -0.1, ty: 1.3 }, light: 0, down: 1 },
  { pair: { a: 112, r: 3.0, f: 14, wide: 1.08 }, hero: { x: 2.1, y: 1.8, z: -3.6, ry: 2.1, s: 1 }, cam: { x: -0.7, y: 2.1, z: 10.8, tx: 0.15, ty: 1.2 }, light: 0, down: 1 },
];
/** The same angle, written as near to `from` as it can be. */
const near = (from, to) => to - 360 * Math.round((to - from) / 360);
function step(a, b, k) {
  const to = { ...b, pair: { ...b.pair, a: near(a.pair.a, b.pair.a), f: near(a.pair.f, b.pair.f) } };
  return blend(a, to, k);
}
/** How much of a scene is there: it goes with `out`; who comes back to it from the other side finds it growing in. */
export const present = ({ t, entered, out }) => (1 - out) * (t > entered + 0.01 ? seg(entered, 0, 1.1) : 1);
/**
 * Seconds the loop of unit `n` has been running: from the end of the
 * journey, or, chosen later, from `wait` seconds into the passage.
 */
export function loop({ t, unit, prev, since, prevSince }, n, journey, wait = 1.4) {
  if (n !== unit && n !== prev) return 0;
  const ago = n === unit ? since : prevSince;
  const first = ago >= t - journey * 0.6 - 0.002; // it was there when the visitor came
  return Math.max(first ? t - journey : Math.min(ago - wait, t - journey), 0);
}
const only = (unit, n) => (unit === n ? 1 : 0);

const SHOWS = [0.15, 1.0]; // the picture comes on
/** Once round the edge of the screen, from its upper right corner: point `k` (0..1), in the box's own space. */
function rimAt(k, out) {
  const [w, h] = [BOX.w / 2 - 0.05, BOX.h / 2 - 0.05];
  let d = ((k % 1) + 1) % 1 * 4 * (w + h);
  const z = BOX.d / 2 + 0.03;
  if (d < 2 * w) return out.set(w - d, h, z);
  if ((d -= 2 * w) < 2 * h) return out.set(-w, h - d, z);
  if ((d -= 2 * h) < 2 * w) return out.set(-w + d, -h, z);
  return out.set(w, -h + d - 2 * w, z);
}

export default function shown({ scene }) {
  const group = new THREE.Group();
  const film = headcam(scene);
  const lens = { ...film, of: 'shown', on: false, whole: false };

  // The stones it goes along.
  const STONES = 12;
  const stones = new THREE.InstancedMesh(new THREE.SphereGeometry(0.34, 32, 16), clay(INK.mist), STONES);
  stones.receiveShadow = true;
  stones.frustumCulled = false;
  const put = new THREE.Object3D();

  // The parents, each on a seat, their child in the arms of the first.
  const pair = new THREE.Group();
  const seatStuff = clay(INK.sky);
  const seatShape = new THREE.LatheGeometry(new THREE.SplineCurve([[0, 0], [0.36, 0.005], [0.43, 0.05], [0.44, 0.2], [0.4, 0.3], [0, 0.32]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(40), 48);
  const parents = [0, 1].map(() => {
    const seat = mesh(seatShape, seatStuff);
    const p = person({ tone: '#d7e2f3', cap: false });
    p.position.y = 0.3;
    const one = new THREE.Group();
    one.add(seat, p);
    pair.add(one);
    return { one, p };
  });
  const child = infant({ size: 0.8 });
  child.parts.wrap.material.color.set('#c0d0ee'); // wrapped, so it is seen against their white
  parents[0].p.parts.upper.add(child);
  group.add(stones, pair);

  // What falls on them.
  const lamp = new THREE.SpotLight('#c4ecff', 0, 9, 0.62, 1, 0.6);
  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      uniforms: { k: { value: 0 } },
      transparent: true,
      depthWrite: false,
      vertexShader: 'varying vec2 vP; void main(){ vP=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform float k; varying vec2 vP; void main(){ float o=pow(max(1.-dot(vP,vP),0.),1.6)*k; if(o<.004) discard; gl_FragColor=vec4(.95,1.,1.,o); }',
    })
  );
  pool.rotation.x = -Math.PI / 2;
  pool.renderOrder = 1;
  group.add(lamp, lamp.target, pool);

  // Leiden: the copy, their voices, and what comes of them.
  const copy = screenOf(film, 0);
  const says = [0, 1].map(() => voice({ color: INK.teal, r: 0.26 }));
  const said = thread({ r: 0.03, from: INK.teal, to: INK.mint, steps: 200 });
  const box = new THREE.Object3D();
  group.add(copy, ...says, said, box);
  const [a, b, c] = [v3(), v3(), v3()];

  return {
    group,
    lens,
    journey: 4.5,
    turn: 1.9,
    still: 13.4,
    update(now) {
      const { t, entered, unit, prev, since, out, left, clock, hero, cam } = now;
      const here = present(now);
      // Where everything is: on the way in, round the question, or there.
      const come = seg(t, 2.7, 4.5, ease.sine);
      const round = prev === null ? 1 : seg(since, 0, 1.9, ease.sine);
      const from = prev === null ? PLACES[unit] : PLACES[prev];
      const at = step(WAIT, round < 1 ? step(from, PLACES[unit], round) : PLACES[unit], come);
      const how = (n) => (prev === null ? only(unit, n) : mix(only(prev, n), only(unit, n), round)) * come;
      const [L, V, P, M] = [how(0), how(1), how(2), how(3)];
      const lapOf = (n) => loop(now, n, 4.5) % LAP;
      const lap = lapOf(0); // Leiden's

      // The recording: on its way, slower, all but a turn of the head.
      const doubt = span(t, 1.9, 2.6, 2.7, 3.5);
      const going = 1 - seg(t, 1.2, 2.8);
      const { x, y, z, ry, s } = at.hero;
      const start = seg(t, 0, 1.4);
      const on = 0.16 * wave(clock, 11) * (P + M);
      Object.assign(hero, {
        x: mix(HOME.x, x, start) + on,
        y: y + 0.035 * Math.sin(clock * 0.8),
        z: z - on * M * 2,
        ry: ry * start + 0.22 * doubt,
        rz: -0.035 * start * going,
        s,
      });
      // The picture comes on, and behind it the box becomes thin. Where it was on already it simply stays.
      const came = left ? 0 : film.take(group);
      const was = t - entered < 0.01 && !left ? 1 - came : 0;
      const pic = Math.max(seg(t, ...SHOWS), was);
      const flat = Math.max(seg(t, SHOWS[1], SHOWS[1] + 0.7), was);
      Object.assign(hero, { deep: mix(1, SCREEN_DEEP, flat), doing: 1 - flat, hands: 1 - Math.max(seg(t, 0, 0.4), was), glass: 1 - flat, light: 0.5 * (1 - flat) });
      const melt = Math.max(1 - pic, t - entered > 0.5 ? came * (1 - seg(entered, 0.3, 0.9)) : 0, clamp(out * 3));
      lens.on = film.holds(group) && melt < 0.995;
      if (film.holds(group)) {
        if (!left) film.on(clock);
        film.show({ melt, lit: 0, says: 0, alone: seg(entered, 0, was ? 2 : 0.01) });
      }
      Object.assign(cam, at.cam, { x: at.cam.x + 0.35 * Math.sin(clock * 0.16) * come });

      // Stones go by under it.
      const gone = 5.6 * (t < 2.9 ? 1 - (1 - clamp(t / 2.9)) ** 2 : 1);
      for (let i = 0; i < STONES; i += 1) {
        const px = -3.4 + i * 1.05 - gone;
        const k = seg(t, 0.1, 0.9) * (1 - seg(t, 2.9 + i * 0.06, 3.7 + i * 0.06)) * clamp((4.6 - Math.abs(px)) / 0.9) * here;
        put.position.set(px, 0.02, 0.1 * (i % 2 ? 1 : -1));
        put.scale.set(Math.max(k, 1e-4), Math.max(k, 1e-4) * 0.16, Math.max(k, 1e-4) * 0.8);
        put.updateMatrix();
        stones.setMatrixAt(i, put.matrix);
      }
      stones.instanceMatrix.needsUpdate = true;
      stones.visible = t < 4.6 && here > 0.01;

      // The parents: they come by from the right as it reaches them.
      const w = at.pair.a * DEG;
      pair.position.set(Math.cos(w) * at.pair.r + 5.6 * (1 - gone / 5.6) + out * 0.6 * Math.cos(w), 0, Math.sin(w) * at.pair.r);
      pair.rotation.y = at.pair.f * DEG;
      grow(pair, seg(t, 0.2, 1.1) * seg(here, 0.05, 0.9), 1.1);

      // Leiden, beat by beat.
      const lean = span(lap, 0.2, 1.7, 11.2, 12.6);
      const touch = span(lap, 0.9, 2.1, 10.6, 11.6);
      const loose = seg(lap, 1.9, 4.4);
      const heart = seg(lap, 10.4, 12.2);
      const held = L * (loose > 0 && heart < 1 ? 1 : 0);
      const gaze = span(lap, 3.0, 4.4, 5.8, 6.6);
      const talk = span(lap, 6.2, 6.8, 8.6, 9.4);
      // Vienna: one turns to the other, and the child is lifted to see.
      const lift = span(lapOf(1), 1.5, 3.4, 9.4, 11.4) * V;
      const aside = span(lapOf(1), 4.2, 5.4, 6.8, 8) * V;
      // No: once a round one of them looks up after it, and back to the child.
      const looks = (n) => span(lapOf(n), 5.2, 6.4, 7.6, 8.8);
      const up = looks(2) * P + looks(3) * M;
      const down = at.down;
      const wide = at.pair.wide;
      const b1 = breath(clock);
      parents.forEach(({ one, p }, i) => {
        const side = i ? 1 : -1;
        one.position.x = (side * wide) / 2;
        one.rotation.y = -side * (0.16 + 0.12 * down) + (i ? -0.1 : 0.1) * V;
        const turn = i ? -0.9 * aside - 0.75 * down * (1 - up) + 0.5 * up : 0.55 * gaze * L + 0.35 * aside + 0.2 * down;
        const bow = i ? 0.95 * gaze * L + 0.75 * down * (1 - up) : 0.55 * gaze * L + 0.95 * down;
        p.look(turn, bow).lean(0.12 + 0.34 * lean * L + 0.2 * lift + 0.14 * down * (1 - (i ? up : 0))).bob(clock, i + 7);
      });
      const rock = 0.05 * Math.sin(clock * 0.7);
      child.position.set(0.04 + rock, 0.5 + 0.26 * lift + 0.015 * b1, 0.34 + 0.04 * lift);
      child.rotation.set(0.75 + 0.15 * down, -0.42, -0.2 + rock);
      child.breathe(b1);
      child.parts.heart.scale.multiplyScalar(1.25);
      const [p0, p1] = [parents[0].p, parents[1].p];
      const free = Math.max(touch * L, span(lapOf(1), 1, 2.6, 10, 12) * V, 0.75 * down); // the first one's free hand goes to the other
      const reachX = wide - 0.33;
      p0.hands([-0.2, 0.52 + 0.26 * lift, 0.52], [mix(0.32, reachX * 0.86, free * (1 - down)), mix(0.52, 0.5, free) + 0.3 * lift * (1 - free), mix(0.5, 0.46, free)]);
      const tuck = heart * L; // the copy; the hands come back after it
      const drawn = tuck * (1 - seg(lap, 12.2, 12.95));
      const cup = span(lap, 1.9, 4.4, 12.2, 12.95) * L;
      p1.hands(
        [mix(mix(-0.32, -0.27, L), -0.66 * wide, down * 0.95), mix(0.5, 0.56, down) - 0.02 * L + 0.12 * drawn, mix(0.44, 0.5, down) - 0.05 * drawn],
        [mix(0.34, 0.27, cup) + 0.02 * down, 0.48 + 0.12 * drawn, 0.44 - 0.05 * drawn]
      );

      // The light on them.
      box.position.set(x, y, z);
      box.rotation.y = ry;
      box.scale.setScalar(s);
      box.updateMatrixWorld();
      box.localToWorld(a.set(0, 0.1, 1.15));
      lamp.position.copy(a);
      lamp.target.position.copy(pair.position).setY(1.05);
      lamp.intensity = at.light * here * (2.6 + 0.25 * b1);
      const [mx, mz] = [mix(a.x, pair.position.x, 0.42), mix(a.z, pair.position.z, 0.42)];
      pool.position.set(mx, 0.012, mz);
      pool.scale.set(4.6, 3, 1);
      pool.material.uniforms.k.value = at.light * here * (0.8 + 0.12 * b1);
      pool.visible = at.light * here > 0.01;

      // The copy: loose from the glass, over, into their hands, and to the heart.
      copy.visible = held * here > 0.01;
      if (copy.visible) {
        box.localToWorld(a.set(0.2, -0.05, 0.2));
        p1.updateWorldMatrix(true, false);
        p1.localToWorld(b.set(0.17, 0.56 + 0.14 * tuck, mix(0.56, 0.12, tuck)));
        const k = loose;
        // Over the first one's head, and down in front of the other: never before the child.
        const ahead = ease.sine(clamp(k * 1.35));
        c.set(mix(a.x, b.x, ahead), mix(a.y, b.y, k * k) + Math.sin(Math.PI * k) * 0.95, mix(a.z, b.z, k) + Math.sin(Math.PI * k) * 0.5);
        copy.position.copy(c);
        copy.rotation.set(-0.35 * k, mix(ry, at.pair.f * DEG + 0.3, k), 0);
        copy.scale.setScalar(Math.max(mix(0.34, 0.27, k) * seg(loose, 0, 0.16) * (1 - tuck) * L * here, 0.001));
        copy.follow();
      }

      // What they say.
      says.forEach((ring, i) => {
        const k = talk * L * here * (i ? span(lap, 6.2, 6.6, 7.4, 7.9) : span(lap, 7.3, 7.8, 8.7, 9.3));
        ring.visible = k > 0.01;
        if (!ring.visible) return;
        parents[i].p.updateWorldMatrix(true, false);
        parents[i].p.localToWorld(ring.position.set(0, 1.16, 0.5));
        ring.rotation.y = at.pair.f * DEG;
        ring.say(clock, k);
      });
      const flow = seg(lap, 6.9, 9.4, ease.sine);
      const wound = L * here * (1 - seg(lap, 11.2, 12.8)) * (flow > 0 ? 1 : 0) * (1 - seg(out, 0, 0.35));
      said.show(0, 0, 0);
      if (wound > 0.004) {
        const mouth = parents[0].p;
        mouth.updateWorldMatrix(true, false);
        const points = [mouth.localToWorld(v3(0, 1.16, 0.36)), mouth.localToWorld(v3(-0.1, 1.5, 1)), box.localToWorld(v3(1.2, 0.95, 1.2))];
        const LAPS = 56;
        for (let i = 0; i <= LAPS; i += 1) {
          const turn = (i / LAPS) * Math.PI * 16;
          points.push(box.localToWorld(rimAt(i / LAPS, v3()).add(v3(Math.cos(turn) * 0.045, Math.sin(turn) * 0.045, 0.04))));
        }
        // Its beginning follows: in the end all of it is inside.
        said.run(points).show(seg(lap, 8.6, 10.2) * 0.34, flow, wound, 0.08);
      }
    },
  };
}
