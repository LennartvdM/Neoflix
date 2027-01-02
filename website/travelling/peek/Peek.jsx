/**
 * Peek.jsx — when a peek comes, where, and when it goes (README.md). What is in it: Card.jsx; how much: levels.js.
 *
 * One for a whole page of the site. It listens on the page and not on its links: a link that leads somewhere carries `data-peek`, an address (levels.js, `targetOf`), and that is all anybody else has to know about it.
 * One can go to it: on the way from the link to the card it waits, also where that way crosses other links, and pressed it does what its link does (the owner, 2027-01-02: "unreachable because it disappears as
 * soon as the mouse hovers off the button to the tooltip"). Whoever goes anywhere else is rid of it at once. It never lies over the link itself.
 */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Card, { worth } from './Card.jsx';
import { contextOf, levelOf, targetOf } from './levels.js';

const WARM = 350; // ms after one went, the next comes at once
const GAP = 70; // ms: from one row to the next there may be nothing under the pointer
const LEAVES = 100; // ms (peek.css, .goes)
const HEADS = 280; // ms: so long one may hold still on the way to it
const [AIR, TUCK, EDGE] = [9, 12, 10]; // px between the link and its peek; how far it lies over the column's edge; how near to that of the window it comes
const LINK = '[data-peek], .trv-pg__here a[href^="#"], .trv-pg__parts a[href^="#"]';

/** The rows of a link that goes on over the end of a line. */
const rowsOf = (el) => { const all = [...el.getClientRects()].filter((r) => r.width > 1); return all.length ? all : [el.getBoundingClientRect()]; };
/** How far a point is from a box; 0 in it. */
const farFrom = (box, x, y) => Math.hypot(Math.max(box.left - x, 0, x - box.right), Math.max(box.top - y, 0, y - box.bottom));
/** Whether who left the link at `from` and is at (x, y) now is on the way to that box: does the line from the one through the other meet it? */
function towards(box, from, x, y) {
  const [cx, cy] = [(box.left + box.right) / 2, (box.top + box.bottom) / 2];
  const far = Math.hypot(cx - from.x, cy - from.y) || 1;
  const [ax, ay] = [from.x - (12 * (cx - from.x)) / far, from.y - (12 * (cy - from.y)) / far]; // (from a little behind: the first px of a hand go anywhere)
  let [near, last] = [0, Infinity];
  for (const [a, d, least, most] of [[ax, x - ax, box.left, box.right], [ay, y - ay, box.top, box.bottom]]) {
    if (Math.abs(d) < 0.01) { if (a < least || a > most) return false; continue; }
    const [p, q] = [(least - a) / d, (most - a) / d];
    near = Math.max(near, Math.min(p, q)); last = Math.min(last, Math.max(p, q));
  }
  return near <= last;
}
const clamp = (v, least, most) => Math.max(least, Math.min(v, most));

/** Where it goes: { x, y, dx, dy } in the window. `w`, `h`: how large it is. Over the link is over what has been read already; beside a list, the list stays free. */
export function spot(el, context, w, h) {
  const [W, H] = [window.innerWidth, window.innerHeight];
  const rows = rowsOf(el);
  const box = el.getBoundingClientRect();
  const level = clamp(context.hangs ? box.top : box.top + box.height / 2 - h / 2, EDGE, H - h - EDGE);
  const whole = document.fullscreenElement; // (there the film has all of the screen: nothing is beside it)
  const by = !whole && context.by && el.closest(context.by)?.getBoundingClientRect();
  if (by && context.goes === 'edge') return { x: Math.max(EDGE, by.left - w + TUCK), y: level, dx: 8, dy: 0 };
  if (by) {
    const [right, left] = [W - by.right - AIR - EDGE, by.left - AIR - EDGE];
    if (Math.max(right, left) >= w) { const on = right >= w; return { x: on ? by.right + AIR : by.left - AIR - w, y: level, dx: on ? -8 : 8, dy: 0 }; }
  }
  if ((context.goes === 'after' || whole) && W - box.right - 2 * AIR - EDGE >= w) return { x: box.right + 2 * AIR, y: level, dx: -8, dy: 0 };
  const [first, last] = [rows[0], rows.at(-1)];
  if (first.top - AIR - h >= EDGE) return { x: clamp(first.left - 8, EDGE, W - w - EDGE), y: first.top - AIR - h, dx: 0, dy: 8 };
  return { x: clamp(last.left - 8, EDGE, W - w - EDGE), y: Math.min(last.bottom + AIR, H - h - EDGE), dx: 0, dy: -8 };
}

export default function Peek({ root, slug }) {
  const ref = useRef(null);
  const [is, setIs] = useState(null); // { el, target, level, context, said, moves }
  const [goes, setGoes] = useState(false);
  const now = useRef({});
  Object.assign(now.current, { is, goes, slug });

  useEffect(() => {
    const it = { keys: false, over: null, x: -1, y: -1, went: -Infinity, comes: 0, leaves: 0, out: 0, from: null, far: 0 };
    const isOn = (target) => !!now.current.is && !now.current.goes && !!ref.current?.contains(target);
    const linkAt = (target) => { const el = target?.closest?.(LINK); return el && root.contains(el) && !el.closest('[inert], .pk') ? el : null; };
    /** It goes; the next one may be on its way already (`hides`: that not either). */
    const fades = () => {
      clearTimeout(it.leaves); it.leaves = 0;
      if (!now.current.is || now.current.goes) return;
      it.went = performance.now();
      setGoes(true);
      it.out = setTimeout(() => { setIs(null); setGoes(false); }, LEAVES);
    };
    const hides = () => { clearTimeout(it.comes); it.comes = 0; fades(); };
    const shows = (el) => {
      clearTimeout(it.leaves); it.leaves = 0; it.comes = 0;
      const context = contextOf(el);
      const target = targetOf(el.dataset.peek || el.getAttribute('href'), now.current.slug);
      const level = levelOf(context, target);
      const said = context.name === 'film' ? '' : `${el.textContent} ${el.closest('li')?.textContent ?? ''}`; // (a sign in the film has its name only for who doesn't point)
      if (!el.isConnected || !target || !worth(target, level, said)) return void hides();
      clearTimeout(it.out);
      const was = now.current.is;
      setGoes(false);
      setIs({ el, target, level, context, said, moves: !!was && was.context === context && context.goes !== 'over' });
    };
    const arms = (el, soon = false) => {
      it.keys = soon;
      it.from = null;
      clearTimeout(it.comes);
      it.over = el;
      if (now.current.is?.el === el && !now.current.goes) { clearTimeout(it.leaves); it.leaves = 0; return; }
      const context = contextOf(el);
      // (From one row to the next it goes along at once; in a text every link has its own wait.)
      const warm = context.name !== 'text' && ((now.current.is && !now.current.goes) || performance.now() - it.went < WARM);
      it.comes = setTimeout(() => shows(el), soon ? 0 : warm ? 30 : context.rest);
    };
    const drops = () => {
      it.over = null; it.from = null;
      clearTimeout(it.comes); it.comes = 0;
      if (now.current.is && !it.leaves) it.leaves = setTimeout(fades, now.current.is.context.name === 'text' ? 0 : GAP);
    };
    /** From the link (or the card) towards the card: then it stays, whatever lies between, as long as one comes closer. */
    const heads = (x, y) => {
      const box = now.current.is && !now.current.goes && ref.current?.getBoundingClientRect();
      if (!box) return false;
      if (!it.from) { it.from = { x: it.x, y: it.y }; it.far = farFrom(box, it.x, it.y); }
      const far = farFrom(box, x, y);
      if (far > it.far + 1 || (far && !towards(box, it.from, x, y))) return false;
      if (far > it.far - 0.5 && it.leaves) return true; // (level with it: the time runs on)
      it.far = Math.min(it.far, far);
      clearTimeout(it.comes); it.comes = 0;
      clearTimeout(it.leaves);
      it.leaves = setTimeout(() => { it.leaves = 0; it.over = null; const el = linkAt(document.elementFromPoint(it.x, it.y)); if (el) arms(el); else { it.from = null; fades(); } }, HEADS);
      return true;
    };
    const away = (event) => { if (event?.target instanceof Node && isOn(event.target) && event.type !== 'scroll' && event.type !== 'wheel') return; it.over = null; hides(); };
    /** Pressed, it is its link that was pressed (with the same keys held). */
    const onPress = (event) => {
      if (!isOn(event.target)) return void away();
      event.preventDefault(); event.stopPropagation();
      const { el } = now.current.is;
      it.over = null; hides();
      el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, detail: 1, ctrlKey: event.ctrlKey, metaKey: event.metaKey, shiftKey: event.shiftKey }));
    };
    const onMove = (event) => {
      if (event.pointerType === 'touch') return;
      // (What comes by under a pointer that rests, while one scrolls, isn't pointed at.)
      if (isOn(event.target)) {
        [clearTimeout(it.leaves), clearTimeout(it.comes)];
        [it.leaves, it.comes, it.from, it.over, it.x, it.y] = [0, 0, null, now.current.is.el, event.clientX, event.clientY];
        return;
      }
      if (event.clientX === it.x && event.clientY === it.y) { if (it.from) return; if (it.over && !it.keys && linkAt(event.target) !== it.over) drops(); return; } // (but what goes from under it isn't pointed at any more)
      const el = linkAt(event.target);
      if (el !== now.current.is?.el && (it.from || (it.over && it.over === now.current.is?.el)) && heads(event.clientX, event.clientY)) { [it.x, it.y] = [event.clientX, event.clientY]; return; }
      [it.x, it.y] = [event.clientX, event.clientY];
      if (el === it.over && !it.from) return;
      if (el) arms(el); else drops();
    };
    // (The Tab key brings a link into sight, and its peek goes along.)
    // (Something that scrolls elsewhere, such as the film's list of chapters, moves nothing of it.)
    const onScroll = (event) => { const el = it.over || now.current.is?.el; if (!el || !event.target.contains(el)) return; if (it.keys) now.current.puts?.(); else away(); };
    const onFocus = (event) => { const el = event.target.matches?.(':focus-visible') && linkAt(event.target); if (el) arms(el, true); else drops(); };
    const onKey = (event) => {
      if (event.key !== 'Escape' || !now.current.is || now.current.goes) return;
      event.preventDefault();
      event.stopImmediatePropagation(); // (the page itself shuts on it: the next one is for that)
      hides();
    };
    // (Pressing it takes the focus from nobody: that would put it away before it is a click.)
    const all = [[root, 'pointermove', onMove], [root, 'pointerleave', drops], [root, 'focusin', onFocus], [root, 'focusout', drops], [root, 'pointerdown', away], [root, 'click', onPress], [root, 'scroll', onScroll], [window, 'wheel', away], [window, 'resize', away], [window, 'blur', (event) => event.target === window && away()], [root, 'mousedown', (event) => isOn(event.target) && event.preventDefault()], [window, 'keydown', onKey]];
    all.forEach(([on, name, f]) => on.addEventListener(name, f, { capture: name !== 'pointerleave', passive: name !== 'keydown' && name !== 'mousedown' }));
    // (What one pointed at first is what brought all this here: door.jsx.)
    const first = root.querySelector(`:is(${LINK}):is(:hover, :focus-visible)`);
    if (first) arms(first);
    return () => { [it.comes, it.leaves, it.out].forEach(clearTimeout); all.forEach(([on, name, f]) => on.removeEventListener(name, f, { capture: name !== 'pointerleave' })); };
  }, [root]);
  // (Another page: what it belonged to is on its way out.)
  useEffect(() => { setIs(null); setGoes(false); }, [slug]);

  // Placed before it is painted, and again if it gets another height.
  useLayoutEffect(() => {
    const box = ref.current;
    if (!is || !box) return undefined;
    const puts = () => {
      const own = (document.fullscreenElement?.contains(box) ? document.fullscreenElement : root).getBoundingClientRect(); // (it lies in the page, which may itself be on its way: CLAUDE.md, rule 11)
      const { x, y, dx, dy } = spot(is.el, is.context, box.offsetWidth, box.offsetHeight);
      Object.entries({ '--x': x - own.left, '--y': y - own.top, '--dx': dx, '--dy': dy }).forEach(([name, v]) => box.style.setProperty(name, `${Math.round(v)}px`));
    };
    puts();
    now.current.puts = puts;
    const sizes = new ResizeObserver(puts);
    sizes.observe(box);
    return () => sizes.disconnect();
  }, [is, root]);

  if (!is) return null;
  const key = is.moves ? 'goes along' : (is.target.name || '') + is.said;
  const card = (
    <div ref={ref} className={`pk${is.moves ? ' moves' : ''}${goes ? ' goes' : ''}`} aria-hidden="true" data-level={is.level} data-in={is.context.name} key={is.context.goes === 'over' ? key : is.context.name}>
      <Card target={is.target} level={is.level} said={is.said} here={slug} />
    </div>
  );
  // (On the whole screen only what is in that element is to be seen.)
  const whole = document.fullscreenElement;
  return whole?.contains(is.el) ? createPortal(card, whole) : card;
}
