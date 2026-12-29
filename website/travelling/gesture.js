/**
 * One gesture is one step.
 *
 * A trackpad goes on sending after the fingers have left it: 1.2 to 2
 * seconds of ever smaller deltas. That tail must not carry the reader
 * further, but it may not swallow their next flick either, and the two
 * run into each other without a pause. What tells them apart: a tail
 * only fades. So after a step nothing counts until
 *   - it has been quiet for `gap` ms, or
 *   - what had faded to less than half picks up again to more than
 *     twice that (`again`, and at least `fresh` px), or
 *   - it goes another way altogether.
 * The last two only `rest` ms after the step: a flick is itself uneven.
 *
 * Node-safe: scripts/travelling-gestures.mjs runs it on recordings.
 */
export const WHEEL = { threshold: 40, gap: 160, line: 16, aim: 8, window: 60, rest: 300, again: 2, fresh: 24 };

/** The text that is being moved, and by whom: two of them at once never (sections.js, wider/figures/beats.js). */
export const busy = new WeakMap();

/** Feed it each wheel event in px; it answers [x, y] when a step is due. */
export function stepper() {
  let last = -Infinity;
  let sum = [0, 0];
  let step = null; // the way the last step went, while its gesture lasts
  let at = 0;
  let peak = 0;
  let low = 0;
  let recent = [];
  const start = () => {
    step = null;
    sum = [0, 0];
  };
  return (t, x, y) => {
    if (t - last > WHEEL.gap) {
      start();
      recent = [];
    }
    last = t;
    recent.push([t, x, y]);
    recent = recent.filter((r) => t - r[0] < WHEEL.window);
    if (step) {
      // How far it went in the last moment: single events are too uneven.
      const now = recent.reduce((s, r) => [s[0] + r[1], s[1] + r[2]], [0, 0]);
      const along = now[0] * step[0] + now[1] * step[1];
      const other = Math.hypot(now[0] - along * step[0], now[1] - along * step[1]);
      const speed = Math.hypot(...now);
      if (t - at < WHEEL.rest) {
        peak = speed;
        low = speed;
        return null;
      }
      const picksUp = low < peak / 2 && speed > low * WHEEL.again && speed - low >= WHEEL.fresh;
      // Still speeding up: a slow drag, not a tail yet.
      if (speed > peak) low = speed;
      peak = Math.max(peak, speed);
      low = Math.min(low, speed);
      const turns = speed >= WHEEL.fresh && (along < -speed / 2 || other > Math.abs(along) * 2);
      if (!picksUp && !turns) return null;
      start();
    }
    sum = [sum[0] + x, sum[1] + y];
    if (Math.max(Math.abs(sum[0]), Math.abs(sum[1])) < WHEEL.threshold) return null;
    step = Math.abs(sum[0]) > Math.abs(sum[1]) ? [Math.sign(sum[0]), 0] : [0, Math.sign(sum[1])];
    at = t;
    return sum;
  };
}
