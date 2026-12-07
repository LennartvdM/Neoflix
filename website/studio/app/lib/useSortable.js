/**
 * useSortable.js — drag the rows of a short list into a new order.
 *
 * Pointer events, not HTML5 drag and drop: a press that doesn't move is
 * still a click (the row opens), a press that moves 5px picks the row up,
 * and the rows it passes slide aside to show where it will land. The list
 * may run down (the Studio's column) or across (the strip beside a
 * preview), so the landing place is whichever row the pointer is over.
 * Alt + an arrow key moves the focused row one place; Escape puts a
 * dragged row back.
 *
 * `place(from, to)` says where a row may actually land (sortTabs.js's
 * placeDrop) — null when it can't move — and `onMove(from, to)` makes the
 * move. `announce` is a sentence for an aria-live region.
 */
import { useCallback, useRef, useState } from 'react';

const THRESHOLD = 5;

export function useSortable({ count, place = (from, to) => to, onMove, describe = (i) => `Item ${i + 1}`, said = (from, to) => `${describe(from)} moved to place ${to + 1}.` }) {
  const rows = useRef([]);
  const [drag, setDrag] = useState(null); // { from, to, dx, dy, shift, axis }
  const [settling, setSettling] = useState(false);
  const [announce, setAnnounce] = useState('');
  const live = useRef({ place, onMove, describe, said });
  live.current = { place, onMove, describe, said };
  const swallowClick = useRef(false);

  const finish = useCallback((d, commit) => {
    setDrag(null);
    if (!d || !commit || d.to === d.from) return;
    // The list redraws in its new order this frame: no sliding back.
    setSettling(true);
    requestAnimationFrame(() => requestAnimationFrame(() => setSettling(false)));
    setAnnounce(live.current.said(d.from, d.to));
    live.current.onMove(d.from, d.to);
  }, []);

  const onPointerDown = useCallback(
    (i) => (e) => {
      if (e.button !== 0 || e.pointerType === 'touch' || live.current.place(i, i) == null) return;
      const rects = rows.current.slice(0, count).map((el) => el?.getBoundingClientRect());
      if (rects.some((r) => !r)) return;
      const x0 = e.clientX;
      const y0 = e.clientY;
      const axis = rects.length > 1 && Math.abs(rects[0].top - rects[1].top) < rects[0].height / 2 ? 'x' : 'y';
      const r = rects[i];
      const other = rects[i + 1] || rects[i - 1];
      const gap = !other ? 0 : axis === 'y' ? Math.abs(other.top - r.top) - r.height : Math.abs(other.left - r.left) - (other.left > r.left ? r.width : other.width);
      const shift = (axis === 'y' ? r.height : r.width) + Math.max(0, gap);
      // A list that scrolls (the strip beside a preview) scrolls on when a
      // row is held near its end; positions are kept as they were at the
      // press, so the scroll since then is added back.
      const box = rows.current[i].parentElement;
      const l0 = box.scrollLeft;
      const t0 = box.scrollTop;
      let current = null;
      let last = null;
      let frame = 0;

      const over = (x, y) => {
        let best = i;
        let dist = Infinity;
        rects.forEach((q, k) => {
          const d = Math.hypot(Math.max(q.left - x, 0, x - q.right), Math.max(q.top - y, 0, y - q.bottom));
          if (d < dist) [best, dist] = [k, d];
        });
        return best;
      };
      const update = () => {
        const sl = box.scrollLeft - l0;
        const st = box.scrollTop - t0;
        const to = live.current.place(i, over(last.x + sl, last.y + st));
        current = { from: i, to: to ?? i, dx: last.x - x0 + sl, dy: last.y - y0 + st, shift, axis };
        setDrag(current);
      };
      const edge = () => {
        frame = 0;
        if (!current) return;
        const b = box.getBoundingClientRect();
        const [p, lo, hi] = axis === 'x' ? [last.x, b.left, b.right] : [last.y, b.top, b.bottom];
        const speed = p < lo + 32 ? -8 : p > hi - 32 ? 8 : 0;
        if (!speed) return;
        const before = axis === 'x' ? box.scrollLeft : box.scrollTop;
        if (axis === 'x') box.scrollLeft += speed;
        else box.scrollTop += speed;
        if ((axis === 'x' ? box.scrollLeft : box.scrollTop) === before) return;
        update();
        frame = requestAnimationFrame(edge);
      };
      const move = (ev) => {
        last = { x: ev.clientX, y: ev.clientY };
        if (!current && Math.hypot(last.x - x0, last.y - y0) < THRESHOLD) return;
        ev.preventDefault();
        update();
        if (!frame) frame = requestAnimationFrame(edge);
      };
      const up = () => {
        stop();
        if (current) {
          // Released over another row, the click goes to neither: forget it after this task.
          swallowClick.current = true;
          setTimeout(() => (swallowClick.current = false), 0);
        }
        finish(current, true);
      };
      const key = (ev) => {
        if (ev.key !== 'Escape' || !current) return;
        ev.preventDefault();
        stop();
        swallowClick.current = false;
        finish(current, false);
      };
      const stop = () => {
        cancelAnimationFrame(frame);
        frame = 0;
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        window.removeEventListener('keydown', key, true);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
      window.addEventListener('keydown', key, true);
    },
    [count, finish]
  );

  const onKeyDown = useCallback(
    (i) => (e) => {
      if (!e.altKey) return;
      const step = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key];
      if (!step) return;
      e.preventDefault();
      // The next place it may go: past a run it can't stand inside (the
      // papers, for the page heading), and nowhere when nothing is free.
      let to = null;
      for (let k = i + step; k >= 0 && k < count; k += step) {
        const t = live.current.place(i, k);
        if (t != null && t !== i) {
          to = t;
          break;
        }
      }
      if (to == null || to === i) {
        setAnnounce(`${live.current.describe(i)} can’t move further.`);
        return;
      }
      finish({ from: i, to }, true);
      // Keep the keyboard on the row that moved.
      requestAnimationFrame(() => rows.current[to]?.focus());
    },
    [count, finish]
  );

  // A drag ends with a click on the row it started on: that click isn't one.
  const onClickCapture = useCallback((e) => {
    if (!swallowClick.current) return;
    swallowClick.current = false;
    e.preventDefault();
    e.stopPropagation();
  }, []);

  /** Props for row `i`. */
  const rowProps = (i) => {
    let transform;
    if (drag) {
      const { from, to, dx, dy, shift, axis } = drag;
      if (i === from) transform = `translate(${axis === 'x' ? dx : 0}px, ${axis === 'y' ? dy : 0}px)`;
      else if (from < to && i > from && i <= to) transform = axis === 'y' ? `translateY(${-shift}px)` : `translateX(${-shift}px)`;
      else if (to < from && i >= to && i < from) transform = axis === 'y' ? `translateY(${shift}px)` : `translateX(${shift}px)`;
    }
    return {
      ref: (el) => (rows.current[i] = el),
      onPointerDown: onPointerDown(i),
      onKeyDown: onKeyDown(i),
      onClickCapture,
      draggable: false, // a link would start the browser's own drag
      'data-sort': live.current.place(i, i) == null ? 'fixed' : drag?.from === i ? 'dragging' : drag ? 'shifting' : settling ? 'settling' : 'idle',
      style: transform ? { transform } : undefined,
    };
  };

  return { rowProps, dragging: drag != null, announce };
}
