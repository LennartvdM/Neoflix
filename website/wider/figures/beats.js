/**
 * beats.js — a walk goes from stop to stop, and comes to rest at one (the owner, 2026-12-28: "The scrollytells should scroll snap").
 *
 * The browser's own snapping goes to whatever is nearest, so one tick of a mouse wheel sprang back to where one was. This one goes on in the direction one was going:
 * a small push is enough for the next. It waits until the hand is off and the text has stopped, and never takes over:
 *
 * - who scrolls again while it moves, has it back at once;
 * - a stop that is longer than the window is first read to its end;
 * - before the first and after the last it only helps whoever is nearly there; the rest of the page scrolls as ever;
 * - it only follows a hand (wheel, finger, key, the bar at the side), not what the page does itself: a link to a part goes to that part;
 * - who asked for less motion gets none of this.
 *
 *   const stops = beats(root, { rests: () => [{ y, long }] })      rests: in px of the text, where each comes to rest and how much further it can be read there
 *   stops()                                                        no more
 */
const [QUIET, PUSH, NEAR, TAKES] = [130, 0.05, 0.3, 520]; // ms without movement; how far is a push, and how near is nearly there (of what shows of the text); ms
const ease = (k) => 1 - (1 - k) ** 3.4;

export function beats(root, { rests }) {
  if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  let [hand, held, from, last, timer, frame, going] = [false, false, root.scrollTop, root.scrollTop, 0, 0, false];
  const stop = () => { cancelAnimationFrame(frame); going = false; };
  const goes = (to) => {
    const [y, t0] = [root.scrollTop, performance.now()];
    going = true;
    const step = (now) => {
      const k = Math.min(1, Math.max(0, (now - t0) / TAKES));
      root.scrollTop = y + (to - y) * ease(k);
      if (k < 1) frame = requestAnimationFrame(step);
      else { going = false; hand = false; from = last = root.scrollTop; }
    };
    frame = requestAnimationFrame(step);
  };
  const settles = () => {
    if (held || going || !hand) return;
    const y = root.scrollTop;
    const way = Math.sign(y - from);
    const moved = Math.abs(y - from);
    hand = false;
    from = y;
    const all = rests();
    const high = root.clientHeight;
    if (!way || !all.length) return;
    const [first, end] = [all[0], all[all.length - 1]];
    // Outside of it: only who is nearly there, and coming.
    if (y < first.y) { if (way > 0 && first.y - y < NEAR * high) goes(first.y); return; }
    if (y > end.y) { if (way < 0 && y - end.y - end.long < NEAR * high && y > end.y + end.long) goes(end.y + end.long); return; }
    const n = all.findLastIndex((it) => it.y <= y + 1);
    const [here, next] = [all[n], all[n + 1]];
    if (Math.abs(y - here.y) < 2 || !next) return;
    // Still reading this one.
    if (y < here.y + here.long) return;
    const push = Math.min(PUSH * high, 0.3 * (next.y - here.y));
    if (way > 0) goes(y - here.y - here.long >= push || moved >= push ? next.y : here.y + here.long);
    else goes(next.y - y >= push || moved >= push ? here.y + here.long : next.y);
  };
  const waits = () => { clearTimeout(timer); timer = setTimeout(settles, QUIET); };
  const onHand = () => { if (going) { stop(); from = root.scrollTop; } if (!hand) from = root.scrollTop; hand = true; };
  const onKey = (event) => { if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(event.key)) onHand(); };
  const onDown = (event) => { held = true; if (going) stop(); if (event.type === 'touchstart' || event.offsetX > root.clientWidth) onHand(); };
  const onUp = () => { held = false; waits(); };
  const onScroll = () => { if (going) return; last = root.scrollTop; waits(); };
  const on = [[root, 'wheel', onHand], [root, 'touchstart', onDown], [root, 'touchend', onUp], [root, 'touchcancel', onUp], [root, 'mousedown', onDown], [window, 'mouseup', onUp], [root, 'keydown', onKey], [root, 'scroll', onScroll]];
  on.forEach(([el, name, f]) => el.addEventListener(name, f, { passive: true }));
  return () => { stop(); clearTimeout(timer); on.forEach(([el, name, f]) => el.removeEventListener(name, f)); };
}
