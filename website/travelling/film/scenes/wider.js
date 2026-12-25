/**
 * Not only surgery: "It isn't only about surgery. Film what you want to
 * pass on."
 *
 * (The owner, 2026-12-22: "another thing the LUMC and Veerle want is to
 * emphasise is that this isn't about surgery alone. […] later in the story
 * you can show how recording footage also helps with other interventions,
 * patient care, revalidation, bedside manners etc".)
 *
 * JOURNEY. The box goes along: those at the table toss it, and they catch it
 * over their head. They carry it through the building to three rooms that
 * stand open side by side, put it down before them, and go: there is more to do.
 * PLACE. In each somebody is good at something, with a camera on their
 * forehead, and one after another they show it (wider-acts.js). One puts the
 * papers down, sits down, and then sits lower, until their eyes are level.
 * One walks backwards before someone who is learning to walk again, hands
 * out, not touching. One shows a parent how to hold their child, and lets go.
 * The camera stands still: whoever shows something comes forward with room and all, large,
 * over the others, and that is enough to know where to look.
 * AND the visitor can look for themselves: whoever points at a room opens it. And
 * who wants to walk on before all three were seen gets one last chance: "the
 * three 'nudge' but don't yet fully reveal and then it's the next slide". (The owner,
 * 2026-12-23.) Which one is open steps back, and whichever has not been seen comes halfway, one after
 * the other, with its name. (Until 2026-12-25 all three gave a hop: a press that did nothing.)
 * AFTER THAT now something happens in the one, now in the other, and never the
 * same: a stool that gives way, a hand that wants its papers back, on one foot.
 */
import * as THREE from 'three';
import { clamp, clay, ease, mix, seg, slab, span } from '../kit.js';
import { poses, wide } from '../acting.js';
import { BOX } from '../hero.js';
import { grips, placed, strides } from '../carry.js';
import { headcam } from '../headcam.js';
import { thinker } from '../thinker.js';
import { SET, packed, parcel } from './packet.js';
import { FACE, niche } from '../niche.js';
import { improv } from '../improv.js';
import { ENDS, LIVES, bedside, holding, walking } from './wider-acts.js';

const JOURNEY = 6.6;
const WAITS = 1.3; // till they have caught it
const ARRIVES = 3.3;
const S = SET.s;
const CATCH = [0.5, 1.05];
const PUTS = [WAITS + ARRIVES + 0.25, WAITS + ARRIVES + 0.95];
const FLOOR_AT = { x: 0.1, y: (BOX.h * S) / 2 + 0.02, z: 3.7 };
const H = 2.35;
const UP = 0.36; // they stand on a low step, clear of what stands before them
const PLACES = [
  { x: -3.05, y: UP, z: -0.9, turn: 0.07, w: 2.5 },
  { x: 0, y: UP, z: -0.95, turn: 0, w: 3.2 },
  { x: 3.05, y: UP, z: -0.9, turn: -0.07, w: 2.5 },
];
/**
 * As they stand there, and the one that shows something: that much nearer, and larger, **over the others**. (The
 * owner, 2026-12-23, of rooms kept clear of one another: "That's lame. I want you to solve it through masking
 * magic. If anything increase the hover scale so they intersect even more".) What is in front hides what
 * is behind, whatever goes through whatever: see niche.js. Its outer side stays where it was, so it
 * grows over its neighbours and never over the words or out of the window.
 */
const RESTS = 0.92;
const OPENED = { z: 1.6, s: 1.36 };
const EYE = 12.7; // how far off the camera is
/** How large a thing at `z` looks beside one at the front of a room that rests. */
const nearer = (z) => (EYE + 0.9 - FACE * RESTS) / (EYE - z);
/** Off the stool, under the box, along with it, down with it; and off, to what comes next. */
const walks = poses([
  [0, { x: 2.14, y: 0.27, z: 1.13, turn: -0.9, tall: 1, lean: 0 }], [0.18, { tall: 0.86 }], [0.4, { x: 2.35, y: 0, z: 1.75, turn: -1.1, tall: 1.05 }], [CATCH[0] + 0.1, { tall: 0.92 }],
  [CATCH[1], { tall: 1.06 }], [CATCH[1] + 0.13, { tall: 0.84 }, ease.out], [CATCH[1] + 0.4, { tall: 1, turn: 0 }], [WAITS + 0.3, { turn: Math.PI / 2, x: 2.35 }], [WAITS + 1.6, { x: -0.1, z: 2.0 }],
  [WAITS + ARRIVES - 0.25, { turn: Math.PI / 2 }], [WAITS + ARRIVES + 0.1, { turn: 0, x: FLOOR_AT.x, z: 2.8 }], [PUTS[0], { tall: 1, lean: 0 }], [PUTS[1] - 0.1, { tall: 0.8, lean: 0.7 }], [PUTS[1] + 0.35, { tall: 1, lean: 0 }],
  [PUTS[1] + 0.55, { turn: -0.1 }], [PUTS[1] + 0.8, { turn: -0.25 }], [PUTS[1] + 1.5, { turn: Math.PI / 2, x: FLOOR_AT.x }], [PUTS[1] + 5.4, { x: 10.5, z: 2.6 }], // (to the right: at the left are the words)
]);
const COMES = 1.1; // seconds, to the front and back
/** When each begins, after arriving. The one before stays at the front until its point is made: eyes level, off the ball. */
const BEGINS = [0.2, 14.2, 26.4];
const DONE = BEGINS[2] + ENDS.holding + 1;
/** What goes on in there afterwards: one thing at a time, in one of the three. */
const after = improv(Object.fromEntries(Object.entries(LIVES).flatMap(([where, all]) => Object.entries(all).map(([is, lasts]) => [`${where} ${is}`, lasts]))), { seed: 6, pause: [2.2, 6] });
const WHERE = Object.keys(LIVES);
const lasts = (i) => ENDS[WHERE[i]] + 1;
/** The same per room, for whoever looks in there themselves: at once, and hardly a pause. */
const lives = WHERE.map((name, i) => improv(LIVES[name], { seed: 21 + i, pause: [0.5, 1.4] }));
/** The last chance: `each` comes halfway, `next` after the one before; `first` whatever is open makes room. */
const PEEK = { first: 0.32, next: 0.62, each: 1.25, far: 0.55 };
const peekOf = (u, n) => span(u, PEEK.first + n * PEEK.next, PEEK.first + n * PEEK.next + 0.42, PEEK.first + n * PEEK.next + PEEK.each - 0.4, PEEK.first + n * PEEK.next + PEEK.each);
const peeksFor = (n) => PEEK.first + (n - 1) * PEEK.next + PEEK.each;
const WAITS_FOR = 2.6; // seconds after they have looked away, before it goes on by itself
export default function wider({ scene }) {
  const group = new THREE.Group();
  const acts = [[bedside, '#aebff2'], [walking, '#aed6dc'], [holding, '#bccaf0']].map(([act, tone], i) => {
    const { g, inside, lies } = niche(tone, PLACES[i].w, H);
    group.add(g);
    if (act === bedside) inside.scale.setScalar(0.95); // (the bed is as long as the room is wide)
    const play = act(inside);
    return { g, play, at: PLACES[i], lies };
  });
  const step_ = slab(9.1, 3.3, UP, clay('#dfe7f7'), { r: 0.3 });
  step_.rotation.x = -Math.PI / 2;
  step_.position.set(0, UP / 2, -0.2);
  step_.receiveShadow = true;
  group.add(step_);
  const who = thinker(scene);
  // The recording they take along, with its ribbon; the hero is in it.
  const inner = headcam(scene);
  const lens = { ...inner, of: 'wider', on: false, whole: false };
  const sent = parcel(inner);
  group.add(sent);

  // The visitor looks for themselves: from then on every room has its own time, which runs while it is open.
  let mine = false;
  let points = -1;
  let open = -1;
  let turn_ = 0; // whose turn it is when nobody points
  let quiet = 0;
  let last = null;
  let at_ = 0;
  let held = false; // the one last chance has been given
  let nudgedAt = -9;
  let unseen = []; // who had not been seen by then
  let clock_ = 0;
  const seen = [false, false, false];
  const near_ = [0, 0, 0];
  const runs = [0, 0, 0];
  const busy = (i) => (runs[i] < lasts(i) ? runs[i] > 0 : !!lives[i](runs[i] - lasts(i)).is);
  const browse = (now, clock) => {
    const step = clamp(clock - (last ?? clock), 0, 0.1);
    last = clock;
    if (points >= 0) [open, quiet] = [points, 0];
    else {
      quiet += step;
      // What was going on is played to its end; then it goes on by itself.
      if (open >= 0 && quiet > WAITS_FOR && !busy(open)) open = -1;
      if (open < 0 && quiet > WAITS_FOR + 1.6) {
        const first = seen.indexOf(false);
        turn_ = first >= 0 ? first : (turn_ + 1) % 3;
        [open, quiet] = [turn_, 0];
      }
    }
    if (open >= 0) {
      seen[open] = true;
      runs[open] += step;
    }
    // The one that was open makes room first: there is never a moment at which one jumps before the other.
    const free = near_.every((v, i) => i === open || v < 0.2);
    near_.forEach((v, i) => (near_[i] = clamp(v + (i === open ? +free / 0.55 : -1 / 0.42) * step)));
  };

  return {
    group,
    lens,
    picks(n) {
      if (at_ < -0.3) return;
      if (!mine && n >= 0) {
        mine = true;
        last = null;
        runs.forEach((_, i) => {
          runs[i] = clamp(at_ - BEGINS[i], 0, lasts(i));
          seen[i] = at_ > BEGINS[i];
        });
      }
      points = n;
    },
    holds() {
      if (held || at_ < -0.3 || (mine ? seen.every(Boolean) : at_ > BEGINS[2])) return false;
      held = true;
      nudgedAt = clock_;
      unseen = BEGINS.flatMap((from, i) => ((mine ? seen[i] : at_ > from) ? [] : [i]));
      return true;
    },
    journey: JOURNEY,
    alone: 'back',
    arrive: ARRIVES,
    waits: WAITS,
    still: JOURNEY + BEGINS[1] + 4.2,
    update({ tells, t, entered: e, out, left, clock, hero, cam, away }) {
      const again = t - e > 0.5;
      const here = 1 - out;
      const there = left ? 0 : away; // the rooms stand there when they come
      const now = again ? DONE + e : t - JOURNEY;

      // ── they take it along ──
      const f = strides(t, WAITS + 0.1, WAITS + ARRIVES + 0.1, clock);
      const goes = strides(t, PUTS[1] + 1.1, PUTS[1] + 5.2, clock);
      const one = again ? null : walks(t);
      const caught = seg(t, ...CATCH, (k) => k);
      const puts = again ? 1 : seg(t, ...PUTS);
      const at = { ...FLOOR_AT, x: FLOOR_AT.x + (again ? there : 0), rz: 0, s: S };
      if (one) {
        one.y += f.y + goes.y;
        one.roll = f.roll + goes.roll;
        const high = { x: one.x, y: one.y + 1.7 * one.tall + (BOX.h * S) / 2, z: one.z, rz: f.tilt };
        // Through the air: up, a little round, and down on two hands.
        const flies = { x: mix(SET.x, high.x, caught), y: mix(SET.y, high.y, caught) + 1.0 * 4 * caught * (1 - caught) * 0.55, z: mix(SET.z, high.z, caught), rz: mix(0, high.rz, caught) - 0.35 * Math.sin(Math.PI * caught) };
        const held = caught < 1 ? flies : high;
        for (const k of ['x', 'z', 'rz']) at[k] = mix(held[k], { ...FLOOR_AT, rz: 0 }[k], seg(puts, 0, 0.8));
        at.y = mix(held.y, FLOOR_AT.y, puts);
        const holds = seg(t, CATCH[0] - 0.2, CATCH[1]) * (1 - seg(t, PUTS[1], PUTS[1] + 0.25));
        const g = grips(one, { ...at, y: at.y }, 0.35);
        const pose = { lx: -0.4, ly: 0.55, lz: 0.12, rx: 0.4, ry: 0.55, rz: 0.12 };
        const ready = { lx: -0.4, ly: 1.62, lz: 0.1, rx: 0.4, ry: 1.62, rz: 0.1 };
        for (const k in pose) pose[k] = mix(pose[k], mix(ready[k], g[k], seg(t, CATCH[1] - 0.12, CATCH[1])), holds);
        if (!left) who.take(group, clock, 0.3);
        if (who.holds(group)) {
          const looks = span(t, PUTS[1] + 0.3, PUTS[1] + 0.6, PUTS[1] + 0.9, PUTS[1] + 1.3);
          who.put({ ...one, ...pose, look: 0.4 * looks, down: -0.35 * span(t, 0.2, 0.45, CATCH[1], CATCH[1] + 0.4) + 0.6 * span(t, ...PUTS, PUTS[1] + 0.3, PUTS[1] + 0.6), bubble: 0, cam: 0, mask: 0, size: here }, clock);
        }
      }
      // It gives a little when it comes down.
      const tall = again ? 1 : 1 - 0.1 * span(t, PUTS[1] - 0.03, PUTS[1] + 0.07, PUTS[1] + 0.08, PUTS[1] + 0.35);
      const low = (BOX.h / 2) * S * (tall - 1);
      Object.assign(hero, placed({ ...at, s: S * 0.96 }));
      const came = left ? 0 : inner.take(group);
      const melt = came * (1 - seg(e, 0.2, 0.8));
      lens.on = inner.holds(group) && melt < 0.995;
      if (inner.holds(group)) {
        if (!left) inner.on(clock);
        inner.show({ melt, lit: 0, says: 0 });
      }
      sent.follow();
      sent.position.set(at.x, at.y + low, at.z);
      sent.rotation.set(0, 0, at.rz);
      const size = S * 1.015 * here * (again || packed() ? 1 : seg(t, 0, 0.35, ease.out));
      sent.visible = size > 0.002;
      sent.scale.set(Math.max(size * wide(tall), 0.001), Math.max(size * tall, 0.001), Math.max(size * wide(tall), 0.001));

      // What goes on where. As it is told, one after another, until the visitor points at one (`browse`).
      const it = after(Math.max(now - DONE, 0));
      const [where, is] = it.is ? it.is.split(' ') : [];
      if (mine && !left) browse(now, clock);
      if (!left) [at_, clock_] = [now, clock];
      else [at_, points] = [-9, -1];
      const nudged = clock - nudgedAt;
      [tells.at, tells.opens] = [[], []];
      step_.position.x = there;
      const spans = [];
      acts.forEach(({ g, play, at: stands }, i) => {
        // To the front once the one before is as good as back.
        const [on, off] = [BEGINS[i], (BEGINS[i + 1] ?? DONE) - COMES];
        const told = now < DONE ? span(now, on - 0.1, on - 0.1 + COMES, off - 0.1, off - 0.1 + COMES) : where === WHERE[i] ? span(it.k, 0, COMES, it.lasts - COMES, it.lasts) : 0;
        if (!mine) near_[i] = told;
        // One last chance: what is open makes room, and who has not been seen comes halfway.
        const n = unseen.indexOf(i);
        const all = peeksFor(unseen.length);
        const peeks = n < 0 ? 0 : peekOf(nudged, n);
        const shows = Math.max((mine ? ease.io(near_[i]) : told) * (1 - span(nudged, 0, PEEK.first, all, all + 0.45)), PEEK.far * peeks);
        const grown = mix(RESTS, OPENED.s, shows);
        const z = stands.z + OPENED.z * shows;
        // Its outer side stays where it is, as we see it; the middle one grows to both sides.
        const w = PLACES[i].w * grown;
        const side = Math.sign(stands.x);
        const looks = nearer(z + FACE * grown);
        const x = side ? (stands.x + (side * PLACES[i].w * RESTS) / 2) / looks - (side * w) / 2 : 0;
        spans.push({ i, shows, from: (x - w / 2) * looks, to: (x + w / 2) * looks, top: stands.y + H * grown + 0.3, z });
        if (nudged < all + 0.3 ? peeks > 0.5 : mine ? open === i : shows > 0.5) tells.now = i;
        tells.opens.push([x + there, stands.y, z + FACE * grown, w, H * grown, shows]);
        g.position.set(x + there, stands.y, z);
        g.rotation.set(0, stands.turn, 0);
        g.visible = here > 0.002;
        g.scale.setScalar(grown);
        if (!g.visible) return;
        if (mine) play(runs[i], clock, 0, lives[i](Math.max(runs[i] - lasts(i), 0)).is ? lives[i](runs[i] - lasts(i)) : null);
        else play(now - BEGINS[i], clock, 0, where === WHERE[i] ? { ...it, is } : null);
      });
      // Who lies over whom; and a name stands over what is left to see of its room.
      const order = [...spans].sort((a, b) => a.shows - b.shows || b.i - a.i);
      order.forEach(({ i }, n) => acts[i].lies(n));
      spans.forEach((a) => {
        let [from, to] = [a.from, a.to];
        let free = 0;
        spans.forEach((b) => {
          if (order.indexOf(b) < order.indexOf(a) || b === a) return;
          free += Math.sign(a.i - b.i);
          if (b.i < a.i) from = Math.max(from, b.to);
          else to = Math.min(to, b.from);
        });
        // With it: half of what is left, and on which side of it there is nobody. (A name may be wider: Words.jsx.)
        tells.at[a.i] = [(from + to) / 2 / nearer(a.z) + there, a.top, a.z, (to - from) / 2 / nearer(a.z), Math.sign(free)];
      });
      const wide_ = again ? 1 : seg(t, WAITS + 1.4, WAITS + ARRIVES + 0.1, ease.sine);
      Object.assign(cam, { x: 0, y: mix(2.6, 3.5, wide_), z: mix(12.4, 12.7, wide_), tx: 0, ty: mix(1.5, 1.35, wide_), tz: 0 });
    },
  };
}
