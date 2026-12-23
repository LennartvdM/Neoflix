/**
 * operator.js — whoever holds the camera.
 *
 * The owner, 2026-12-22: "One thing that is bothering me is that the camera
 * is on a stable track. It should subtly 'hop' from beat to beat, rather than
 * glide on a rails." So there is somebody behind it. They have a picture, and
 * hold it, dead still. Something happens, or they have simply seen it: a short
 * soft hop, a hair too far, and they hold the next.
 *
 * A scene goes on saying where the picture should be (`cam`): it may say so
 * from one moment to the next, or as slowly as it likes; the camera goes there
 * in hops. Where a scene counts its beats (`cam.beat`, a number that goes up),
 * they hop on that; and otherwise every so often, never evenly. Each time
 * they stand a little differently: that is all the sideways there is, and
 * small enough for the words beside the picture.
 *
 * And once it has been told, and everybody only goes on being there, they hold
 * it and do not follow anyone (`cam.holds`; the owner, 2026-12-23: "The idle
 * animation needs to hold the camera completely still").
 *
 * AND THEY WALK ALONG THEMSELVES (`follower`; the owner, 2026-12-23: "The camera
 * is bound to the protagonist rather than being its own agent. It should track
 * the protagonist but at the camera man's discretion, which also means it has
 * inertia and slight overshoots"; and "a mild vertical hop curve to each
 * place"). Whoever we follow used to stand nailed to the middle while a building
 * went by. Now this one has a place of its own in that building, and a weight:
 * they see him go, a moment late, and come after him; the head turns first,
 * then the feet; when he hurries he gets ahead, when he slows down they are
 * past him already, and come back. Underway they are up a little, over the
 * way there, and come down on the place, just too deep.
 *
 *   const by = operator()
 *   const seen = by.sees(cam, t)       where the camera is
 *   by.cuts()                          the next picture is there at once
 *
 *   const after = follower()
 *   const off = after.goes(building, t, wide)   how far they are from standing right before him: { x, tx, y, ty, z }
 *   after.hops(t, secs)                the next slide, in the same room: up and over to that as well
 *   after.cuts()                       they stand right before him
 */
import { clamp, mix, rnd } from './kit.js';

const TAKES = 0.52; // one hop
const REST = 0.3; // at least, before the next
const HOLDS = [2.3, 5.6];
/** How differently they stand each time: the camera, and what it looks at. */
const STANDS = { x: 0.24, y: 0.07, z: 0.34, tx: 0.09, ty: 0.045, roll: 0.0035 };
const PARTS = ['x', 'y', 'z', 'tx', 'ty', 'tz', 'fov', 'roll'];

/** Gathers, goes, a hair too far, and there. */
const hop = (k) => {
  const s = k * k * k * (k * (k * 6 - 15) + 10);
  return s + 0.055 * Math.sin(Math.PI * clamp((k - 0.45) / 0.55)) ** 2;
};

export function operator() {
  const seen = {};
  let from = null;
  let to = null;
  let [t0, takes, until, beat, n, last] = [0, TAKES, 0, 0, 0, -1e9];
  const stand = (cam) => {
    const o = {};
    for (const f of PARTS) o[f] = (cam[f] ?? 0) + (STANDS[f] ? STANDS[f] * (2 * rnd(n * 5.3 + PARTS.indexOf(f) * 1.7) - 1) : 0);
    return o;
  };
  const start = (cam, t) => {
    n = 0;
    from = to = Object.fromEntries(PARTS.map((f) => [f, cam[f] ?? 0]));
    to.is = { ...cam };
    [t0, until, beat] = [t - 9, t + mix(...HOLDS, rnd(t)), cam.beat ?? 0];
  };
  return {
    cuts: () => (from = null),
    sees(cam, t) {
      if (!from || t < last || t - last > 0.7) start(cam, t);
      last = t;
      const k = clamp((t - t0) / takes);
      if (t > t0 + takes + REST) {
        // How far what they hold is from what is asked for now.
        const off = Math.hypot(...['x', 'y', 'tx', 'ty'].map((f) => (cam[f] ?? 0) - (to.is[f] ?? 0)), 0.5 * (cam.z - to.is.z));
        if ((!cam.holds && (t > until || (cam.beat ?? 0) !== beat)) || off > 0.12) {
          n += 1;
          from = to;
          to = { ...stand(cam), is: { ...cam } };
          const far = Math.hypot(to.x - from.x, to.y - from.y, 0.6 * (to.z - from.z));
          [t0, takes, beat] = [t, Math.min(TAKES + 0.16 * far, 0.95), cam.beat ?? 0];
          until = t + mix(...HOLDS, rnd(n * 7.7));
          for (const f of PARTS) seen[f] = from[f];
          return seen;
        }
      }
      const h = hop(k);
      for (const f of PARTS) seen[f] = mix(from[f], to[f], h);
      seen.y += 0.022 * Math.sin(Math.PI * k) ** 2 * (from === to ? 0 : 1);
      return seen;
    },
  };
}

const STEP = 1 / 120; // worked out in steps of its own: as smooth on a slow machine
/** How they come after something: how quickly, and how little they brake (1: never too far). */
const FEET = { fast: 4.3, brakes: 0.68 };
const EYES = { fast: 5.8, brakes: 0.7 };
const LIFT = { fast: 5, brakes: 0.62 };
const RISES = { fast: 4.4, brakes: 0.5 };
/** One thing with a weight, after another. */
const weight = ({ fast, brakes }) => ({
  p: 0,
  v: 0,
  after(to, goes) {
    this.v += (fast * fast * (to - this.p) + 2 * brakes * fast * (goes - this.v)) * STEP;
    this.p += this.v * STEP;
    // There, and still: really still.
    if (goes === 0 && Math.abs(to - this.p) < 0.0008 && Math.abs(this.v) < 0.004) [this.p, this.v] = [to, 0];
  },
});

export function follower() {
  const [feet, eyes, high, lift] = [weight(FEET), weight(EYES), weight(RISES), weight(LIFT)];
  const off = { x: 0, tx: 0, y: 0, ty: 0, z: 0 };
  let [last, was, up, lead, n, trips] = [null, 0, 0, 0, 0, ''];
  let over = null; // a hop on the spot
  return {
    cuts: () => (last = null),
    hops(t, secs) {
      over = { t, secs };
      n += 1;
    },
    /** `where(t)`: where he is in the building, `rise(t)`: how high. `trip()`: { from, to }. `wide`: as much of it as there is in the picture. */
    goes({ where, rise, trip }, t, wide = 8.7) {
      const { from, to } = trip();
      if (last == null || t < last || t - last > 6) {
        last = t;
        was = where(t);
        const v = (was - where(t - 0.01)) / 0.01;
        [up, over, lift.v] = [rise(t), null, 0];
        lift.p = up;
        [feet.p, feet.v, eyes.p, eyes.v, high.p, high.v, lead] = [was, v, was, v, 0, 0, 0];
      }
      if (`${from} ${to}` !== trips) [trips, n] = [`${from} ${to}`, n + 1];
      const far = to - from;
      // Every trip a little differently: how high, and rather before him or behind him.
      const [rises, ahead] = [mix(0.5, 0.75, rnd(n * 3.1)), Math.sign(far) * mix(-0.3, 0.45, rnd(n * 7.7 + 1))];
      while (last + STEP <= t) {
        last += STEP;
        const x = where(last);
        const v = (x - was) / STEP;
        was = x;
        const arch = Math.abs(far) > 2 ? Math.sin(Math.PI * clamp((x - from) / far)) : 0;
        const hop_ = over ? 0.55 * Math.sin(Math.PI * clamp((last - over.t) / over.secs)) : 0;
        const led = ahead * arch * arch;
        const lv = (led - lead) / STEP;
        lead = led;
        feet.after(x + led, v + lv);
        eyes.after(x + led, v + lv);
        high.after(rises * Math.max(arch, hop_), 0);
        const y = rise(last);
        lift.after(y, (y - up) / STEP);
        up = y;
      }
      // As far as the picture allows, and no further: he stays in it.
      const most = Math.min(1.35, 0.16 * wide);
      const now = where(last);
      off.x = most * Math.tanh((feet.p - now) / most);
      off.tx = most * Math.tanh((eyes.p - now) / most);
      const late = 0.8 * Math.tanh((lift.p - up) / 0.8);
      off.y = high.p + late;
      off.ty = 0.3 * high.p + 0.8 * late;
      off.z = 0.55 * high.p;
      return off;
    },
  };
}
