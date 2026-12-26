/**
 * operator.js — whoever holds the camera.
 *
 * IN A ROOM THEY STAND STILL (the owner, 2026-12-23: "The camera should also
 * remain fixed during the scheduler frame. There's multiple moments where it's
 * appropriate to fix the camera, like when they're in a room"; and before
 * that: "the idle animation needs to hold the camera completely still"). A
 * room has one picture, with room in it for all that happens there; whoever
 * wants to be seen has to be in it. More scenes in the same room have the very
 * same one (`ROOMS`). It used to hop from beat to beat, and every so often of its own accord.
 *
 * A scene says where the picture should be (`cam`). Is that somewhere else, they go
 * there in one movement: they gather, go, a hair too far, and there. Is it
 * still on its way itself, they come along with it, and do not aim twice.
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
 *   const seen = by.sees(cam, t, now)  where the camera is
 *   by.cuts()                          the next picture is there at once
 *   by.leaves(cam)                     another scene: what they were at is over, they go on from where they are (or from `cam`: where the picture was, by another hand)
 *
 *   const after = follower()
 *   const off = after.goes(building, t, wide)   how far they are from standing right before him: { x, tx, y, ty, z }
 *   after.cuts()                       they stand right before him
 */
import { clamp, mix, rnd } from './kit.js';

/**
 * How a room is seen in which more than one scene happens: exactly the same for all of them, for the
 * camera stands still in a room (the owner, 2026-12-23). Of the others each has its own.
 */
export const ROOMS = {
  beside: { x: 0.2, y: 2.15, z: 10.4, tx: 0.2, ty: 1.62, tz: 0 }, // and offer
  desk: { x: 1.1, y: 3.0, z: 10.2, tx: 0.25, ty: 1.75, tz: -1 }, // and notes, peer
  together: { x: 0.15, y: 3.6, z: 13.4, tx: 0, ty: 2.02, tz: 0 }, // and packet
};

const TAKES = 0.7; // one movement, and as much more as it is far
const PARTS = ['x', 'y', 'z', 'tx', 'ty', 'tz', 'fov', 'roll'];
const at = (cam) => Object.fromEntries(PARTS.map((f) => [f, cam[f] ?? 0]));
const apart = (a, b) => Math.max(...PARTS.map((f) => Math.abs(a[f] - b[f])));

/** Gathers, goes, a hair too far, and there. */
const hop = (k) => {
  const s = k * k * k * (k * (k * 6 - 15) + 10);
  return s + 0.03 * Math.sin(Math.PI * clamp((k - 0.45) / 0.55)) ** 2;
};

export function operator() {
  let [seen, from, asked] = [null, null, null];
  let [t0, takes, still, last] = [0, TAKES, 0, -1e9];
  return {
    cuts: () => (seen = null),
    leaves: (cam = seen) => cam && ([seen, asked, from] = [at(cam), at(cam), null]),
    /** `cam`: where the picture should be. `now`: where it is, if they have only just taken over. */
    sees(cam, t, now = cam) {
      const to = at(cam);
      if (!seen || t < last || t - last > 0.7) [seen, asked, from] = [at(now), at(now), null];
      last = t;
      const moved = apart(to, asked) > 1e-4;
      if (moved) still = t;
      if (!from && moved) {
        const far = Math.hypot(to.x - seen.x, to.y - seen.y, 0.6 * (to.z - seen.z));
        [from, t0, takes] = [{ ...seen }, t, Math.min(TAKES + 0.24 * far, 1.6)];
      }
      asked = to;
      if (from) {
        const k = clamp((t - t0) / takes);
        for (const f of PARTS) seen[f] = mix(from[f], to[f], hop(k));
        if (k >= 1 && t - still > 0.1) from = null;
      }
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
  return {
    cuts: () => (last = null),
    /** `where(t)`: where he is in the building, `rise(t)`: how high. `trip()`: { from, to }. `wide`: as much of it as there is in the picture. */
    goes({ where, rise, trip }, t, wide = 8.7) {
      const { from, to } = trip();
      if (last == null || t < last || t - last > 6) {
        last = t;
        was = where(t);
        const v = (was - where(t - 0.01)) / 0.01;
        [up, lift.v] = [rise(t), 0];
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
        const led = ahead * arch * arch;
        const lv = (led - lead) / STEP;
        lead = led;
        feet.after(x + led, v + lv);
        eyes.after(x + led, v + lv);
        high.after(rises * arch, 0);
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
