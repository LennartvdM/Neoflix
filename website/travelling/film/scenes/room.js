/**
 * The room: "Who is in the room?"
 *
 * JOURNEY. The one who looks alone is not alone: a second beside them, a
 * third; the box grows into a screen, with the recording on it as it was
 * made, and the rows fill from both sides.
 * PLACE. Leiden: a lecture theatre, four rows one above the other, half full (the owner:
 * "should be in a lecture theatre not on a flat floor"); seventeen, the two tones mixed all through; what is said
 * goes from one to one other (over their head, not as a line: "very cerebral", the owner of the gates in `staff`); and the ward goes on meanwhile: some get up
 * and go, others come. Vienna: every tone, size and shape, the rows run
 * on past where one can see. Philadelphia: three of the younger ones
 * stand up and go to the front; beside them the year goes by on a calendar,
 * and every other month the whole room is with them.
 * Melbourne: the rows part, tone by tone, each to its own screen; now and
 * then two change places.
 *
 * What one recognises. Leiden: the one who comes in late. All caps turn
 * to them; nothing happens; they shuffle past the screen to the last
 * seat; all caps turn back. Melbourne: one sits down among the others,
 * looks left, looks right, and stays.
 *
 * Nothing in it goes round (improv.js): who says something to whom, who
 * gets up and who comes, comes as it comes. What it says about the unit stays
 * as it is: six marked leaves are a year, and a year is now a little longer, now a
 * little shorter.
 */
import * as THREE from 'three';
import { gives } from '../notice.js';
import { leads } from '../pointing.js';
import { INK, ROLE, clamp, clay, ease, mix, rnd, seg, slab, span, v3 } from '../kit.js';
import { headcam } from '../headcam.js';
import { brings } from '../brings.js';
import { plays, screenOf } from '../carry.js';
import { HOME } from '../hero.js';
import { makeStand } from '../stand.js';
import { CAMERA_HOME } from '../stage.js';
import { glances, improv, whole } from '../improv.js';
import { crowd, facing, pool, returning, swing } from './seat.js';
import { chat } from './asks.js';
import { makeCalendar } from '../calendar.js';

/** The journey; where a hall has to be built first, longer. */
const [SHORT, LONG] = [5.2, 7.0];
const ARRIVES = 3.4; // and there they are, however long it takes
let J = SHORT;
const START = () => 0.6 * J; // when `since` starts running on arrival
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

/**
 * Leiden's hall: more seats than people, and they sit as people do who walk into one. (The owner,
 * 2026-12-23: "more realistic if the filled seats are scattered. some participants cluster some
 * disperse arbitrarily … the view you get when you enter into any given college hall".)
 * Per person their row, from the front, and their seat in it, from the left.
 */
const HALL_ROWS = [[7, 3.7], [7, 4.95], [8, 6.2], [8, 7.45]];
const PITCH = 1.05;
const seatAt = (row, n) => {
  const [many, r] = HALL_ROWS[row];
  const u = n - (many - 1) / 2;
  const a = (u * PITCH) / r;
  return { row, u, x: Math.sin(a) * r, z: BACK + Math.cos(a) * r, turn: Math.PI + a };
};
const SEATED = [
  [3, 3], [0, 1], [0, 2], [1, 6], [0, 5], [2, 7], // 0-5: one of the three at the back; two in front with the one who is late; three alone
  [1, 0], [1, 2], [1, 3], [1, 4], [3, 6], // 6-10: alone at the end; the three who came first; alone at the back
  [2, 0], [2, 1], [3, 2], [2, 4], [2, 5], [3, 1], // 11-16: a pair; at the back; a pair; at the back
];
/** How they have tied their cap (ties.js): no two alike next to each other, at any of the four. */
const TIED = [5, 1, 2, 4, 1, 4, 4, 0, 4, 1, 2, 0, 4, 1, 2, 0, 3];
const HALL = SEATED.map(([row, n]) => seatAt(row, n));
const FREE = HALL_ROWS.flatMap(([many], row) => Array.from({ length: many }, (_, n) => [row, n])).filter(([row, n]) => !SEATED.some(([r, m]) => r === row && m === n)).map(([row, n]) => seatAt(row, n));

/** The theatre: how high each row is, and how far from the middle its floor goes on, as an angle. */
const STEP = 0.5;
const HIGH = HALL_ROWS.map((_, row) => row * STEP);
const DEEP = 0.62; // from the middle of a row to its edge
const EDGE = 0.57; // and to its front one: the seats before it have the strings of a cap hanging over their back
const spread = (row) => (((HALL_ROWS[row][0] - 1) / 2) * PITCH + 0.62) / HALL_ROWS[row][1];
/** How high the floor is under who sits in, or goes to, `row`, at `x`: at its end there is a step down. */
const floor = (row, x) => HIGH[row] * (1 - seg(Math.abs(x) - Math.sin(spread(row)) * HALL_ROWS[row][1], 0.3, 1.1, ease.sine));
/** Along a row one goes as it bends (straight on, their head went through the desk behind them): how far to the front that is, at `x`. */
const bends = (row, x) => {
  const r = HALL_ROWS[row][1];
  const end = Math.sin(spread(row)) * r;
  const [at, on] = [Math.min(Math.abs(x), end), Math.max(Math.abs(x) - end, 0)];
  return BACK + Math.sqrt(r * r - at * at) - on * Math.tan(spread(row)) * 0.5;
};
/** A bent slab: from `r0` to `r1`, `h` high, its top at 0. */
function bow(r0, r1, a, h, tone) {
  const s = new THREE.Shape();
  const n = 40;
  for (let i = 0; i <= n; i += 1) s[i ? 'lineTo' : 'moveTo'](Math.sin(mix(-a, a, i / n)) * r1, -Math.cos(mix(-a, a, i / n)) * r1);
  for (let i = n; i >= 0; i -= 1) s.lineTo(Math.sin(mix(-a, a, i / n)) * r0, -Math.cos(mix(-a, a, i / n)) * r0);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 0.04, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, 0.02 - h, 0);
  const m = new THREE.Mesh(g, tone);
  m.castShadow = m.receiveShadow = true;
  // Folded up to its middle (0), or all the way round (1).
  const [at, no] = [g.attributes.position, g.attributes.normal];
  const flat = Array.from({ length: at.count }, (_, i) => [Math.atan2(at.getX(i), at.getZ(i)), Math.hypot(at.getX(i), at.getZ(i)), Math.atan2(no.getX(i), no.getZ(i)), Math.hypot(no.getX(i), no.getZ(i))]);
  let open = 1;
  m.fan = (k) => {
    if (k === open) return;
    open = k;
    flat.forEach(([w, far, n, l], i) => {
      at.setXYZ(i, Math.sin(w * k) * far, at.getY(i), Math.cos(w * k) * far);
      no.setXYZ(i, Math.sin(n + w * (k - 1)) * l, no.getY(i), Math.cos(n + w * (k - 1)) * l);
    });
    at.needsUpdate = no.needsUpdate = true;
  };
  return m;
}
/**
 * Per row its step, and before it the desk they sit at.
 *
 * It builds itself (the owner, 2026-12-24: "the theater should probably assemble or flow
 * out of the ground like a Red Alert building"; it used to be there all at once). Out of the
 * floor comes a block, and folds open to both sides; out of that the next one; before every
 * row a desk comes up and sweeps round; and then the seats, one after another from the middle.
 */
const BUILD = 2.5; // seconds
const seatUp = ({ row, u }, b) => seg(b, 0.95 + 0.27 * row + 0.05 * Math.abs(u), 1.4 + 0.27 * row + 0.05 * Math.abs(u), ease.land);
function theatre() {
  const g = new THREE.Group();
  // (The floor is only the shadows on it: what sinks into it has to stop there itself, or it is seen under it, and then gone at once.)
  const clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.001)];
  const [step, top, front] = [clay('#dfe7f8', { clippingPlanes }), clay('#ffffff', { clippingPlanes }), clay(INK.sky, { clippingPlanes })];
  const nose = (r, a) => {
    const m = bow(r - 0.02, r + 0.07, a, 0.07, front);
    m.position.y = 0.012;
    return m;
  };
  const last = HALL_ROWS.at(-1)[1];
  const rows = HALL_ROWS.map(([, r], row) => {
    const [it, before] = [new THREE.Group(), new THREE.Group()];
    // (Each step goes on under the ones behind it: a stair, not three planks.)
    if (row) it.add(bow(r - EDGE, last + DEEP, spread(row), HIGH[row] - HIGH[row - 1] + 0.02, step), nose(r - EDGE, spread(row)));
    const [desk, board] = [bow(r - 0.66, r - 0.42, spread(row) - 0.04, 0.05, top), bow(r - EDGE, r - EDGE + 0.04, spread(row) - 0.06, 0.5, front)];
    desk.position.y = 0.6;
    board.position.y = 0.56;
    before.add(desk, board);
    it.add(before);
    g.add(it);
    return { it, before, steps: it.children.filter((o) => o !== before) };
  });
  g.position.z = BACK;
  /** `b`: so many seconds it has been building; from `BUILD` on it stands there, at 0 there is nothing. */
  g.build = (b) => {
    g.visible = b > 0.01;
    let y = 0;
    rows.forEach(({ it, before, steps }, row) => {
      const from = 0.28 * (row - 1);
      if (row) y += mix(-0.04, STEP, seg(b, 0.05 + from, 0.6 + from, ease.land)); // (until then it is in the one below)
      it.position.y = y;
      steps.forEach((o) => o.fan(mix(0.08, 1, seg(b, 0.2 + from, 1.0 + from))));
      const desk = 0.3 + 0.28 * row;
      before.position.y = -0.66 * (1 - seg(b, desk, desk + 0.45, ease.land));
      before.children.forEach((o) => o.fan(mix(0.08, 1, seg(b, desk + 0.2, desk + 0.95))));
    });
  };
  /** The same with everybody on it, from one unit to the other: whole, up out of the floor as one goes in (`k` 0..1). */
  g.rise = (k) => {
    g.visible = k > 0.004;
    rows.forEach(({ it, before, steps }, row) => {
      it.position.y = mix(-0.04, HIGH[row], seg(k, 0.05 * (3 - row), 0.8 + 0.05 * row, ease.sine));
      before.position.y = -0.66 * (1 - seg(k, 0.6, 1, ease.sine));
      [...steps, ...before.children].forEach((o) => o.fan(1));
    });
  };
  /** How high row `row` is now. */
  g.high = (row) => rows[row].it.position.y;
  return g;
}
const FIRST = 8;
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
const YEAR = { x: -3.7, z: -2.5 };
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
function ways(a, b, room = 1.12) {
  const n = a.length;
  const at = (i, k) => [mix(a[i].x, b[i].x, k / STEPS), mix(a[i].z, b[i].z, k / STEPS)];
  const off = Array.from({ length: n }, () => Array.from({ length: STEPS + 1 }, () => [0, 0]));
  for (let round = 0; round < 220; round += 1) {
    for (let k = 1; k < STEPS; k += 1) {
      for (let i = 0; i < n; i += 1)
        for (let j = i + 1; j < n; j += 1) {
          const [p, q, o, e] = [at(i, k), at(j, k), off[i][k], off[j][k]];
          const [dx, dz] = [p[0] + o[0] - q[0] - e[0], p[1] + o[1] - q[1] - e[1]];
          const d = Math.hypot(dx, dz);
          if (d >= room) continue;
          const push = ((room - d) / 2) * 0.9;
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

/** Something said (`s` seconds ago), from one to one other. */
const nodded = ({ to, s }, i) => (to === i ? span(s, 1.2, 1.5, 1.7, 2.2) : 0);
/** Who speaks looks at the one they speak to, and that one looks up at them. */
const meets = ({ from, to, s }, i, cast) => {
  const other = i === from ? cast[to] : i === to ? cast[from] : null;
  return other ? gaze(cast[i], other.x, other.z) * (i === from ? span(s, -0.5, 0, 1.6, 2.2) : span(s, 0.8, 1.2, 2, 2.6)) : 0;
};
const speaks = ({ from, s }, i) => (from === i ? span(s, -0.6, 0, 0.9, 1.5) : 0);

/** Leiden: the seventeenth comes in when the rows are complete but for one, in the middle of the front. Once is enough. */
const LATE = 2;
const LATE_TALK = [[12, 9, 0.2], [14, 4, 11.4]];
const LATE_FOR = 14;
const DOOR = { x: 5.4, z: 4.3 }; // behind most of them: so they have to turn round
const INTO = new THREE.CatmullRomCurve3([v3(DOOR.x, 0, DOOR.z), v3(5.2, 0, 1.6), v3(3.9, 0, -0.5), v3(2.4, 0, 0.0), v3(0.5, 0, 0.62), v3(-0.5, 0, 1.25), v3(HALL[LATE].x, 0, HALL[LATE].z)]);
const late = (L) => {
  const seat = HALL[LATE];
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

/** Who has something to say to whom: never far apart, and in Leiden from the one tone to the other. */
const SAY = [
  [[7, 8], [12, 6], [15, 3], [0, 13], [9, 10], [2, 1], [14, 8], [5, 10], [12, 16]],
  [[7, 15], [13, 3], [9, 1], [4, 12], [12, 6], [1, 8], [16, 9], [2, 14]],
  [[1, 9], [12, 3], [4, 7], [15, 1], [3, 10], [4, 14], [6, 3], [1, 0]],
  null,
];
const WORDS = SAY.map((of, u) => of && improv({ says: [3.3, 3.6] }, { seed: 31 + u * 7, pause: [1.4, 5.5] }));
const NOBODY = { from: -1, to: -1, s: -9 };
/** What is being said, `L` seconds after they came to rest. */
const speech = (unit, L, waits) => {
  if (waits) {
    const one = LATE_TALK.find(([, , at]) => L >= at - 0.6 && L < at + 2.7);
    return one ? { from: one[0], to: one[1], s: L - one[2] } : NOBODY;
  }
  if (!SAY[unit] || L < 0) return NOBODY;
  const it = WORDS[unit](L);
  if (!it.is) return NOBODY;
  const [a, b] = SAY[unit][Math.floor(it.r(1) * (SAY[unit].length - 0.01))];
  return { from: it.r(2) < 0.7 ? a : b, to: it.r(2) < 0.7 ? b : a, s: it.k - 0.6, n: it.n };
};
/** Leiden: who gets up at the handover, and who comes for them. */
const HANDOVER = improv({ one: [6.4, 7.6] }, { seed: 17, pause: [3.5, 8] });
const ENDS = [11, 5, 6];
/** Philadelphia: a year of it, and a breath before the next. */
const YEARS = improv({ year: [13, 16.5] }, { seed: 3, pause: [0.8, 2.6] });
/** Melbourne: two change places for a while. */
const SWAPS = improv({ swap: [14.5, 19] }, { seed: 8, pause: [3, 8] });
/** What each does who only sits there: they look at the screen, and now and then beside them. */
const sits = (L, i) => {
  const [look, nod] = L > 0 ? glances(L, [[0, 0], [0.38, 0], [0, 0.22], [-0.38, 0], [0, 0], [0.12, 0.1]], { seed: 100 + i, every: [4, 13], takes: 0.7 }) : [0, 0];
  return { look, nod };
};

/** Whose turn it was at the `n`th handover (`HANDOVER(…).r(1)`, without having to know when that was). */
const handed = (n) => rnd(17 * 31.7 + n * 7.3 + 1.9);
/** How long a unit has been at rest in its own arrangement; `s` its `since`. Before that it is negative. */
const first = (t, s) => Math.abs(t - s - START()) < 0.01 || s > t + 30;
const GATHER = 1.9; // on arrival, from then on until all have come in
const resting = (u, t, s) => (s > t + 30 ? s - 61.2 : first(t, s) ? s - GATHER - (u ? 0.7 : 0) : s - MOVE);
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
    const p = { ...HALL[i], y: HIGH[HALL[i].row] };
    if (fresh && L < LATE_FOR) {
      const l = late(L);
      if (i === LATE) return l.sit >= 1 ? { ...l, at: null } : l;
      // All caps turn, the nearest first; they follow; and turn back.
      const lag = Math.hypot(p.x - DOOR.x, p.z - DOOR.z) * 0.05;
      const to = late(L - 0.2);
      return { ...p, tone: TONES[i], size: SIZES[i], sit: 1, on: 1, ...turned(p, to, span(L, 4.4 + lag, 4.9 + lag, 10.6 + lag * 0.5, 11.1 + lag * 0.5)) };
    }
    // The handover: at the ends of the rows some get up and go, and others come; one at a time.
    const l = fresh ? L - LATE_FOR : L;
    const who = { ...p, tone: TONES[i], size: SIZES[i], sit: 1, on: 1, ...sits(l, i) };
    const n = ENDS.indexOf(i);
    if (n < 0 || l < 0) return who;
    const it = HANDOVER(l);
    const mine = Math.floor(it.r(1) * 2.99) === n;
    // Who sits there now came in the last time, or was there all along.
    let came = 0;
    for (let m = 0; m < it.n; m += 1) came += Math.floor(handed(m) * 2.99) === n ? 1 : 0;
    const T = it.lasts;
    const gone = it.is && mine && it.k > T * 0.5;
    const size = (k) => 0.93 + rnd(i + 40 + k * 13) * 0.12;
    const whose = came + (gone ? 1 : 0);
    const self = { ...who, tone: NUR, id: whose ? 50 + i + whose * 17 : i, size: whose ? size(whose) : SIZES[i] };
    if (!it.is || !mine) return self;
    const side = Math.sign(p.u);
    const [go, come] = [seg(it.k, 0.5, T * 0.46), seg(it.k, T * 0.52, T - 0.9)];
    const far = gone ? 1 - come : go;
    const sit = gone ? seg(it.k, T - 1.1, T - 0.3) : 1 - seg(it.k, 0, 0.7);
    const away = gone ? -side * 1.5 : side * 1.5;
    return { ...self, look: self.look * sit, y: floor(p.row, p.x + side * far * 4.2), x: p.x + side * far * 4.2, z: bends(p.row, p.x + side * far * 4.2), sit, turn: swing(p.turn, away, Math.min((1 - sit) * 1.2, 1)), seat: sit, walk: far * 2.9 };
  },
  (L, i) => ({ ...WIDE[i], tone: MANY[Math.floor(rnd(i + 3.3) * MANY.length)], size: 0.74 + rnd(i + 7) * 0.36, wide: 0.86 + rnd(i + 21) * 0.24, sit: 1, on: 1, ...sits(L, i) }),
  (L, i) => {
    const f = FELLOWS.indexOf(i);
    const p = { ...SPOTS[i], tone: TONES[i], size: SIZES[i], sit: 1, on: 1 };
    if (f < 0) return { ...p, ...sits(L, i) };
    const [look, nod] = L > 0 ? glances(L, [[0, 0], [0.5, 0.05], [-0.5, 0.05], [0, 0.15]], { seed: 140 + f, every: [2.5, 7], takes: 0.6 }) : [0, 0];
    return { ...p, look, nod, ...FRONT[f], at: SPOTS[i], tone: YOUNG, size: 0.92, y: STAGE, sit: 0, seat: 1, turn: FRONT[f].x * -0.12 };
  },
  (L, i) => {
    const p = { ...APART[i], tone: TONES[i], size: SIZES[i], sit: 1, on: 1 };
    const it = SWAPS(Math.max(L, 0));
    const [k0, T] = [it.is ? it.k : 0, it.lasts];
    const n = SWAP.indexOf(i);
    // The one they sat down beside looks back, once.
    const back = it.is && i === BESIDE ? span(k0, 6.2, 6.6, 7.5, 8.0) : 0;
    const idle = sits(L, i);
    if (n < 0) return { ...p, look: mix(idle.look, 1.2, back), nod: idle.nod * (1 - back) };
    const q = APART[SWAP[1 - n]];
    const k = it.is ? span(k0, n * 0.3, 2.4 + n * 0.3, T - 2.8 + n * 0.3, T - 0.4 + n * 0.3 - 0.3 * n) : 0;
    const arc = Math.sin(Math.PI * k) * (n ? -0.66 : 0.46);
    // Left, right; and they stay.
    const about = it.is && !n ? 1.25 * span(k0, 3.8, 4.3, 4.9, 5.5) - 1.25 * span(k0, 5.2, 5.9, 7.1, 7.7) : 0;
    const busy = it.is ? span(k0, 0, 0.4, T - 0.5, T) : 0;
    return { ...p, x: mix(p.x, q.x, k), z: mix(p.z, q.z, k) + arc, turn: swing(p.turn, q.turn, k), look: idle.look * (1 - busy) + about, nod: idle.nod * (1 - busy) };
  },
];
/** The screen and the camera in each. */
const VIEW = [
  () => ({ hero: { s: 1.8, y: 3.35, z: -2.3 }, cam: { x: 2.6, y: 9.1, z: 18.8, ty: 1.35, tz: 1.1 }, light: { x: 0, z: 0.4, w: 3.6, d: 2, k: 0.7 } }),
  () => ({ hero: { s: 1.4, y: 2.75, z: -1.9 }, cam: { x: -1.6, y: 6.7, z: 18.6, ty: 0.85, tz: 0 }, light: { x: 0, z: 0.4, w: 4.6, d: 2, k: 0.7 } }),
  () => ({ hero: { s: 1.4, y: 3, z: -1.7 }, cam: { x: -1.2, y: 7.3, z: 18.2, ty: 0.85, tz: 0.3 }, light: { x: 0, z: 0.6, w: 3.6, d: 1.6, k: 0.9 } }),
  () => ({ hero: { s: 0.98, x: SCREEN[0].x, y: 2.1, z: SCREEN[0].z - 0.3, ry: 0.1 }, cam: { x: 0, y: 6.9, z: 19.6, ty: 0.75, tz: 0.4 }, light: { x: 0, z: 0.6, w: 5.6, d: 1.6, k: 0.7 } }),
];

export default function room({ scene }) {
  const group = new THREE.Group();
  // What they are all looking at: the recording itself.
  const film = headcam(scene);
  const by = brings(scene, group);
  const wanted = { need: [true, false, false, false], first: false };
  const lens = { ...film, of: 'room', on: false, whole: false, record: (...all) => film.record(...all, wanted) };
  const people = crowd(TOTAL + FREE.length);
  const light = pool('#ffffff');
  const said = chat(0.95);
  // Melbourne's second screen.
  const twin = leads(gives(screenOf(film, 1), 'hangs'), 'recording'); // the same work by others
  // Philadelphia's year: twelve leaves, and every other one is marked.
  const months = makeCalendar({ heads: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'], size: 54, marks: (i) => i % 2 === 1, y: 1.75 });
  months.scale.setScalar(1.7);
  const foot = makeStand();
  const tiers = theatre();
  group.add(tiers, foot, people, light, said, twin, months);
  const step = slab(4.5, 1.15, STAGE, clay('#e6edf7'), { r: 0.55, bevel: 0.05 });
  step.rotation.x = -Math.PI / 2;
  group.add(step);
  const from = v3();
  const known = {};
  /** `swapped`: in Melbourne two have just changed places, and they set off from there. */
  const outOf = (u, i, swapped) => homeOf(u, swapped && SWAP.includes(i) ? SWAP[1 - SWAP.indexOf(i)] : i);
  const way = (a, b, swapped) => (known[`${a}${b}${swapped}`] ??= ways(SPOTS.map((_, i) => outOf(a, i, swapped)), SPOTS.map((_, i) => homeOf(b, i))));

  /** When the hall begins to rise: as they get there. (Whoever changes their mind on the way has less time.) */
  const builds = () => (J === LONG ? 2.45 : 0.9);

  /** Person `i` as the room fills up for the first time, in this unit's own places (`q`): who sits furthest in goes first. */
  const arrive = (t, i, q, unit, fresh) => {
    // Leiden: once there is a floor to walk on.
    const hall = unit === 0;
    if (i === LATE && fresh) return { ...late(-1), seat: seatUp(HALL[i], t - builds()) };
    if (hall) t -= builds() - 0.35;
    if (q.at) {
      // Philadelphia: the three who lead it are last, one behind the other, and up onto what they stand on.
      const n = FRONT.findIndex(({ x }) => x === q.x);
      const k = seg(t, 1.9 + n * 0.4, 4.4 + n * 0.4, ease.sine);
      const x = q.x + (1 - k) * 7.6;
      return { ...q, x, y: STAGE * (1 - seg(x, 2.1, 2.75, ease.sine)), turn: swing(-1.5, q.turn, seg(k, 0.85, 1)), walk: k * 4.2, seat: seg(t, 3.0 + n * 0.12, 3.5 + n * 0.12, ease.land) }; // (their seats are free: up with those of the others)
    }
    // (The one who sat there alone in Philadelphia comes in like anybody else. They were here at once, a second time,
    // and went all through the corridor on their chair.)
    const side = Math.sign(unit ? q.x : HALL[i].u) || 1;
    const u = unit ? Math.abs(q.x) / PITCH : Math.abs(HALL[i].u); // how far from the middle, in seats
    const goes = 1.9;
    const at = 1.07 + u * 0.16 + q.row * 0.22 + rnd(i) * 0.15;
    const k = seg(t, at, at + goes, ease.sine);
    const x = q.x + side * (1 - k) * (7.3 - u * 0.5);
    return { ...q, x, y: q.y ? floor(q.row, x) : q.y, z: hall ? bends(q.row, x) : q.z, sit: seg(t, at + goes - 0.15, at + goes + 0.65), on: 1, turn: swing(-side * 1.5, q.turn, seg(k, 0.8, 1)), walk: k * 3.8, ...(hall && { at: q, seat: seatUp(HALL[i], t - 0.35) }) };
  };

  return {
    group,
    lens,
    rides: true,
    /** How long it takes depends on what is there. */
    sets: (unit) => (J = unit ? SHORT : LONG),
    get journey() {
      return J;
    },
    arrive: ARRIVES,
    turn: MOVE,
    still: 17,
    update({ t, entered = t, unit, prev, since, prevSince = 60, out, left, clock, came, hero, cam, away = 0 }) {
      const before = prev ?? unit;
      const fills = prev === null && since < GATHER + 1; // on arrival: they come in, each to their own place in this unit's room
      const w = before === unit ? 1 : seg(since, 0, MOVE);
      const [a, b] = [VIEW[before](), VIEW[unit]()];
      const view = (part, base) => {
        const r = {};
        for (const f in base) r[f] = mix(a[part][f] ?? base[f], b[part][f] ?? base[f], w);
        return r;
      };
      const big = seg(t, 1.4, 3.7);
      const [h, c] = [view('hero', HOME), prev === null ? { ...CAMERA_HOME, ...b.cam } : view('cam', CAMERA_HOME)];
      for (const f in h) hero[f] = mix(HOME[f], h[f], big);
      Object.assign(hero, plays(film, lens, group, { t, entered, out, left, clock, unit, prev, since }, { stand: 1 }));
      by.goes({ t, entered, left, clock, came }, hero, { stops: 2.7 });
      for (const f in c) cam[f] = c[f];
      // Coming back to it from the other side, it is not there all at once.
      const back = returning(t, entered);
      const stay = (1 - seg(out, 0, 0.6)) * back;
      const l = view('light', { x: 0, z: 0, w: 1, d: 1, k: 0 });
      light.lay(l.x, l.z, l.w, l.d, l.k * big * stay);

      // The second screen comes out from behind the first.
      const two = ((before === 3 ? 1 - w : 0) + (unit === 3 ? w : 0)) * (before === unit && fills ? seg(t, 3.0, 4.5) : 1);
      const k2 = (unit === 3 || before === 3 ? Math.min(two, 1) : 0) * (1 - seg(out, 0, 0.8)) * back;
      if (k2 > 0.02) {
        const e = clamp(two);
        twin.visible = true;
        twin.position.set(mix(before === unit ? hero.x : 0, SCREEN[1].x, e), hero.y, mix(-3.9, SCREEN[1].z - 0.3, seg(e, 0.45, 1, ease.sine)));
        twin.rotation.y = -0.1 * e;
        twin.scale.setScalar(Math.max(hero.s * mix(0.7, 1, e) * (1 - seg(out, 0, 0.8)) * back, 0.001));
        foot.under({ ...twin.position, ry: twin.rotation.y, s: twin.scale.x }, 1);
        wanted.need[1] = true;
      } else foot.visible = twin.visible = wanted.need[1] = false;

      // Each unit's own clock. A room they only pass through on arrival has none.
      const L = resting(unit, t, since);
      const L0 = prev === null ? -1 : resting(prev, t, prevSince);
      const [fresh, fresh0] = [unit === 0 && first(t, since), prev === 0 && first(t, prevSince)];
      const waits = fresh && L < LATE_FOR;
      const go = seg(L, 0, 0.8);
      const on = L - (fresh ? LATE_FOR : 0); // since they all sat there
      const talk = speech(unit, waits ? L : on, waits);
      const year = YEARS(Math.max(on, 0));
      // Six times a year: every other leaf is one, and then the room is with them.
      const beatOf = year.is ? Math.min((year.k / year.lasts) * 6, 5.999) : 0;
      // What the fellows stand on comes up out of the floor before they are there.
      const raised = (unit === 2 ? (fills ? seg(t, 2.2, 2.8) : seg(w, 0, 0.6)) : // (who brought the recording is past it by then)
        before === 2 ? 1 - seg(w, 0.2, 0.45) : 0) * (1 - seg(out, 0.3, 1)) * back;
      const built = fills || before === unit;
      const hall = unit === 0 ? (fills ? t - builds() : w * BUILD) : before === 0 ? (1 - w) * BUILD : 0;
      if (built) tiers.build(hall);
      else tiers.rise(hall / BUILD);
      step.visible = raised > 0.01;
      step.position.set(0, STAGE * (raised - 0.5) - 0.02 * (1 - raised), 0.58);
      const stands = unit === 2 ? w : before === 2 ? 1 - w : 0;
      months.visible = stands > 0.01 && out < 0.99;
      if (months.visible) {
        months.position.set(YEAR.x + (left || t - entered > 0.5 ? 0 : away) - 6 * (1 - stands), 0, YEAR.z);
        months.rotation.y = 0.14;
        // (On its way out it stays at the month it was.)
        const its = unit === 2 ? year : YEARS(Math.max(L0, 0));
        const over = its.is ? seg(its.k, its.lasts - 0.8, its.lasts, ease.sine) : 0;
        months.day(its.is ? Math.min((its.k / its.lasts) * 12, 11) * (1 - over) : 0, { per: its.lasts / 12 || 1 });
      }

      const mid = before === 3 && w < 1 ? PLACE[3](L0, SWAP[0]) : null;
      const swapped = !!mid && Math.hypot(mid.x - homeOf(3, SWAP[1]).x, mid.z - homeOf(3, SWAP[1]).z) < Math.hypot(mid.x - homeOf(3, SWAP[0]).x, mid.z - homeOf(3, SWAP[0]).z);
      const cast = Array.from({ length: TOTAL }, (_, i) => {
        const here = (u, l, f) => (i < N || u === 1 ? PLACE[u](l, i, f) : null);
        const q = here(unit, L, fresh);
        const p = before === unit ? q : here(before, L0, fresh0);
        if (fills && q) return arrive(t, i, q, unit, fresh);
        if (i >= N) {
          // Vienna's others come from both sides, and go there again.
          if (!p && !q) return null;
          const k = p && q ? 1 : q ? w : 1 - w;
          const r = q ?? p;
          return { ...r, x: r.x + r.side * (1 - k) * 6.5, on: seg(k, 0, 0.1) };
        }
        let r = q;
        if (w < 1) {
          const [x, z] = way(before, unit, swapped)(i, w);
          const [m, n] = [p.at ?? p, q.at ?? q];
          const [fromHome, toHome] = [[p.x - outOf(before, i, swapped).x, p.z - outOf(before, i, swapped).z], [q.x - homeOf(unit, i).x, q.z - homeOf(unit, i).z]];
          const seat = { x: x + (p.at ? 0 : fromHome[0] * (1 - w)) + (q.at ? 0 : toHome[0] * w), z: z + (p.at ? 0 : fromHome[1] * (1 - w)) + (q.at ? 0 : toHome[1] * w), turn: swing(m.turn, n.turn, w), y: unit === 0 ? tiers.high(HALL[i].row) : before === 0 ? tiers.high(HALL[i].row) : mix(m.y ?? 0, n.y ?? 0, w) };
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
            r.y = mix(seat.y, front.y ?? 0, seg(f, 0.55, 0.8));
          }
        }
        return r;
      });
      cast.forEach((who, i) => {
        if (!who || Math.abs(who.x) > 7) return people.set(i, null); // nobody sees that far out
        const [nod, say] = [nodded(talk, i) * go, speaks(talk, i) * go];
        const felt = unit === 2 && year.is && !who.at ? span(beatOf % 1, 0.24 + WIDE[i].row * 0.12, 0.36 + WIDE[i].row * 0.12, 0.42 + WIDE[i].row * 0.12, 0.6 + WIDE[i].row * 0.12) * go * 0.35 : 0;
        const gone = (1 - seg(out, (i % 6) * 0.04, 0.72 + (i % 6) * 0.04)) * returning(t, entered, (i % 6) * 0.05);
        const seat = who.seat ?? who.sit * who.on;
        return people.set(i, { ...who, tie: TIED[i], on: who.on * gone, seat: seat * gone, nod: (who.nod ?? 0) + 0.6 * nod + felt, lean: 0.35 * say, look: (who.look ?? 0) * (1 - (i === talk.from || i === talk.to ? span(talk.s, -0.6, -0.1, 2.0, 2.6) : 0)) + meets(talk, i, cast) * go, reach: say > 0.01 ? [0, say * 0.8] : null }, clock);
      });
      // And the seats nobody took.
FREE.forEach((it, n) => people.set(TOTAL + n, hall * stay > 0.01 ? { ...it, on: 0, size: 0.96, seat: stay * (built ? seatUp(it, hall) : seg(hall / BUILD, 0.45 + 0.05 * Math.abs(it.u), 0.75 + 0.05 * Math.abs(it.u))), y: tiers.high(it.row) } : null));
      people.done();

      // Who says something, says it: over their head, and the one it is for looks up.
      const speaks_ = talk.from >= 0 && go > 0.5 ? span(talk.s, 0, 0.3, 2.0, 2.4) * go * stay : 0;
      said.say(speaks_ > 0.01 ? people.crown(cast[talk.from], from, 0.36) : from, speaks_);
    },
  };
}
function homeOf(unit, i) {
  return unit === 3 ? APART[i] : unit === 1 ? WIDE[i] : unit === 2 ? SPOTS[i] : HALL[i];
}
