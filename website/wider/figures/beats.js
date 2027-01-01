/**
 * beats.js — a scrollytell goes from stop to stop, and comes to rest at one (the owner, 2026-12-28: "The scrollytells should scroll snap").
 *
 * First it let the browser scroll, waited until that was over, and then went where it should have gone: "There's a hesitant first twitch before it moves in at delay" (the owner, the same day). So here
 * a turn of the wheel, a flick or a key is not a distance but a question, on or back, and the one movement that answers it begins at once. (What is one gesture and what only its tail: travelling/gesture.js.)
 *
 * - a stop that is longer than the window is first read to its end, as any text;
 * - before the first and after the last the page scrolls as ever; whoever comes near is taken in;
 * - under a finger the text goes with the finger, and goes on from there when it lets go;
 * - the bar at the side is left alone until it is let go; a link to a part goes to that part;
 * - who asked for less motion gets none of this.
 *
 *   const stops = beats(root, { rests, goes })
 *     rests: () => [{ y, long }]     in px of the text: where each comes to rest, and how much further it can be read there
 *     goes: (n) => …                 it sets off for the n-th
 *     rest: () => …                  it is there, or somebody stopped it on its way
 *   stops()                          no more
 */
import { WHEEL, busy, gait, glider, paceOf, stepper } from '../../travelling/gesture.js';

const [NEAR, READS, MORE, DRAG, QUIET] = [0.36, 16, 0.5, 24, 130]; // how near is nearly there (of what shows of the text); how tight the spring is to the end of what one reads; how far somebody turns on for a stop more, of what shows of the text (the rest of one turn of the hand isn't one: sections.js); px a finger has to go; ms without movement
const KEYS = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 };

export function beats(root, { rests, goes = () => {}, rest = () => {} }) {
  if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  let [going, timer, leaves] = [null, 0, 0]; // `going`: to which one; `leaves`: which way it goes out of it, past the last one, while it is still under way
  const me = {};
  const pace = paceOf(root);
  const others = () => busy.has(root) && busy.get(root) !== me;
  const stop = () => { glide.stop(); leaves = 0; if (busy.get(root) === me) busy.delete(root); const was = going; going = null; root.style.overflowY = ''; if (was !== null) rest(); };
  const glide = glider(root, () => stop());
  let quick = 0; // how fast somebody clicks on
  const moves = (to, stiff) => { busy.set(root, me); const way = Math.sign(to - root.scrollTop); glide.goes(to, way * Math.max(quick, pace.now() * way), stiff); };
  /** Where one gets from `y`, that way: { n, y }; `reads`: within a long one, so far as it goes; null: that is no business of ours. */
  const next = (all, y, way, by = 0) => {
    if (!all.length) return null;
    const near = NEAR * root.clientHeight;
    const ends = (n) => all[n].y + all[n].long;
    const last = all.length - 1;
    if (y < all[0].y - 2) return way > 0 && y + by > all[0].y - near ? { n: 0, y: all[0].y } : null;
    if (y > ends(last) + 2) return way < 0 && y + by < ends(last) + near ? { n: last, y: ends(last) } : null;
    const n = all.findLastIndex((it) => it.y <= y + 2);
    if (way > 0) {
      if (y < ends(n) - 2) return { n, y: ends(n), reads: true };
      return n < last ? { n: n + 1, y: all[n + 1].y } : null;
    }
    if (y > ends(n) + 2) return { n, y: ends(n) };
    if (y > all[n].y + 2) return { n, y: all[n].y, reads: true };
    return n ? { n: n - 1, y: ends(n - 1) } : null;
  };
  const go = ({ n, y }) => { going = n; goes(n); moves(y); };
  /** Out of it, by so much more than where it was going: the page's own scrolling would be undone by the movement that is still under way. */
  const out = (by) => {
    if (going !== null) { going = null; rest(); }
    leaves = Math.sign(by);
    moves(Math.max(0, Math.min(root.scrollHeight - root.clientHeight, glide.to + by)));
  };
  /** On or back, also while it is on its way: then from where it goes. False: the page scrolls. */
  const asks = (way, by) => {
    const all = rests();
    const from = going === null ? root.scrollTop : all[going].y + (way > 0 ? all[going].long : 0);
    const to = next(all, from, way, by);
    if (!to && glide.on && Math.sign(glide.to - root.scrollTop) === way) { out(by); return true; }
    if (!to) return false;
    if (to.reads && going === null) {
      // As any text; but it doesn't run on over the end.
      if (Math.abs(to.y - root.scrollTop) > Math.abs(by) + 40) return false;
      moves(to.y, READS);
      return true;
    }
    go(to);
    return true;
  };

  // ── the wheel ──
  const feed = stepper();
  const wheel = gait();
  let more = 0; // how far somebody has turned on since the last step: they aren't held up either (sections.js)
  let [last, ours, scrolls] = [-Infinity, false, false]; // when it last turned; whether this gesture has had its answer; whether it is scrolling the page
  const onWheel = (event) => {
    if (event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    if (others()) return; // (who is moving it sees to it)
    const by = event.deltaY * (event.deltaMode === 1 ? WHEEL.line : event.deltaMode === 2 ? root.clientHeight : 1);
    if (event.timeStamp - last > WHEEL.gap) [ours, scrolls] = [false, false];
    last = event.timeStamp;
    const { notch, pulls, speed } = wheel.feed(event.timeStamp, by);
    quick = speed;
    if (leaves && Math.sign(by) === leaves) {
      event.preventDefault();
      if (notch || pulls) out(by);
      return;
    }
    if (leaves) stop(); // (the other way after all)
    let due = feed(event.timeStamp, 0, by);
    if (ours && !due) {
      more = notch || pulls ? more + Math.abs(by) : 0;
      if (more < MORE * root.clientHeight) { event.preventDefault(); return; } // the tail of what has been answered, or not enough yet for one more
      due = true;
    }
    if (due) { more = 0; wheel.mark(event.timeStamp); }
    if (!due && !scrolls) {
      // Not enough yet to know. (Where there will be something to answer it waits; elsewhere the page scrolls.)
      const to = going === null ? next(rests(), root.scrollTop, Math.sign(by), by) : {};
      if (to && !to.reads) event.preventDefault();
      return;
    }
    if (asks(Math.sign(by), by)) { event.preventDefault(); [ours, scrolls] = [true, false]; } else [ours, scrolls] = [false, true];
  };

  // ── the keys ──
  const onKey = (event) => {
    const way = event.key === ' ' ? (event.shiftKey ? -1 : 1) : KEYS[event.key];
    if (!way || others() || event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input, textarea, select, button, summary, [role="button"]')) return;
    if (event.repeat && going !== null) { event.preventDefault(); return; }
    if (asks(way, way * (event.key.startsWith('Arrow') ? 40 : 0.9 * root.clientHeight))) event.preventDefault();
  };

  // ── a finger, and the bar at the side ──
  let from = null;
  const onDown = (event) => {
    if (event.type === 'mousedown' && event.offsetX <= root.clientWidth) return;
    stop();
    clearTimeout(timer);
    from = root.scrollTop;
  };
  const lets = (now) => {
    if (from === null || others()) return;
    const [y, by] = [root.scrollTop, root.scrollTop - from];
    from = null;
    const way = Math.sign(by);
    const all = rests();
    if (!way || !all.length || Math.abs(by) < 2) return;
    // Not far enough: back to where it was.
    const small = Math.abs(by) < DRAG;
    const to = next(all, y, small ? -way : way);
    if (!to || to.reads) return;
    if (now) root.style.overflowY = 'hidden'; // (or the page glides on under it by itself)
    go(to);
  };
  const onUp = (event) => { if (event.type !== 'mouseup') { if (!event.touches?.length) lets(true); } else if (from !== null) timer = setTimeout(lets, QUIET); };

  const on = [[root, 'wheel', onWheel, false], [root, 'keydown', onKey, false], [root, 'touchstart', onDown], [root, 'touchend', onUp], [root, 'touchcancel', onUp], [root, 'mousedown', onDown], [window, 'mouseup', onUp]];
  on.forEach(([el, name, f, passive = true]) => el.addEventListener(name, f, { passive }));
  return () => { stop(); pace.done(); clearTimeout(timer); on.forEach(([el, name, f]) => el.removeEventListener(name, f)); };
}
