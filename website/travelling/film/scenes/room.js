/**
 * The room: "Who is in the room?"
 *
 * JOURNEY. The one who looks alone is not alone: a second beside them, a
 * third; the box grows into a screen, with the recording on it as it was
 * made, and the rows fill from both sides.
 * PLACE. Leiden: seventeen, the two tones mixed all through; what is said
 * goes from one to one other; and it is the nurses' handover: some get up
 * and go, others come. Vienna: every tone, size and shape, the rows run
 * on past where one can see. Philadelphia: three of the younger ones
 * stand up and go to the front, and six slow pulses go through the room.
 * Melbourne: the rows part, tone by tone, each to its own screen; now and
 * then two change places.
 *
 * What one recognises. Leiden: the one who comes in late. All caps turn
 * to them; nothing happens; they shuffle past the screen to the last
 * seat; all caps turn back. Melbourne: one sits down among the others,
 * looks left, looks right, and stays.
 */
import * as THREE from 'three';
import { INK, ROLE, clamp, clay, ease, hoop, mix, motes, rnd, seg, slab, span, v3, veil } from '../kit.js';
import { OPEN, SCREEN as PICTURE, headcam } from '../headcam.js';
import { BOX, HOME, SCREEN_DEEP, makeHero } from '../hero.js';
import { CAMERA_HOME } from '../stage.js';
import { crowd, facing, pool, returning, swing, word } from './seat.js';

const J = 5.2;
const SHOWS = [1.5, 2.6]; // the recording comes on
const START = 0.6 * J; // when `since` starts running on arrival
const MOVE = 1.9; // seconds in which one arrangement becomes the next
const col = (c) => new THREE.Color(c);
const [DOC, NUR, YOUNG] = [col(ROLE.doctor), col(ROLE.nurse), col('#b3bffa')];
/** Everyone who gives care: more tones than two. */
const MANY = [ROLE.doctor, ROLE.nurse, ROLE.other, '#93a5cf', '#86c8d0', '#cbd7ec', '#5f7be4', '#4fa9b4', ROLE.guide, '#c9d3ea'].map(col);

/** The seventeen: three curved rows round the screen. The middle one of the second row was there first. */
const ROWS = [[6, 3.7], [5, 4.95], [6, 6.2]];
const BACK = -1.35; // where the rows have their centre
const SPOTS = ROWS.flatMap(([n, r], row) =>
  Array.from({ length: n }, (_, k) => {
    const u = k - (n - 1) / 2;
    const a = (u * 1.17) / r;
    return { row, u, x: Math.sin(a) * r, z: BACK + Math.cos(a) * r, turn: Math.PI + a };
  })
);
const N = SPOTS.length;
const FIRST = 8;
/** Where the one who looked alone was sitting (Philadelphia, in `firstlook`). */
const ALONE = { x: -1.15, z: 2.9 };
const DOCTORS = [0, 2, 5, 7, 9, 12, 14, 15]; // eight; the other nine are nurses
const isDoctor = (i) => DOCTORS.includes(i);
const TONES = SPOTS.map((_, i) => (isDoctor(i) ? DOC : NUR));
const SIZES = SPOTS.map((_, i) => 0.93 + rnd(i + 40) * 0.12);

/** Vienna: the same rows, almost straight, and twelve more on either side. */
const EXTRA = 24;
const TOTAL = N + EXTRA;
const WIDE = Array.from({ length: TOTAL }, (_, i) => {
  const e = i - N;
  const row = i < N ? SPOTS[i].row : Math.floor((e % 12) / 4);
  const half = (ROWS[row][0] - 1) / 2;
  const side = e < 12 ? -1 : 1;
  const u = i < N ? SPOTS[i].u : side * (half + 1 + (e % 4));
  const r = 13 + row * 1.3;
  const a = (u * 1.2) / r;
  return { x: Math.sin(a) * r, z: -10.55 + Math.cos(a) * r, turn: Math.PI + a, side: Math.sign(u), row };
});

/** Philadelphia: three from the first row go to the front. */
const FELLOWS = [1, 3, 4];
const FRONT = [{ x: -1.45, z: 0.62 }, { x: 0, z: 0.5 }, { x: 1.4, z: 0.64 }];
const STAGE = 0.24; // the height of what they stand on

/** Melbourne: two rooms. Who goes where in it: kept in the order they sat, so that few cross. */
const SCREEN = [{ x: -2.6, z: -0.9 }, { x: 2.6, z: -0.9 }];
const APART = (() => {
  const all = [];
  [SPOTS.map((_, i) => i).filter(isDoctor), SPOTS.map((_, i) => i).filter((i) => !isDoctor(i))].forEach((who, side) => {
    const front = side ? 4 : 4;
    const places = who.map((_, k) => {
      const [row, n, m] = k < front ? [0, front, k] : [1, who.length - front, k - front];
      const r = [3.6, 4.85][row];
      const a = ((m - (n - 1) / 2) * 1.12) / r + (side ? -1 : 1) * -0.06;
      return { x: SCREEN[side].x + Math.sin(a) * r, z: SCREEN[side].z + Math.cos(a) * r, row };
    });
    // The hindmost go to the back; within a row, from left to right.
    const order = [...who].sort((a, b) => SPOTS[a].z - SPOTS[b].z);
    [0, 1].forEach((row) => {
      const those = (row ? order.slice(front) : order.slice(0, front)).sort((a, b) => SPOTS[a].x - SPOTS[b].x);
      places.filter((p) => p.row === row).forEach((p, k) => (all[those[k]] = { ...p, side, turn: facing(p.x, p.z, SCREEN[side].x, SCREEN[side].z) }));
    });
  });
  return all;
})();
/** The two who change places now and then: the ones nearest the middle, at the back, where one sees them best. */
const near = (side) => APART.map((p, i) => ({ ...p, i })).filter((p) => p.side === side && p.row === 1).sort((a, b) => Math.abs(a.x) - Math.abs(b.x))[0].i;
const SWAP = [near(0), near(1)];
const BESIDE = APART.map((p, i) => ({ ...p, i })).filter((p) => p.side === 1 && p.row === 1 && p.i !== SWAP[1]).sort((a, b) => a.x - b.x)[0].i;

/**
 * How a room full of people gets from places `a` to places `b` without
 * anyone going through anyone: straight, but giving way where two would
 * meet. Worked out once for each pair of units.
 */
const STEPS = 36;
function ways(a, b, room = 1.02) {
  const n = a.length;
  const at = (i, k) => [mix(a[i].x, b[i].x, k / STEPS), mix(a[i].z, b[i].z, k / STEPS)];
  const off = Array.from({ length: n }, () => Array.from({ length: STEPS + 1 }, () => [0, 0]));
  for (let round = 0; round < 90; round += 1) {
    for (let k = 1; k < STEPS; k += 1) {
      for (let i = 0; i < n; i += 1)
        for (let j = i + 1; j < n; j += 1) {
          const [p, q, o, e] = [at(i, k), at(j, k), off[i][k], off[j][k]];
          const [dx, dz] = [p[0] + o[0] - q[0] - e[0], p[1] + o[1] - q[1] - e[1]];
          const d = Math.hypot(dx, dz);
          if (d >= room) continue;
          const push = ((room - d) / 2) * 0.6;
          const [ux, uz] = d > 0.05 ? [dx / d, dz / d] : [0, 1];
          // Mostly fore and aft: that is where there is space between the rows.
          o[0] += ux * push * 0.7; o[1] += uz * push + 0.02 * (rnd(i * 31 + j) - 0.5);
          e[0] -= ux * push * 0.7; e[1] -= uz * push;
        }
    }
    for (let i = 0; i < n; i += 1) {
      const was = off[i].map((o) => [...o]);
      for (let k = 1; k < STEPS; k += 1) for (const d of [0, 1]) off[i][k][d] = 0.5 * was[k][d] + 0.25 * (was[k - 1][d] + was[k + 1][d]);
    }
  }
  return (i, k) => {
    const f = clamp(k) * STEPS;
    const [lo, g] = [Math.min(Math.floor(f), STEPS - 1), f - Math.min(Math.floor(f), STEPS - 1)];
    return [mix(a[i].x, b[i].x, clamp(k)) + mix(off[i][lo][0], off[i][lo + 1][0], g), mix(a[i].z, b[i].z, clamp(k)) + mix(off[i][lo][1], off[i][lo + 1][1], g)];
  };
}

/** Something said: at second `at` of the round, from one to one other. */
const nodded = (talk, i, beat) => talk.reduce((k, [, to, at]) => Math.max(k, to === i ? span(beat, at + 1.2, at + 1.5, at + 1.7, at + 2.2) : 0), 0);
/** Who speaks looks at the one they speak to, and that one looks up at them. */
const meets = (talk, i, beat, cast) =>
  talk.reduce((sum, [from, to, at]) => {
    const other = i === from ? cast[to] : i === to ? cast[from] : null;
    return other ? sum + gaze(cast[i], other.x, other.z) * (i === from ? span(beat, at - 0.5, at, at + 1.6, at + 2.2) : span(beat, at + 0.8, at + 1.2, at + 2, at + 2.6)) : sum;
  }, 0);
const speaks = (talk, i, beat) => talk.reduce((k, [from, , at]) => Math.max(k, from === i ? span(beat, at - 0.6, at, at + 0.9, at + 1.5) : 0), 0);

/** Leiden: the seventeenth comes in when the rows are complete but for one, in the middle of the front. Once is enough. */
const LATE = 2;
const LATE_TALK = [[12, 9, 0.2], [14, 4, 11.4]];
const LATE_FOR = 14;
const DOOR = { x: 3.95, z: 4.3 }; // behind most of them: so they have to turn round
const INTO = new THREE.CatmullRomCurve3([v3(DOOR.x, 0, DOOR.z), v3(4.05, 0, 1.9), v3(2.5, 0, 0.1), v3(0.5, 0, 0.62), v3(-0.5, 0, 1.25), v3(SPOTS[LATE].x, 0, SPOTS[LATE].z)]);
const late = (L) => {
  const seat = SPOTS[LATE];
  const [come, on] = [seg(L, 2.4, 4.1), seg(L, 6.7, 9.9, ease.sine)];
  const p = on > 0 ? INTO.getPoint(on) : { x: mix(6.9, DOOR.x, come), z: mix(3.9, DOOR.z, come) };
  const d = INTO.getTangent(Math.min(on, 0.8));
  const ahead = on > 0 ? Math.atan2(d.x, d.z) : -1.4;
  return {
    ...seat, x: p.x, z: p.z, at: seat, seat: 1, tone: TONES[LATE], size: SIZES[LATE],
    on: L > 2.4 ? 1 : 0,
    // They stop, and look at the room, that looks at them; and make themselves a little smaller.
    turn: swing(swing(swing(-1.4, -1.85, seg(L, 3.8, 4.3)), ahead, seg(L, 6.6, 7.1)), seat.turn, seg(L, 9.3, 10)),
    nod: 0.9 * span(L, 6, 6.3, 9.4, 10.2), tall: 1 - 0.06 * span(L, 6, 6.4, 9.4, 10.2),
    sit: seg(L, 9.7, 10.4), walk: come * 3.4 + on * 8.5,
  };
};

const TALK = [
  [[12, 3, 0.6], [3, 10, 2.5], [10, 1, 4.4]],
  [[7, 15, 1], [13, 3, 3.4], [9, 1, 5.8], [4, 12, 8.2]],
  [[1, 9, 0.8], [12, 3, 3.2], [4, 7, 5.6], [15, 1, 8], [3, 10, 10.4]],
  [[0, 0, 99]],
];
const EVERY = [13, 11, 14.4, 16];

/** How long a unit has been at rest in its own arrangement; `s` its `since`. Before that it is negative. */
const first = (t, s) => Math.abs(t - s - START) < 0.01 || s > t + 30;
const GATHER = 1.9; // on arrival, from then on until all have come in
const resting = (u, t, s) => (s > t + 30 ? s - 61.2 : first(t, s) ? s - GATHER - (u ? MOVE : 0) : s - MOVE);
/** How far someone who faces `turn` has to turn their head to see (tx, tz). */
const gaze = (p, tx, tz) => clamp(swing(0, facing(p.x, p.z, tx, tz) - p.turn, 1), -1.4, 1.4);
/** The same, `k` of the way, for what is behind them: what the neck cannot do, the chair does. */
const turned = (p, to, k) => {
  const all = swing(0, facing(p.x, p.z, to.x, to.z) - p.turn, 1);
  const neck = clamp(all, -1.3, 1.3);
  return { look: neck * k, turn: p.turn + clamp((all - neck) * 0.75, -0.8, 0.8) * k };
};

/** Everyone in their place in each unit, `L` seconds after it came to rest (`fresh`: and someone is still to come in). */
const PLACE = [
  (L, i, fresh) => {
    const p = SPOTS[i];
    if (fresh && L < LATE_FOR) {
      const l = late(L);
      if (i === LATE) return l.sit >= 1 ? { ...l, at: null } : l;
      // All caps turn, the nearest first; they follow; and turn back.
      const lag = Math.hypot(p.x - DOOR.x, p.z - DOOR.z) * 0.05;
      const to = late(L - 0.2);
      return { ...p, tone: TONES[i], size: SIZES[i], sit: 1, on: 1, ...turned(p, to, span(L, 4.4 + lag, 4.9 + lag, 10.6 + lag * 0.5, 11.1 + lag * 0.5)) };
    }
    const b = L < 0 ? 0 : (fresh ? L - LATE_FOR : L) % EVERY[0];
    // The handover: at the ends of the rows some get up and go, and others come.
    const k = [11, 5, 6].indexOf(i) < 0 ? -1 : [11, 5, 6].indexOf(i);
    const who = { ...p, tone: TONES[i], size: SIZES[i], sit: 1, on: 1 };
    if (k < 0) return who;
    const from = 5.8 + k * 0.45;
    const side = Math.sign(p.u);
    const [go, come] = [seg(b, from + 0.5, from + 2.6), seg(b, from + 2.8, from + 5)];
    const far = b < from + 2.7 ? go : 1 - come;
    const sit = b < from + 2.7 ? 1 - seg(b, from, from + 0.7) : seg(b, from + 4.7, from + 5.5);
    const away = b < from + 2.7 ? side * 1.5 : -side * 1.5;
    return { ...who, tone: NUR, id: b < from + 2.7 ? i : i + 50, size: b < from + 2.7 ? SIZES[i] : 1.98 - SIZES[i], x: p.x + side * far * 4.2, z: p.z - far * 0.2, sit, turn: swing(p.turn, away, Math.min((1 - sit) * 1.2, 1)), seat: sit, walk: far * 4.2 };
  },
  (L, i) => ({ ...WIDE[i], tone: MANY[Math.floor(rnd(i + 3.3) * MANY.length)], size: 0.74 + rnd(i + 7) * 0.36, wide: 0.86 + rnd(i + 21) * 0.24, sit: 1, on: 1 }),
  (L, i) => {
    const f = FELLOWS.indexOf(i);
    const p = { ...SPOTS[i], tone: TONES[i], size: SIZES[i], sit: 1, on: 1 };
    if (f < 0) return p;
    return { ...p, ...FRONT[f], at: SPOTS[i], tone: YOUNG, size: 0.92, y: STAGE, sit: 0, seat: 1, turn: FRONT[f].x * -0.12 };
  },
  (L, i) => {
    const b = Math.max(L, 0) % EVERY[3];
    const p = { ...APART[i], tone: TONES[i], size: SIZES[i], sit: 1, on: 1 };
    const s = SWAP.indexOf(i);
    // The one they sat down beside looks back, once.
    if (i === BESIDE) return { ...p, look: 1.2 * span(b, 8.6, 9, 9.9, 10.4) };
    if (s < 0) return p;
    const q = APART[SWAP[1 - s]];
    const k = span(b, 2.4 + s * 0.3, 4.8 + s * 0.3, 13.1 + s * 0.3, 15.5 + s * 0.3);
    const arc = Math.sin(Math.PI * k) * (s ? -0.66 : 0.46);
    return { ...p, x: mix(p.x, q.x, k), z: mix(p.z, q.z, k) + arc, turn: swing(p.turn, q.turn, k), look: s ? 0 : 1.25 * span(b, 6.2, 6.7, 7.4, 8.2) - 1.25 * span(b, 7.6, 8.4, 9.6, 10.1) };
  },
];
/** The screen and the camera in each. */
const VIEW = [
  () => ({ hero: { s: 1.4, y: 2.75, z: -1.7 }, cam: { x: 1.7, y: 7.3, z: 18.2, ty: 0.8, tz: 0.3 }, light: { x: 0, z: 0.4, w: 3.6, d: 2, k: 0.7 } }),
  () => ({ hero: { s: 1.4, y: 2.75, z: -1.9 }, cam: { x: -1.6, y: 6.7, z: 18.6, ty: 0.85, tz: 0 }, light: { x: 0, z: 0.4, w: 4.6, d: 2, k: 0.7 } }),
  () => ({ hero: { s: 1.4, y: 3, z: -1.7 }, cam: { x: -1.2, y: 7.3, z: 18.2, ty: 0.85, tz: 0.3 }, light: { x: 0, z: 0.6, w: 3.6, d: 1.6, k: 0.9 } }),
  () => ({ hero: { s: 0.98, x: SCREEN[0].x, y: 2.1, z: SCREEN[0].z - 0.3, ry: 0.1 }, cam: { x: 0, y: 6.9, z: 19.6, ty: 0.75, tz: 0.4 }, light: { x: 0, z: 0.6, w: 5.6, d: 1.6, k: 0.7 } }),
];

export default function room({ scene }) {
  const group = new THREE.Group();
  // What they are all looking at: the recording itself.
  const film = headcam(scene);
  const wanted = { need: [true, false, false, false], first: false };
  const lens = { ...film, of: 'room', on: false, whole: false, record: (...all) => film.record(...all, wanted) };
  const people = crowd(TOTAL);
  const light = pool('#ffffff');
  const said = word({ from: INK.indigo, to: INK.teal, r: 0.03, arch: 0.75 });
  // Melbourne's second screen. Its lamp stays out: a lamp more or less would cost every material a new shader.
  const twin = makeHero();
  twin.children.filter((o) => o.isPointLight).forEach((o) => twin.remove(o));
  const theirs = film.panes[1].clone(); // the same work by others
  theirs.scale.set(PICTURE.w / OPEN.s, PICTURE.h / OPEN.s, 1);
  theirs.position.z = PICTURE.z / OPEN.s;
  twin.add(theirs);
  const pulse = [0, 1].map(() => {
    const h = hoop(1, 0.02, veil(INK.teal, 0.9));
    h.rotation.x = -Math.PI / 2;
    h.castShadow = false;
    return h;
  });
  const six = motes(6, INK.iris, 0.1);
  group.add(people, light, said, twin, ...pulse, six);
  const step = slab(4.5, 1.15, STAGE, clay('#e6edf7'), { r: 0.55, bevel: 0.05 });
  step.rotation.x = -Math.PI / 2;
  group.add(step);
  const [from, to] = [v3(), v3()];
  const known = {};
  const way = (a, b) => (known[`${a}${b}`] ??= ways(...[a, b].map((u) => SPOTS.map((_, i) => (u === 3 ? APART[i] : u === 1 ? WIDE[i] : SPOTS[i])))));

  /** Person `i` as the room fills up for the first time. */
  const arrive = (t, i, q, fresh) => {
    if (i === LATE && fresh) return { ...late(-1), seat: seg(t, 3.3, 4.2) };
    if (i === FIRST) {
      const k = seg(t, 1.5, 3.6);
      return { ...q, x: mix(ALONE.x, q.x, k), z: mix(ALONE.z, q.z, k), sit: 1, on: seg(t, 0, 0.5), slim: mix(0.55, 1, seg(t, 0.4, 0.75)), turn: q.turn - 0.12 * (1 - k) };
    }
    const side = i === FIRST + 1 ? 1 : i === FIRST - 1 ? -1 : Math.sign(SPOTS[i].u);
    const mid = Math.abs(i - FIRST) === 1;
    const at = mid ? 0.35 + (side < 0 ? 0.6 : 0) : 1.55 + (3 - Math.abs(SPOTS[i].u)) * -0.1 + SPOTS[i].row * 0.22 + (3 - Math.abs(SPOTS[i].u)) * 0.1 + rnd(i) * 0.15;
    const goes = 1.9;
    const lag = mid ? 0 : (3 - Math.abs(SPOTS[i].u)) * -0.16;
    const k = seg(t, at + lag, at + lag + goes, ease.sine);
    const sit = seg(t, at + lag + goes - 0.15, at + lag + goes + 0.65);
    const glide = mid ? 1 - seg(t, 1.5, 3.6) : 0;
    return { ...q, x: q.x + side * (1 - k) * (6.4 - Math.abs(SPOTS[i].u) * 0.5) + (ALONE.x - SPOTS[FIRST].x) * glide, z: q.z + (ALONE.z - SPOTS[FIRST].z) * glide, sit, on: 1, turn: swing(-side * 1.5, q.turn, seg(k, 0.8, 1)), walk: k * 6 };
  };

  return {
    group,
    lens,
    journey: J,
    turn: MOVE,
    still: 17,
    update({ t, entered = t, unit, prev, since, prevSince = 60, out, left, clock, hero, cam }) {
      const before = prev ?? 0;
      // On arrival everyone comes into one room first; then it becomes this unit's.
      const s = prev === null ? since - GATHER : since;
      const w = before === unit ? 1 : seg(s, 0, MOVE);
      const [a, b] = [VIEW[before](), VIEW[unit]()];
      const view = (part, base) => {
        const r = {};
        for (const f in base) r[f] = mix(a[part][f] ?? base[f], b[part][f] ?? base[f], w);
        return r;
      };
      const big = seg(t, 1.4, 3.7);
      const [h, c] = [view('hero', HOME), view('cam', CAMERA_HOME)];
      for (const f in h) hero[f] = mix(HOME[f], h[f], big);
      // The hands let go, the picture comes on, and behind it the box becomes thin and empty.
      const flat = seg(t, SHOWS[1], SHOWS[1] + 0.8);
      Object.assign(hero, { deep: mix(1, SCREEN_DEEP, flat), doing: 1 - flat, hands: 1 - seg(t, SHOWS[0] - 0.4, SHOWS[0] + 0.1), glass: 1 - flat, light: 0.5 * (1 - flat) });
      const came = left ? 0 : film.take(group);
      const melt = Math.max(1 - seg(t, ...SHOWS), t - entered > 0.5 ? came * (1 - seg(entered, 0.3, 0.9)) : 0, clamp(out * 3));
      lens.on = film.holds(group) && melt < 0.995;
      if (film.holds(group)) {
        if (!left) film.on(clock);
        film.show({ melt, lit: 0 });
      }
      for (const f in c) cam[f] = mix(CAMERA_HOME[f], c[f], seg(t, 0.5, 3.2));
      cam.x += seg(t, J, J + 3) * 0.7 * Math.sin(clock * 0.2);
      // Coming back to it from the other side, it is not there all at once.
      const back = returning(t, entered);
      const stay = (1 - seg(out, 0, 0.6)) * back;
      const l = view('light', { x: 0, z: 0, w: 1, d: 1, k: 0 });
      light.lay(l.x, l.z, l.w, l.d, l.k * big * stay);

      // The second screen comes out from behind the first.
      const two = (before === 3 ? 1 - w : 0) + (unit === 3 ? w : 0);
      const k2 = (unit === 3 || before === 3 ? two : 0) * (1 - seg(out, 0, 0.8)) * back;
      if (k2 > 0.02) {
        const e = clamp(two);
        twin.draw({ ...HOME, x: mix(0, SCREEN[1].x, e), y: hero.y, z: mix(-3.9, SCREEN[1].z - 0.3, seg(e, 0.45, 1, ease.sine)), ry: -0.1 * e, s: hero.s * mix(0.7, 1, e) * (1 - seg(out, 0, 0.8)) * back, light: 0, deep: SCREEN_DEEP, doing: 0, hands: 0, glass: 0 }, clock);
        wanted.need[1] = true;
      } else twin.visible = wanted.need[1] = false;

      // Each unit's own clock. A room they only pass through on arrival has none.
      const L = resting(unit, t, since);
      const L0 = prev === null ? -1 : resting(prev, t, prevSince);
      const [fresh, fresh0] = [unit === 0 && first(t, since), prev === 0 && first(t, prevSince)];
      const waits = fresh && L < LATE_FOR;
      const go = seg(L, 0, 0.8);
      const beat = waits ? Math.max(L, 0) : Math.max(L - (fresh ? LATE_FOR : 0), 0) % EVERY[unit];
      const talk = waits ? LATE_TALK : TALK[unit];
      // Six pulses in a round: six times a year.
      const turnOf = (unit === 2 ? go : 0) * stay;
      const beatOf = beat / (EVERY[2] / 6);
      pulse.forEach((ring, i) => {
        const k = clamp((beatOf % 1) * 1.15 - i * 0.12);
        ring.position.set(0, 0.035, BACK + 1.6);
        ring.scale.set(1.1 + k * 4.4, 0.9 + k * 4, 0.6);
        ring.material.opacity = Math.sin(Math.PI * k) * 0.75 * turnOf;
        ring.visible = ring.material.opacity > 0.01;
      });
      // What the fellows stand on comes up out of the floor before they are there.
      const raised = (unit === 2 ? seg(w, 0, 0.6) : before === 2 ? 1 - seg(w, 0.2, 0.45) : 0) * (1 - seg(out, 0.3, 1)) * back;
      step.visible = raised > 0.01;
      step.position.set(0, STAGE * (raised - 0.5) - 0.02 * (1 - raised), 0.58);
      const beads = (unit === 2 ? w : before === 2 ? 1 - w : 0) * big * stay;
      six.set((i, p) => {
        const u = i - 2.5;
        p.set(hero.x + u * 0.44, hero.y - hero.s * (BOX.h / 2) - 0.2, hero.z + hero.s * BOX.d * 0.42);
        const lit = unit === 2 ? seg(beatOf, i, i + 0.35) * (1 - seg(beat, EVERY[2] - 0.7, EVERY[2])) : 0;
        return beads * (0.42 + 0.6 * lit);
      });

      const cast = Array.from({ length: TOTAL }, (_, i) => {
        const here = (u, l, f) => (i < N || u === 1 ? PLACE[u](l, i, f) : null);
        const q = here(unit, L, fresh);
        const p = before === unit ? q : here(before, L0, fresh0);
        if (i >= N) {
          // Vienna's others come from both sides, and go there again.
          if (!p && !q) return null;
          const k = p && q ? 1 : q ? w : 1 - w;
          const r = q ?? p;
          return { ...r, x: r.x + r.side * (1 - k) * 6.5, on: seg(k, 0, 0.1) };
        }
        let r = q;
        if (w < 1) {
          const [x, z] = way(before, unit)(i, w);
          const [m, n] = [p.at ?? p, q.at ?? q];
          const [fromHome, toHome] = [[p.x - homeOf(before, i).x, p.z - homeOf(before, i).z], [q.x - homeOf(unit, i).x, q.z - homeOf(unit, i).z]];
          const seat = { x: x + (p.at ? 0 : fromHome[0] * (1 - w)) + (q.at ? 0 : toHome[0] * w), z: z + (p.at ? 0 : fromHome[1] * (1 - w)) + (q.at ? 0 : toHome[1] * w), turn: swing(m.turn, n.turn, w) };
          r = { ...q, id: i, ...seat, tone: p.tone.clone().lerp(q.tone, w), size: mix(p.size, q.size, w), wide: mix(p.wide ?? 1, q.wide ?? 1, w), sit: mix(p.sit, q.sit, w), look: mix(p.look ?? 0, q.look ?? 0, w), seat: mix(p.seat ?? 1, q.seat ?? 1, w), at: null, walk: 0 };
          if (i === LATE && p.at) {
            // Not in yet when the visitor goes on: gone from the door, and there in the seat.
            if (w < 0.5) r = { ...p, at: seat, on: p.on * (1 - seg(w, 0, 0.45)) };
            else r = { ...r, sit: 1, on: seg(w, 0.5, 1), seat: 1 };
          } else if (p.at || q.at) {
            // One who is not in their seat: up, and to the front; or back into it.
            const f = p.at && q.at ? 1 : p.at ? 1 - w : w;
            const front = p.at ? p : q;
            r.at = seat;
            r.x = mix(seat.x, front.x, seg(f, 0.15, 1));
            r.z = mix(seat.z, front.z, seg(f, 0.15, 1));
            r.sit = 1 - seg(f, 0, 0.3);
            r.turn = swing(seat.turn, front.turn, seg(f, 0.5, 1));
            r.walk = f * 3;
            r.y = (front.y ?? 0) * seg(f, 0.55, 0.8);
          }
        }
        return prev === null && s < 0 ? arrive(t, i, p, fresh) : r;
      });
      cast.forEach((who, i) => {
        if (!who || Math.abs(who.x) > 7) return people.set(i, null); // nobody sees that far out
        const [nod, say] = [nodded(talk, i, beat) * go, speaks(talk, i, beat) * go];
        const felt = unit === 2 && !who.at ? span(beatOf % 1, 0.24 + WIDE[i].row * 0.12, 0.36 + WIDE[i].row * 0.12, 0.42 + WIDE[i].row * 0.12, 0.6 + WIDE[i].row * 0.12) * go * 0.35 : 0;
        const gone = (1 - seg(out, (i % 6) * 0.04, 0.72 + (i % 6) * 0.04)) * returning(t, entered, (i % 6) * 0.05);
        const seat = who.seat ?? who.sit * who.on;
        return people.set(i, { ...who, on: who.on * gone, seat: seat * gone, nod: (who.nod ?? 0) + 0.6 * nod + felt, lean: 0.35 * say, look: (who.look ?? 0) + meets(talk, i, beat, cast) * go, reach: say > 0.01 ? [0, say * 0.8] : null }, clock);
      });
      people.done();

      const now = talk.find(([, , at]) => beat >= at && beat < at + 2.6);
      if (now && go > 0.5) said.say(people.crown(cast[now[0]], from, 0.26), people.crown(cast[now[1]], to, 0.26), beat - now[2], go * stay);
      else said.visible = false;
    },
  };
}
function homeOf(unit, i) {
  return unit === 3 ? APART[i] : unit === 1 ? WIDE[i] : SPOTS[i];
}
