/**
 * sections.js — a new section of a page is felt when it comes (the owner, 2026-12-29): "I want more vertical space between the sections and a subtle scroll snap that the user can feel as a new distinct section".
 *
 * Within a section one scrolls as anywhere. Where the next one has come up to halfway, the same turn of the wheel takes it to its place: quickly off, softly down. A section that one sees all of has nothing more to scroll to: from there one turn goes to the
 * next. Whoever turns on meanwhile isn't held up: every click is added to where it is going (the owner, 2026-12-29: "the user's own scrolling has to be added to the motion and not be capped by it"). Only what is left of a flick isn't: a flick that would
 * have ended a bit past the start of a section ends there, a harder one goes through. Going back it is the same.
 *
 * What it was before, and why not: held for a moment at every start (a brake for who is in a hurry); taken in only when nearly there ("it hits too late … the prior scrolling feels like a waste of scroll ticks").
 *
 * A scrollytell has stops of its own (wider/figures/beats.js) and is left to those: of the two only one moves the text (`busy`, gesture.js).
 *
 * And it comes up faint, and is all there when it is at its place (the owner, the same day: "so it increases to 100% while it comes into view" and "the reader doesn't feel gaslit about the sudden jump"): `dawns`.
 *
 *   const done = sections(root, () => [y, …], () => [[y, y], …])   the text with its own scroll; where its sections begin, in px of it, from above to below; and where its scrollytells are
 */
import { WHEEL, busy, gait, glider, paceOf } from './gesture.js';

const NEAR = { on: 0.36, back: 0.12 }; // of the height of the text: from there it is taken in
const WHOLE = 0.78; // of that height: a section with no more than this to the next is in view as a whole
const PAST = 0.5; // of that height: a flick that would have gone further past the start than this isn't stopped there
const FLING = 400; // ms: so much further a text goes by itself that a finger lets go of, at the speed it had
const LAGS = 250; // ms: after that the text is back under the fingers themselves
const KEYS = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 };

export function sections(root, starts, scrollytells = () => []) {
  if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const me = {};
  const [pace, wheel] = [paceOf(root), gait()];
  let [way, caught, free, left] = [0, null, 0, 0]; // which way it goes; the start it is going to or was brought to by this gesture; where that gesture would have got to without it; since when it goes on past one
  const stop = () => {
    glide.stop();
    root.style.overflowY = '';
    if (busy.get(root) === me) busy.delete(root);
  };
  const glide = glider(root, () => stop());
  const others = () => busy.has(root) && busy.get(root) !== me;
  const most = () => root.scrollHeight - root.clientHeight;

  /** The start of a section that a turn of `by` px from `y` leads to, or null. `rests`: it stands still there. */
  const met = (y, by, rests) => {
    const h = root.clientHeight;
    const all = starts().map((at) => Math.min(at, most()));
    const to = by > 0 ? all.find((at) => at > y + 2) : all.findLast((at) => at < y - 2);
    if (to === undefined || scrollytells().some(([a, b]) => (by > 0 ? a > y && a < to : b < y && b > to))) return null;
    if (by > 0 ? y + by > to - NEAR.on * h : y + by < to + NEAR.back * h) return to;
    const here = rests && [0, ...all].find((at) => Math.abs(at - y) < 40);
    return typeof here === 'number' && Math.abs(to - here) < WHOLE * h && Math.abs(y + by - here) > 24 ? to : null;
  };
  const sets = (to, speed) => { busy.set(root, me); glide.goes(Math.max(0, Math.min(most(), to)), speed); };
  const catches = (to, from, now, speed = pace.now()) => { [caught, free] = [to, from]; wheel.mark(now); sets(to, speed); };
  /** On from `y` while it is under way. False: there is a scrollytell there, that has its own way (beats.js). */
  const on = (y, by, now) => {
    if (scrollytells().some(([a, b]) => (by > 0 ? a > y - 2 && a < y + by + NEAR.on * root.clientHeight : b < y + 2 && b > y + by - NEAR.on * root.clientHeight))) { stop(); caught = null; return false; }
    const to = met(y, by, false);
    if (to !== null) catches(to, to, now);
    else { if (caught !== null) left = now; caught = null; sets(y + by); }
    return true;
  };

  const onWheel = (event) => {
    if (event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const by = event.deltaY * (event.deltaMode === 1 ? WHEEL.line : event.deltaMode === 2 ? root.clientHeight : 1);
    const now = event.timeStamp;
    const { fresh, notch, pulls, speed } = wheel.feed(now, by);
    if (others()) { caught = null; return; }
    if (event.defaultPrevented) return;
    const own = fresh || notch || pulls;
    if (glide.on && Math.sign(by) === way) {
      if (caught === null) {
        if (!notch && now - left > LAGS) { stop(); return; }
        if (on(glide.to, by, now)) event.preventDefault();
        return;
      }
      free += by;
      const past = (free - caught) * way > PAST * root.clientHeight;
      if (!own && !past) event.preventDefault(); // (the rest of the flick that brought it)
      else if (on(past && !own ? free - by : caught, by, now)) event.preventDefault();
      return;
    }
    if (glide.on) stop(); // (the other way after all)
    else if (caught !== null && !own && Math.sign(by) === way) {
      free += by;
      if ((free - caught) * way < PAST * root.clientHeight) { event.preventDefault(); return; }
    }
    caught = null;
    way = Math.sign(by);
    const to = met(root.scrollTop, by, true);
    if (to === null) return;
    event.preventDefault();
    catches(to, root.scrollTop + by, now, way * Math.max(speed, pace.now() * way));
  };

  const onKey = (event) => {
    const to = event.key === ' ' ? (event.shiftKey ? -1 : 1) : KEYS[event.key];
    if (!to || event.defaultPrevented || others() || event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input, textarea, select, button, summary, [role="button"]')) return;
    const by = to * (event.key.startsWith('Arrow') ? 40 : 0.9 * root.clientHeight);
    if (glide.on && to === way) { if (on(glide.to, by, event.timeStamp)) event.preventDefault(); return; }
    if (glide.on) stop();
    way = to;
    const at = met(root.scrollTop, by, true);
    if (at === null) return;
    event.preventDefault();
    catches(at, at, event.timeStamp);
  };

  // Under a finger the text goes with the finger; let go of, it goes on by itself, to the start of a section if it would have ended about there.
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
    const at = Math.abs(by) > 20 ? met(root.scrollTop, by, false) : null;
    if (at === null || (root.scrollTop + by - at) * Math.sign(by) > PAST * root.clientHeight) return;
    root.style.overflowY = 'hidden'; // (or it glides on under it by itself)
    way = Math.sign(by);
    catches(at, at, performance.now(), speed);
  };
  const onGrab = (event) => { if (event.offsetX > root.clientWidth) stop(); }; // (the bar at the side)

  const all = [['wheel', onWheel, false], ['keydown', onKey, false], ['touchstart', onDown], ['touchmove', onMove], ['touchend', onUp], ['mousedown', onGrab]];
  all.forEach(([name, f, passive = true]) => root.addEventListener(name, f, { passive }));
  return () => { stop(); pace.done(); all.forEach(([name, f]) => root.removeEventListener(name, f)); };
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
