/**
 * asks.js — somebody is asked, and answers. What the two scenes that turn on
 * a yes (`family`, `staff`) share.
 *
 * The owner, 2026-12-23, of the gates that stood here: "These gates are very
 * cerebral btw. I don't like it". So nothing stands for a yes any more: the
 * doctor comes along with the recording on its wheels, asks, and they say it.
 *   - what is said is in a balloon, with one sign in it: ?  a tick  a cross
 *   - over the screen there is a blind, and he has his hand on it: down is
 *     not to be seen, up is. Where nobody is asked it is never down.
 *   - paper is paper: it is held out, read, signed
 *
 * A place is a function from the second to numbers (`STATE`), so that one
 * unit's can go over into another's (`blend`) and nothing pops.
 */
import * as THREE from 'three';
import { HEAD, INK, ROLE, clamp, clay, ease, grow, mesh, mix, person, query, seg, slab, span } from '../kit.js';
import { ball, pill } from '../light.js';
import { BOX } from '../hero.js';
import { headcam } from '../headcam.js';
import { plays } from '../carry.js';
import { BROW, headset, thinker, MEETS } from '../thinker.js';
import { idly, life } from '../life.js';
import { steps } from '../handheld.js';

/** Someone, as numbers. */
export const ONE = { x: 0, z: 0, ry: 0, side: 0, down: 0, lean: 0, tall: 1, l: [-0.4, 0.55, 0.12], r: [0.4, 0.55, 0.12], walks: 0 };
/** Where the screen stands, he beside it, and the two who are asked. */
export const SCREEN = { x: -1.05, y: 1.42, z: -0.5, s: 0.92, ry: 0.12 };
export const DOC = { ...ONE, x: 1.05, z: 0.3, ry: 0.95, cam: 0 };
export const FIRST = { ...ONE, x: 2.45, z: 0.85, ry: -1.0 };
export const SECOND = { ...ONE, x: 3.3, z: 0.05, ry: -0.9 };
const CAM = { x: 0.15, y: 2.6, z: 11.6, tx: 0.45, ty: 1.42, tz: 0 };
/** How far off the window ends, for who walks in or out. */
export const AWAY = 6.5;

export const STATE = {
  box: SCREEN, blind: 0, kin: 0,
  doc: DOC,
  folk: [FIRST, SECOND],
  say: {}, // who: { asks, yes, no, shows }, each 0..1
  ticks: [0, 0, 0], plates: 0,
  set: 0, // the camera in his hand
  board: { k: 0, x: 1.7, y: 0.95, z: 0.95, ry: 0, tip: 0 }, wrote: 0,
  cam: CAM, says: -1,
};
export function blend(a, b, k) {
  if (k <= 0 || a === b) return a;
  if (k >= 1) return b;
  if (typeof a === 'number' || typeof b === 'number') return mix(a ?? 0, b ?? 0, k);
  if (Array.isArray(a)) return a.map((v, i) => blend(v, b[i] ?? v, k));
  const o = {};
  for (const f in { ...a, ...b }) o[f] = a[f] === undefined && typeof b[f] === 'object' ? blend({}, b[f], k) : b[f] === undefined && typeof a[f] === 'object' ? blend(a[f], {}, k) : blend(a[f] ?? 0, b[f] ?? 0, k);
  return o;
}

/** Lays a hand (`l` or `r`) of someone at a place in the room, `k` of the way. */
export function touch(who, which, [x, y, z], k = 1) {
  if (k <= 0) return who;
  const [dx, dz, c, s] = [x - who.x, z - who.z, Math.cos(who.ry), Math.sin(who.ry)];
  const to = [dx * c - dz * s, y / (who.tall || 1), dx * s + dz * c];
  return { ...who, [which]: who[which].map((v, i) => mix(v, to[i], k)) };
}
/** A place on the front of the screen: `u`, `v` from -1 to 1. */
export const on = (box, u, v, out = 0.12) => {
  const [x, z, c, s] = [(u * BOX.w) / 2, BOX.d / 2 + out, Math.cos(box.ry), Math.sin(box.ry)];
  return [box.x + (x * c + z * s) * box.s, box.y + ((v * BOX.h) / 2) * box.s, box.z + (z * c - x * s) * box.s];
};
/** He asks from second `a`, for as long as it takes: he leans over, a hand open. */
export const asking = (p, a, long = 1.7) => span(p, a, a + 0.35, a + long, a + long + 0.35);
/** Someone says yes from `a`: up on their toes for it, and a nod. */
export const saying = (p, a, long = 1.5) => span(p, a, a + 0.25, a + long, a + long + 0.3);
export const nod = (p, a) => 0.55 * (span(p, a + 0.1, a + 0.3, a + 0.35, a + 0.6) + 0.7 * span(p, a + 0.7, a + 0.9, a + 0.95, a + 1.2));
const shake = (p, a) => 0.5 * span(p, a, a + 0.2, a + 1.3, a + 1.5) * Math.sin((p - a) * 8.5);
export const yes = (who, p, a) => ({ ...who, down: who.down + nod(p, a), tall: who.tall + 0.05 * span(p, a, a + 0.2, a + 0.3, a + 0.6), lean: who.lean + 0.15 * saying(p, a), r: mixed(who.r, [0.34, 0.95, 0.36], saying(p, a, 1.0)) });
export const no = (who, p, a) => ({ ...who, side: who.side + shake(p, a), lean: who.lean - 0.2 * saying(p, a), l: mixed(who.l, [-0.3, 0.95, 0.38], saying(p, a)), r: mixed(who.r, [0.3, 0.95, 0.38], saying(p, a)) });
export const mixed = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
/** He, who asks (`k`), looks at the screen (`turns`), and has the blind in his hand (`pulls`) while it is at `blind`. */
export function doctor({ asks = 0, turns = 0, pulls = 0, blind = 0, box = SCREEN, ...more }) {
  let who = { ...DOC, ...more };
  who = { ...who, ry: mix(who.ry, -0.75, turns), lean: who.lean + 0.3 * asks, side: who.side + 0.1 * asks, r: mixed(who.r, [0.42, 0.92, 0.48], asks), l: mixed(who.l, [-0.34, 0.8, 0.42], 0.7 * asks) };
  // Seen from him the screen is on his left; when he has turned to it, on his right.
  return touch(who, 'l', on(box, 0.86, mix(0.86, -0.86, blind), 0.2), pulls);
}

// ── what there is ────────────────────────────────────────────────────
const bar = (r, long, stuff, x, y, turn) => {
  const o = pill(r, long, stuff);
  o.position.set(x, y, 0);
  o.rotation.z = turn;
  return o;
};
export function tick(stuff, k = 1) {
  const g = new THREE.Group();
  g.add(bar(0.045 * k, 0.14 * k, stuff, -0.115 * k, -0.035 * k, 0.75), bar(0.045 * k, 0.32 * k, stuff, 0.06 * k, 0.03 * k, -0.62));
  return g;
}
const cross = (stuff) => new THREE.Group().add(bar(0.045, 0.27, stuff, 0, 0, 0.78), bar(0.045, 0.27, stuff, 0, 0, -0.78));
function plays_(stuff) {
  const shape = new THREE.Shape([[-0.12, -0.17], [0.19, 0], [-0.12, 0.17]].map(([x, y]) => new THREE.Vector2(x, y)));
  const o = mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.02, bevelSegments: 3 }), stuff);
  return new THREE.Group().add(o);
}
/** For a study: bars, going up. */
const bars = (stuff) => new THREE.Group().add(...[0.1, 0.2, 0.32].map((h, i) => {
  const o = slab(0.09, h, 0.06, stuff, { r: 0.02, bevel: 0.01 });
  o.position.set((i - 1) * 0.135, h / 2 - 0.16, 0);
  return o;
}));
/** For a hall: something to speak into. */
function speaks(stuff) {
  const head = ball(0.105, stuff);
  head.position.y = 0.09;
  head.scale.y = 1.25;
  return new THREE.Group().add(head, bar(0.03, 0.17, stuff, 0, -0.13, 0));
}
const SIGNS = {
  asks: () => { const g = query(INK.indigo); g.scale.setScalar(0.92); g.position.y = -0.05; return new THREE.Group().add(g); },
  yes: () => tick(clay(INK.teal), 1.15),
  no: () => cross(clay(INK.indigo)),
  shows: () => plays_(clay(INK.indigo)),
  study: () => bars(clay(INK.indigo)),
  hall: () => speaks(clay(INK.indigo)),
};
/** What somebody says. `.draw(who, { sign: 0..1 }, side)`: over their head, its tail to them. */
export function balloon() {
  const g = new THREE.Group();
  const white = clay('#ffffff');
  const body = slab(0.86, 0.7, 0.14, white, { r: 0.28, bevel: 0.05 });
  body.position.y = 0.55;
  const tail = mesh(new THREE.ConeGeometry(0.11, 0.3, 20), white);
  tail.position.set(-0.13, 0.13, 0);
  tail.rotation.z = Math.PI - 0.35;
  tail.scale.z = 0.5;
  g.add(body, tail);
  const signs = {};
  for (const name in SIGNS) {
    signs[name] = SIGNS[name]();
    signs[name].position.set(0, 0.55, 0.1);
    signs[name].traverse((o) => (o.castShadow = false));
    g.add(signs[name]);
  }
  g.draw = (who, said = {}, much = 1) => {
    let most = 0;
    for (const name in signs) {
      const k = clamp(said[name] ?? 0);
      most = Math.max(most, k);
      grow(signs[name], seg(k, 0.35, 1));
    }
    grow(g, most * much);
    g.position.set(who.x + 0.12, (HEAD.y + HEAD.r) * (who.tall || 1) * (who.size || 1) + 0.1, who.z + 0.1);
  };
  return g;
}
/** On a clip: a sheet, lines, and a name under them. `.wrote(k)`. */
function clipboard() {
  const g = new THREE.Group();
  const under = slab(0.56, 0.74, 0.04, clay(INK.iris), { r: 0.06, bevel: 0.012 });
  const sheet = slab(0.48, 0.62, 0.02, clay('#ffffff'), { r: 0.03, bevel: 0.006 });
  sheet.position.set(0, -0.03, 0.03);
  const clip = slab(0.2, 0.08, 0.06, clay(INK.slate), { r: 0.03, bevel: 0.012 });
  clip.position.set(0, 0.34, 0.03);
  const grey = clay(INK.sky);
  [0.34, 0.26, 0.31].forEach((w, i) => {
    const o = slab(w, 0.035, 0.012, grey, { r: 0.016, bevel: 0.004 });
    o.position.set(w / 2 - 0.18, 0.15 - i * 0.095, 0.045);
    g.add(o);
  });
  const name = new THREE.CatmullRomCurve3([[-0.18, -0.2], [-0.12, -0.1], [-0.09, -0.24], [-0.03, -0.13], [0.02, -0.23], [0.07, -0.15], [0.11, -0.22], [0.19, -0.17]].map(([x, y]) => new THREE.Vector3(x, y, 0.05)));
  const ink = mesh(new THREE.TubeGeometry(name, 90, 0.013, 6), clay(INK.indigo));
  const all = ink.geometry.index.count;
  ink.castShadow = false;
  const pen = bar(0.022, 0.26, clay(INK.indigo), 0, 0, 0);
  g.add(under, sheet, clip, ink, pen);
  g.wrote = (k, writes) => {
    ink.visible = k > 0.01;
    ink.geometry.setDrawRange(0, Math.floor((all / 18) * clamp(k)) * 18);
    const at = name.getPoint(clamp(k));
    grow(pen, writes);
    pen.position.set(at.x + 0.07, at.y + 0.13, 0.12);
    pen.rotation.set(0.3, 0, -0.5);
    return at;
  };
  return g;
}
/** The blind over the screen. `.draw(box, k, there)`: k 1 it is down. */
function makeBlind() {
  const g = new THREE.Group();
  const [w, h] = [BOX.w - 0.16, BOX.h - 0.14];
  const roll = mesh(new THREE.CapsuleGeometry(0.1, w - 0.1, 8, 20), clay('#eef3fb'));
  roll.rotation.z = Math.PI / 2;
  const cloth = mesh(new THREE.BoxGeometry(w, 1, 0.03, 1, 1, 1), clay('#c9d6f4'));
  const folds = Array.from({ length: 6 }, () => {
    const o = mesh(new THREE.BoxGeometry(w, 0.018, 0.012), clay('#b3c3ea'), { cast: false });
    g.add(o);
    return o;
  });
  const hem = mesh(new THREE.CapsuleGeometry(0.045, w - 0.06, 6, 14), clay('#ffffff'));
  hem.rotation.z = Math.PI / 2;
  g.add(roll, cloth, hem);
  g.draw = (box, k, there) => {
    g.visible = there > 0.01;
    g.position.set(box.x, box.y, box.z);
    g.rotation.set(0, box.ry, 0);
    g.scale.setScalar(box.s);
    const z = BOX.d / 2 + 0.07;
    roll.position.set(0, BOX.h / 2 + mix(-0.12, 0.06, there), BOX.d / 2 + mix(-0.12, 0.03, there));
    const long = Math.max(clamp(k) * h, 0.03);
    cloth.scale.y = long;
    cloth.position.set(0, BOX.h / 2 - long / 2, z);
    hem.position.set(0, BOX.h / 2 - long, z + 0.01);
    hem.visible = cloth.visible = there > 0.9;
    // It comes off the roll: the folds come down with it.
    folds.forEach((o, i) => {
      const y = long - ((i + 1) * h) / 7;
      o.visible = y > 0.02 && there > 0.9;
      o.position.set(0, BOX.h / 2 - y, z + 0.018);
    });
  };
  return g;
}

/**
 * The scene. `places`: per unit, (p, n, r) => STATE; `reels`: how it is told
 * again (life.js); `folk`: who they are (`person`'s options, `size`);
 * `props(group, film)`: what else there is, `(state, { much, own, clock }) => void`.
 */
export const TURN = 2.1;
const LEAD = 1.1;
export function asked({ scene, name, journey, still, folk, places, reels, props }) {
  const group = new THREE.Group();
  const film = headcam(scene);
  const wanted = { need: [true, false], first: false };
  const lens = { ...film, of: name, on: false, whole: false, record: (...all) => film.record(...all, wanted) };
  const who = thinker(scene);
  const people = folk.map(({ size = 1, ...how }) => person({ size, ...how }));
  const blind = makeBlind();
  const speaks_ = ['doc', ...folk.map((_, i) => i)].map((id) => [id, balloon()]);
  const board = clipboard();
  const set = headset();
  const teal = clay(INK.teal);
  const plates = [0, 1, 2].map(() => {
    const g = new THREE.Group();
    const o = mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.07, 40), clay('#ffffff'));
    o.rotation.x = Math.PI / 2;
    const stem = pill(0.03, 0.16, clay(INK.sky));
    stem.position.y = -0.3;
    const is = tick(teal);
    is.position.z = 0.07;
    g.add(o, stem, is);
    g.is = is;
    return g;
  });
  group.add(...people, blind, ...speaks_.map(([, b]) => b), board, set, ...plates);
  const more = props?.(group, film, wanted);
  let met = false; // he was there already when we set off

  return {
    group,
    lens,
    rides: true,
    journey,
    turn: TURN,
    still,
    update({ t, entered, unit, prev, since, prevSince, out, left, clock, hero, cam, away = 0, tells = {} }) {
      const far = left || t - entered > 0.5 ? 0 : away; // who is asked stands in the room already
      const run = (u, s) => {
        const arrived = Math.min(Math.abs(t - journey * 0.6 - s), Math.abs(t - journey + 60 - s)) < 1e-3 || t < journey * 0.6;
        return reels[u](Math.max(arrived ? t - journey : s - LEAD, 0));
      };
      const now = run(unit, since);
      const old = prev === null ? now : run(prev, prevSince);
      const k = prev === null ? 1 : seg(since, 0, TURN, ease.sine);
      const full = (u, it) => ({ ...STATE, ...places[u](it) });
      const to = full(unit, now);
      let s = k < 1 ? blend(full(prev, old), to, k) : to;
      const again = t - entered > 0.5;

      // On the way he walks ahead of it, a hand behind him on its edge.
      const settle = seg(t, journey - 1.5, journey - 0.2, ease.sine);
      const walk = again ? { y: 0, roll: 0 } : steps(t, 0.9, journey - 1.0, { every: 0.46 });
      if (settle < 1 && !again) {
        const box = { ...s.box, x: mix(-0.7, s.box.x, settle), ry: mix(0, s.box.ry, settle) };
        // Whoever is not yet with it stands further on, and is caught up with.
        const ahead = met ? 0 : 7.2 * (1 - seg(t, 0.35, 1.5, ease.sine));
        const goes = touch({ ...DOC, x: 1.35 + ahead, z: mix(2.0, 0.15, seg(t, 1.3, 2.1, ease.sine)), ry: Math.PI / 2 - 0.25, lean: 0.25 }, 'l', on(box, 0.98, -0.1, 0.12), seg(t, 1.8, 2.3)); // (in front of whoever he leaves, and then beside it)
        s = { ...s, box, doc: blend(goes, s.doc, settle), say: {}, blind: s.blind * seg(t, 2.0, 3.0) };
      }
      const there = again ? 1 : seg(t, 1.3, 2.0); // the blind: it comes up from behind the screen
      Object.assign(hero, HERO, s.box);
      Object.assign(hero, plays(film, lens, group, { t, entered, out, left, clock }, { stand: 1, says: 0, alone: 1 - s.kin, kin: s.kin }));
      Object.assign(cam, s.cam);
      tells.now = settle < 1 || k < 1 ? -1 : (to.says ?? -1);
      const melts = 1 - seg(out, 0, 0.8);
      blind.draw({ ...s.box, x: hero.x }, s.blind, there * melts);

      people.forEach((one, i) => {
        const it = s.folk[i];
        const own = life(t, 340 + i + name.length * 10, { at: [[-0.2, 0], [0.1, 0.08], [0.35, 0], [-0.45, 0.02]], pause: [4, 11], every: [2.5, 6] });
        const busy = clamp((Math.abs(it.side) + Math.abs(it.down) + Math.abs(it.lean) + Math.abs(it.walks) + Math.abs(it.l[1] - 0.55) + Math.abs(it.r[1] - 0.55)) * 2.5);
        const free = 1 - busy;
        const f = steps(it.x / 0.9, -99, 99, { every: 1 });
        const [l, r] = idly(it.l, it.r, own, free);
        one.position.set(it.x + far, 0.06 * Math.max(f.y, -0.2) * it.walks, it.z);
        one.rotation.set(0, it.ry, own.roll * free + 0.05 * f.roll * it.walks);
        const tall = it.tall * (1 + (own.tall - 1) * free);
        const size = folk[i].size ?? 1;
        one.scale.set(size / Math.sqrt(tall), size * tall, size / Math.sqrt(tall));
        one.look(it.side + own.look * free, it.down + own.down * free).lean(it.lean + own.lean * free).hands(l, r).bob(clock, i + 5);
        one.visible = Math.abs(it.x) < AWAY - 0.05;
      });

      if (!left && !who.holds(group)) {
        if (!again) {
          met = who.near(clock);
          who.take(group, clock, met ? 0.6 : 0.01);
        } else if (entered > MEETS) who.take(group, clock, 0.01);
      }
      if (who.holds(group)) {
        const d = s.doc;
        const own = life(t, 77 + name.length, { at: [[0, 0], [0.25, 0.05], [-0.3, 0]], pause: [4, 10], every: [2.5, 6] });
        const free = (1 - clamp((Math.abs(d.side) + Math.abs(d.down) + Math.abs(d.lean) + Math.abs(d.l[1] - 0.55) + Math.abs(d.r[1] - 0.55)) * 2.5)) * settle;
        const [l, r] = idly(d.l, d.r, own, free);
        who.put({
          x: d.x, y: 0.05 * Math.max(walk.y, -0.2), z: d.z, turn: d.ry, roll: 0.04 * walk.roll + own.roll * free, look: d.side + own.look * free, down: d.down + own.down * free, lean: d.lean + own.lean * free, tall: d.tall,
          lx: l[0], ly: l[1], lz: l[2], rx: r[0], ry: r[1], rz: r[2], bubble: 0, cam: d.cam,
        }, clock);
      }

      speaks_.forEach(([id, b]) => b.draw(id === 'doc' ? s.doc : { ...s.folk[id], size: folk[id].size }, s.say[id], (id === 'doc' && !who.holds(group) ? 0 : 1) * melts));
      // The camera in his hand, before it goes on.
      const [hx, hy, hz] = s.doc.r;
      const [c, n] = [Math.cos(s.doc.ry), Math.sin(s.doc.ry)];
      grow(set, s.set * (who.holds(group) ? 1 : 0), 1.15);
      // (It is made to sit on a brow: that far off its own middle. Now it lies on his hand.)
      const z = hz + 0.03 - BROW.z * 1.15;
      set.position.set(s.doc.x + hx * c + z * n, hy + 0.15 - BROW.y * 1.15, s.doc.z - hx * n + z * c);
      set.rotation.set(0, s.doc.ry, 0);
      set.lit(1);

      grow(board, s.board.k * melts, 1.22);
      board.position.set(s.board.x, s.board.y, s.board.z);
      board.rotation.set(-0.55 + s.board.tip, s.board.ry, 0, 'YXZ');
      board.wrote(s.wrote, s.writes ?? 0);

      plates.forEach((g, i) => {
        const [x, y, z] = on(s.box, (i - 1) * 0.68, 1, -0.55);
        g.position.set(x, y + 0.42, z);
        g.rotation.y = s.box.ry;
        grow(g, s.plates * there * melts);
        const k1 = s.ticks[i];
        grow(g.is, k1 * (1 + 0.5 * Math.sin(Math.PI * clamp(k1))));
      });
      more?.(s, { much: melts, clock, left, again });
    },
  };
}
const HERO = { rx: 0, rz: 0 };
