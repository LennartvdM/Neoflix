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
 *   const by = operator()
 *   const seen = by.sees(cam, t)       where the camera is
 *   by.cuts()                          the next picture is there at once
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
