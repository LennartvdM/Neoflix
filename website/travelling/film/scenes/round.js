/**
 * round.js — those round the table (meeting.js), when they act: for
 * `together` and `packet`, which share them.
 *
 *   ways(from, rows)       someone's way through a piece: [[from second, to second, { x, y, z, turn }, { high, steps, via }], …]
 *                          `high`: they jump, and so they gather first, stretch, land and settle; `steps`: they walk
 *   gaze(s, [x, y, z])     how someone like `s` turns their head to look there: [look, down]
 *   strip(o, a, b)         a ribbon between two points, one behind the other
 *   feels(s, rows, rest)   a head that looks at several things, one after the other: [[k, [x, y, z]], …], on from `rest`
 *   bump(t, at)            something heavy came down at second `at`: what stands about hops
 *   cast(scene)
 *     .take(group, clock)  this scene has them now
 *     .put(i, how, clock)  number i sits, stands, leans, holds like this (thinker.js, REST)
 */
import { ago, clamp, ease, mix, span } from '../kit.js';
import { wide } from '../acting.js';
import { meeting } from '../meeting.js';

export const near = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** Round someone, not through them. */
const bend = (a, by, b, k) => mix(mix(a, by, k), mix(by, b, k), k);

export function ways(from, rows) {
  let was = from;
  const legs = rows.map(([a, b, to, how = {}]) => {
    const leg = { a, b, from: was, to: { ...was, ...to }, high: 0, steps: 0, ...how };
    was = leg.to;
    return leg;
  });
  return (t) => {
    const s = { ...from, tall: 1, roll: 0, lean: 0 };
    for (const { a, b, from: f, to, high, steps, via } of legs) {
      const strong = Math.min(high / 0.3, 1);
      if (strong && t > a - 0.3 && t < b + 0.6) {
        s.tall *= (1 - 0.2 * strong * span(t, a - 0.28, a - 0.05, a - 0.04, a + 0.05)) * (1 + 0.13 * strong * span(t, a - 0.02, a + 0.08, b - 0.1, b))
          * (1 - 0.2 * strong * span(t, b - 0.01, b + 0.07, b + 0.08, b + 0.24)) * (1 + 0.05 * strong * span(t, b + 0.2, b + 0.32, b + 0.34, b + 0.55));
      }
      if (t <= a) continue;
      const k = clamp((t - a) / (b - a));
      const goes = steps ? ease.sine(k) : k;
      s.x = via ? bend(f.x, via.x, to.x, goes) : mix(f.x, to.x, goes);
      s.z = via ? bend(f.z, via.z, to.z, goes) : mix(f.z, to.z, goes);
      s.y = mix(f.y, to.y, k) + high * 4 * k * (1 - k);
      s.turn = mix(f.turn, to.turn, ease.sine(k));
      if (steps && k < 1) {
        // Long strides: more than three a second is a tremble (scripts/travelling-motion.mjs).
        const w = Math.PI * steps * k;
        s.y += 0.1 * Math.sin(w) ** 2;
        s.roll += 0.055 * Math.sin(w) * Math.sin(Math.PI * k);
        // They lean into it, and against it to stop.
        s.lean += 0.5 * span(k, 0, 0.2, 0.55, 0.75) - 0.35 * span(k, 0.72, 0.88, 0.92, 1);
      }
    }
    return s;
  };
}

export function gaze({ x, y = 0, z, turn = 0, tall = 1, lean = 0 }, [tx, ty, tz]) {
  const [dx, dz] = [tx - x, tz - z];
  const dips = Math.atan2(y + 1.2 * tall - ty, Math.hypot(dx, dz));
  // What is right behind them they let be: over the one shoulder or the other, that would be a leap.
  const by = near(Math.atan2(dx, dz) - turn);
  return [clamp(by, -1.25, 1.25) * clamp((Math.PI - Math.abs(by)) / 0.9), clamp((dips - lean * 0.3) * 1.7, -1.0, 1.1)];
}
export const feels = (s, rows, rest = [0, 0.03]) => rows.reduce(([a, b], [k, to]) => {
  if (k < 0.001) return [a, b];
  const [c, d] = gaze(s, to);
  return [mix(a, c, k), mix(b, d, k)];
}, rest);
export const bump = (t, at, high = 0.08) => {
  const k = clamp((t - at) / 0.3);
  return high * 4 * k * (1 - k);
};

const REST = { y: 0, turn: 0, roll: 0, size: 1, look: 0, down: 0, lean: 0, tall: 1, l: [-0.38, 0.6, 0.2], r: [0.38, 0.6, 0.2] };
const made = new WeakMap();
export function cast(scene) {
  if (!made.has(scene)) made.set(scene, make(meeting(scene)));
  return made.get(scene);
}
function make(room) {
  let holder = null;
  let since = 0;
  let from = [];
  let shown = [];
  let seen = -9;
  return {
    take(group, clock) {
      if (holder === group) return;
      from = holder && clock - seen < 0.5 ? shown : []; // from however the scene before left them
      shown = [];
      holder = group;
      since = clock;
    },
    put(i, how, clock) {
      const s = { ...REST, ...how };
      const was = from[i];
      const k = was ? ease.io(clamp(ago(clock, since) / 0.7)) : 1;
      if (k < 1) {
        for (const f in s) s[f] = f === 'l' || f === 'r' ? s[f].map((v, n) => mix(was[f][n], v, k)) : f === 'turn' ? s.turn + near(was.turn - s.turn) * (1 - k) : mix(was[f], s[f], k);
      }
      shown[i] = s;
      seen = clock;
      const { p } = room.people[i];
      const slim = Math.max(s.size * wide(s.tall), 0.001);
      p.visible = s.size > 0.004;
      p.scale.set(slim, Math.max(s.size * s.tall, 0.001), slim);
      p.position.set(s.x, s.y, s.z);
      p.rotation.y = s.turn;
      p.rotation.z = s.roll;
      p.look(s.look, s.down).lean(s.lean).hands(s.l, s.r).bob(clock, i);
    },
  };
}
/** Between two points, a strip: `o` is 1 long along y. */
export function strip(o, a, b) {
  const d = a.distanceTo(b);
  o.visible = d > 0.02;
  if (!o.visible) return;
  o.position.copy(a).lerp(b, 0.5);
  o.rotation.set(Math.atan2(b.z - a.z, b.y - a.y), 0, 0);
  o.scale.set(1, d, 1);
}
