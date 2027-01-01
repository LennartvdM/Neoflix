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

/**
 * How a text goes to a place by itself: it sets off quickly and lands softly, as something heavy on a spring that never swings past. It has no length of its own, only a place to go to, and that may move while it is under way: so whoever
 * scrolls on during it gets there sooner and further (the owner, 2026-12-29: "the user's own scrolling has to be added to the motion and not be capped by it").
 *
 *   const glide = glider(root, () => …)      it has arrived
 *   glide.goes(to, speed, stiff)             where to, in px of the text; the speed it already had, in px per ms; how tight the spring is
 */
export function glider(root, arrives) {
  let [frame, x, v, to, t, w] = [0, 0, 0, 0, 0, 10];
  const step = (now) => {
    const dt = Math.max(0, now - t) / 1000;
    t = Math.max(t, now);
    const [d, e] = [x - to, Math.exp(-w * dt)];
    const c = v + w * d;
    x = to + (d + c * dt) * e;
    v = (v - w * c * dt) * e;
    const there = Math.abs(to - x) < 0.6 && Math.abs(v) < 20;
    root.scrollTop = there ? to : x;
    frame = there ? 0 : requestAnimationFrame(step);
    if (there) arrives();
  };
  return {
    goes: (target, speed = 0, stiff = 10) => {
      [to, w] = [target, stiff];
      if (frame) { // (under way: a looser spring, or a place nearer by, would swing past it and come back)
        const far = to - x;
        if (v * far > 0) v = Math.sign(far) * Math.min(Math.abs(v), Math.abs(far) * w);
        return;
      }
      [x, t] = [root.scrollTop, performance.now()];
      v = Math.sign(to - x) * Math.min(Math.abs(to - x) * w, Math.max(0, speed * 1000 * Math.sign(to - x)));
      frame = requestAnimationFrame(step);
    },
    stop: () => { cancelAnimationFrame(frame); frame = 0; },
    get on() { return frame !== 0; },
    get to() { return to; },
  };
}

/**
 * What kind of turn of the wheel this is. `fresh`: after a pause, so a gesture of its own. `notch`: a click of a mouse's wheel. `pulls`: of a trackpad, fingers that go on pulling; what is left of a flick only fades (measured since `mark`). `holds`: they have done so for longer than one stroke of the fingers takes. `speed`: how fast such clicks follow each other, in px per ms.
 */
export function gait() {
  let [last, was, pull, most, at] = [-Infinity, 0, 0, 0, -Infinity];
  return {
    feed: (t, by) => {
      const [size, gap] = [Math.abs(by), t - last];
      const fresh = gap > WHEEL.gap;
      const notch = size >= 40 && (gap >= 35 || size === was);
      pull = fresh ? size : pull + (size - pull) * (1 - Math.exp(-gap / 60)); // (by the clock: one trackpad sends twice as often as another)
      most = Math.max(most, pull);
      [last, was] = [t, size];
      const pulls = !fresh && t - at > 250 && pull > 0.75 * most;
      return { fresh, notch, pulls, holds: pulls && t - at > 550, speed: notch && !fresh ? Math.min(3, size / Math.max(16, gap)) : 0 };
    },
    mark: (t) => { [at, most] = [t, 0]; },
  };
}

/** The speed of a text that is being scrolled, in px per ms (below zero: up). */
export function paceOf(root) {
  let seen = [];
  const looks = () => { seen = [...seen.slice(-3), [performance.now(), root.scrollTop]]; };
  root.addEventListener('scroll', looks, { passive: true });
  return {
    now: () => {
      const [a, b] = [seen[0], seen.at(-1)];
      return seen.length > 1 && performance.now() - b[0] < 60 && b[0] - a[0] > 4 ? (b[1] - a[1]) / (b[0] - a[0]) : 0;
    },
    done: () => root.removeEventListener('scroll', looks),
  };
}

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
