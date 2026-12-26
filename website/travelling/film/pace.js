/**
 * What a machine gives up that cannot keep up, and in what order. Told how long each frame took
 * (seconds), it says now and then what is to be done: `{ ratio, thrift, shadows }`, all three, or null
 * when nothing changes. Node-safe; `scripts/travelling-pace.mjs` tries it on machines that are not there.
 *
 * 1. `thrift`: the shadows are drawn every other frame, and so is a recording that is only on a screen. Nobody
 *    sees it, and it is a fifth to a third of the work.
 * 2. Fewer pixels, in two steps; and then it looks whether that helped. It does when it is the filling in
 *    that takes long. When it is not, they come back: a coarse picture that is as slow as it was is only coarse.
 * 3. No shadows, and no line round things: half of what is left of the work. (People keep theirs, outline.js.)
 * 4. And if the pixels helped, fewer once more: that is when it begins to look blurred, so it comes last.
 */
const SLOW = 0.03; // seconds a frame: not quite 60 of them a second any more, but 30. For that only what nobody sees goes
const TOO_SLOW = 0.036; // under 30: for that also what one does see
const OFTEN = 50; // that many more slow ones than quick ones, and something has to be done
const RESTS = 12; // after a change the first few take longer: they do not count
const LOOKS = 60; // so many frames, before and after
const HELPS = 0.88; // it has to come down to this
const COARSER = 0.75;
const LEAST = 0.45;

/** `thrift`: a phone begins with the first of these: nobody sees it, and it need not falter first. */
export function makePace({ thrift = false } = {}) {
  const is = { ratio: 1, thrift, shadows: true };
  let slow = 0;
  let rests = 0;
  let took = [];
  let before = 0; // what a frame took with all its pixels
  let pixels = 'untried'; // 'trying', 'help', 'no help'
  const mean = () => took.reduce((a, b) => a + b, 0) / Math.max(took.length, 1);
  const now = (change) => {
    Object.assign(is, change);
    [slow, rests, took] = [0, RESTS, []];
    return { ...is };
  };
  return (step) => {
    if (rests > 0) {
      rests -= 1;
      return null;
    }
    took.push(step);
    if (took.length > LOOKS) took.shift();
    slow = Math.max(0, slow + (step > (is.thrift ? TOO_SLOW : SLOW) ? 1 : -1));
    if (slow <= OFTEN || took.length < LOOKS) return null;
    if (!is.thrift) return now({ thrift: true });
    if (pixels === 'untried') {
      before = mean();
      pixels = 'trying';
      return now({ ratio: COARSER });
    }
    if (pixels === 'trying' && is.ratio === COARSER) return now({ ratio: COARSER ** 2 });
    if (pixels === 'trying') {
      pixels = mean() < before * HELPS ? 'help' : 'no help';
      if (pixels === 'no help') return now({ ratio: 1, shadows: false });
    }
    if (is.shadows) return now({ shadows: false });
    return pixels === 'help' && is.ratio * COARSER > LEAST - 0.03 ? now({ ratio: is.ratio * COARSER }) : null;
  };
}
