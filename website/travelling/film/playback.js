/**
 * playback.js — someone is watching the recording: it runs, stops, is run
 * back, goes on slowly.
 *
 *   ran(speeds, s)      how much of it has gone by after `s` seconds, when it runs at `speeds`: [[from, how fast], …]
 *   playback(film, speeds)
 *     .put(group, { e, now, left, clock })   film.take(group) first; the recording goes on from where it was
 *     .mark(s)          where on the line at its foot second `s` is
 */
import { clamp } from './kit.js';
import { progress } from './headcam.js';

export const ran = (speeds, s) => {
  if (s <= 0) return s;
  let sum = 0;
  speeds.forEach(([from, fast], i) => (sum += fast * clamp(s - from, 0, (speeds[i + 1]?.[0] ?? Infinity) - from)));
  return sum;
};
export function playback(film, speeds) {
  let base = null;
  return {
    put(group, { e, now, left, clock }) {
      if (!left && (!base || e < base.e)) base = { ...film.time(), e, from: ran(speeds, now) };
      if (!left) base.e = e;
      if (!base || !film.holds(group)) return;
      const run = ran(speeds, now) - base.from;
      if (left) film.on(clock);
      else film.at(base.t + run, base.clock + run, clock);
    },
    mark: (s) => (base ? progress(base.t + ran(speeds, s) - base.from) : -1),
  };
}
