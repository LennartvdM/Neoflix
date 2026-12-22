/**
 * The first look: "Who sees it first?"
 *
 * JOURNEY. It grows dark in the recording: the light goes out, the lid
 * comes half down. Nobody has looked yet. Then footsteps on the floor,
 * without anyone: someone is coming.
 * PLACE. Leiden: the two who are in the picture step out of it, turn
 * round and look at themselves, the one who guides beside them; and they
 * decide: seats for the others, or the lid down. Vienna: light under the
 * lid and an empty seat before it. Philadelphia: one after another, each
 * in their own time; others walk on to a group. Melbourne: two seats and
 * a talk, and behind them the same two seats, ten times in all.
 */
import * as THREE from 'three';
import { INK, ROLE, breath, clamp, ease, hoop, mix, rnd, seg, span, veil, voice, v3, wave } from '../kit.js';
import { BOX, HOME } from '../hero.js';
import { CAMERA_HOME } from '../stage.js';
import { copies, crowd, facing, pool, returning, swing, word } from './seat.js';

const J = 4.5;
const TURN = 1.6; // seconds from one unit's picture to another's
const LAST = 60; // `since` for a unit that has been on for long
const col = (c) => new THREE.Color(c);
const TONE = { doctor: col(ROLE.doctor), nurse: col(ROLE.nurse), guide: col(ROLE.guide), other: col(ROLE.other), pale: col('#d5dfef') };
/** The lid, half down. */
const HALF = 0.45;
const SLOTS = 27;
/** Nine more pairs, small and pale, behind the first: ten talks so far. */
const PAIRS = [[-2.6, -2.7], [2.6, -2.7], [-4.15, -2.3], [4.15, -2.3], [-3.5, -5], [3.5, -5], [0, -7.4], [-4.9, -7], [4.9, -7]];
const NONE = { hero: {}, cam: {}, dusk: 0, light: null, cast: [], minis: [] };

/** How it is when the journey has gone dark, before anyone has come. */
const dark = (t) => ({
  ...NONE,
  hero: { lid: HALF * seg(t, 0.4, 2.5, ease.sine), light: 0.5 * (1 - seg(t, 0.2, 1.5)) },
  cam: { x: 0.5 * seg(t, 0.4, J) },
  dusk: seg(t, 0.2, 1.7),
});

const leiden = (t, since, prev) => {
  const s = since - 0.3;
  const L = Math.max(t - 0.6 * J - 4.2, 0);
  const go = seg(since, 4, 4.6);
  const beat = L % 10;
  const open = Math.floor(L / 10) % 2 === 0; // one round it goes on to the others, the next it does not
  const ask = go * span(beat, 1.6, 2.4, 3.0, 3.8);
  const yes = go * span(beat, 3.0, 3.8, 8.0, 9.2);
  const [show, shut] = open ? [yes, 0] : [0, yes];
  const lit = prev > 1 ? 1 : seg(s, 0, 1.2);
  const hero = { s: 1, y: 1.6, z: -0.7, heads: seg(since, 0, 0.9), light: mix(0.1, 0.9, lit) * (1 - shut), lid: Math.max(prev > 1 ? 0 : HALF * (1 - seg(s, 0, 1.5, ease.sine)), shut) };
  // Their hands leave the picture with them, and are there again as they look.
  hero.hands = 1 - span(s, 0.5, 1.1, 2.9, 3.9);
  const two = [-1, 1].map((side, i) => {
    // Whoever is there already does not come out of it again.
    const m = i === 0 && prev > 1 ? LAST : s;
    const out = seg(m, 1.0, 2.5);
    const down = seg(m, 1.9, 2.7);
    const round = seg(m, 2.4, 3.6);
    const [x0, z0] = [side * 0.98, -0.7 - 0.56];
    const [x1, z1] = [side * 2.1, 2.05];
    const here = { x: mix(x0, x1, seg(m, 1.5, 2.9)), z: mix(z0, z1, out), y: mix(1.6 - BOX.h / 2 + 0.14, 0, down) };
    const home = facing(x1, z1, side * 0.35, -0.7);
    return {
      ...here,
      on: m > 0.65 ? 1 : 0,
      size: mix(0.92, 1, seg(m, 1, 2.6)),
      tone: i ? TONE.nurse : TONE.doctor,
      turn: mix(side * 0.25 * seg(m, 1, 1.8), home, round) + side * 0.5 * ask,
      lean: 0.5 * (1 - seg(m, 0.8, 1.5)) + 0.25 * span(beat, 0.2, 1, 1.4, 2) * go,
      look: -side * 0.7 * (1 - seg(m, 0.8, 1.5)),
      nod: 0.8 * (1 - seg(m, 0.8, 1.5)) + 0.7 * span(beat, 2.5, 2.8, 2.9, 3.2) * go,
      reach: i ? [0, yes * (1 - seg(beat, 4.8, 5.6))] : [yes * (1 - seg(beat, 4.8, 5.6)), 0],
      walk: 2.6 * out + round,
    };
  });
  const comes = seg(since, 0.5, 2.4);
  const guide = { x: mix(5.4, 3.05, comes), z: mix(1.6, 0.1, comes), turn: swing(-1.9, -1.35, seg(since, 2, 3)), tone: TONE.guide, size: 1.04, walk: 2.6 * comes, nod: 0.6 * span(beat, 3.6, 3.9, 4.1, 4.6) * go };
  const row = [-2, -1, 0, 1, 2].map((n, i) => ({ x: 0.3 + n * 1.06, z: 4.1 - Math.abs(n) * 0.16, turn: Math.PI + n * 0.12, on: 0, size: 0.92, seat: seg(show, 0.08 * i, 0.68 + 0.08 * i) }));
  return { hero, cam: { x: 1, y: 3.2, z: 12.2, tx: 0.1, ty: 1.12, tz: 0.4 }, dusk: 1 - lit, light: { x: 0, z: 1.7 + 1.3 * show, w: 2.9 + 1.4 * show, d: 1.5 + 1.5 * show, k: lit * (0.55 + 0.4 * show) * (1 - shut) }, cast: [two[0], two[1], guide, ...row], minis: [], say: { from: 0, to: 1, s: go ? beat - 1.5 : 0 } };
};

const vienna = (t, since) => ({
  hero: { lid: 0.5 + 0.03 * wave(t, 9), light: 0.9 + 0.25 * breath(t) },
  cam: { x: 3.6 - 1.3 * wave(t, 28), y: 1.15, z: 11.4, tx: -0.35, tz: 0.8, ty: 1.3 },
  dusk: 0.35,
  light: { x: 0, z: 1.9, w: 2.7 + 0.12 * breath(t), d: 2.2 + 0.1 * breath(t), k: 0.95 },
  cast: Object.assign([], { 26: { x: -0.15, z: 3.0, turn: Math.PI - 0.2, on: 0, seat: seg(since, 0.9, 2) } }),
  minis: [],
});

const ROUND = 13;
const philadelphia = (t, since, prev) => {
  const L = Math.max(t - 0.6 * J, 0);
  const [n, b] = [Math.floor(L / ROUND), L % ROUND];
  const [come, sit, leave] = [seg(b, 0, 2.3), span(b, 2.1, 3, 9.2, 10), seg(b, 10, 12.6)];
  const open = span(b, 2.7, 4, 10, 11.6) * (prev === 1 ? seg(since, 1.6, 3) : 1);
  const one = {
    x: mix(mix(-5.3, -1.15, come), 5.4, leave), z: mix(mix(3.4, 2.9, come), 3.3, leave),
    turn: swing(swing(1.7, Math.PI - 0.12, seg(b, 1.7, 2.6)), 1.4, seg(b, 9.8, 10.6)),
    tone: [TONE.nurse, TONE.doctor, TONE.other][n % 3], size: [0.98, 1.04, 0.92][n % 3],
    sit, lean: 0.6 * span(b, 5.2, 6, 7.6, 8.4), nod: 0.5 * span(b, 8.3, 8.6, 8.7, 9), walk: 5 * come + 5 * leave,
  };
  // The group, further on: two who are there, two who come and go.
  const at = [1.95, 2.8, 3.62, 4.38].map((x, i) => ({ x, z: [-2.25, -1.9, -1.9, -2.2][i] }));
  const seated = at.map((p, i) => ({ ...p, turn: facing(p.x, p.z, 3.1, -4.6), size: 0.74, tone: [TONE.doctor, TONE.nurse, TONE.other][i % 3], on: seg(since, 0.3 + i * 0.1, 1.2 + i * 0.1), sit: 1, nod: 0.5 * span((b + i * 2.6) % 6.5, 1, 1.3, 1.5, 1.9) }));
  [[1, 3.4], [0, 5.0]].forEach(([i, from]) => {
    const goes = seg(b, from, from + 3.2);
    const off = seg(b, 0.2, 2.2);
    const there = goes > 0 ? 1 : 0;
    const p = at[i];
    seated[i] = { ...seated[i], on: seated[i].on, x: there ? mix(-6.2, p.x, goes) : mix(p.x, 6.8, off), z: p.z, turn: there ? swing(Math.PI / 2, seated[i].turn, seg(goes, 0.85, 1)) : swing(seated[i].turn, Math.PI / 2, seg(off, 0, 0.2)), sit: there ? seg(b, from + 2.9, from + 3.7) : 1 - seg(b, -0.6, 0.4), walk: there ? goes * 9 : off * 4 };
  });
  return {
    hero: { s: 0.96, x: -0.55, y: 1.44, z: -0.2, lid: HALF * (1 - open), light: 0.2 + 0.7 * open },
    cam: { x: 0.9, y: 3.1, z: 12.6, tx: 0.2, ty: 1.2 },
    dusk: 0.8 * (1 - open),
    light: { x: -0.6, z: 1.9, w: 2.4, d: 1.5, k: 0.3 + 0.6 * open },
    cast: [one, null, null, ...seated],
    minis: [{ x: 3.1, y: 1.5, z: -4.4, ry: -0.05, s: 0.6 * seg(since, 0.2, 1.1) }],
  };
};

const melbourne = (t, since, prev) => {
  const L = Math.max(t - J, 0);
  const s = since - 0.2;
  const beat = L % 9;
  const open = prev === 0 || prev === 2 ? 1 : seg(s, 1.6, 2.8);
  const [a, b] = [span(beat, 0.4, 1, 2.8, 3.6), span(beat, 4.4, 5, 6.8, 7.6)];
  const pair = [-1, 1].map((side, i) => {
    const there = prev === 0 || (prev === 2 && !i); // was here already
    const come = there ? 1 : seg(s, i * 0.35, 1.9 + i * 0.35);
    const [mine, theirs] = i ? [b, a] : [a, b];
    return { x: mix(side * 5.4, side * 2.05, come), z: mix(2.6, 1.55, come), turn: swing(-side * 1.75, facing(side * 2.05, 1.55, side * -0.5, 0.9), there ? 1 : seg(s, 1.4 + i * 0.35, 2.3 + i * 0.35)), tone: i ? TONE.guide : TONE.doctor, size: 1.02, sit: there ? seg(since, 0.4, 1.8) : seg(s, 1.8 + i * 0.35, 2.7 + i * 0.35), lean: 0.35 * mine, nod: 0.55 * span(beat, i ? 2.2 : 6.2, i ? 2.5 : 6.5, i ? 2.7 : 6.7, i ? 3.1 : 7.1) * theirs, walk: come * 4 };
  });
  const cast = [pair[0], null, pair[1]];
  const minis = PAIRS.map(([x, z], n) => {
    const k = seg(since, 2 + n * 0.22, 3 + n * 0.22);
    const small = 0.56;
    [-1, 1].forEach((side, i) => {
      const px = x + side * 0.55;
      cast[8 + n * 2 + i] = { x: px, z: z + 0.3, turn: facing(px, z + 0.3, x - side * 0.1, z + 0.12), tone: TONE.pale, size: small, on: k, sit: 1, seat: k, nod: 0.4 * wave(t, 5 + rnd(n), rnd(n + i * 7)) };
    });
    return { x, y: 0.66, z: z - 0.25, ry: 0, s: 0.2 * k };
  });
  return {
    hero: { s: 0.94, y: 1.42, z: -0.35, lid: HALF * (1 - open), light: 0.8 * open },
    cam: { x: -0.4 + 0.8 * wave(t, 24), y: 5.2, z: 12.4, ty: 1.05, tz: -0.4 },
    dusk: 1 - open,
    light: { x: 0, z: 1.3, w: 2.9, d: 1.3, k: 0.7 * open },
    cast, minis,
    voices: [a * seg(since, 2.8, 3.6), b * seg(since, 2.8, 3.6)],
  };
};
const UNIT = [leiden, vienna, philadelphia, melbourne];

/** Between two pictures of the same person: they walk; or one goes and another comes. */
const between = (a, b, w, i) => {
  if (w >= 1 || (!a && !b)) return b;
  if (w <= 0) return a;
  if (a && b && i < 3) {
    const up = Math.sin(Math.PI * w);
    const flat = { on: 1, size: 1, sit: 0, lean: 0, look: 0, nod: 0, walk: 0, y: 0 };
    const [p, q] = [{ ...flat, ...a }, { ...flat, ...b }];
    const r = {};
    for (const f of ['x', 'y', 'z', 'on', 'size', 'sit', 'lean', 'look', 'nod']) r[f] = mix(p[f], q[f], w);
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

export default function firstlook() {
  const group = new THREE.Group();
  const people = crowd(SLOTS, { fine: true });
  const light = pool('#ffffff');
  const dusk = new THREE.Mesh(new THREE.BoxGeometry(BOX.w - 0.22, BOX.h - 0.22, BOX.d - 0.16), new THREE.MeshBasicMaterial({ color: '#22305e', side: THREE.BackSide, transparent: true, opacity: 0, depthWrite: false }));
  const steps = Array.from({ length: 7 }, () => {
    const h = hoop(1, 0.05, veil(INK.iris, 0.9));
    h.rotation.x = -Math.PI / 2;
    h.castShadow = false;
    group.add(h);
    return h;
  });
  const talk = word({ from: INK.iris, to: INK.teal });
  const voices = [0, 1].map(() => voice({ r: 0.34 }));
  const small = copies(PAIRS.length);
  group.add(people, light, dusk, talk, small, ...voices);
  const [from, to] = [v3(), v3()];

  return {
    group,
    journey: J,
    turn: TURN,
    still: 10.2,
    update({ t, entered = t, unit, prev, since, out, clock, hero, cam }) {
      const b = UNIT[unit](t, since, prev);
      const a = prev === null ? dark(t) : UNIT[prev](t, LAST, null);
      const w = seg(since, 0, prev === null ? 1.4 : TURN);
      Object.assign(hero, number({ ...HOME, ...a.hero }, { ...HOME, ...b.hero }, w));
      // A lid that is down faces the light: a shade under porcelain, or it burns out.
      hero.tone = 1 - 0.28 * seg(hero.lid, 0, 0.6, ease.sine);
      // And the sleeves, which reach out of the front, draw in under it.
      hero.doing *= 1 - 0.27 * seg(hero.lid, 0.02, 0.42, ease.sine);
      Object.assign(cam, number({ ...CAMERA_HOME, ...a.cam }, { ...CAMERA_HOME, ...b.cam }, w));
      const back = returning(t, entered);
      const stay = (1 - seg(out, 0, 0.7)) * back;

      // It moves with the box only as long as the box is ours: quick to go, late to come.
      dusk.position.set(hero.x, hero.y, hero.z);
      dusk.scale.setScalar(hero.s);
      dusk.material.opacity = 0.62 * mix(a.dusk, b.dusk, w) * (1 - seg(out, 0, 0.12)) * returning(t, entered, 0.55);
      dusk.visible = dusk.material.opacity > 0.004;
      const none = { ...b.light, k: 0 };
      const lit = number(a.light ?? none, b.light, w);
      light.lay(lit.x, lit.z, lit.w, lit.d, lit.k * stay);

      const cast = Array.from({ length: SLOTS }, (_, i) => between(a.cast[i], b.cast[i], prev === null ? 1 : w, i));
      cast.forEach((who, i) => {
        // The one who sits alone goes last: `room` begins with them.
        const k = (unit === 2 && i === 0 ? 1 - seg(out, 0.6, 1) : 1 - seg(out, (i % 5) * 0.05, 0.75 + (i % 5) * 0.05)) * back;
        people.set(i, who && { ...who, on: (who.on ?? 1) * k, seat: (who.seat ?? (who.sit ?? 0) * (who.on ?? 1)) * k }, clock);
      });
      people.done();
      for (let i = 0; i < PAIRS.length; i += 1) {
        const [p, q] = [a.minis[i], b.minis[i]];
        if (q) small.set(q.x, q.y, q.z, q.s * stay * (prev === null ? 1 : seg(w, 0.5, 1)), q.ry);
        if (p) small.set(p.x, p.y, p.z, p.s * stay * (1 - seg(w, 0, 0.5)), p.ry);
      }
      small.done();

      // Footsteps: someone comes, and there is nobody to see yet. In Vienna they go on coming.
      const again = Math.max(t - J - 3, 0) % 11;
      const quiet = unit === 1 && since > 3 ? seg(since, 3, 4) : 0;
      const [fromX, toX, toZ] = [[3.9, 2.6, 1.3], [-3.9, -0.95, 2.9], [-3.9, -1.3, 2.9], [-3.9, -2, 2.2]][unit];
      steps.forEach((h, i) => {
        const age = quiet && t > J + 3 ? again - i * 0.55 : t - 1.5 - i * 0.34;
        const k = clamp(age / 1.7);
        const u = i / (steps.length - 1);
        h.position.set(mix(fromX, toX, u), 0.03, mix(3.2, toZ, u) + (i % 2 ? 0.17 : -0.17));
        h.scale.set(0.07 + 0.2 * k, 0.05 + 0.15 * k, 0.3);
        h.material.opacity = (k > 0 && k < 1 ? Math.sin(Math.PI * k ** 0.6) : 0) * 0.9 * stay;
        h.visible = h.material.opacity > 0.01;
      });

      const said = w >= 1 && b.say && b.say.s > 0;
      if (said) talk.say(people.crown(cast[b.say.from], from, 0.24), people.crown(cast[b.say.to], to, 0.24), b.say.s, stay);
      else talk.visible = false;
      voices.forEach((v, i) => {
        const k = (b.voices ? b.voices[i] * w : 0) + (a.voices ? a.voices[i] * (1 - seg(w, 0, 0.4)) : 0);
        const side = i ? 1 : -1;
        v.position.set(side * 1.72, 1.2, 1.6);
        v.rotation.y = -side * 1.15;
        v.say(clock, k * stay);
      });
    },
  };
}
