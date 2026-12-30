/**
 * Four units: "Four units already do this. Each in its own way. Ask them how."
 *
 * (Until 2026-12-23 there were four of the same screen on a foot, and threads from the one to the
 * other. The owner: "the multiple screens don't convey any message at all. If you want to be saying
 * that the footage is distributed then use different devices, some see it on their tablets, some behind
 * their pc some in lecture halls, some watch it on their phone." And of the line over it: "two entirely
 * different questions that have nothing to do with each other".)
 *
 * JOURNEY. They fetch the recording from behind the whiteboard, come out at its other end with it over
 * their head, and carry it to where the others are. There is a hall full of people, and before it a bare
 * foot. They hang it on that, step aside, and tell.
 * PLACE. The same thing, in four ways: two bend over a tablet; somebody watches it by themselves behind
 * a desk; a hall watches it together; and somebody has it on their phone.
 * Then who brought it turns round: there is somebody here. And they look up, unit after unit, the hall row by row;
 * one in the hall is last, when the others have gone on watching (`NOTICES`; 2026-12-30: "Then they'll know what to watch out for", and what comes next is "Ask them").
 * AFTER THAT it goes on, now this, now that (`LIVES`, improv.js). The tablet turns round, and the
 * picture with it, and so do two heads. The phone is too small: further away; no, nearer. Somebody in the hall
 * has a question. The one behind the desk creeps into the screen. And now and then one of them sees us: ask.
 * WHICH UNIT WATCHES HOW (since 2026-12-25; each by its own page or a paper, and the same as in the
 * eight questions): Leiden in a hall, doctors and nurses together; Vienna with the parents too; at
 * Philadelphia whoever wants to, by themselves; at Melbourne one to one, someone and their coach. (What it
 * is *on*, a tablet or a phone, is ours.) Their names lie on the floor before them (`captions.js`).
 */
import * as THREE from 'three';
import { leads } from '../pointing.js';
import { ON, crowded } from '../outline.js';
import { HAIR, HEAD, INK, PALM, ROLE, beside, capGeometry, hair, clamp, clay, ease, mesh, mix, onBody, person, pill, seg, slab, span } from '../kit.js';
import { gives } from '../notice.js';
import { TIES } from '../ties.js';
import { headcam } from '../headcam.js';
import { blend, grips, overhead, placed, screenOf, strides } from '../carry.js';
import { grasp, hold, poses } from '../acting.js';
import { glances, improv } from '../improv.js';
import { MEETS, thinker } from '../thinker.js';
import { bake, together } from './changed-bits.js';
import { near } from './round.js';
import { facing } from './together.js';

const JOURNEY = 6.9;
const WAITS = 1.75; // till they have it, behind the board
const ARRIVES = 3.2;
const WALK = [0.1, WAITS + ARRIVES + 0.1];
const HANGS = [5.05, 5.75];
const S = 0.7; // how large it is, carried

/** The hall: its screen, and who sits before it, in rows. */
const HALL = { x: 1.8, y: 3.05, z: -2.2, turn: -0.06, s: 0.8 };
const ROWS = [-0.35, 0.45, 1.25];
const STEP = 0.26; // each row a step higher: a lecture theatre
const SEATS = ROWS.flatMap((z, n) => [-1, 0, 1, 2].map((i) => ({ x: HALL.x + (i - 0.5) * 0.68 + (n % 2 ? 0.12 : -0.12), y: n * STEP, z })));
/** Beside it, whoever brought it. */
const TELLS = { x: 0.02, z: -1.75 };
/** The others: what it is on, how large, and how it is held; recording `take` is on it. */
const TABLET = { x: -3.3, y: 0.6, z: 1.3, s: 0.27, rx: -0.62, take: 1 };
const PC = { x: -1.12, y: 1.3, z: -0.95, s: 0.4, turn: -0.12, take: 2 };
const PHONE = { x: 3.1, y: 0.7, z: 2.4, s: 0.19, turn: 0.08, rx: -0.5, take: 3 };
/** Who watches: a mother and a doctor, one, and one with a coach. */
const PAIR = [{ x: -4.02, z: 0.6, tone: '#d7e2f3', hair: HAIR.dark }, { x: -2.58, z: 0.55, tone: ROLE.doctor }];
const ALONE = { x: -1.88, z: -0.1, y: 0.16, tone: ROLE.nurse };
const WALKER = { x: 3.72, z: 1.8, tone: ROLE.other };
const COACH = { x: 2.46, z: 1.86, tone: ROLE.guide };
const TONES = [ROLE.nurse, ROLE.guide, ROLE.doctor, ROLE.other, '#a5b4f5'];
const FOLK = [...PAIR, ALONE, WALKER, COACH, ...SEATS.map((_, i) => ({ tone: TONES[(i * 3 + (i >> 2)) % 5] }))];
const HALL_FROM = 5;
/** From whoever has the phone to the phone. */
const HOLDS = ((x, z) => [x / Math.hypot(x, z), z / Math.hypot(x, z)])(PHONE.x - WALKER.x, PHONE.z - WALKER.z);
/** Whose turn it is, in the order of the units: of what goes on, and of who sees us. */
const WHOSE = { asks: 0, turns: 1, creeps: 2, squints: 3 };
const SEES = [1, 2, 0, 3];
const SMALL = 0.94; // (as everybody is, a little further off)

/** They see that you are there, once, in seconds from the place: who tells; the pair, the one behind the desk, who has the phone and who teaches them; and in the hall each by row and seat. Till when, too. */
const NOTICES = (() => {
  const LAST = 9; // in the hall, in the back row
  const [tells, others] = [[2.2, 5.5], [[2.8, 5.0], [2.65, 5.2], [3.05, 5.05], [4.0, 5.6], [3.85, 5.3]]];
  const hall = SEATS.map((_, n) => (n === LAST ? [4.75, 6.25] : [3.3 + 0.17 * (2 - (n >> 2)) + 0.13 * (n % 4), 5.0 + 0.4 * ((n * 7) % 5) / 5]));
  return { tells, folk: [...others, ...hall] };
})();
const GOES_ON = 6.3;
const LIVES = improv({
  turns: [5.4, 6.4], // the tablet
  squints: [6.2, 7.4], // the phone
  asks: [5.6, 6.8], // somebody in the hall
  creeps: [5.4, 7], // the one behind the desk
  sees: [4.4, 5.6], // one of them sees us
}, { seed: 9, pause: [1.2, 3.4], first: 'turns' });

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
  const heads = make(new THREE.SphereGeometry(HEAD.r, 34, 20), who.length);
  const caps = make(capGeometry(10, 34, null), who.length);
  // Next to each other no two are tied the same way.
  const ties = TIES.map((tied, k) => make(tied(), who.filter((_, i) => i % TIES.length === k).length));
  const hands = make(new THREE.SphereGeometry(PALM, 14, 10), who.length * 2);
  crowded(bodies);
  crowded(heads, { pale: true });
  [caps, ...ties].forEach((m) => crowded(m, { on: ON.cap }));
  crowded(hands, { pale: true });
  const locks = who.map((p) => {
    if (!p.hair) return null;
    const o = hair(p.hair, { bun: true });
    o.matrixAutoUpdate = false;
    g.add(o);
    return o;
  });
  const none = new THREE.Matrix4().makeScale(0, 0, 0);
  const c = new THREE.Color();
  who.forEach(({ tone }, i) => {
    bodies.setColorAt(i, c.set(tone));
    caps.setColorAt(i, c);
    ties[i % ties.length].setColorAt(Math.floor(i / ties.length), c);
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
  /** Puts person i somewhere, `turn`ed, leaning, the head `look`ing sideways and `down`, `size` large, hands at `l` and `r`. */
  g.put = (i, { x, y = 0, z, turn, lean = 0, look = 0, down = 0, size, l = [-0.4, 0.55, 0.12], r = [0.4, 0.55, 0.12] }, clock) => {
    const bob = Math.sin(clock * (0.9 + (i % 5) * 0.1) + i * 2.1) * 0.018;
    root.position.set(x, y, z);
    root.rotation.set(lean * 0.3, turn, 0);
    root.scale.setScalar(Math.max(size, 0.0001));
    root.updateMatrix();
    put(bodies, i, 0, 0, 0);
    for (const [m, n] of [[heads, i], [caps, i], [ties[i % ties.length], Math.floor(i / ties.length)]]) put(m, n, Math.sin(look) * 0.05, HEAD.y - down * 0.04 + bob, Math.cos(look) * 0.03 + down * 0.09, look, down * 0.5);
    if (locks[i]) { // hair, and no cap
      locks[i].matrix.copy(out).scale(locks[i].scale);
      caps.setMatrixAt(i, none);
      ties[i % ties.length].setMatrixAt(Math.floor(i / ties.length), none);
    }
    const head = { x: Math.sin(look) * 0.05, y: HEAD.y - down * 0.04 + bob, z: Math.cos(look) * 0.03 + down * 0.09 };
    put(hands, i * 2, ...beside(onBody(l), head));
    put(hands, i * 2 + 1, ...beside(onBody(r), head));
  };
  g.done = () => [bodies, heads, caps, hands, ...ties].forEach((m) => { m.instanceMatrix.needsUpdate = true; });
  return g;
}

/** His way: behind the board, out at its other end with it over his head, and to the foot that is still bare. */
const BOARD = { x: 0.75, y: 2.45, z: -1.75 };
const way_ = poses([
  [0, { x: -2.35, z: -0.1 }], [0.55, { x: -2.75, z: -1.5 }, ease.sine], [0.75, { x: -2.4, z: -1.75 }], [WAITS - 0.15, { x: BOARD.x, z: BOARD.z }, ease.sine], [WAITS + 0.1, {}],
  [WAITS + 0.8, { x: 0.8, z: BOARD.z }], [WAITS + 1.9, { x: 0.2, z: -1.15 }, ease.sine], [WALK[1] - 0.7, { x: 0.7, z: -1.52 }], [WALK[1], { x: HALL.x, z: -1.52 }, ease.sine],
]);

/** What does not move: a desk with what is on it, the foot under its screen, the hall's foot and its rows. */
function furniture() {
  const [white, sky, iris, mist] = [clay('#ffffff'), clay(INK.sky), clay('#aab9f3'), clay(INK.mist)];
  const at = (o, x, y, z) => {
    o.position.set(x, y, z);
    return o;
  };
  const flat = (w, d, h, tone, x, y, z) => at(slab(w, h, d, tone, { r: h * 0.45, bevel: Math.min(0.02, h * 0.3) }), x, y, z);
  const round = (r, h, tone, x, y, z) => at(mesh(new THREE.CylinderGeometry(r, r * 1.08, h, 36), tone), x, y, z);
  const pole = (r, h, x, z) => at(pill(r, h, sky), x, h / 2, z);
  return bake(together(
    // The desk, and a stool.
    flat(1.9, 0.72, 0.08, white, PC.x - 0.05, 0.54, PC.z + 0.1), flat(0.1, 0.62, 0.5, iris, PC.x - 0.92, 0.26, PC.z + 0.1), flat(0.1, 0.62, 0.5, iris, PC.x + 0.82, 0.26, PC.z + 0.1),
    round(0.2, 0.03, sky, PC.x, 0.595, PC.z - 0.03), at(pill(0.045, 0.5, sky), PC.x, 0.78, PC.z - 0.08), flat(0.62, 0.2, 0.03, mist, PC.x - 0.28, 0.6, PC.z + 0.34),
    round(0.07, 0.15, iris, PC.x + 0.62, 0.655, PC.z + 0.3),
    round(0.27, 0.07, sky, ALONE.x, ALONE.y - 0.03, ALONE.z), round(0.22, 0.05, mist, ALONE.x, 0.025, ALONE.z),
    // The hall.
    pole(0.05, HALL.y, HALL.x, HALL.z - 0.14), round(0.27, 0.07, sky, HALL.x, 0.035, HALL.z - 0.14),
    ...ROWS.flatMap((z, n) => [flat(2.95, 0.24, 0.05, white, HALL.x, 0.42 + n * STEP, z - 0.42), flat(2.8, 0.05, 0.34, iris, HALL.x, 0.23 + n * STEP, z - 0.46)]),
    ...[1, 2].map((n) => at(slab(3.15, STEP, ROWS[2] + 0.42 - (ROWS[n] - 0.38), n % 2 ? mist : white, { r: 0.03, bevel: 0.015 }), HALL.x, (n - 0.5) * STEP, (ROWS[2] + 0.42 + ROWS[n] - 0.38) / 2)),
  ));
}

export default function units({ scene }) {
  const group = new THREE.Group();
  const film = headcam(scene);
  const wanted = { need: [true, true, true, true], first: true };
  const lens = { ...film, of: 'units', on: false, record: (...all) => film.record(...all, wanted) };
  const place = new THREE.Group(); // it stands there when they come
  group.add(place);
  const [tablet, pc, phone] = [TABLET, PC, PHONE].map(({ x, y, z, s, turn = 0, rx = 0, take }) => {
    const o = leads(gives(new THREE.Group(), 'rocks'), 'screen');
    const screen = screenOf(film, take);
    screen.position.z = -0.55; // its own middle in the middle
    o.add(screen);
    o.position.set(x, y, z);
    o.rotation.set(rx, turn, 0, 'YXZ');
    o.scale.setScalar(s);
    o.take = take;
    place.add(o);
    return o;
  });
  const folk = crowd(FOLK);
  place.add(furniture(), folk);
  const who = thinker(scene);
  const [a, edge] = [new THREE.Vector3(), new THREE.Vector3()];
  /** The edge of what they hold: `side` -1 its left, 1 its right. */
  const at = (o, side, y = -0.2) => edge.set(side * 1.66, y, 0.05).applyMatrix4(o.matrix).toArray();

  return {
    group,
    lens,
    alone: 'back',
    journey: JOURNEY,
    arrive: ARRIVES,
    waits: WAITS,
    still: JOURNEY + 1.4,
    update({ tells, t, entered: e, out, left, clock, hero, cam, away }) {
      const again = t - e > 0.5; // from the other side
      const now = again ? 1.2 + e : t - JOURNEY; // (whoever comes back, or by a link, is seen as well)
      const life = Math.max(now - GOES_ON, 0);
      const notices = ([from, till], quick = 0.38) => span(now, from, from + quick, till, till + 0.6);
      const act = LIVES(life);
      const T = act.lasts;
      const does = (is, ...when) => (life > 0 && act.is === is ? span(act.k, ...when) : 0);
      const there = left ? 0 : away;
      // (And its name with it.)
      if (!life && now > 2.6 && now < 5) tells.now = now < 3.05 ? 1 : now < 3.35 ? 2 : now < 3.95 ? 0 : 3;
      if (life > 0 && act.is && act.k > 0.3 && act.k < T - 0.4) tells.now = act.is === 'sees' ? SEES[Math.floor(act.r(1) * 3.99)] : WHOSE[act.is];
      place.position.x = there;

      // ── they bring it ──
      const f = strides(t, WALK[0], WALK[1], clock);
      const hung = again ? 1 : seg(t, ...HANGS);
      const aside = again ? 1 : seg(t, HANGS[1] + 0.1, JOURNEY - 0.1, ease.sine);
      let screen = { x: HALL.x + there, y: HALL.y, z: HALL.z, ry: HALL.turn, s: HALL.s };
      let bears = null;
      if (!again) {
        const { x, z } = way_(t);
        const toe = span(t, HANGS[0] - 0.25, HANGS[0] + 0.3, HANGS[1] - 0.1, HANGS[1] + 0.2);
        const dips = span(t, WAITS - 0.35, WAITS - 0.15, WAITS - 0.12, WAITS + 0.15);
        bears = {
          x, z, y: f.y, roll: f.roll, tall: 1 - 0.12 * dips + 0.1 * toe, lean: 0.12,
          turn: mix(mix(1.2, Math.PI / 2, seg(t, 0.3, 0.8)), Math.PI + 0.12, seg(t, WALK[1] - 0.5, WALK[1] + 0.1)),
        };
        const over = overhead({ x, y: f.y + 0.12 * toe, z }, { tilt: f.tilt, s: S });
        screen = blend(blend({ x: BOARD.x, y: BOARD.y, z: BOARD.z, s: S }, over, seg(t, WAITS - 0.2, WAITS + 0.05)), screen, hung);
      }
      Object.assign(hero, placed(screen));

      // ── what is on ──
      const came = out ? 0 : film.take(group);
      const melt = Math.max(came * (1 - seg(e, 0.4, 1.2)) * (again ? 1 : 0), clamp(out * 3));
      const holds = film.holds(group);
      lens.on = out < 0.99;
      wanted.need[0] = holds && melt < 0.995;
      wanted.first = hung < 1;
      if (holds) {
        film.on(clock);
        film.show({ melt, lit: 0, noted: 3 * (1 - clamp(out * 3)) });
      }
      for (const o of [tablet, pc, phone]) {
        // (Who leaves has nothing recorded any more: what was not there yet does not come.)
        o.visible = out < 0.99 && (!left || film.has(o.take));
        wanted.need[o.take] = o.visible;
      }

      // The tablet, turned; and the picture turns with it.
      const turned = does('turns', 0.5, 1.2, T - 1.7, T - 0.9);
      tablet.rotation.z = -(Math.PI / 2) * turned;
      tablet.position.set(TABLET.x, TABLET.y + 0.1 * turned + 0.012 * Math.sin(clock * 0.9), TABLET.z);
      tablet.updateMatrix();
      // The phone: far off; and then very near.
      const far = does('squints', 0.4, 1.3, 2.4, 3.0);
      const close = does('squints', 2.4, 3.2, T - 1.3, T - 0.4);
      const reach = 0.36 * far - 0.1 * close;
      phone.position.set(PHONE.x + HOLDS[0] * reach, PHONE.y + 0.03 * close + 0.012 * Math.sin(clock * 1.1 + 2), PHONE.z + HOLDS[1] * reach);
      phone.updateMatrix();

      // ── who watches ──
      const sees = act.is === 'sees' ? Math.floor(act.r(1) * 3.99) : -1;
      const us = does('sees', 0.2, 0.9, T - 1.2, T - 0.3);
      const nods = Math.max(0, Math.sin(act.k * 5)) * does('sees', 1.0, 1.3, 2.4, 2.8);
      /** Looks at [x, y, z], from where they stand; and at us, when it is their turn. */
      const puts = (i, s, [x, y, z], { l, r, mine = -1, sways = 0.1, bears: has = false } = {}) => {
        const turn = s.turn ?? facing([s.x, s.z], [x, z]);
        const [gx, gy] = glances(clock + i * 3.1, [[0, 0], [sways, 0.03], [-sways, 0.05], [0, 0.08]], { seed: 80 + i, every: [2.5, 8], takes: 0.6 });
        const dips = Math.atan2((s.y ?? 0) + HEAD.y - y, Math.hypot(x - s.x, z - s.z));
        const k = Math.max(mine === sees ? us : 0, notices(NOTICES.folk[i]));
        // (Whoever sits with their back to us turns round by the side they sit on: next to each other no two look into each other's face.)
        const round = near(facing([s.x, s.z], [0, 15]) - turn);
        const by = clamp(i < HALL_FROM || Math.sign(round) === (s.by ?? Math.sign(round)) ? round : round + 2 * Math.PI * s.by, -2.6, 2.6);
        // Who has something in their hands turns only their head; anyone else lets go of what they were at.
        const [body, head] = has ? [0, clamp(by, -1.3, 1.3)] : [by * 0.62, by * 0.38];
        const free = (hand, side) => (hand && !has && k > 0 ? hand.map((v, j) => mix(v, [side * 0.4, 0.55, 0.12][j], k)) : hand || undefined);
        folk.put(i, {
          size: SMALL, ...s, turn: turn + body * k, l: free(l, -1), r: free(r, 1),
          look: mix(near(facing([s.x, s.z], [x, z]) - turn) + gx + (s.look ?? 0), head, k), down: mix(clamp(dips * 1.5, -0.6, 0.9) + gy, 0.1 + 0.5 * nods, k),
        }, clock);
      };
      const small = (s) => ({ ...s, tall: 1 });
      // Two over a tablet: the one holds it, the other points at something on it.
      PAIR.forEach((p, i) => {
        const s = { x: p.x, z: p.z, turn: i ? -1.95 : 1.95, lean: 0.5 + 0.25 * turned * (i ? 1 : 0.6) };
        const side = i ? 1 : -1;
        const points = i ? Math.max(span(now, 0.3, 0.9, 2.0, 2.6), does('turns', 1.6, 2.1, 3.0, 3.5), does('creeps', 0.6, 1.2, 2.4, 3.0)) : 0;
        const on = grasp(small(s), a.set(0.5, 0.25, 0.25).applyMatrix4(tablet.matrix).toArray());
        const near_ = grasp(small(s), at(tablet, side));
        const far_ = grasp(small(s), a.set(side * 0.7, -1.12, 0.05).applyMatrix4(tablet.matrix).toArray());
        puts(i, s, [TABLET.x, TABLET.y, TABLET.z], {
          mine: i ? 0 : -1, sways: 0.06, bears: !i,
          l: i ? hold([-0.4, 0.55, 0.12], []) : near_, r: i ? hold([0.4, 0.55, 0.12], [[points, on]]) : far_,
        });
      });
      // One behind a desk, and nearer, and nearer.
      const creeps = does('creeps', 0.4, 2.6, T - 1.4, T - 0.8);
      const types = Math.max(0, Math.sin(clock * 0.5)) * (1 - creeps);
      const sits = { x: ALONE.x + 0.12 * creeps, y: ALONE.y, z: ALONE.z - 0.14 * creeps, lean: 0.2 + 1.0 * creeps };
      sits.turn = facing([sits.x, sits.z], [PC.x - 0.1, PC.z]);
      const keys = (x) => grasp(sits, [PC.x - 0.28 + x, 0.67 + 0.02 * Math.sin(clock * 5 + x * 20) * types, PC.z + 0.4]);
      puts(2, sits, [PC.x, PC.y - 0.1, PC.z], { mine: 1, l: keys(-0.18), r: keys(0.18) });
      // And one with a phone.
      const walker = { x: WALKER.x, z: WALKER.z, turn: Math.atan2(...HOLDS), lean: 0.2 - 0.5 * far + 0.15 * close };
      puts(3, walker, [phone.position.x, phone.position.y, phone.position.z], { mine: 3, bears: true, l: grasp(walker, at(phone, 1, -0.3)), r: grasp(walker, a.set(0.5, -1.15, 0.05).applyMatrix4(phone.matrix).toArray()) });
      // Whoever teaches them looks along, and points at it.
      const coach = { x: COACH.x, z: COACH.z, lean: 0.2 + 0.25 * far };
      coach.turn = facing([coach.x, coach.z], [PHONE.x, PHONE.z]) - 0.1;
      const shown = Math.max(span(now, 1.0, 1.6, 2.8, 3.4), does('squints', 0.9, 1.4, T - 2.2, T - 1.6), does('turns', 1.0, 1.6, 3.2, 3.8));
      puts(4, coach, [phone.position.x, phone.position.y, phone.position.z], {
        sways: 0.06, l: hold([-0.4, 0.55, 0.12], [[shown, grasp(coach, a.set(-1.1, 0.4 + 0.25 * Math.sin(clock * 2.1), 0.5).applyMatrix4(phone.matrix).toArray())]]),
      });
      // The hall: it watches; one has a question, and those beside them look round.
      const asker = act.is === 'asks' ? Math.floor(act.r(2) * 11.99) : -1;
      const asks = does('asks', 0.3, 0.8, T - 2.4, T - 1.8);
      SEATS.forEach((seat, n) => {
        const beside = Math.abs(n - asker) === 1 && n >> 2 === asker >> 2;
        const up = n === asker ? asks : 0;
        puts(HALL_FROM + n, { x: seat.x, y: seat.y + 0.06 * up, z: seat.z, by: n % 4 < 2 ? -1 : 1, size: 0.74, look: beside ? Math.sign(asker - n) * -0.8 * asks : 0, lean: 0.05 }, [HALL.x, HALL.y - 0.4, HALL.z], { sways: 0.14, r: up ? hold([0.4, 0.55, 0.12], [[up, [0.44, 1.5 + 0.03 * Math.sin(act.k * 6), 0.1]]]) : null });
      });
      folk.done();
      folk.visible = out < 0.99;

      // ── and who tells ──
      if (!left && !again) who.take(group, clock);
      else if (!left && e > MEETS) who.take(group, clock, 0.01);
      if (who.holds(group)) {
        const s = { ...TELLS, y: 0, turn: 0.95, roll: 0, lean: 0.06, tall: 1, look: 0, down: 0 };
        const greets = Math.max(sees === 2 ? us : 0, notices(NOTICES.tells, 0.55));
        const spot = [HALL.x - 0.95, HALL.y - 0.45, HALL.z + 0.2];
        const shows = Math.max(span(now, -0.3, 0.3, 1.6, 2.3), seg(life, 0, 0.9, ease.sine) * (0.5 + 0.5 * Math.tanh(4 * Math.sin(life * 0.55)))) * (1 - Math.max(asks, greets));
        const answers = does('asks', T - 2.3, T - 1.7, T - 0.8, T - 0.2);
        s.turn += 0.75 * shows;
        const to = asker < 0 ? [HALL.x, 0.9, 0.6] : [SEATS[asker].x, 1.2 + SEATS[asker].y, SEATS[asker].z];
        const looks = (p) => clamp(near(facing([s.x, s.z], [p[0], p[2]]) - s.turn), -1.2, 1.2);
        s.look = mix(mix(looks(to), looks(spot), 0.7 * shows), looks([0, 0, 15]), greets);
        s.down = mix(0.12, -0.25, shows) + 0.5 * (sees === 2 ? nods : 0) + 0.35 * Math.max(0, Math.sin(act.k * 5)) * answers;
        const hands = { lx: -0.4, ly: 0.55, lz: 0.12, rx: 0.4, ry: 0.55, rz: 0.12 };
        const [px, py, pz] = grasp(s, spot);
        const reach_ = Math.min(1, 1.15 / Math.hypot(px, py - 0.9, pz)); // as far as an arm goes
        const free = hold([-0.4, 0.55, 0.12], [[shows, [px * reach_, 0.9 + (py - 0.9) * reach_, pz * reach_]]]);
        [hands.lx, hands.ly, hands.lz] = free;
        const talks = 1 - Math.max(asks, 0);
        [hands.rx, hands.ry, hands.rz] = hold([0.4, 0.55, 0.12], [[aside * talks * (0.4 + 0.4 * Math.sin(clock * 0.9)), [0.44, 0.95 + 0.06 * Math.sin(clock * 2.2), 0.4]], [greets, [0.46, 1.2, 0.3]]]);
        s.x += there;
        if (bears) {
          const has = seg(t, WAITS - 0.45, WAITS - 0.15) * (1 - seg(t, HANGS[1], HANGS[1] + 0.3));
          const g = grips(bears, screen, 0.25 * hung);
          for (const q in hands) hands[q] = mix(mix(q === 'lx' ? -0.4 : q === 'rx' ? 0.4 : q[1] === 'y' ? 0.55 : 0.12, hands[q], aside), g[q], has);
          for (const q of ['x', 'y', 'z', 'turn', 'lean', 'roll', 'tall']) s[q] = mix(bears[q], q === 'turn' ? bears.turn + near(s.turn - bears.turn) : s[q], aside);
          s.y += 0.07 * Math.abs(Math.sin(Math.PI * 2 * aside));
          for (const q of ['look', 'down']) s[q] *= aside;
          s.down -= 0.35 * hung * (1 - aside);
        }
        who.put({ ...s, ...hands, size: 1, bubble: 0, cam: 0, mask: 0 }, clock);
      }


      // (Whoever holds the camera: operator.js.)
      const wide = again ? 1 : seg(t, WAITS + 1.2, WAITS + ARRIVES + 0.2, ease.sine); // four take more room than one
      Object.assign(cam, { x: 0, y: mix(2.5, 3.7, wide), z: mix(12.4, 14.6, wide), ty: mix(1.5, 1.6, wide) });
    },
  };
}
