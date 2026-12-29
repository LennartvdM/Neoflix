/**
 * sections.js — a new section of a page is felt when it comes (the owner, 2026-12-29): "I want more vertical space between the sections and a subtle scroll snap that the user can feel as a new distinct section".
 *
 * Within a section one scrolls as anywhere. Where the one before has as good as left and the next is nearly there (never while its last lines are still being read: "gentler so it doesn't bumrush the reader"), the same turn of the wheel takes it to its place, softly, and there it is held for a moment; whoever goes on, goes on.
 * Going back it is the same: at the start of a section it holds. So nothing is ever in one's way, no section is skipped by a flick, and there is no second movement after the first (the owner, 2026-12-28,
 * of a snap that waited until the scrolling was over: "There's a hesitant first twitch before it moves in at delay").
 *
 * A scrollytell has stops of its own (wider/figures/beats.js) and is left to those: of the two only one moves the text (`busy`, gesture.js).
 *
 * And it comes up faint, and is all there when it is at its place (the owner, the same day: "so it increases to 100% while it comes into view" and "the reader doesn't feel gaslit about the sudden jump"): `dawns`.
 *
 *   const done = sections(root, () => [y, …])   the text with its own scroll, and where its sections begin, in px of it, from above to below
 */
import { WHEEL, busy, glides, lasts, paceOf } from './gesture.js';

const NEAR = { on: 0.13, back: 0.04 }; // of the height of the text: from there it is taken in. (Between two sections there is a fifth of it: `--apart`.)
const HOLDS = 140; // ms it is held once it is there
const TAIL = 16; // px: what is left of a flick by then doesn't move it again
const [STILL, AS] = [450, 0.6]; // but fingers that are still pulling do: after so many ms a flick has faded to a quarter, and a pull hasn't
const FLING = 400; // ms: so much further a text goes by itself that a finger lets go of, at the speed it had
const KEYS = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 };

export function sections(root, starts) {
  if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const me = {};
  const pace = paceOf(root);
  let [pull, strong] = [0, 0]; // how hard the wheel turns now, evened out; and how hard when it arrived
  let [frame, going, there, last, held] = [0, 0, -Infinity, -Infinity, false]; // `going`: which way it moves; when it arrived; when the wheel last turned; whether that gesture brought it here
  const stop = () => {
    cancelAnimationFrame(frame);
    going = 0;
    root.style.overflowY = '';
    if (busy.get(root) === me) busy.delete(root);
  };
  const others = () => busy.has(root) && busy.get(root) !== me;
  const goes = (to, way, speed = pace.now() * way) => {
    const [y, t0] = [root.scrollTop, performance.now()];
    const takes = lasts(to - y);
    const far = glides(to - y, takes, speed);
    going = way;
    busy.set(root, me);
    const step = (now) => {
      const k = Math.min(1, Math.max(0, (now - t0) / takes));
      root.scrollTop = y + (to - y) * far(k);
      if (k < 1) frame = requestAnimationFrame(step);
      else { there = performance.now(); strong = pull; stop(); }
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
    if (event.timeStamp - last > WHEEL.gap) { held = false; pull = Math.abs(by); }
    last = event.timeStamp;
    pull += (Math.abs(by) - pull) * 0.2;
    if (others()) return void event.preventDefault();
    if (going) {
      if (Math.sign(by) === going) return void event.preventDefault();
      stop(); // (the other way after all)
      return;
    }
    const since = performance.now() - there;
    if (held && since > STILL && pull > strong * AS) held = false;
    if (held && (since < HOLDS || Math.abs(by) < TAIL)) return void event.preventDefault();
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
    const speed = (from[1] - to[1]) / (to[0] - from[0]);
    const by = speed * FLING;
    const at = Math.abs(by) > 20 ? met(by) : null;
    if (at === null) return;
    root.style.overflowY = 'hidden'; // (or it glides on under it by itself)
    goes(at, Math.sign(by), Math.abs(speed));
  };
  const onGrab = (event) => { if (event.offsetX > root.clientWidth) stop(); }; // (the bar at the side)

  const on = [['wheel', onWheel, false], ['keydown', onKey, false], ['touchstart', onDown], ['touchmove', onMove], ['touchend', onUp], ['mousedown', onGrab]];
  on.forEach(([name, f, passive = true]) => root.addEventListener(name, f, { passive }));
  return () => { stop(); pace.done(); on.forEach(([name, f]) => root.removeEventListener(name, f)); };
}

const [FAINT, FROM] = [0.3, 0.62]; // how faint it begins; and how far from its place, of the height of the text
const [STAYS, HALF, SLOW] = [2200, 0.4, 1400]; // ms somebody stays where they are: what has come up so far by then is there in full, or it can't be read; and ms that takes, so that nothing jumps

/**
 * Each section comes out of the faint as it comes up, by where it is and not by the clock: so it goes with whatever moves the text, a wheel, a finger or the catch above. Once it is there it stays, also when one goes back;
 * out of sight below it is faint again. The end of a page that can't get to its place is there when the page is at its end.
 *
 *   const done = dawns(root, () => [[el, y], …])   the sections, and where each begins, in px of the text
 */
export function dawns(root, all) {
  if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const there = new WeakSet();
  let timer = 0;
  const shows = (el, k, slow) => {
    if (slow) el.style.transition = `opacity ${SLOW}ms ease-in-out`;
    if (k >= 1) there.add(el);
    el.style.opacity = k >= 1 ? '' : k.toFixed(3);
  };
  const looks = (rests = false) => {
    const [y, h] = [root.scrollTop, root.clientHeight];
    const most = root.scrollHeight - h;
    for (const [el, at] of all()) {
      const far = (Math.min(at, most) - y) / h;
      if (at - y > h) { there.delete(el); el.style.transition = ''; }
      if (there.has(el)) continue;
      const stays = rests === true && far < HALF;
      shows(el, stays ? 1 : 1 - (1 - FAINT) * Math.min(1, Math.max(0, far - 0.01) / FROM), stays);
    }
  };
  const onScroll = () => { looks(); clearTimeout(timer); timer = setTimeout(looks, STAYS, true); };
  const onFocus = ({ target }) => { const it = all().find(([el]) => el.contains(target)); if (it && !there.has(it[0])) shows(it[0], 1, true); };
  const sizes = new ResizeObserver(onScroll);
  sizes.observe(root);
  if (root.firstElementChild) sizes.observe(root.firstElementChild);
  onScroll();
  root.addEventListener('scroll', onScroll, { passive: true });
  root.addEventListener('focusin', onFocus);
  return () => {
    clearTimeout(timer);
    sizes.disconnect();
    root.removeEventListener('scroll', onScroll);
    root.removeEventListener('focusin', onFocus);
    all().forEach(([el]) => { el.style.opacity = ''; el.style.transition = ''; });
  };
}
