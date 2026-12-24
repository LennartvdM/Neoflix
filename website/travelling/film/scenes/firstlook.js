/**
 * The first look: "Who sees it first?"
 *
 * It is the recording itself, on a screen (headcam.js).
 *
 * JOURNEY. They bring the screen along, and it plays.
 * PLACE. As long as nobody watches it stands on pause. (It used to go dark on the
 * way: "I don't understand why the screen mutes", the owner, 2026-12-24.)
 * Leiden:  who is in the picture walks out at its edge
 * and comes round from behind it, with whoever wore the camera; they turn
 * round and look at themselves, the one who guides beside them; and they
 * decide: seats for the others, or the screen off. Vienna: a screen on pause
 * and an empty seat before it. Philadelphia: one after another, each
 * in their own time; others walk on to a group. Melbourne: two seats and
 * a talk, and behind them the same two seats, ten times in all.
 *
 * What one recognises. Leiden: do I really stand like that? A straight
 * back, for a while; the one in the picture stays as crooked as ever.
 * Vienna: someone comes, stops, stands there a little too long, sets the
 * seat straight, and goes away again. The next one sets it straight as well. Philadelphia: the seat is taken.
 *
 * None of it goes round (improv.js): now it lasts longer, now they wait, now
 * it stays off, and nobody looks the same way twice.
 */
import * as THREE from 'three';
import { INK, ROLE, breath, clamp, ease, mix, seg, span, v3 } from '../kit.js';
import { HOME } from '../hero.js';
import { headcam } from '../headcam.js';
import { brings } from '../brings.js';
import { plays } from '../carry.js';
import { CAMERA_HOME } from '../stage.js';
import { glances, improv } from '../improv.js';
import { copies, crowd, facing, pool, returning, swing } from './seat.js';
import { chat } from './asks.js';

const J = 4.5;
const TURN = 1.6; // seconds from one unit's picture to another's
const WALK = 2.5; // and for who does not belong to it to be out of the window
const LAST = 60;
const START = 0.6 * J; // when `since` starts running on arrival
/** Is this unit the first since the visitor came, or did they come back to it? (`s`: its `since`) */
const first = (t, s) => Math.abs(t - s - START) < 0.01 || s > t + 30;
/** Seconds its loop has been running: coming back, it begins as if one had just arrived. */
const running = (t, s) => (s > t + 30 ? s - LAST + 5 : s);
const col = (c) => new THREE.Color(c);
const TONE = { doctor: col(ROLE.doctor), nurse: col(ROLE.nurse), guide: col(ROLE.guide), other: col(ROLE.other), pale: col('#d5dfef') };
const SLOTS = 27;
/** Nine more pairs, small and pale, behind the first: ten talks so far. */
const PAIRS = [[-2.6, -2.7], [2.6, -2.7], [-4.15, -2.3], [4.15, -2.3], [-3.5, -5], [3.5, -5], [0, -7.4], [-4.9, -7], [4.9, -7]];
/** One time of what a unit shows, and then the next: never as long, with a pause between. `b`: how far in it, as if it always took `lasts`. */
const times = (lasts, how, [from, to] = [0, lasts]) => {
  const goes = improv({ once: [lasts * 0.94, lasts * 1.24] }, how);
  return (L) => {
    const it = goes(Math.max(L, 0));
    // What is longer or shorter is between `from` and `to`; before and after they walk as they walk.
    const slow = (it.lasts - lasts) / (to - from) + 1;
    const b = it.k < from ? it.k : it.k < from + (to - from) * slow ? from + (it.k - from) / slow : it.k - it.lasts + lasts;
    return { b: it.is ? b : 0, n: it.n, r: it.r, on: !!it.is };
  };
};
const LOOKS = times(13.4, { seed: 4, pause: [0.4, 3.5] });
const COMES = times(13, { seed: 6, pause: [0.4, 4] }, [3, 7]);
const ALONE = times(15, { seed: 9, pause: [0.2, 4] }, [3, 12]);
const TALKS = improv({ one: [2.9, 5.2], other: [2.9, 5.2], both: [2.4, 3.2] }, { seed: 14, pause: [0.4, 1.8] });
/** Small life of who only sits there: where they look, and how far down. */
const idle = (L, i) => (L > 0 ? glances(L, [[0, 0], [0.4, 0], [0, 0.35], [-0.4, 0], [0, 0.1]], { seed: 160 + i, every: [2.5, 8], takes: 0.6 }) : [0, 0]);
const NONE = { hero: {}, cam: {}, stops: 0, light: null, cast: [], minis: [] };


const leiden = (t, since, prev) => {
  const s = since - 0.3;
  const L = Math.max(running(t, since) - 3.9, 0);
  const go = seg(since, 4, 4.6);
  const it = LOOKS(L);
  const beat = it.b;
  const open = it.n === 0 || it.r(1) < 0.5; // now it goes on to the others, now it does not
  const ask = go * span(beat, 5.9, 6.4, 6.9, 7.5);
  const yes = go * span(beat, 6.8, 7.6, 11, 12.2);
  // Do I really stand like that? A look at the picture, down at oneself, at
  // the picture; nothing; and then a straight back, for as long as it lasts.
  const sees = span(beat, 0.2, 0.7, 3.4, 3.9);
  const self = span(beat, 1.2, 1.6, 2.1, 2.5);
  const straight = span(beat, 3.4, 3.9, 11.2, 13);
  const [show, shut] = open ? [yes, 0] : [0, yes];
  const lit = prev > 1 ? 1 : seg(s, 0, 1.2);
  const hero = { s: 1, y: 1.6, z: -0.7 };
  // The one leaves the picture before we see them here, and is in it again as they look.
  const alone = s > 0.3 && s < 3 && prev !== 3 ? 1 : 0;
  const two = [-1, 1].map((side, i) => {
    // Whoever is there already does not come out of it again.
    const m = i === 0 && prev === 3 ? LAST : s;
    const out = seg(m, 1.5, 3);
    const down = seg(m, 1.6, 2.2);
    const round = seg(m, 2.4, 3.6);
    const [x0, z0] = [side * 1.1, -1.3];
    const [x1, z1] = [side * 2.35, 1.15];
    const bent = i ? 1 - seg(m, 0.8, 1.5) : 1 - straight; // the first comes out of the picture just as they are in it
    const here = { x: mix(x0, x1, seg(m, 1.0, 2.4)), z: mix(z0, z1, out), y: mix(0.62, 0, down) };
    const home = facing(x1, z1, side * 0.35, -0.7);
    return {
      ...here,
      on: m > 0.65 ? 1 : 0,
      size: mix(0.92, 1, seg(m, 1, 2.6)),
      tone: i ? TONE.nurse : TONE.doctor,
      turn: mix(side * mix(1.3, 0.25, seg(m, 1.5, 2.4)), home, round),
      lean: i ? 0.5 * bent : mix(-0.25, 0.8, bent),
      tall: i ? 1 : 1 + 0.06 * straight,
      look: -side * 0.7 * (1 - seg(m, 0.8, 1.5)) - side * 0.6 * ask + (i ? 0.75 * span(beat, 4.4, 4.8, 5.4, 5.8) : 0), // the other one saw that
      nod: 0.8 * bent * (i ? 1 : 1 - sees) + (i ? 0 : 1.9 * self) + 0.7 * span(beat, 6.4, 6.6, 6.7, 7) * go,
      reach: i ? [0, yes * (1 - seg(beat, 8.6, 9.4))] : [yes * (1 - seg(beat, 8.6, 9.4)), 0],
      walk: 2.6 * out + round,
    };
  });
  const comes = seg(since, 0.5, 2.4);
  const [aside, nods] = idle(L, 0);
  const guide = { look: aside * (1 - ask), x: mix(5.6, 3.5, comes), z: mix(1.2, -0.35, comes), turn: swing(-1.9, -1.35, seg(since, 2, 3)), tone: TONE.guide, size: 1.04, walk: 2.6 * comes, nod: 0.6 * span(beat, 7.4, 7.7, 7.9, 8.4) * go + 0.6 * nods * (1 - ask) };
  const row = [-2, -1, 0, 1, 2].map((n, i) => ({ x: 0.3 + n * 1.06, z: 4.1 - Math.abs(n) * 0.16, turn: Math.PI + n * 0.12, on: 0, size: 0.92, seat: seg(show, 0.08 * i, 0.68 + 0.08 * i) }));
  return { hero, alone, cam: { x: 1, y: 3.2, z: 12.2, tx: 0.1, ty: 1.12, tz: 0.4 }, stops: shut, light: { x: 0, z: 1.7 + 1.3 * show, w: 2.9 + 1.4 * show, d: 1.5 + 1.5 * show, k: lit * (0.55 + 0.4 * show) * (1 - shut) }, cast: [two[0], two[1], guide, ...row], minis: [], say: { from: 0, to: 1, s: go ? beat - 5.8 : 0 } };
};

/** How the seat in Vienna is left, by one after another: each has an idea of their own of what is straight. */
const STANDS = [Math.PI + 1.15, Math.PI - 0.1, Math.PI - 1.05, Math.PI + 0.1];
const SEATED = { x: -0.15, z: 3.0 };
const BY = { x: -1.3, z: 3.1 }; // where one stands who has come to look at it
const vienna = (t, since) => {
  // Somebody comes by, and it is not for them. They look round for whoever it is for, at us as well;
  // set the seat straight, and go. The next one thinks it was not straight.
  const { n, b, on, r } = COMES(running(t, since) - 2.4);
  const [come, go] = [seg(b, 0, 2.6), seg(b, 10.4, 13)];
  const [toFilm, toSeat, toUs] = [facing(BY.x, BY.z, 0.2, -0.7), facing(BY.x, BY.z, SEATED.x, SEATED.z), 0.45];
  const moves = seg(b, 8.1, 9, ease.sine);
  const bends = span(b, 7.5, 8.1, 9, 9.5);
  let turn = swing(Math.PI / 2, toFilm, seg(b, 1.8, 2.7));
  turn = swing(turn, toSeat, seg(b, 4, 4.6));
  turn = swing(turn, toUs, seg(b, 5.4, 6.1));
  turn = swing(turn, toSeat, seg(b, 7, 7.6));
  turn = swing(turn, -Math.PI / 2, seg(b, 10.2, 10.9));
  const one = {
    x: mix(mix(-8.4, BY.x, come), -8.6, go) + 0.16 * bends, z: BY.z + 0.3 * go, turn, on: on ? 1 : 0,
    tone: [TONE.nurse, TONE.other, TONE.doctor][n % 3], size: [0.98, 0.94, 1.04][n % 3], walk: 7.1 * come + 7.3 * go,
    look: 0.7 * span(b, 0.8, 1.4, 1.8, 2.7) - 0.8 * span(b, 4.7, 5.1, 5.3, 5.7) + 0.45 * span(b, 6.5, 6.8, 6.9, 7.2) + 0.9 * span(b, 10.6, 11, 11.3, 11.8), // (and once more, over the shoulder)
    nod: 0.7 * span(b, 4.2, 4.6, 4.8, 5.1) + 0.8 * bends + 0.5 * span(b, 9.5, 9.65, 9.7, 9.95),
    lean: 0.4 * span(b, 2.7, 3.2, 3.6, 4) + 0.9 * bends, tip: (r(4) < 0.5 ? 1 : -1) * 0.5 * span(b, 6.1, 6.4, 6.9, 7.2), reach: [0.3 * bends, 0.3 * bends],
  };
  return {
    hero: {},
    cam: { x: 2.6, y: 3, z: 11.2, tx: -0.35, tz: 0.8, ty: 1.2 },
    stops: 1,
    light: { x: 0, z: 1.9, w: 2.7 + 0.12 * breath(t), d: 2.2 + 0.1 * breath(t), k: 0.95 },
    cast: Object.assign([], { 0: one, 26: { ...SEATED, turn: mix(STANDS[n % 4], STANDS[(n + 1) % 4], moves), on: 0, seat: seg(since, 0.9, 2) } }),
    minis: [],
  };
};

/** The one who finds the seat taken: they come to it, and later go round behind it all to the group. */
const FINDS = new THREE.CatmullRomCurve3([v3(-5.4, 0, 3.3), v3(-3.6, 0, 3), v3(-2.3, 0, 2.5)]);
const GOES = new THREE.CatmullRomCurve3([v3(-2.3, 0, 2.5), v3(-3.1, 0, 1), v3(-3, 0, -1.2), v3(-1, 0, -2.4), v3(1.95, 0, -2.25)]);
const philadelphia = (t, since) => {
  const L = Math.max(running(t, since), 0);
  const { n, b, r } = ALONE(L);
  const [come, sit, leave] = [seg(b, 0, 2.3), span(b, 2.1, 3, 11.4, 12.2), seg(b, 12.1, 14.95)];
  const open = span(b, 2.7, 4, 12.2, 13.8);
  const one = {
    on: b > 0 && b < 14.98 ? 1 : 0,
    x: mix(mix(-6.6, -1.15, come), 7.6, leave), z: mix(mix(3.4, 2.9, come), 3.3, leave),
    turn: swing(swing(1.7, Math.PI - 0.12, seg(b, 1.7, 2.6)), 1.4, seg(b, 12, 12.8)),
    look: 1.15 * span(b, 9.1, 9.5, 10.3, 10.8) + 0.3 * (r(4) - 0.5) * span(b, 5.6, 6.2, 7, 7.6), // they feel it, and look; and look back
    tone: [TONE.nurse, TONE.doctor, TONE.other][n % 3], size: [0.98, 1.04, 0.92][n % 3],
    sit, lean: (0.35 + 0.45 * r(5)) * span(b, 4.4 + r(6), 5.4 + r(6), 7.2, 8.2), nod: 0.4 * span(b, 3.6, 4.2, 8.4, 9.0), walk: 3 * come + 4 * leave,
  };
  // The group, further on: two who are there, two who come and go.
  const at = [1.95, 2.8, 3.62, 4.38].map((x, i) => ({ x, z: [-2.25, -1.9, -1.9, -2.2][i] }));
  const seated = at.map((p, i) => {
    // They come from the right, the furthest first, and sit down.
    const come = clamp((since - 0.25 * (i - 2)) / 2.4) ** 0.8;
    const home = facing(p.x, p.z, 3.1, -4.6);
    const sits = seg(since, 2.1 + 0.25 * (i - 2), 2.9 + 0.25 * (i - 2));
    return { ...p, x: p.x + 7 * (1 - come), turn: swing(-Math.PI / 2, home, seg(come, 0.8, 1)), walk: 7 * come, size: 0.74, tone: [TONE.doctor, TONE.nurse, TONE.other][i % 3], on: since > 0 ? 1 : 0, sit: sits, look: idle(L, 10 + i)[0] * sits, nod: 0.9 * idle(L, 10 + i)[1] * sits };
  });
  [[1, 3.2], [0, 9.8]].forEach(([i, from]) => {
    if (n === 0 && b <= from) return (seated[i] = null); // nobody has gone there yet
    if (i && n > 0 && r(7) < 0.45) return seated[i]; // they stay a little longer
    const goes = seg(b, from, from + 4.2);
    const [behind, off] = [seg(b, 0.35, 1.05), seg(b, 0.8, 3.4)]; // a step back, and round behind the others
    const there = goes > 0 ? 1 : 0;
    const p = at[i];
    seated[i] = { ...seated[i], on: seated[i].on, x: there ? mix(-8.6, p.x, goes) : mix(p.x, 9.6, off), z: p.z - (there ? 0 : 0.95 * behind), turn: there ? swing(Math.PI / 2, seated[i].turn, seg(goes, 0.85, 1)) : swing(seated[i].turn, Math.PI / 2, seg(off, 0, 0.2)), look: there ? 0 : seated[i].look * (1 - seg(b, 0, 0.5)), sit: there ? seg(b, from + 3.9, from + 4.7) : 1 - seg(b, 0.05, 0.7), walk: there ? goes * 4.5 : off * 3 };
    return seated[i];
  });
  if (b > 6) {
    // The seat is taken. They stand there a moment, and go on to the group.
    const [came, went] = [seg(b, 6, 7.7), seg(b, 10.2, 13.3, ease.sine)];
    const [curve, k] = went > 0 ? [GOES, went] : [FINDS, came];
    const [p, d] = [curve.getPoint(k), curve.getTangent(Math.min(k, 0.98))];
    const [ahead, near] = [Math.atan2(d.x, d.z), facing(-2.3, 2.5, -1.15, 2.9)];
    const seat = facing(at[0].x, at[0].z, 3.1, -4.6);
    seated[0] = {
      x: p.x, z: p.z, size: mix(0.98, 0.74, went), tone: TONE.doctor, sit: seg(b, 13, 13.8), on: 1,
      turn: went > 0 ? swing(swing(near, ahead, seg(b, 10.2, 10.9)), seat, seg(b, 12.8, 13.4)) : swing(ahead, near, seg(b, 7.3, 8)),
      nod: 0.8 * span(b, 7.9, 8.3, 9.5, 9.9), walk: came * 2.4 + went * 5.2,
    };
  }
  return {
    hero: { s: 0.96, x: -0.55, y: 1.44, z: -0.2 },
    cam: { x: 0.9, y: 3.1, z: 12.6, tx: 0.2, ty: 1.2 },
    stops: 1 - open,
    light: { x: -0.6, z: 1.9, w: 2.4, d: 1.5, k: 0.3 + 0.6 * open },
    cast: [one, null, null, ...seated],
    minis: [{ x: 3.1, y: 1.5, z: -4.4, ry: -0.05, s: 0.6, k: seg(since, 0.2, 1.1), take: 2 }],
  };
};

const melbourne = (t, since, prev) => {
  const L = Math.max(running(t, since) - 1.8, 0);
  const s = since - 0.2;
  const it = TALKS(L);
  const open = prev === 0 || prev === 2 ? 1 : seg(s, 1.6, 2.8);
  // Now the one talks, now the other, now both at once, and then neither: after you.
  const says = L > 0 && it.is ? span(it.k, 0, 0.6, it.lasts - 0.8, it.lasts) : 0;
  const [a, b] = [it.is === 'other' ? 0 : says, it.is === 'one' ? 0 : says * (it.is === 'both' ? 0.8 : 1)];
  const pair = [-1, 1].map((side, i) => {
    const there = prev === 0; // was here already
    const come = there ? 1 : seg(s, i * 0.35, 1.9 + i * 0.35);
    const [mine, theirs] = i ? [b, a] : [a, b];
    return { x: mix(side * 5.4, side * 2.05, come), z: mix(2.6, 1.55, come), turn: swing(-side * 1.75, facing(side * 2.05, 1.55, side * -0.5, 0.9), there ? 1 : seg(s, 1.4 + i * 0.35, 2.3 + i * 0.35)), tone: i ? TONE.guide : TONE.doctor, size: 1.02, sit: there ? seg(since, 0.4, 1.8) : seg(s, 1.8 + i * 0.35, 2.7 + i * 0.35), lean: 0.35 * mine, look: idle(L, 20 + i)[0] * 0.8 * (1 - Math.max(mine, theirs)), nod: 0.55 * (it.is === 'both' || !it.is ? 0 : span(it.k, it.lasts * 0.6, it.lasts * 0.6 + 0.3, it.lasts * 0.6 + 0.4, it.lasts * 0.6 + 0.8)) * (theirs > mine ? 1 : 0) + 0.5 * idle(L, 20 + i)[1] * (1 - Math.max(mine, theirs)), walk: come * 4 };
  });
  const cast = [pair[0], null, pair[1]];
  const minis = PAIRS.map(([x, z], n) => {
    const k = seg(since, 2 + n * 0.22, 3 + n * 0.22);
    const small = 0.56;
    [-1, 1].forEach((side, i) => {
      const px = x + side * 0.55;
      cast[8 + n * 2 + i] = { x: px, z: z + 0.3, turn: facing(px, z + 0.3, x - side * 0.1, z + 0.12), tone: TONE.pale, size: small, on: k, sit: 1, seat: k, nod: idle(L, 30 + n * 2 + i)[1] * 1.2, look: idle(L, 30 + n * 2 + i)[0] * 0.8 };
    });
    return { x, y: 0.66, z: z - 0.25, ry: 0, s: 0.2, k, take: 1 + (n % 3) };
  });
  return {
    hero: { s: 0.94, y: 1.42, z: -0.35 },
    cam: { x: 0, y: 5.2, z: 12.4, ty: 1.05, tz: -0.4 },
    stops: 1 - open,
    light: { x: 0, z: 1.3, w: 2.9, d: 1.3, k: 0.7 * open },
    cast, minis,
    voices: [a * seg(since, 2.8, 3.6), b * seg(since, 2.8, 3.6)],
  };
};
const UNIT = [leiden, vienna, philadelphia, melbourne];

/** The doctor and the one who guides are the same people in Leiden and in Melbourne. */
const stays = (a, b, i) => a + b === 3 && a * b === 0 && i !== 1;
/** Whoever does not belong to the next answer, `s` seconds after it was chosen: up, and off along the corridor. */
const off = (who, s) => {
  const { x, z, turn, sit = 0, lean = 0, look = 0, nod = 0 } = who;
  const side = x < 0 ? -1 : 1;
  const u = clamp((s - 0.35 * sit) / 2.1);
  const [k, up] = [seg(u, 0, 0.28, ease.sine), seg(s, 0, 0.55)];
  const far = 8 * u ** 1.5;
  return { ...who, x: x + side * far, turn: swing(turn, (side * Math.PI) / 2, k), walk: (who.walk ?? 0) + far, sit: sit * (1 - up), at: { x, z, turn }, seat: sit * (1 - seg(s, 0.4, 1.1)), lean: lean * (1 - up), look: look * (1 - up), nod: nod * (1 - up), reach: null, on: 1 - clamp((u - 0.93) / 0.07) };
};
/** Between two pictures of the same person: they walk; or one goes and another comes. */
const between = (a, b, w, i) => {
  if (w >= 1 || (!a && !b)) return b;
  if (w <= 0) return a;
  if (a && b && i < 3) {
    const up = Math.sin(Math.PI * w);
    const flat = { on: 1, size: 1, sit: 0, lean: 0, look: 0, nod: 0, walk: 0, y: 0, tip: 0, tall: 1 };
    const [p, q] = [{ ...flat, ...a }, { ...flat, ...b }];
    const r = {};
    for (const f of ['x', 'y', 'z', 'on', 'size', 'sit', 'lean', 'look', 'nod', 'tip', 'tall']) r[f] = mix(p[f], q[f], w);
    return { ...r, tone: p.tone.clone().lerp(q.tone, w), turn: swing(p.turn, q.turn, w), sit: r.sit * (1 - up * 0.5), walk: w * Math.hypot(q.x - p.x, q.z - p.z) };
  }
  const [who, k] = w < 0.5 ? [a, 1 - seg(w, 0, 0.5)] : [b, seg(w, 0.5, 1)];
  return who && { ...who, on: (who.on ?? 1) * k, seat: (who.seat ?? (who.sit ?? 0) * (who.on ?? 1)) * k };
};
const number = (a, b, w) => {
  const r = {};
  for (const f in { ...a, ...b }) r[f] = mix(a[f], b[f], w);
  return r;
};

export default function firstlook({ scene }) {
  const group = new THREE.Group();
  const film = headcam(scene);
  const by = brings(scene, group);
  const wanted = { need: [true, false, false, false], first: false };
  const lens = { ...film, of: 'firstlook', on: false, whole: false, record: (...all) => film.record(...all, wanted) };
  const people = crowd(SLOTS + 7, { fine: true }); // and up to seven who are on their way out
  const light = pool('#ffffff');
  const talk = chat();
  const voices = [0, 1].map(() => chat());
  const small = copies(film, PAIRS.length);
  group.add(people, light, talk, small, ...voices);
  const [from, to] = [v3(), v3()];

  return {
    group,
    lens,
    rides: true,
    journey: J,
    turn: WALK,
    still: 10.2,
    update({ t, entered = t, unit, prev, since, prevSince = LAST, out, left, clock, came, hero, cam }) {
      const b = UNIT[unit](t, since, prev);
      const a = prev === null ? NONE : UNIT[prev](t, prevSince, first(t, prevSince) ? null : (prev + 3) % 4); // most come from the one before
      const w = seg(since, 0, prev === null ? 1.4 : TURN);
      Object.assign(hero, number({ ...HOME, ...a.hero }, { ...HOME, ...b.hero }, w));
      Object.assign(hero, plays(film, lens, group, { t, entered, out, left, clock, unit, prev, since }, { stand: 1, says: 0, stops: mix(a.stops, b.stops, w) * (prev === null ? seg(t, J - 0.3, J + 0.1) : 1), alone: t < 1.0 ? 1 : (b.alone ?? 0) }));
      by.goes({ t, entered, left, clock, came }, hero, { stops: 2.6, lane: 2.3, clear: { y: 3.3 } }); // (he round the front, it over their heads: at the back everybody is at their post)
      Object.assign(cam, number({ ...CAMERA_HOME, ...a.cam }, { ...CAMERA_HOME, ...b.cam }, prev === null ? 1 : w));
      // What happens is what whoever holds the camera goes along with.
      const L = Math.max(running(t, since) - [3.9, 2.4, 0, 1.8][unit], 0);
      const { n, b: at } = [LOOKS, COMES, ALONE][unit]?.(L) ?? { n: Math.floor(TALKS(L).n / 3), b: 0 };
      const back = returning(t, entered);
      const stay = (1 - seg(out, 0, 0.7)) * back;

      const none = { ...b.light, k: 0 };
      const lit = number(a.light ?? none, b.light, w);
      light.lay(lit.x, lit.z, lit.w, lit.d, lit.k * stay);

      // From where they were when the visitor moved on.
      const leave = prev !== null && since < WALK ? UNIT[prev](t - since, prevSince - since, first(t, prevSince) ? null : (prev + 3) % 4).cast : [];
      const goes = (i) => i < 7 && !stays(prev, unit, i) && (leave[i]?.on ?? 1) > 0.5 && !!leave[i];
      for (let i = 0; i < 7; i += 1) {
        const who = goes(i) ? off(leave[i], since) : null;
        people.set(SLOTS + i, who && { ...who, id: i, on: who.on * stay, seat: who.seat * stay }, clock);
      }
      const cast = Array.from({ length: SLOTS }, (_, i) => {
        // Who comes walks in from outside, or out of the picture: as large as they are.
        if (goes(i) && b.cast[i]) return b.cast[i];
        return goes(i) ? null : between(a.cast[i], b.cast[i], prev === null || (i < 7 && !stays(prev, unit, i) && !a.cast[i]) ? 1 : w, i);
      });
      cast.forEach((who, i) => {
        // The one who sits alone goes last: `room` begins with them.
        const k = (unit === 2 && i === 0 ? 1 - seg(out, 0.6, 1) : 1 - seg(out, (i % 5) * 0.05, 0.75 + (i % 5) * 0.05)) * back;
        people.set(i, who && { ...who, on: (who.on ?? 1) * k, seat: (who.seat ?? (who.sit ?? 0) * (who.on ?? 1)) * k }, clock);
      });
      people.done();
      small.takes.clear();
      for (let i = 0; i < PAIRS.length; i += 1) {
        const [p, q] = [a.minis[i], b.minis[i]];
        if (q) small.set(q, q.k * stay * (prev === null ? 1 : seg(w, 0.5, 1)));
        if (p) small.set(p, p.k * stay * (1 - seg(w, 0, 0.5)));
      }
      small.done();
      for (let n = 1; n < 4; n += 1) wanted.need[n] = small.takes.has(n);

      const said = w >= 1 && b.say && b.say.s > 0;
      talk.say(said ? people.crown(cast[b.say.from], from, 0.36) : from, said ? span(b.say.s, 0, 0.3, 2.0, 2.4) * stay : 0);
      voices.forEach((v, i) => {
        const k = (b.voices ? b.voices[i] * w : 0) + (a.voices ? a.voices[i] * (1 - seg(w, 0, 0.4)) : 0);
        const who = cast[i * 2];
        v.say(who ? people.crown(who, from, 0.36) : from, who ? k * stay : 0);
      });
    },
  };
}
