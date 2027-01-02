/**
 * And then they teach it: "Then others want to do it too. Show them how. And
 * it starts again."
 *
 * The owner, 2026-12-22: "There's also a meta joke/lesson in that the doctor
 * eventually has to teach other staff the same procedure, so that's when the
 * whole thing starts again but as a 2D animation on a whiteboard, that's one
 * slide that auto plays and loops (he wipes the board and it starts again)
 * throughout the cycle he's seen pointing, scribbling on notes with a marker,
 * placing post its, answering questions." And: "he somehow figured out how to
 * 2D animate with a marker."
 *
 * On the way: the board has wheels. They push, and cannot see past it; the pale
 * one goes before it, backwards, with an eye over their shoulder. It stops a
 * little later than they do. The class hurries after them, and sits down.
 *
 * So whoever kept it all in their head stands before a class. Two taps with
 * the marker, and the drawing gets up and goes (marker.js). They point along
 * with it, write a note, stick it on, turn round because someone has a
 * question, answer that. Wave back at what waves on the board. And there they
 * are themselves, drawn, before a board on which it starts again. They look at
 * it, and at us.
 * Then they take the cloth, and wipe it all off, with great pleasure, from one
 * end to the other, with a jump at the top of every stroke. Someone in the
 * class was still writing. The pale one, whose idea it was once, stands by
 * and has seen this before: hands before their eyes in good time.
 * Two taps; and it starts again.
 *
 * In between, the three steps as titles (the owner, 2027-01-02: "perfect to add record reflect refine as chapter titles in between the animations. And with him
 * writing them quickly by hand to flex even more animation skill"): the drawing is shoved off the board, and they run along it and write the word, run back with
 * the line under it, and there it is. Then it goes up into its corner, and the drawing goes on where it was. All the rest waits for that long (`told`).
 *
 * This is the one place where a loop is the point. Who asks, who still writes,
 * and how they listen, is another one every time round.
 */
import * as THREE from 'three';
import { gives } from '../notice.js';
import { leads } from '../pointing.js';
import { INK, ROLE, ball, clamp, clay, ease, grow, mix, person, pill, rnd, seg, slab, span, v3 } from '../kit.js';
import { grasp, hold, poses, wide } from '../acting.js';
import { jumps, steps } from '../handheld.js';
import { note } from '../headcam.js';
import { idly, life } from '../life.js';
import { LASTS, SHEET, TITLE, TITLES, looks, marker, pen as writes_ } from '../marker.js';
import { placed } from '../carry.js';
import { MEETS, thinker } from '../thinker.js';

const JOURNEY = 5.0;
const STOPS = 4.2;
const [ENTERS, CLOSE] = [1.15, 2.95]; // they come from behind us, and then they are with us
const FAR = -12.5; // out of every window
/** In the passage: how far they are behind, and the board, which goes on when they stop. */
const convoy = (t) => FAR * (1 - seg(t, ENTERS, CLOSE, ease.io));
const rolls = (t) => convoy(t) + jumps(t, [[0, 0], [STOPS - 0.4, 0.34], [STOPS + 0.05, 0]], { pace: 8, loose: 0.6 });
/** The class: when each of them comes by, the one who sits furthest first. */
const RUNS = [[3.0, 4.75], [2.75, 4.55], [2.45, 4.4]];
/** The board: where the drawing on it begins (its middle, below). */
const B = { x: 0.75, y: 1.13, z: -1.1, w: 5.2, h: 2.72 };
const EDGE = 0.1; // under the drawing
/** Where it stands, and the drawing on it: [x0, y0, x1, y1, z] (../../Rewind.jsx goes on from there). */
export const BOARD = { plate: [B.x - B.w / 2, B.y, B.x + B.w / 2, B.y + B.h, B.z + 0.04], sheet: [B.x - SHEET.w / 2, B.y + EDGE, B.x + SHEET.w / 2, B.y + EDGE + SHEET.h, B.z + 0.042] };
const TAPS = [0.5, 0.78];
const FROM = 0.85; // the second the drawing begins
const END = FROM + LASTS;
const WIPE = [END + 0.85, END + 4.65];
const ROUND = END + 8.0;
const WRITES = TITLES.length * TITLE.lasts; // as long as all of the titles take
/** At second `r` of a round: `s`, the second of all there is but the titles; `title`: { n, q }, second `q` of writing that one; `chapter`: the last that was. */
const told = (r) => {
  let s = r;
  for (let n = 0; n < TITLES.length; n += 1) {
    const at_ = FROM + TITLES[n].at;
    if (s < at_) return { s, title: null, chapter: n - 1 };
    if (s < at_ + TITLE.lasts) return { s: at_, title: { n, q: s - at_ }, chapter: n - 1 };
    s -= TITLE.lasts;
  }
  return { s, title: null, chapter: TITLES.length - 1 };
};
/** Where whoever writes is, over a third of a second or so: a body doesn't go up and down with every letter. */
const follows = (n, q) => [-0.18, -0.09, 0, 0.09, 0.18].reduce(([x, y], d) => { const [a, b] = writes_(n, q + d); return [x + a / 5, y + b / 5]; }, [0, 0]);
export const BEHIND = placed({ x: B.x, y: 2.45, z: B.z - 0.65, s: 0.7 });
const at = (x, y, z = 0.05) => [B.x + x, B.y + EDGE + y, B.z + z];

/** Where the cloth is, from the one side to the other: up, down, up. */
const PASSES = 10;
const cloth = (k) => {
  const f = clamp(k) * PASSES;
  const i = Math.min(Math.floor(f), PASSES - 1);
  const s = ease.sine(f - i);
  const [lo, hi] = [0.2, 2.32];
  return [mix(-1.98, 1.98, (i + s) / PASSES), i % 2 ? mix(hi, lo, s) : mix(lo, hi, s)];
};
const NOTES = [
  { tone: INK.mint, made: FROM + 7.6, on: FROM + 11.3, x: -2.36, y: 1.86, roll: 0.08 },
  { tone: '#c3cdfb', made: FROM + 18.6, on: FROM + 21.0, x: -2.34, y: 1.36, roll: -0.06 },
];

// ── the one who teaches ──
const { out: quick, in: falls, io, sine } = ease;
const HERE = { x: -2.35, z: -0.1 };
const TO = 1.95; // turned to the board; 0 is to the class, and to us
const F = FROM;
const body = poses([
  // Watch this.
  [0, { ...HERE, y: 0, turn: 0.45, lean: 0.05, roll: 0, tall: 1, look: 0, down: 0 }], [0.3, { turn: TO, lean: 0.1, tall: 1.03 }, io],
  [0.9, { turn: TO, lean: 0.1, tall: 1.03 }], [1.3, { lean: -0.2, tall: 1 }, quick], [2.1, { lean: -0.12, turn: TO }], [2.7, { turn: 0.5, lean: 0.05 }, io],
  [F + 3.3, { turn: 0.5 }], [F + 3.7, { turn: 1.5, lean: 0.15 }, io], [F + 4.95, { tall: 1, turn: 1.5 }], [F + 5.1, { tall: 1.12, y: 0.08, lean: 0 }, quick], [F + 5.3, { tall: 0.95, y: 0 }, falls], [F + 5.5, { tall: 1 }],
  // A note. That one is important.
  [F + 7.0, { turn: 1.5, lean: 0.1 }], [F + 7.5, { turn: 0.55, down: 0 }, io], [F + 7.9, { down: 0.55, lean: 0.25 }], [F + 10.2, { down: 0.55, lean: 0.25, turn: 0.55 }], [F + 10.5, { down: 0, lean: -0.15 }, quick],
  [F + 10.9, { turn: 2.75, lean: 0, tall: 0.92 }, io], [F + 11.24, { tall: 1.17, lean: 0.35, y: 0.06 }, quick], [F + 11.7, { tall: 1.12, lean: 0.3, y: 0.06 }], [F + 12.1, { tall: 1, y: 0, lean: 0.05, turn: 1.6 }, io],
  // A question? Yes?
  [F + 13.6, { turn: 1.6, lean: 0.1 }], [F + 14.0, { turn: 0.35, lean: 0.15 }, io], [F + 14.4, { roll: 0 }], [F + 14.7, { roll: 0.13 }], [F + 15.8, { roll: 0.13, down: 0.05 }], [F + 16.05, { roll: 0, tall: 1.06, lean: -0.1, down: -0.1 }, quick], [F + 16.4, { tall: 1, lean: 0.1, down: 0 }],
  [F + 18.0, { turn: 0.35, lean: 0.1 }], [F + 18.4, { turn: 0.55 }], [F + 18.8, { down: 0.55, lean: 0.25 }], [F + 20.1, { down: 0.55, lean: 0.25, turn: 0.55 }], [F + 20.3, { down: 0, lean: 0 }, quick],
  [F + 20.65, { turn: 2.75, tall: 0.95 }, io], [F + 20.95, { tall: 1.08, lean: 0.4 }, quick], [F + 21.25, { tall: 1.05, lean: 0.35, turn: 2.75 }],
  // It waves! They wave back.
  [F + 21.65, { turn: 1.25, lean: 0, tall: 1.04 }, io], [F + 22.9, { tall: 1.04, turn: 1.25 }],
  // And that is …
  [F + 23.7, { turn: 1.3, tall: 1, lean: 0.05 }], [F + 24.0, { lean: 0.1, look: 0 }], [F + 25.0, { turn: 1.3, look: 0, roll: 0, lean: 0.1 }], [F + 25.35, { look: -1.1, lean: -0.05 }, quick], [F + 26.1, { look: -1.1 }], [F + 26.3, { look: 0.1 }, quick], [F + 26.65, { look: 0.1, tall: 1 }], [F + 26.9, { look: -1.1, tall: 1.05, roll: -0.08 }, quick], [END - 0.1, { look: -1.1, tall: 1.05, roll: -0.08, turn: 1.3 }],
  // Right. The cloth.
  [END + 0.3, { look: 0, roll: 0, tall: 0.88, lean: 0.75, turn: 2.6, down: 0.3 }, io], [END + 0.5, { tall: 0.9, lean: 0.7 }], [WIPE[0], { tall: 1, lean: 0.2, down: 0, turn: Math.PI, look: 0 }, io],
  // (Here they wipe: see `wipes`.)
  [WIPE[1], { tall: 1, lean: 0.2, turn: Math.PI, look: 0, down: 0, y: 0 }], [WIPE[1] + 0.35, { turn: 0.15, lean: -0.2, tall: 1.04 }, io], [WIPE[1] + 0.95, { turn: 0.15, lean: -0.15, tall: 1.02 }], [WIPE[1] + 1.2, { turn: -1.4, lean: 0.12, tall: 1 }, io], [ROUND - 1.15, { turn: -1.4 }],
  [ROUND - 0.85, { turn: -3.6, lean: 0.55, tall: 0.93 }, io], [ROUND - 0.6, { lean: 0.5, tall: 0.93, turn: -3.6 }], [ROUND, { turn: 0.45 - Math.PI * 2, lean: 0.05, tall: 1, y: 0, roll: 0, look: 0, down: 0 }, io],
]);
/** 0 for a while, 1 for a while, and gently from the one to the other. */
const nowAndThen = (a) => ease.io(clamp(0.5 + 1.6 * Math.sin(a)));
const near = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// ── the class: we sit behind them ──
const CLASS = [
  { x: -0.55, z: 3.0, tone: ROLE.nurse },
  { x: 0.95, z: 3.35, tone: ROLE.doctor },
  { x: 2.35, z: 2.9, tone: ROLE.guide },
];
/** The pale one: whose idea it was. */
const KNOWS = { x: 3.75, z: -0.1, turn: -0.75 };
const SITS = 0.42; // they sit, and low: nobody is in the way of the board

export default function teach({ scene }) {
  const group = new THREE.Group();
  const who = thinker(scene);
  const film = marker();

  // ── the board ──
  const board = new THREE.Group();
  Object.assign(board, { name: 'board', userData: { wide: B.w } });
  leads(gives(board, 'stands', { foot: -B.y }), 'board', { from: 0 });
  const plate = slab(B.w, B.h, 0.07, clay('#ffffff'), { r: 0.12 });
  const edge = slab(B.w + 0.14, B.h + 0.14, 0.05, clay(INK.sky), { r: 0.17 });
  edge.position.z = -0.03;
  [plate, edge].forEach((o) => (o.position.y = B.h / 2));
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(SHEET.w, SHEET.h), new THREE.MeshBasicMaterial({ map: film.texture, transparent: true, depthWrite: false }));
  sheet.position.set(0, EDGE + SHEET.h / 2, 0.042);
  sheet.renderOrder = 1;
  const ledge = slab(1.5, 0.05, 0.16, clay(INK.sky), { r: 0.02, bevel: 0.01 });
  ledge.position.set(-1.5, 0.0, 0.12);
  const legs = [-1.9, 1.9].flatMap((x) => {
    const leg = pill(0.035, B.y, clay(INK.sky));
    leg.position.set(x, -B.y / 2, -0.05);
    const wheel = ball(0.08, clay(INK.slate));
    wheel.position.set(x, -B.y + 0.08, -0.05);
    return [leg, wheel];
  });
  board.add(edge, plate, sheet, ledge, ...legs);
  board.position.set(B.x, B.y, B.z);
  group.add(board);

  const pen = pill(0.028, 0.2, clay(INK.teal));
  const rag = slab(0.34, 0.24, 0.13, clay(INK.iris), { r: 0.05 });
  const slips = NOTES.map(({ tone }) => note(tone));
  group.add(pen, rag, ...slips);
  const folk = CLASS.map(({ tone }) => person({ tone }));
  const pale = person({ tone: ROLE.other });
  // One of them writes everything down.
  const pad = slab(0.34, 0.44, 0.04, clay('#ffffff'), { r: 0.03 });
  group.add(...folk, pale, pad);

  const [a, b] = [v3(), v3()];
  const LEDGE = [B.x - 1.75, B.y + 0.09, B.z + 0.14];
  const wiped = [];

  return {
    group,
    arrive: STOPS,
    journey: JOURNEY,
    alone: true,
    still: JOURNEY + F + WRITES + 25.8,
    dispose: () => film.dispose(),
    update({ t, entered: e, out, left, clock, hero, cam, away, short }) {
      const again = t - e > 0.5;
      if (left && !again) group.position.x -= short; // left on the way: there it stays, and not where it was going
      const now = again ? e + F + WRITES + 21 : t - JOURNEY;
      const n = Math.floor(Math.max(now, 0) / (ROUND + WRITES)); // the how-manieth time they tell it
      const { s, title, chapter } = told(now - n * (ROUND + WRITES));
      const luck = (j) => rnd(n * 7.7 + j * 3.1 + 1);
      const here = (again ? 1 : 1) * (1 - clamp(out * 1.5));
      const offset = again ? (left ? 0 : away) : rolls(t); // (from the other side the stage has not brought it yet)
      const wheels = again ? 0 : seg(t, ENTERS, ENTERS + 0.3) * (1 - seg(t, STOPS - 0.3, STOPS + 0.2));
      Object.assign(hero, BEHIND, { x: BEHIND.x + offset }); // (the recording is there all the time: behind the board, till they take it to the others)

      // ── the board, and what goes on on it ──
      board.position.x = B.x + offset;
      grow(board, 1 - out);
      board.rotation.z = 0.006 * wheels * Math.sin(t * 17);
      board.position.y = B.y * board.scale.x;
      const wipes = clamp((s - WIPE[0]) / (WIPE[1] - WIPE[0]));
      wiped.length = 0;
      if (wipes > 0) for (let i = 0; i <= wipes * PASSES * 12; i += 1) wiped.push(cloth(i / (PASSES * 12)));
      film.draw(s < F ? -1 : s - F, { wiped, title, chapter, gone: seg(s, WIPE[1] - 0.15, WIPE[1] + 0.05) });

      // ── the one who teaches ──
      const one = { ...HERE, ...body(clamp(s, 0, ROUND)) };
      const [cx, cy] = cloth(wipes);
      const wiping = span(s, WIPE[0] - 0.4, WIPE[0], WIPE[1], WIPE[1] + 0.3);
      const high = clamp((cy - 1.1) / 1.2);
      if (s > WIPE[0] - 0.45) {
        const goes = B.x + cx - 0.45;
        const back = seg(s, WIPE[1] + 0.95, ROUND - 1.0, io);
        one.x = s < WIPE[1] ? mix(HERE.x, goes, seg(s, WIPE[0] - 0.45, WIPE[0] + 0.25)) : mix(B.x + 1.53, HERE.x, back);
        one.z = HERE.z - 0.05 * wiping;
        // With all of them: up on their toes and off the floor, and down on their knees.
        one.tall = mix(one.tall, 0.86 + 0.36 * high, wiping);
        one.y = wiping * 0.5 * clamp((high - 0.55) / 0.45) ** 1.5;
        one.roll = -0.16 * wiping * (Math.floor(wipes * PASSES) % 2 ? -1 : 1) * Math.sin(Math.PI * ((wipes * PASSES) % 1)) ** 2;
        // They walk back; a step is a step.
        one.y += 0.06 * Math.abs(Math.sin(back * Math.PI * 4)) * (back < 1 ? 1 : 0);
        one.roll += 0.05 * Math.sin(back * Math.PI * 4);
      }
      // A title: shoved off, along the board and back, and look.
      const q = title?.q ?? 0;
      const tip = title ? writes_(title.n, q) : null;
      const w = title ? span(q, 0.15, TITLE.from, TITLE.till, TITLE.till + 0.3) : 0; // they write
      const shoves = title ? span(q, 0, 0.1, TITLE.off, TITLE.from + 0.05) : 0;
      const shows = title ? span(q, TITLE.till + 0.05, TITLE.till + 0.35, TITLE.small + 0.1, TITLE.lasts) : 0;
      if (title) {
        const [px, py] = follows(title.n, q);
        const up = clamp((py - 0.7) / 0.9);
        one.x = mix(one.x, B.x + px - 0.42, w);
        one.z = mix(one.z, B.z + 0.62, w);
        one.turn = mix(mix(mix(one.turn, 1.5, shoves), 0.75, shows), Math.PI, w);
        one.tall = mix(mix(one.tall, 1.04, shows), 1 + 0.2 * up, w);
        one.lean = mix(mix(one.lean, -0.1, shows), 0.1, w);
        one.down = mix(one.down, 0, Math.max(w, shows));
        one.look = mix(one.look, 0, w);
        // They run, small quick steps, and go up with what is high.
        one.y = mix(one.y, 0.07 * Math.abs(Math.sin(q * 15)) + 0.5 * clamp(up - 0.25), w);
        one.roll = mix(one.roll, 0.035 * Math.sin(q * 15) + 0.1 * span(q, TITLE.till - 0.5, TITLE.till - 0.35, TITLE.till - 0.15, TITLE.till), w);
      }
      // On their way in: they push, with an eye round the side of it.
      const pushes = again ? 0 : 1 - seg(t, STOPS + 0.05, STOPS + 0.4);
      const walk = again ? { x: 0, y: 0, roll: 0 } : steps(t, ENTERS, STOPS, { every: 0.42 });
      if (again) one.x += offset;
      else {
        const goes = seg(t, STOPS + 0.1, STOPS + 0.75, sine); // and to where they teach
        const peeps = Math.max(span(t, 2.3, 2.55, 2.85, 3.1), span(t, 3.4, 3.6, 3.75, 4.0));
        const halts = span(t, STOPS - 0.4, STOPS - 0.1, STOPS + 0.05, STOPS + 0.4);
        one.x = mix(B.x - B.w / 2 - 0.72, one.x, goes) + convoy(t);
        one.z = mix(B.z + 0.12, one.z, goes) + 0.3 * peeps;
        one.y += Math.max(walk.y, -0.2) * 0.09 * wheels + 0.08 * Math.sin(Math.PI * goes);
        one.roll += walk.roll * 0.04 * wheels;
        one.turn = mix(1.5, one.turn, seg(t, STOPS, STOPS + 0.6, io));
        one.lean = mix(one.lean, 0.62, pushes) - 0.7 * halts;
        one.look = mix(one.look, -0.55 * peeps, pushes);
        one.tall += 0.05 * walk.y * wheels - 0.06 * pushes + 0.05 * peeps;
      }

      const u = clamp(s - F, 0, LASTS);
      const [fx, fy] = tip ?? looks(u);
      const spot = a.set(...at(fx, fy, 0.1));
      spot.x += offset;
      const eyes = near(Math.atan2(spot.x - one.x, spot.z - 0.5 - one.z) - one.turn);
      const watches = span(s, 1.2, 1.6, F + 24.8, F + 25.2) * (1 - span(s, F + 13.7, F + 14.0, F + 16.2, F + 16.5)) * (1 - span(s, F + 7.6, F + 7.8, F + 10.2, F + 10.4)) * (1 - span(s, F + 18.5, F + 18.7, F + 20.0, F + 20.2));
      const tells = span(s, 2.6, 3.0, F + 3.2, F + 3.6); // to the class, with a look at the board now and then
      one.look += clamp(eyes, -1, 1) * (1 - Math.max(w, shoves)) * watches * (1 - tells * (nowAndThen(clock * 0.9)) * 0.9);

      // Hands. The right one has the marker.
      const talk = (i) => [(i ? 1 : -1) * (0.44 + 0.06 * Math.sin(clock * 2.3 + i)), 0.78 + 0.13 * Math.sin(clock * 3.1 + i * 1.9), 0.3 + 0.07 * Math.sin(clock * 2.7 + i)];
      const rest = (i) => [(i ? 1 : -1) * 0.4, 0.56, 0.14];
      const to = ([x, y, z]) => grasp(one, [x + offset, y, z]);
      /** Toward it, as far as an arm goes. */
      const points = () => {
        const [px, py, pz] = grasp(one, [spot.x, spot.y, spot.z]);
        const [dx, dy, dz] = [px - 0.25, py - 0.8, pz];
        const k = Math.min(1, 0.72 / Math.hypot(dx, dy, dz));
        return [0.25 + dx * k, 0.8 + dy * k, dz * k + 0.05];
      };
      const tap = Math.max(...TAPS.map((x) => span(s, x - 0.12, x, x + 0.02, x + 0.14)));
      const pointing = Math.max(span(s, 1.0, 1.4, 2.2, 2.6), span(s, F + 3.6, F + 4.0, F + 6.9, F + 7.3), span(s, F + 11.9, F + 12.3, F + 13.5, F + 13.8), span(s, F + 16.4, F + 16.8, F + 17.9, F + 18.2), span(s, F + 23.7, F + 24.0, F + 26.6, F + 26.9));
      const asked = span(s, F + 14.0, F + 14.3, F + 15.9, F + 16.1);
      const waves = span(s, F + 21.4, F + 21.75, F + 22.7, F + 23.0);
      const shrugs = span(s, F + 26.75, F + 26.95, END - 0.2, END + 0.1);
      let [l, r] = [rest(0), rest(1)];
      const chat = Math.max(tells, span(s, F + 16.1, F + 16.4, F + 17.9, F + 18.3), 0.35 * watches);
      l = hold(l, [[chat, talk(0)], [asked, [-0.12, 0.86, 0.38]], [shrugs, [-0.62, 0.95, 0.12]]]);
      r = hold(r, [
        [span(s, 0.05, 0.35, 0.95, 1.2), to(at(-2.12, 0.62, mix(0.42, 0.12, tap)))],
        [chat * (1 - pointing), talk(1)],
        [pointing, points()],
        [waves, [0.52 + 0.13 * Math.sin(s * 9), 1.45, 0.1]],
        [shrugs, [0.62, 0.95, 0.12]],
        [shoves, title ? to(at(mix(-1.1, -2.1, seg(q, 0.08, TITLE.off)), 1.25, 0.14)) : rest(1)],
        [shows, points()],
      ]);
      if (pushes) {
        const side = (y, z) => grasp(one, [board.position.x - B.w / 2 - 0.02, y, B.z + z]);
        l = hold(l, [[pushes, side(1.32, 0.08)]]);
        r = hold(r, [[pushes, side(1.19, 0.14)]]);
      }
      // The notes: written in the left hand, and stuck on with the right.
      NOTES.forEach(({ made, on, x, y }) => {
        const holds = span(s, made - 0.3, made, on - 0.55, on - 0.3);
        const writes = span(s, made + 0.3, made + 0.5, on - 1.3, on - 1.1);
        l = hold(l, [[holds, [-0.12, 0.74, 0.42]]]);
        r = hold(r, [[holds, [0.06 + 0.06 * writes * Math.sin(s * 14), 0.82 + 0.04 * writes * Math.sin(s * 13), 0.47]], [seg(s, on - 0.35, on, falls) * (1 - seg(s, on + 0.35, on + 0.65)), to(at(x, y, 0.12))]]);
      });
      if (w) r = hold(r, [[w, to(at(...tip, 0.16))]]);
      // The cloth.
      const has = s > END + 0.45 && s < ROUND - 0.72;
      l = hold(l, [
        [span(s, END + 0.05, END + 0.4, END + 0.5, END + 0.8), to(LEDGE)],
        [span(s, WIPE[0] - 0.35, WIPE[0], WIPE[1], WIPE[1] + 0.35), to(at(cx, cy, 0.2))],
        [span(s, ROUND - 1.1, ROUND - 0.8, ROUND - 0.7, ROUND - 0.35), to(LEDGE)],
      ]);

      if (!left && !again) who.take(group, clock, 0.7);
      else if (!left && e > MEETS) who.take(group, clock, 0.01);
      if (who.holds(group)) {
        who.put({
          ...one, lx: l[0], ly: l[1], lz: l[2], rx: r[0], ry: r[1], rz: r[2], size: here * (again || t > 0.72 ? 1 : 0), bubble: 0, cam: 0,
        }, clock);
        const { left: lh, right: rh } = who.one.parts;
        rh.getWorldPosition(b).sub(group.position);
        pen.position.set(b.x + 0.05, b.y + 0.07, b.z + 0.04);
        pen.rotation.set(-0.5, 0, -0.75);
        // The cloth lies on its ledge, or is in that hand.
        lh.getWorldPosition(b).sub(group.position);
        if (has) {
          rag.position.set(b.x, b.y, b.z - 0.07 * wiping);
          rag.rotation.set(0, 0, 0.25 * wiping * Math.cos(Math.PI * ((wipes * PASSES) % 1)));
        } else {
          rag.position.set(LEDGE[0] + offset, LEDGE[1], LEDGE[2]);
          rag.rotation.set(-Math.PI / 2, 0, 0);
        }
        slips.forEach((o, i) => {
          const { made, on, x, y, roll } = NOTES[i];
          const drops = END + 1.0 + i * 0.25;
          const k = seg(s, on - 0.12, on);
          const f = clamp((s - drops) / 1.5);
          lh.getWorldPosition(b).sub(group.position);
          b.y += 0.1;
          b.z += 0.06;
          // From the hand they write in to the one that sticks it on.
          rh.getWorldPosition(a).sub(group.position);
          b.lerp(a, seg(s, on - 0.6, on - 0.35));
          a.set(...at(x, y, 0.07));
          a.x += offset;
          o.position.copy(b).lerp(a, k);
          // Wiping makes a wind.
          o.position.y -= (o.position.y - 0.04) * f * f;
          o.position.x -= 0.24 * Math.sin(f * 9) * (1 - f) * clamp(f * 5);
          o.position.z += 0.7 * f;
          o.rotation.set(-0.3 * (1 - k) - (Math.PI / 2) * seg(f, 0.5, 1), 0.7 * Math.sin(f * 11) * (1 - f), roll * k);
          grow(o, s > made - 0.05 ? seg(s, made - 0.05, made + 0.15) * (1 - seg(s, drops + 2.2, drops + 2.7)) * here : 0, 0.86);
          o.children.slice(1).forEach((line, j) => {
            const w = seg(s, made + 0.4 + j * 0.4, made + 0.75 + j * 0.4);
            line.visible = w > 0.01;
            line.scale.x = Math.max(w, 0.01);
          });
        });
      }
      const shown = here;
      if (!who.holds(group)) slips.forEach((o) => grow(o, 0)); // (going back: till he is there. One lay in the middle of the way.)
      grow(pen, who.holds(group) ? shown : 0);
      grow(rag, who.holds(group) ? shown : 0);

      // ── the class ──
      // One writes it all down, always the same one (with the pad on their lap); the others take turns.
      const writer = 1;
      const asker = luck(1) < 0.5 ? 0 : 2;
      const second = 2 - asker;
      const oh = seg(s, WIPE[0] + 0.15, WIPE[0] + 0.4, quick) * (1 - seg(s, WIPE[0] + 1.9, WIPE[0] + 2.6));
      const sad = span(s, WIPE[0] + 1.9, WIPE[0] + 2.7, ROUND - 1.6, ROUND - 0.9);
      const cloth_ = wipes > 0 && wipes < 1 ? [B.x + cx, B.y + cy] : [B.x + fx, B.y + fy];
      folk.forEach((p, i) => {
        const { x, z } = CLASS[i];
        const calm = life(clock, 60 + i * 7, { at: [[0, 0], [0.12, 0.05], [-0.12, 0]], pause: [3, 8] });
        const eyes_ = Math.atan2(cloth_[0] - x, B.z - z);
        const turned = Math.atan2(B.x - x, B.z - z);
        const pose = { x, z, turn: turned, lean: 0.06 + (calm.lean || 0), look: near(eyes_ - turned) + (calm.look || 0) * 0.8, down: -0.12 + (calm.down || 0), roll: calm.roll || 0, tall: calm.tall || 1 };
        // Up goes a hand.
        const hand = i === asker ? span(s, F + 12.7 + luck(3) * 0.4, F + 13.2 + luck(3) * 0.4, F + 14.5, F + 14.9) : i === second ? 0.9 * span(s, F + 24.9, F + 25.4, F + 26.7, F + 27.1) : 0;
        const says = i === asker ? span(s, F + 14.5, F + 14.8, F + 15.7, F + 16.0) : 0;
        const nods = i === asker ? span(s, F + 17.0, F + 17.2, F + 18.0, F + 18.3) : span(s, F + 17.4 + i * 0.13, F + 17.6 + i * 0.13, F + 18.0 + i * 0.13, F + 18.3 + i * 0.13) * (luck(5 + i) > 0.4 ? 1 : 0);
        pose.down += 0.3 * nods * Math.max(0, Math.sin(s * 9));
        pose.tall += 0.06 * hand;
        pose.roll += 0.07 * says * Math.sin(s * 6);
        // Whoever sits beside someone who asks, looks at them.
        if (i !== asker) {
          const sees = near(Math.atan2(CLASS[asker].x - x, CLASS[asker].z - z) - turned);
          pose.look = mix(pose.look, clamp(sees, -1.1, 1.1), 0.85 * span(s, F + 14.6 + i * 0.12, F + 14.9 + i * 0.12, F + 15.8, F + 16.2));
        }
        let [hl, hr] = idly([-0.3, 0.52, 0.26], [0.3, 0.52, 0.26], calm, 1 - hand);
        hr = hold(hr, [[hand, [0.46 + 0.04 * Math.sin(s * 5), 1.92, 0.05]], [says, [0.4, 0.92 + 0.1 * Math.sin(s * 7), 0.3]]]);
        if (i === writer) {
          const writing = (1 - oh) * (1 - sad) * span(s, 1.6, 2.2, ROUND - 0.8, ROUND);
          const looksUp = nowAndThen(clock * 0.8 + n);
          pose.down = mix(pose.down, 0.5, writing * looksUp);
          // Wait! They had not got that down yet!
          pose.tall += 0.16 * oh;
          pose.y = 0.12 * span(s, WIPE[0] + 0.15, WIPE[0] + 0.32, WIPE[0] + 0.34, WIPE[0] + 0.55);
          pose.lean += 0.3 * oh + 0.35 * sad;
          pose.down += 0.6 * sad;
          hl = hold([-0.16, 0.74, 0.4], [[oh, [-0.55, 1.5, 0.15]], [sad, [-0.34, 0.45, 0.2]]]);
          hr = hold(hold([0.14 + 0.05 * Math.sin(clock * 13) * writing, 0.8 + 0.03 * Math.sin(clock * 13) * writing, 0.42], [[hand, [0.46, 1.92, 0.05]]]), [[oh, [0.55 + 0.1 * Math.sin(s * 14), 1.52, 0.15]], [sad, [0.34, 0.45, 0.2]]]);
        } else {
          pose.tall += 0.05 * oh * (0.5 + luck(8 + i) * 0.5);
          pose.lean -= 0.25 * oh * luck(8 + i);
        }
        // They come after the board, and sit down.
        const [from, till] = RUNS[i];
        const runs = again ? 1 : seg(t, from, till, sine);
        const sits = again ? 1 : seg(t, till - 0.1, till + 0.3, quick);
        const plops = again ? 0 : span(t, till + 0.05, till + 0.2, till + 0.25, till + 0.6);
        if (sits < 1) {
          const on = 1 - seg(t, till - 0.25, till);
          const foot = steps(t, from, till, { every: 0.36 + 0.03 * i });
          pose.y = (pose.y || 0) + Math.max(foot.y, -0.2) * 0.1 * on;
          pose.roll += foot.roll * 0.05 * on;
          pose.turn = mix(1.35, pose.turn, sits);
          pose.look *= sits;
          pose.lean += 0.22 * on;
          hl = hold(hl, [[1 - sits, [-0.4, 0.55, 0.14 + 0.2 * foot.x]]]);
          hr = hold(hr, [[1 - sits, [0.4, 0.55, 0.14 - 0.2 * foot.x]]]);
        }
        pose.tall -= 0.1 * plops;
        p.position.set(x + (again ? offset : -11 * (1 - runs)), pose.y || 0, z);
        p.rotation.set(0, pose.turn, pose.roll);
        p.look(clamp(pose.look, -1.2, 1.2), pose.down).lean(pose.lean).hands(hl, hr).bob(clock, i + 2);
        // They sit: shorter below, and not through the floor.
        p.parts.upper.position.y -= SITS * sits;
        p.parts.body.scale.y *= 1 - (SITS / 0.96) * sits;
        grow(p, here);
        p.scale.multiply(b.set(wide(pose.tall), pose.tall, wide(pose.tall)));
        if (i === writer) {
          p.updateMatrixWorld(true);
          p.parts.left.getWorldPosition(b).sub(group.position);
          pad.position.set(b.x, b.y + 0.05, b.z);
          pad.rotation.set(-0.9, pose.turn, 0, 'YXZ');
          grow(pad, p.scale.x);
        }
      });

      // ── and the one who has seen this before ──
      const calm = life(clock, 99, { at: [[-0.5, 0], [-0.75, -0.05], [0, 0.05]], pause: [2.5, 6] });
      const braces = span(s, END + 0.1, END + 0.6, WIPE[1] + 0.1, WIPE[1] + 0.7);
      const peeks = braces * span(s, WIPE[0] + 1.6, WIPE[0] + 1.9, WIPE[0] + 2.5, WIPE[0] + 2.8);
      // They know the words: they wave along, and a hand goes round with it.
      const along = span(s, F + 2.2, F + 2.6, F + 5, F + 5.4);
      const u_ = (s - F) * 1.7;
      const [il, ir] = idly([-0.36, 0.56, 0.18], [0.36, 0.56, 0.18], calm, 1 - Math.max(braces, along, waves));
      const l_ = hold(il, [[braces, [-0.16 - 0.14 * peeks, 1.2 - 0.05 * peeks, 0.36]]]);
      const r_ = hold(ir, [[along, [0.34 + 0.13 * Math.sin(u_), 0.92 + 0.1 * Math.sin(u_ * 2), 0.32]], [waves, [0.46 + 0.1 * Math.sin(s * 9 + 1), 1.35, 0.1]], [braces, [0.16, 1.2, 0.36]]]);
      // (Before the board, backwards; and it runs into them.)
      const pulls = again ? 0 : 1 - seg(t, STOPS + 0.35, STOPS + 0.8, sine);
      const back = again ? { x: 0, y: 0, roll: 0 } : steps(t, ENTERS + 0.12, STOPS - 0.1, { every: 0.38 });
      const bumped = again ? 0 : jumps(t, [[0, 0], [STOPS - 0.22, 1], [STOPS + 0.2, 0]], { pace: 11, loose: 0.55 });
      const checks = Math.max(span(t, 2.6, 2.8, 3.1, 3.3), span(t, 3.6, 3.75, 3.85, 4.0)) * pulls;
      const him = { x: mix(KNOWS.x, B.x + B.w / 2 + 0.7, pulls) + (again ? offset : convoy(t)) + 0.3 * bumped, z: mix(KNOWS.z, B.z + 0.12, pulls), turn: mix(KNOWS.turn, -1.5, pulls), tall: 1 + 0.05 * back.y * wheels - 0.09 * bumped, lean: 0, roll: 0 };
      const edge_ = (y, z) => grasp(him, [board.position.x + B.w / 2 + 0.02, y, B.z + z]);
      pale.position.set(him.x, Math.max(back.y, -0.2) * 0.09 * wheels + 0.05 * Math.sin(Math.PI * pulls), him.z);
      pale.rotation.set(0, him.turn, 0.05 * braces + (calm.roll || 0) + back.roll * 0.04 * wheels);
      pale.look(mix(mix(-0.55 + (calm.look || 0) * 0.5, 0.1, braces), 1.25 * checks, pulls), mix((calm.down || 0), 0.3, braces - peeks)).lean(0.05 - 0.15 * braces - 0.35 * pulls * (1 - bumped) - 0.5 * bumped)
        .hands(pulls ? hold(l_, [[pulls, edge_(1.19, 0.14)]]) : l_, pulls ? hold(r_, [[pulls, edge_(1.32, 0.08)]]) : r_).bob(clock, 8);
      grow(pale, here);
      pale.scale.multiply(b.set(wide(him.tall), him.tall, wide(him.tall)));

      // ── whoever films it goes in when it gets small ──
      Object.assign(cam, { x: 0.2, y: 2.75, z: 11.6, tx: 0.18, ty: 1.9, tz: 0 });
    },
  };
}
