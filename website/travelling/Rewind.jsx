import React, { useEffect, useRef } from 'react';
import { clamp, ease, mix } from './film/kit.js';
import { SHEET, marker } from './film/marker.js';
import { BOARD } from './film/scenes/teach.js';

/**
 * The story, run back to its beginning (autoplay.js). The owner, 2027-01-02: "a rewind animation (its own, one that condenses the rewind in a way that doesn't overload
 * the dom by omitting details)".
 *
 * So it isn't the film backwards. The class at the whiteboard has just had the whole story again, as a drawing that moves (film/marker.js): that drawing is run back. From
 * the whiteboard it is the board itself, which comes up until it is all there is; from another place a board comes before it. Line after line goes off it, to the first, and an
 * empty board is an empty room: there the film begins anew. One canvas; the film under it rests meanwhile.
 *
 * `from`: the second of the drawing; `onBoard`: it stands in the picture already; `onBegin`: it is empty, the beginning may be put under it; `onDone`: and it is gone.
 */
const UP = 820; // it comes up (ms)
const WAITS = 340; // and begins to run
const RUNS = (from) => 1300 + 110 * from;
const EMPTY = 240;
const CLEARS = 800;
const FAST = 24; // drawings a second, and the hand trembles in `SHAKES` of them
const SHAKES = 9;
const DOTS = 340;

export default function Rewind({ from, onBoard, flightRef, w, h, onBegin, onDone }) {
  const ref = useRef(null);
  const doesRef = useRef({});
  doesRef.current = { onBegin, onDone };
  useEffect(() => {
    const el = ref.current;
    const film = marker({ dots: DOTS });
    const { canvas } = film;
    canvas.className = 'trv-rewind__board';
    const k = Math.min((w * 0.9) / SHEET.w, (h * 0.84) / SHEET.h);
    const at = { x: (w - SHEET.w * k) / 2, y: (h - SHEET.h * k) / 2 };
    Object.assign(canvas.style, { left: `${at.x}px`, top: `${at.y}px`, width: `${SHEET.w * k}px`, height: `${SHEET.h * k}px` });
    el.append(canvas);
    const chapterAt = (u) => film.titles.filter((title) => title.at <= u).length - 1;
    film.draw(from, { chapter: chapterAt(from) });
    // Where the board stands in the picture, its plate and what is drawn on it.
    const box = ([x0, y0, x1, y1, z]) => { const [a, b] = [flightRef.current.where?.(x0, y1, z), flightRef.current.where?.(x1, y0, z)]; return a && b ? { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y } : null; };
    const [plate, sheet] = onBoard ? [box(BOARD.plate), box(BOARD.sheet)] : [];
    const goes = { duration: UP, easing: 'cubic-bezier(0.62, 0, 0.18, 1)', fill: 'backwards' };
    if (plate && sheet && plate.w > 40) {
      el.animate([{ clipPath: `inset(${plate.y}px ${w - plate.x - plate.w}px ${h - plate.y - plate.h}px ${plate.x}px round ${0.12 * (plate.w / 5.2)}px)` }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], goes);
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, fill: 'backwards' });
      canvas.animate([{ transform: `translate(${sheet.x - at.x}px, ${sheet.y - at.y}px) scale(${sheet.w / (SHEET.w * k)}, ${sheet.h / (SHEET.h * k)})` }, { transform: 'none' }], goes);
    } else {
      el.animate([{ opacity: 0, filter: 'blur(10px)' }, { opacity: 1, filter: 'blur(0px)' }], { duration: 420, easing: 'ease-out', fill: 'backwards' });
      canvas.animate([{ transform: 'scale(1.05)' }, { transform: 'none' }], goes);
    }
    const runs = RUNS(from);
    const began = performance.now();
    let [raf, nth, stage] = [0, -1, 0];
    let gone = 0;
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const t = now - began;
      if (t > UP && stage === 0) { stage = 1; flightRef.current.covered = true; }
      const s = clamp((t - WAITS) / runs);
      const n = Math.floor((t / 1000) * FAST);
      if (n !== nth && s < 1) {
        nth = n;
        const u = from * (1 - ease.io(s));
        const fast = Math.sin(Math.PI * clamp(s * 1.04)) ** 0.6;
        film.draw(u, { chapter: chapterAt(u), back: { k: fast, t: t / 1000 }, boil: Math.floor((t / 1000) * SHAKES) });
      }
      if (s >= 1 && stage === 1) { stage = 2; film.draw(-1); gone = now; }
      if (stage === 2 && now - gone > EMPTY) {
        stage = 3;
        flightRef.current.covered = false;
        doesRef.current.onBegin();
        // (What is under it has been drawn once by then: that is the one picture that may take a moment.)
        requestAnimationFrame(() => requestAnimationFrame(() => {
          el.animate([{ opacity: 1, filter: 'blur(0px)' }, { opacity: 0, filter: 'blur(8px)' }], { duration: CLEARS, easing: 'ease-in-out', fill: 'forwards' }).finished.then(() => doesRef.current.onDone()).catch(() => {});
        }));
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      flightRef.current.covered = false;
      film.dispose();
      canvas.remove();
    };
  }, []);
  return <div className="trv-rewind" ref={ref} aria-hidden="true" />;
}
