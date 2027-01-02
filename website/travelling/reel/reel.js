/**
 * reel.js — the session film, played by the site itself (README.md). There is one of it: one <video>, that moves to the frame it has to stand in (Reel.jsx) and plays on while it does.
 * Whoever quotes the film asks for a moment of it (`press`), and whoever wants to know what is being said listens (`useReel`).
 */
import { useSyncExternalStore } from 'react';
import { SESSION_FILE } from '../../system/content/films.js';
import { SUBTITLES } from './subtitles.js';

/** Where the film is, or null: then a quote is only a quote. (`NEOFLIX_FILM`: the preview has a copy of its own, and a check a film that says what second it is.) */
export const FILE = (globalThis.NEOFLIX_FILM ?? SESSION_FILE) || null;

const STAYS = 7000; // ms it waits when a quote is over, for who wants to hear more; then it goes, and the cartoon is back
const FADES = 420; // ms: reel.css has the same
let is = { on: false, host: 'side', at: 0, to: null, t: 0, plays: false, waits: false, rests: false, fails: false, from: null, subtitles: true };
let film = null;
let leaves = 0;
let looked = false; // it holds because somebody looks at a sign in it
const all = new Set();
const say = (more) => { is = { ...is, ...more }; all.forEach((tell) => tell()); };
const listen = (tell) => { all.add(tell); return () => all.delete(tell); };
/** What one wants to know of it: `useReel((s) => s.plays)`. What `pick` gives has to be a plain value. */
export const useReel = (pick) => useSyncExternalStore(listen, () => pick(is), () => pick(is));

const waitsToGo = () => { clearTimeout(leaves); leaves = setTimeout(close, STAYS); };
function tracks() {
  const t = film.currentTime;
  if (is.to != null && t >= is.to) { film.pause(); say({ t, to: null, rests: true }); waitsToGo(); } else if (Math.abs(t - is.t) > 0.1) say({ t });
}
function runs() { if (film.paused) return; tracks(); requestAnimationFrame(runs); }
function theFilm() {
  if (film) return film;
  film = document.createElement('video');
  film.playsInline = true;
  film.preload = 'none';
  const on = { playing: () => { say({ plays: true, waits: false, fails: false, rests: false }); runs(); }, pause: () => say({ plays: false }), waiting: () => say({ waits: true }), seeked: tracks, timeupdate: tracks,
    ended: () => { say({ plays: false, rests: true }); waitsToGo(); }, error: () => say({ plays: false, waits: false, fails: true }) };
  Object.entries(on).forEach(([name, f]) => film.addEventListener(name, f));
  // (An iPhone's whole screen is the video alone, without our subtitles over it: there the film has to have them itself.)
  const track = film.addTextTrack?.('subtitles', 'English', 'en');
  if (track && window.VTTCue) {
    SUBTITLES.forEach(({ t, end, text }) => track.addCue(new VTTCue(t, end, text)));
    track.mode = 'disabled';
    film.addEventListener('webkitbeginfullscreen', () => { track.mode = is.subtitles ? 'showing' : 'disabled'; });
    film.addEventListener('webkitendfullscreen', () => { track.mode = 'disabled'; });
  }
  return film;
}
const starts = () => { film.volume = 1; film.play().catch((e) => { if (e.name === 'NotAllowedError') say({ plays: false, waits: false }); }); };

/** The frames that are there now: 'side' (the one that is always there on a page), 'text'. */
const frames = new Map();
/** A frame says that it is there; it gets the film when that is for it. */
export function stands(host, el) {
  frames.set(host, el);
  return () => { if (frames.get(host) === el) frames.delete(host); };
}
/** The film into the frame it is for. (Taken out and put back in one go it plays on.) */
export const puts = (el) => { if (is.on && film.parentNode !== el) { const plays = !film.paused; el.prepend(film); if (plays && film.paused) starts(); } };

/** Play from second `at`; `from`: [left, top, right, bottom] in the window of what was pressed (over the story it grows out of that); `to`: where the quote is over (none: it goes on). Says whether it can: if not, whoever asked is a link to the page with the film. */
export function press(at, { to = null, host = 'side', poster, from = null } = {}) {
  if (!FILE || !frames.size) return false;
  clearTimeout(leaves); looked = false;
  theFilm();
  if (!film.src || film.error) { if (poster) film.poster = poster; film.src = `${FILE}#t=${at}`; } else film.currentTime = at;
  say({ on: true, host: frames.has(host) ? host : 'side', at, to, t: at, from, waits: true, rests: false, fails: false });
  starts();
  return true;
}
/** The subtitles on or off; it stays that way for the visit. */
export const subtitles = () => say({ subtitles: !is.subtitles });
/** To another frame, where it was. */
export const moves = (host) => { if (is.on && is.host !== host && frames.has(host)) say({ host }); };
export const holds = () => { clearTimeout(leaves); looked = false; if (film.paused) { say({ rests: false }); starts(); } else film.pause(); };
/** Somebody looks at a sign in the picture (Signs.jsx), or has looked: meanwhile it holds, if it played. */
export function looks(at) {
  if (at ? film.paused : !looked) return;
  looked = at;
  if (at) film.pause(); else if (is.on) starts();
}
/** It stays where it is, and waits beside the text: somebody went to read. */
export const waitsThere = () => { clearTimeout(leaves); looked = false; film.pause(); moves('side'); };
export const seeks = (t) => { clearTimeout(leaves); film.currentTime = t; say({ t, to: null, rests: false }); };
/** So many seconds on, or back. */
export const hops = (d) => { seeks(Math.max(0, Math.min(lengthOf(Infinity) - 1, film.currentTime + d))); return true; };
/** Somebody has the pointer on it, or has gone: as long as one is there it doesn't go by itself. */
export const minds = (there) => { clearTimeout(leaves); if (!there && is.on && is.rests) waitsToGo(); };
export function close() {
  clearTimeout(leaves);
  if (!is.on) return;
  looked = false;
  say({ on: false, to: null, rests: false });
  const began = performance.now();
  const fades = () => {
    if (is.on) return;
    const left = 1 - (performance.now() - began) / FADES;
    if (left > 0) { film.volume = left; requestAnimationFrame(fades); } else film.pause();
  };
  fades();
}
export const isOn = () => is.on;
export const cameFrom = () => is.from;
export const lengthOf = (known) => (film?.duration > 0 ? film.duration : known);
export const element = () => film;
export { FADES };
