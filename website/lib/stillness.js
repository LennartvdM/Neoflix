/**
 * stillness.js — a visitor's "stop moving", for everything on the site that
 * moves by itself: the background loops, the pictures that change on their
 * own, the map that travels, the bouncing arrows.
 *
 * Accessibility law asks for this (WCAG 2.2.2): what starts by itself, lasts
 * longer than five seconds and stands beside something to read, has to be
 * stoppable. Someone whose device asks for less motion starts still.
 *
 * Kept for this visit only, in memory. Nothing is stored (CLAUDE.md, rule 8).
 *
 * Videos need no code of their own: one that starts while the visitor wants
 * stillness is paused here. What moves in another way asks `useStill()`, and
 * says with `moves()` that it is in view, so that the button shows
 * (shared/PauseButton.jsx).
 */
import { useSyncExternalStore } from 'react';

const page = typeof document === 'undefined' ? null : document;
let still = !!page && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
let moving = false;
const held = new Set(); // videos stopped here, to go on later
const movers = new Set(); // what moves without being a video
const listeners = new Set();
const tell = () => listeners.forEach((fn) => fn());
const watch = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

const inView = (el) => {
  const b = el.getBoundingClientRect();
  return b.width > 0 && b.bottom > 0 && b.right > 0 && b.top < window.innerHeight && b.left < window.innerWidth;
};
const ownPlayer = (video) => video.dataset.clip !== undefined; // IllustrationClip asks useStill() itself

let timer = null;
/** Is anything moving? Asked a moment after a change: one clip often stops as the next starts. */
export function lookAgain() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    const now = movers.size > 0 || [...page.querySelectorAll('video')].some((v) => !v.paused);
    if (now !== moving) {
      moving = now;
      tell();
    }
  }, 350);
}

export function setStill(want) {
  still = want;
  page.documentElement.toggleAttribute('data-still', still);
  if (still) {
    for (const v of page.querySelectorAll('video')) if (!v.paused) hold(v);
  } else {
    for (const v of held) if (v.isConnected && inView(v)) v.play().catch(() => {});
    held.clear();
  }
  tell();
  lookAgain();
}

function hold(video) {
  if (!ownPlayer(video)) held.add(video);
  video.pause();
}

/** Something that isn't a video moves, and is in view. Returns how to take that back. */
export function moves() {
  const it = {};
  movers.add(it);
  lookAgain();
  return () => {
    movers.delete(it);
    lookAgain();
  };
}

if (page) {
  page.documentElement.toggleAttribute('data-still', still);
  // `play` doesn't bubble; the capture phase sees it all the same.
  page.addEventListener('play', (e) => {
    if (still && e.target instanceof HTMLVideoElement) hold(e.target);
    lookAgain();
  }, true);
  page.addEventListener('pause', lookAgain, true);
}

export const useStill = () => useSyncExternalStore(watch, () => still, () => false);
export const useMoving = () => useSyncExternalStore(watch, () => moving, () => false);
