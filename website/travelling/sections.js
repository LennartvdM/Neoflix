/**
 * sections.js — a new section of a page is felt when it comes (the owner, 2026-12-29): "I want more vertical space between the sections and a subtle scroll snap that the user can feel as a new distinct section".
 *
 * Within a section one scrolls as anywhere. Where the next one has come up far enough, the same turn of the wheel takes it to its place, softly, and there it is held for a moment; whoever goes on, goes on.
 * Going back it is the same: at the start of a section it holds. So nothing is ever in one's way, no section is skipped by a flick, and there is no second movement after the first (the owner, 2026-12-28,
 * of a snap that waited until the scrolling was over: "There's a hesitant first twitch before it moves in at delay").
 *
 * A scrollytell has stops of its own (wider/figures/beats.js) and is left to those: of the two only one moves the text (`busy`, gesture.js).
 *
 *   const done = sections(root, () => [y, …])   the text with its own scroll, and where its sections begin, in px of it, from above to below
 */
import { WHEEL, busy } from './gesture.js';

const NEAR = { on: 0.34, back: 0.05 }; // of the height of the text: from there it is taken in
const [LEAST, MOST, PER] = [260, 620, 1.1]; // ms: at least, at most, and for each px it has to go
const HOLDS = 170; // ms it is held once it is there
const TAIL = 16; // px: what is left of a flick by then doesn't move it again
const FLING = 260; // ms: so much further a text goes by itself that a finger lets go of, at the speed it had
const ease = (k) => 1 - (1 - k ** 1.4) ** 3.4;
const KEYS = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 };

export function sections(root, starts) {
  if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const me = {};
  let [frame, going, there, last, held] = [0, 0, -Infinity, -Infinity, false]; // `going`: which way it moves; when it arrived; when the wheel last turned; whether that gesture brought it here
  const stop = () => {
    cancelAnimationFrame(frame);
    going = 0;
    root.style.overflowY = '';
    if (busy.get(root) === me) busy.delete(root);
  };
  const others = () => busy.has(root) && busy.get(root) !== me;
  const goes = (to, way) => {
    const [y, t0] = [root.scrollTop, performance.now()];
    const takes = Math.min(MOST, Math.max(LEAST, Math.abs(to - y) * PER));
    going = way;
    busy.set(root, me);
    const step = (now) => {
      const k = Math.min(1, Math.max(0, (now - t0) / takes));
      root.scrollTop = y + (to - y) * ease(k);
      if (k < 1) frame = requestAnimationFrame(step);
      else { there = performance.now(); stop(); }
    };
    frame = requestAnimationFrame(step);
  };
  /** The start of a section that a movement of `by` px comes near, or null. */
  const met = (by) => {
    const [y, h] = [root.scrollTop, root.clientHeight];
    const all = starts().map((at) => Math.min(at, root.scrollHeight - h));
    if (by > 0) {
      const next = all.find((at) => at > y + 2);
      return next !== undefined && y + by > next - NEAR.on * h ? next : null;
    }
    const before = all.findLast((at) => at < y - 2);
    return before !== undefined && y + by < before + NEAR.back * h ? before : null;
  };

  const onWheel = (event) => {
    if (event.defaultPrevented || event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const by = event.deltaY * (event.deltaMode === 1 ? WHEEL.line : event.deltaMode === 2 ? root.clientHeight : 1);
    if (event.timeStamp - last > WHEEL.gap) held = false;
    last = event.timeStamp;
    if (others()) return void event.preventDefault();
    if (going) {
      if (Math.sign(by) === going) return void event.preventDefault();
      stop(); // (the other way after all)
      return;
    }
    if (held && (performance.now() - there < HOLDS || Math.abs(by) < TAIL)) return void event.preventDefault();
    const to = met(by);
    if (to === null) return;
    event.preventDefault();
    held = true;
    goes(to, Math.sign(by));
  };

  const onKey = (event) => {
    const way = event.key === ' ' ? (event.shiftKey ? -1 : 1) : KEYS[event.key];
    if (!way || event.defaultPrevented || others() || event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input, textarea, select, button, summary, [role="button"]')) return;
    if (going) { if (going === way) event.preventDefault(); return; }
    const to = met(way * (event.key.startsWith('Arrow') ? 40 : 0.9 * root.clientHeight));
    if (to === null) return;
    event.preventDefault();
    goes(to, way);
  };

  // Under a finger the text goes with the finger; let go of, it goes on by itself, but not past the start of a section.
  let finger = [];
  const onDown = ({ touches }) => { stop(); finger = touches.length === 1 ? [[performance.now(), touches[0].clientY]] : []; };
  const onMove = ({ touches }) => {
    if (!finger.length || touches.length > 1) { finger = []; return; }
    const now = performance.now();
    finger = [...finger.filter(([t], i) => now - t < 90 || i === finger.length - 1), [now, touches[0].clientY]];
  };
  const onUp = () => {
    const [from, to] = [finger[0], finger.at(-1)];
    finger = [];
    if (!from || to[0] - from[0] < 8 || performance.now() - to[0] > 60 || others()) return;
    const by = ((from[1] - to[1]) / (to[0] - from[0])) * FLING;
    const at = Math.abs(by) > 20 ? met(by) : null;
    if (at === null) return;
    root.style.overflowY = 'hidden'; // (or it glides on under it by itself)
    goes(at, Math.sign(by));
  };
  const onGrab = (event) => { if (event.offsetX > root.clientWidth) stop(); }; // (the bar at the side)

  const on = [['wheel', onWheel, false], ['keydown', onKey, false], ['touchstart', onDown], ['touchmove', onMove], ['touchend', onUp], ['mousedown', onGrab]];
  on.forEach(([name, f, passive = true]) => root.addEventListener(name, f, { passive }));
  return () => { stop(); on.forEach(([name, f]) => root.removeEventListener(name, f)); };
}
