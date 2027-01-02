/**
 * fork-acts.js — what goes on in the nine little rooms of the fork: each question once, as small as it can be told.
 *
 *   const plays = act(inside, W)
 *   plays(clock, h, k)    `h`: how far somebody looks in there (0..1); `k`: for how many seconds
 *
 * Two things each: what they do when nobody looks (hardly anything, and never on the beat), and the piece
 * they have for whoever does. About 3 wide and 2 high; the floor at 0, whoever looks is at +z.
 */
import { TONES } from '../wall.js';
import * as THREE from 'three';
import { INK, ROLE, HAIR, ball, breath, clamp, clay, ease, glow, grow, infant, mesh, mix, person, pill, query, rim, rnd, seg, slab, span } from '../kit.js';
import { grasp, hold, wide } from '../acting.js';
import { life } from '../life.js';
import { improv, settles, whole } from '../improv.js';
import { headset, worn } from '../thinker.js';
import { briefcase, counsel } from '../lawyer.js';
import { makeCalendar } from '../calendar.js';
import { makeCot } from '../cot.js';
import { tick } from '../blind.js';
import { develops } from '../footage.js';
import { PALE } from '../palette.js';
import { water } from './changed-bits.js';

const [LH, RH] = [[-0.4, 0.55, 0.12], [0.4, 0.55, 0.12]];
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
/** Puts someone there, with their own small life (`seed`) on top; hands: [k, where in the room], in turn. */
function stands(p, clock, seed, { x, y = 0, z, turn = 0, look = 0, down = 0, lean = 0, roll = 0, tall = 1, l = [], r = [], free = 1, size = 1 }) {
  const own = life(clock, seed, { pause: [2, 6] });
  const is = { x, y, z, turn, lean: lean + own.lean * free, roll: roll + own.roll * free, tall: tall * (1 + (own.tall - 1) * free) };
  p.position.set(x, y, z);
  p.rotation.y = turn;
  p.rotation.z = is.roll;
  p.scale.set(size * wide(is.tall), size * is.tall, size * wide(is.tall));
  p.look(look + own.look * free, down + own.down * free).lean(is.lean);
  const busy = (row) => 1 - Math.max(0, ...row.map(([k]) => k));
  const to = (row) => row.map(([k, where]) => [k, grasp(is, where, size)]);
  p.hands(hold(hold(LH, own.l.map(([k, v]) => [k * free * busy(l), v])), to(l)), hold(hold(RH, own.r.map(([k, v]) => [k * free * busy(r), v])), to(r)));
  return p.bob(clock, seed);
}
/** Something comes up with a little too much of it. */
const pops = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : ease.out(k) + 0.35 * Math.sin(Math.PI * k) * (1 - k));
/** What a camera sees: from `a` to `b`, `r` wide there. `.on(k)`. */
function sight(a, b, r, tone = '#9fb2ff') {
  const [from, to] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
  const long = from.distanceTo(to);
  const stuff = new THREE.MeshBasicMaterial({ color: tone, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide });
  const o = new THREE.Mesh(new THREE.ConeGeometry(r, long, 32, 1, true).translate(0, -long / 2, 0), stuff);
  o.position.copy(from);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), to.sub(from).normalize());
  o.renderOrder = 30;
  o.on = (k) => {
    o.visible = k > 0.01;
    stuff.opacity = 0.3 * clamp(k);
    o.scale.set(Math.max(clamp(k * 1.4), 0.01), Math.max(ease.out(clamp(k)), 0.01), Math.max(clamp(k * 1.4), 0.01));
  };
  return o;
}
/** A screen with a pair of hands and a child on it, in the colours of what is on film (palette.js), as small as that: its middle at 0. */
function panel(w, h) {
  const g = new THREE.Group();
  const back = slab(w, h, 0.09, clay('#ffffff'), { r: 0.1 });
  const lit = slab(w - 0.12, h - 0.12, 0.03, glow(PALE.wall, 0.25), { r: 0.06 });
  lit.position.z = 0.045;
  const s = Math.min(w, h);
  const child = pill(0.12 * s, 0.26 * s, clay(PALE.towel));
  child.rotation.z = Math.PI / 2 - 0.12;
  child.scale.z = 0.3;
  const head = ball(0.13 * s, clay(PALE.baby));
  head.scale.z = 0.3;
  // Two arms, in from below. (Two round hands over a child were a face, and a frog's at that.)
  const hands = [-1, 1].map((side) => { const o = pill(0.065 * s, 0.34 * s, clay(PALE.gloves)); o.scale.z = 0.35; o.rotation.z = side * -0.75; return o; });
  at(child, 0.08 * s, 0.1 * s, 0.065);
  at(head, -0.23 * s, 0.13 * s, 0.065);
  g.add(back, lit, child, head, ...hands);
  develops(g, Object.fromEntries(['wall', 'towel', 'baby', 'gloves'].map((name) => [PALE[name], name])))(true);
  g.plays = (clock) => hands.forEach((o, i) => at(o, (i ? 0.34 : -0.26) * s + 0.04 * s * Math.sin(clock * 1.7 + i * 2), (-0.2 + 0.03 * Math.sin(clock * 2.3 + i)) * s, 0.09));
  g.plays(0);
  return g;
}

/** What is recorded: the hands, from the forehead. And who looks sees two more come down from the ceiling. */
function recorded(room) {
  const [him, nurse] = [person({ tone: ROLE.doctor }), person({ tone: ROLE.nurse })];
  const cam = worn(him);
  const child = at(infant({ size: 0.95 }), 0.42, 0.6, 0.12);
  const top = at(slab(1.55, 0.12, 0.62, clay('#ffffff'), { r: 0.05 }), 0.4, 0.53, 0.12);
  const leg = at(slab(0.5, 0.46, 0.3, clay(INK.sky), { r: 0.08 }), 0.4, 0.24, 0.1);
  const own = sight([-0.56, 0.98, 0.16], [0.28, 0.66, 0.16], 0.36);
  const more = [-1, 1].map((side) => {
    const g = new THREE.Group();
    const rod = at(pill(0.03, 1.3, clay(INK.sky)), 0, 0.7, 0); // (through the ceiling: cut off there, fork.js)
    const it = slab(0.24, 0.17, 0.2, clay('#5068d8'), { r: 0.05 });
    it.rotation.set(0.6, -side * 0.5, 0);
    const eye = at(ball(0.055, glow(INK.mint, 0.7)), -side * 0.08, -0.05, 0.1);
    g.add(rod, it, eye);
    const sees = sight([0.42 + side * 0.6, 1.55, 0.2], side < 0 ? [0.3, 0.62, 0.14] : [0.75, 0.6, 0.14], side < 0 ? 0.42 : 0.8, side < 0 ? '#8fdcd6' : '#b9c6ff');
    room.add(g, sees);
    return { g, side, sees };
  });
  room.add(him, nurse, child, top, leg, own);
  return (clock, h, k) => {
    child.breathe(breath(clock, 3.2));
    const [a, b] = settles(clock, { seed: 4, every: [1.2, 3], takes: 0.7, many: 2 });
    stands(him, clock, 11, { x: -1.02, z: 0.05, turn: 1.3, down: 0.55, look: 0.08 * a, lean: 0.3, free: 0.25, l: [[1, [0.24 + 0.07 * a, 0.9, -0.12]]], r: [[1, [0.16 + 0.06 * b, 0.88, 0.36]]] });
    cam.lit(1);
    stands(nurse, clock, 12, { x: 1.52, z: -0.2, turn: -1.15, down: 0.3 - 0.5 * h * span(k, 0.9, 1.3, 2.2, 2.7) });
    own.on(0.75 + 0.25 * h);
    more.forEach(({ g, side, sees }, i) => {
      const down = h * pops(clamp((k - 0.15 - i * 0.5) / 0.55));
      at(g, 0.42 + side * 0.68, 2.4 - 0.78 * down, 0.12);
      g.visible = down > 0.01;
      sees.on(h * seg(k, 0.65 + i * 0.5, 1.15 + i * 0.5));
    });
  };
}
/** The first look: by themselves, behind a desk. And there comes somebody who wants to see it as well. */
function firstlook(room) {
  const [him, other] = [person({ tone: ROLE.doctor }), person({ tone: ROLE.other })];
  const desk = at(slab(1.25, 0.1, 0.62, clay('#ffffff'), { r: 0.04 }), 0.82, 0.5, 0);
  const leg = at(slab(0.12, 0.48, 0.45, clay('#aab9f3'), { r: 0.05 }), 1.2, 0.24, 0);
  const screen = at(panel(0.95, 0.72), 0.95, 1.05, -0.18);
  const foot = at(pill(0.04, 0.2, clay(INK.sky)), 0.95, 0.64, -0.2);
  screen.rotation.y = -0.62;
  room.add(him, other, desk, leg, screen, foot);
  return (clock, h, k) => {
    screen.plays(clock);
    const [near] = settles(clock, { seed: 8, every: [2, 5], takes: 1.1 });
    const sees = h * seg(k, 0.9, 1.25); // that there is somebody
    const lets = h * seg(k, 1.7, 2.3); // and makes room
    stands(him, clock, 21, { x: -0.12 + 0.06 * near, z: 0.1 - 0.42 * lets, turn: 1.15 - 0.1 * lets, look: -1.5 * sees * (1 - lets), down: 0.12, lean: 0.22 + 0.2 * near, free: 1 - sees });
    const comes = h * seg(k, 0.1, 1.0, ease.sine);
    const looks = span(k, 0.95, 1.2, 1.6, 1.9);
    stands(other, clock, 22, { x: mix(-2.35, -1.1 + 0.2 * lets, comes), z: 0.24, turn: 1.35, look: 0.15, lean: 0.35 * comes, tall: 1 + 0.12 * h * looks, roll: 0.05 * Math.sin(k * 9) * span(k, 0.05, 0.2, 0.9, 1.05), free: 1 - h });
    other.visible = comes > 0.01;
  };
}
/** The room: three before a screen. And there is always room for two more. */
function theRoom(room) {
  const screen = at(panel(1.75, 1.0), 0, 1.38, -0.5);
  const all = [ROLE.nurse, ROLE.doctor, ROLE.guide, ROLE.other, '#a5b4f5'].map((tone) => person({ tone }));
  room.add(screen, ...all);
  const X = [-0.62, 0, 0.62, -1.24, 1.24]; // (every other one a little nearer: side by side their heads do not fit)
  return (clock, h, k) => {
    screen.plays(clock);
    all.forEach((p, i) => {
      const late = i > 2;
      const comes = late ? h * seg(k, 0.1 + 0.35 * (i - 3), 1.05 + 0.35 * (i - 3), ease.sine) : 1;
      const side = Math.sign(X[i]);
      // Who sits there makes some room, with a small hop.
      const moves = late ? 0 : h * span(k, 0.55, 0.75, 0.8, 1.05);
      const hi = i < 3 ? h * span(k, 0.6 + 0.35 * (i === 2), 0.9 + 0.35 * (i === 2), 1.7, 2.1) : 0;
      stands(p, clock, 31 + i, { x: X[i] * (1 + 0.06 * h) + (late ? side * 1.0 * (1 - comes) : 0), y: 0.07 * moves, z: i === 0 || i === 2 ? 0.2 : 0.42, turn: Math.PI + 0.12 * X[i] + (late ? side * 1.2 * (1 - seg(comes, 0.75, 1)) : 0), look: hi * (i === 0 ? 1.1 : i === 2 ? -1.1 : 0), down: -0.15, size: 0.74 });
      p.visible = comes > 0.01;
    });
  };
}
/** A sheet on a board, as the lead doctor has it with them; `.yes(k)`. */
function clipboard() {
  const g = new THREE.Group();
  const board = slab(0.36, 0.46, 0.035, clay('#7f93c9'), { r: 0.05 });
  const sheet = at(slab(0.29, 0.37, 0.02, clay('#ffffff'), { r: 0.03 }), 0, -0.02, 0.022);
  const clip = at(slab(0.15, 0.06, 0.04, clay(INK.sky), { r: 0.02 }), 0, 0.2, 0.03);
  g.add(board, sheet, clip);
  return g;
}
/** Your team: is it all right with you? A moment's thought. And yes. Behind them, with his case at his feet and his hands folded, sits the lawyer of slide 3: here he is in his place, and is quiet. */
function staff(room) {
  const [him, nurse] = [person({ tone: ROLE.doctor }), person({ tone: ROLE.nurse })];
  const board = clipboard();
  const yes = new THREE.Group();
  const round = ball(0.3, clay('#ffffff'));
  round.scale.z = 0.35;
  const mark = tick(clay('#2f9e94'), 0.95);
  mark.position.set(0.02, 0, 0.13);
  yes.add(round, mark);
  const [he, box] = [counsel(), briefcase()];
  const stool = at(slab(0.62, 0.3, 0.46, clay('#c3cfe6'), { r: 0.06 }), 1.22, 0.15, -0.44);
  box.scale.setScalar(0.72);
  room.add(him, nurse, board, yes, he, box, stool);
  return (clock, h, k) => {
    const asks = 0.5 + 0.5 * h;
    const thinks = h * span(k, 0.35, 0.7, 1.3, 1.6);
    const nods = h * span(k, 1.55, 1.7, 2.3, 2.5) * (0.5 + 0.5 * Math.sin(k * 9.5));
    const hand = [-0.5, 0.72 + 0.05 * h, 0.3];
    at(board, ...hand);
    board.rotation.set(-0.35, 1.0 - 0.75 * h, 0);
    stands(him, clock, 41, { x: -1.18, z: 0, turn: 1.0, down: 0.25 * (1 - h), lean: 0.12 * asks, free: 0.5, l: [[1, [-0.66, 0.68, 0.28]]], r: [[1, [-0.32, 0.66, 0.24]]] });
    stands(nurse, clock, 42, { x: 0.22, z: 0.12, turn: -0.95, down: 0.3 - 0.75 * thinks + 0.55 * nods, look: 0.35 * thinks, roll: 0.05 * thinks, free: 1 - h, r: [[h * seg(k, 0.4, 0.7) * (1 - seg(k, 1.4, 1.7)), [-0.08, 0.62, 0.52]]] });
    const [sits, on] = [{ x: 1.22, y: 0.28, z: -0.38, turn: -0.22 }, [1.08, 0, -0.02]];
    stands(he, clock, 43, { ...sits, down: 0.12 * (1 - h), look: h * (-0.15 * thinks - 0.45 * (1 - thinks)), free: 0.4, size: 0.8, l: [[1, [1.05, 0.62, -0.08]]], r: [[1, [1.21, 0.62, -0.06]]] });
    at(box, ...on).rotation.y = -0.22;
    grow(yes, h * pops(clamp((k - 1.75) / 0.5)));
    at(yes, -0.4, 1.52 + 0.03 * Math.sin(clock * 2), 0.25);
  };
}
/** The family: one on either side of a cot. And a question over their heads. (Behind it, the child was before a face.) */
function family(room) {
  const [one, two] = [person({ tone: ROLE.family, hair: HAIR.dark, bun: true }), person({ tone: '#c9d6f2', hair: HAIR.fair })];
  const cot = at(makeCot({ seed: 9 }), 0.02, 0, 0.12);
  const asks = query(INK.indigo);
  room.add(one, two, cot, asks);
  return (clock, h, k) => {
    cot.sleeps(clock);
    const up = h * seg(k, 0.25, 0.6);
    const after = h * seg(k, 0.5, 0.85);
    const each = h * span(k, 1.5, 1.8, 2.8, 3.2);
    stands(one, clock, 51, { x: -1.0, z: 0, turn: 1.1 - 0.75 * up, look: 0.6 * each, down: 0.55 * (1 - up), lean: 0.2 * (1 - up), free: 0.5, l: [[1 - up, [-0.54, 0.68, 0.32]]] });
    stands(two, clock, 52, { x: 1.04, z: -0.04, turn: -1.05 + 0.75 * after, look: -0.6 * each, down: 0.6 * (1 - after), lean: 0.2 * (1 - after), free: 0.5, r: [[1 - after, [0.58, 0.68, 0.3]]] });
    grow(asks, h * pops(clamp((k - 0.55) / 0.5)), 1.05);
    at(asks, 0.02, 1.52 + 0.03 * Math.sin(clock * 1.9), 0.15);
    asks.rotation.z = 0.12 * Math.sin(clock * 1.4);
  };
}
/** Keeping it: a day goes by. And who looks sees weeks of them. */
function kept(room) {
  const heads = Array.from({ length: 62 }, (_, i) => String((i % 31) + 1));
  const days = at(makeCalendar({ heads, y: 1.2 }), 0.62, 0, -0.1);
  days.scale.setScalar(0.95);
  const one = person({ tone: ROLE.nurse });
  room.add(days, one);
  let [day, last] = [0, 0];
  const off = []; // when each of them was torn off
  return (clock, h, k) => {
    const step = clamp(clock - last, 0, 0.1);
    last = clock;
    const flies = h * span(k, 0.2, 1, 3.4, 4.6);
    // One at a time, now and then, unless somebody looks; and whatever is begun is torn off.
    const begun = day % 1 > 0.001;
    const was = Math.floor(day);
    if (flies > 0.05) day += step * Math.max(9 * flies, 2);
    else if (begun) day = Math.min(day + step / 0.52, was + 1);
    else if (clock % 5.2 < 0.1) day += step / 0.52;
    for (let n = was; n < Math.floor(day); n++) off[n] = clock;
    if (day > 58) {
      day -= 31;
      off.splice(0, 31);
    }
    days.day(day, { since: (n) => clock - (off[n] ?? -9) });
    const ducks = h * seg(k, 0.4, 0.9);
    stands(one, clock, 61, { x: -0.85, z: 0.1, turn: 1.05 - 0.15 * ducks, down: -0.1 - 0.1 * ducks, look: 0.12 * Math.sin(k * 5) * flies, lean: -0.3 * ducks, tall: 1 - 0.06 * ducks, free: 1 - h, l: [[ducks, [-0.45, 0.5, -0.32]]], r: [[ducks, [-0.72, 0.5, 0.6]]] });
  };
}
/** The family sees it: it is on over there. And then it is turned round to them. */
function shown(room) {
  const [one, two, him] = [person({ tone: ROLE.family, hair: HAIR.dark, bun: true }), person({ tone: '#c9d6f2', hair: HAIR.fair }), person({ tone: ROLE.doctor })];
  // Low: who turns it round looks over it.
  const screen = panel(0.86, 0.62);
  const stem = at(pill(0.04, 0.3, clay(INK.sky)), 0.52, 0.22, 0.1);
  const foot = at(mesh(new THREE.CylinderGeometry(0.2, 0.23, 0.06, 28), clay(INK.sky)), 0.52, 0.03, 0.1);
  room.add(one, two, him, screen, stem, foot);
  return (clock, h, k) => {
    const turns = h * seg(k, 0.25, 1.1);
    const turn = mix(1.55, -0.62, turns);
    at(screen, 0.52, 0.66, 0.1);
    screen.rotation.y = turn;
    screen.plays(clock);
    const edge = (side, y) => [0.52 + side * 0.45 * Math.cos(turn), y, 0.1 - side * 0.45 * Math.sin(turn)];
    const leans = h * seg(k, 1.0, 1.6);
    stands(him, clock, 73, { x: 1.05, z: -0.42, turn: -0.75 + 0.1 * turns, look: -0.25 * turns, down: 0.15 * (1 - turns), free: 0.4, r: [[h * span(k, 0.05, 0.25, 1.2, 1.5), edge(1, 0.72)]] });
    stands(one, clock, 71, { x: -1.12, z: 0.2, turn: 1.2, look: -0.1, down: 0.1, lean: 0.35 * leans, tall: 1 + 0.03 * leans });
    stands(two, clock, 72, { x: -0.38, z: -0.32, turn: 1.05, lean: 0.25 * leans, free: 1 - leans, l: [[leans, [-0.86, 0.62, -0.1]]] });
  };
}
/**
 * What changed: the gloves lie beside the water, and get wet. A colleague has seen it, and puts them where it is dry. It is
 * what its page tells, and Leiden's own room (changed.js). (Until 2026-12-30 they lay on a shelf, just too high to reach. Somebody who
 * saw the film without its words: "a green room with an empty table and a small object on the wall means nothing to me".)
 */
const WET = [0.52, 0.6, 0.24];
const DRY = [1.02, 0.6, 0.24];
function changed(room) {
  const [one, other] = [person({ tone: ROLE.doctor }), person({ tone: ROLE.nurse })];
  const basin = at(water(), -0.08, 0, 0.24);
  const top = at(slab(1.02, 0.07, 0.46, clay('#ffffff'), { r: 0.03 }), 0.8, 0.43, 0.22);
  const legs = [0.42, 1.18].map((x) => at(pill(0.03, 0.34, clay(INK.sky)), x, 0.2, 0.22));
  const box = new THREE.Group();
  // One sticks out of it: a glove at that size is five fingers and a colour.
  const glove = new THREE.Group();
  const rubber = clay('#ffffff');
  glove.add(at(slab(0.2, 0.17, 0.08, rubber, { r: 0.06 }), 0, 0.17, 0));
  [-0.075, -0.025, 0.025, 0.075].forEach((x, i) => { const o = at(pill(0.027, 0.11 + 0.03 * (i % 3 > 0), rubber), x * 1.15, 0.31 + 0.012 * (i % 3 > 0), 0); o.rotation.z = -x * 2.4; glove.add(o); });
  const thumb = at(pill(0.029, 0.09, rubber), 0.13, 0.19, 0);
  thumb.rotation.z = -0.8;
  glove.add(thumb);
  box.add(slab(0.42, 0.26, 0.28, clay(INK.teal), { r: 0.05 }), glove);
  const drops = [...Array(9)].map((_, i) => ball(0.045 - 0.018 * rnd(i), clay(INK.iris)));
  room.add(one, other, basin, top, ...legs, box, ...drops);
  const shakes = improv({ shakes: [2.4, 2.4] }, { seed: 83, pause: [1.6, 4] });
  return (clock, h, k) => {
    // Shakes them, now and then; and who looks sees it at once, and once more when the box is gone.
    const it = shakes(clock);
    const since = h > 0.5 ? (k < 2.6 ? k - 0.25 : k - 3.1) : it.is ? it.k - 0.4 : -1;
    const up = span(since, -0.3, -0.05, 0.12, 0.45);
    const comes = h * seg(k, 0.5, 1.25, ease.sine);
    const takes = h * span(k, 1.2, 1.5, 2.3, 2.6);
    const brings = h * seg(k, 1.5, 2.3, ease.io);
    const where = WET.map((v, n) => mix(v, DRY[n], brings) + (n === 1 ? 0.05 * Math.sin(Math.PI * brings) : 0));
    at(box, ...where);
    glove.rotation.z = 0.1 * Math.sin(clock * 9) * span(since, 0.25, 0.4, 0.5, 1.2) * (1 - brings);
    drops.forEach((d, i) => {
      const g = clamp((since - 0.12 * rnd(i + 20)) / (0.45 + 0.15 * rnd(i + 30)));
      const to = [WET[0] - 0.17 + 0.34 * rnd(i + 3), mix(0.73, 0.47, brings), 0.3 + 0.1 * rnd(i + 5)];
      d.visible = since > 0 && g > 0;
      at(d, mix(-0.05, to[0], g), mix(0.86, to[1], g) + 0.34 * Math.sin(Math.PI * g) * (0.7 + 0.5 * rnd(i + 9)), mix(0.35, to[2], g));
      const flat = g >= 1 ? 1 : 0;
      d.scale.set(1 + 0.4 * flat, 1 - 0.5 * flat, 1).multiplyScalar(1 - seg(since, 1.2 + 0.06 * i, 1.6 + 0.06 * i));
    });
    const rub = [0.035 * Math.sin(clock * 7), 0.025 * Math.cos(clock * 7)];
    const jerk = 0.07 * up * Math.sin(clock * 26);
    const sees = h * seg(k, 0.6, 0.9);
    stands(one, clock, 81, { x: -0.88, z: -0.1, turn: 0.95, down: 0.35 * (1 - sees), look: -0.1 * sees, lean: 0.14 - 0.1 * up, tall: 1 + 0.04 * up, size: 0.94, free: 0.3, l: [[1, [-0.04 + rub[0], 0.76 + rub[1] + 0.16 * up + jerk, 0.12]]], r: [[1, [-0.2 - rub[0], 0.76 - rub[1] + 0.16 * up - jerk, 0.36]]] });
    const side = (n) => [where[0] + n * 0.22, where[1] - 0.02, where[2] + 0.06];
    stands(other, clock, 82, { x: mix(2.1, 0.64, comes), z: -0.34, turn: mix(-1.3, 0.1, seg(comes, 0.8, 1)) + 0.3 * brings, look: 0.25 * brings - 0.7 * h * span(k, 2.9, 3.2, 4.2, 4.6), down: 0.32 * takes, lean: 0.15 * takes, size: 0.94, free: 1 - h, l: [[takes, side(-1)]], r: [[takes, side(1)]] });
    other.visible = comes > 0.01;
  };
}
/** And yours: somebody has a camera left. It is for you. */
function yours(room) {
  const [pale, a, b] = [person({ tone: INK.porcelain }), person({ tone: ROLE.doctor }), person({ tone: ROLE.nurse })];
  const cam = new THREE.Group();
  const it = headset();
  it.position.set(0, -0.24, -0.45); // (it sits on a forehead: now its own middle is in the middle)
  cam.add(it);
  room.add(pale, a, b, cam);
  return (clock, h, k) => {
    const gives = h * seg(k, 0.1, 0.7, ease.out);
    const again = h * span(k, 1.3, 1.55, 1.6, 1.95) + h * span(k, 3.0, 3.25, 3.3, 3.65);
    const [turns] = settles(clock, { seed: 14, every: [2, 5], takes: 0.7 });
    // (Beside the head: before it, it was an eye.)
    const where = [0.02 + 0.6 * gives, 0.62 + 0.16 * gives + 0.07 * again, 0.52 + 0.2 * gives + 0.12 * again];
    at(cam, ...where);
    cam.rotation.set(-0.15 + 0.1 * gives, 0.35 * turns * (1 - gives), 0.05 * Math.sin(clock * 1.7));
    cam.scale.setScalar(1.15 + 0.4 * gives);
    it.lit(0.4 + 0.6 * gives * (0.6 + 0.4 * Math.sin(clock * 4)));
    stands(pale, clock, 91, { x: -0.06, z: -0.14 + 0.1 * gives, roll: -0.05 * gives, down: 0.5 * (1 - gives), look: 0.12 * turns * (1 - gives), lean: 0.1 + 0.2 * gives + 0.1 * again, tall: 1 + 0.05 * again, free: 0.2, l: [[1, [where[0] - 0.2 - 0.04 * gives, where[1] - 0.03, where[2] - 0.02]]], r: [[1, [where[0] + 0.2 + 0.04 * gives, where[1] - 0.03, where[2] - 0.02]]] });
    const sees = h * seg(k, 0.5, 0.9);
    stands(a, clock, 92, { x: -1.28, z: -0.35, turn: 0.75 - 0.65 * sees, down: 0.15 * (1 - sees), free: 1 - 0.7 * h, r: [[h * span(k, 1.0, 1.35, 2.4, 2.8), [-0.82 + 0.1 * Math.sin(k * 8), 1.12, -0.1]]] });
    stands(b, clock, 93, { x: 1.28, z: -0.35, turn: -0.75 + 0.65 * sees, down: 0.15 * (1 - sees), free: 1 - 0.7 * h });
  };
}

export const ACTS = [recorded, firstlook, theRoom, staff, family, kept, shown, changed, yours].map((act, n) => [act, TONES[n]]);
