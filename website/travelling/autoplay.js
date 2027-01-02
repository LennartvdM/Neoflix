/**
 * autoplay.js — the story by itself, for a stand or a conference; and run back to its beginning.
 *
 * The owner, 2027-01-02: "give the story an autoplay button … that way they can play it at stands and conferences". And, having had one button for everything: "The rewind
 * button is redundant, that's already the neoflix logo … What I want is an autoplay button, which should be different from the pause play button because you can't have
 * those three in one button"; and the other hospitals are "the point where auto play would wind back".
 *
 * So three things, each with a place of its own:
 *   Autoplay     on or off. On: every place for as long as there is something to see (`STAYS`), then on, with the same step as a scroll. After the last (`LAST`, the four units) it
 *                is run back (film/rewind.js) and begins again.
 *   Pause        stops all that moves, this as well, and lets it go on (`Moves` in Travelling.jsx).
 *   The logo     runs it back from wherever one is (`back`); pressed once more meanwhile one is there.
 * Whoever scrolls, swipes or opens something has it in their own hands from there; a stand where nobody has touched anything for a while goes on by itself (`ALONE`).
 * Space or Escape turns it off where it is. Nobody moving the pointer: no buttons and no pointer in the picture (`QUIET`, autoplay.css).
 */
import { useEffect, useRef, useState } from 'react';
import { STORY } from './places.js';

/** So many seconds of film after one has come somewhere it walks on: the last thing there that one should have seen has happened by then (film/storyboard.js). */
export const STAYS = { moment: 13.5, beside: 17, offer: 11, rounds: 9, onfilm: 7.5, desk: 13, notes: 18, peer: 14.5, plan: 16.5, together: 19.5, packet: 10, wider: 16.5, teach: 40.7, units: 13 };
/** The end of the story: where it is run back, and where "Skip to the end" leads. */
export const LAST = STORY.findIndex(({ id }) => id === 'units');
/** On a phone a place is said in beats (phone.js): so long for each before the last. */
const BEAT = 5;
const QUIET = 2600; // (ms)
const ALONE = { film: 90000, page: 240000 };
const TICK = 200;

/**
 * `at`: { s, place, beat, beats, lit, reading, still, runs (whether a rewind is to be seen here) }; `does`: { on(): one step; again(): the beginning, at once; shut(): out of a page }.
 * Gives { mode: 'off' | 'plays' | 'rewinds' | 'rests', stays: it plays on after the rewind, quiet; on: it is switched on; press: the button; back: the logo; begin, began: the rewind has been run, and is over }.
 */
export function useAutoplay(at, does, flightRef) {
  const [mode, setMode] = useState('off');
  const [stays, setStays] = useState(true);
  const [quiet, setQuiet] = useState(false);
  const atRef = useRef(at);
  atRef.current = at;
  const doesRef = useRef(does);
  doesRef.current = does;
  const wasStill = useRef(false); // (who has everything stand still may play it too: then it is pictures)
  const ours = useRef(false); // the next place is one it went to itself
  const touched = useRef(0);

  /** The beginning, anew. */
  const begin = () => {
    ours.current = atRef.current.s !== 0;
    doesRef.current.again();
  };
  const rewinds = (on) => {
    setStays(on);
    if (atRef.current.runs) return setMode('rewinds');
    begin();
    return setMode(on ? 'plays' : 'off');
  };
  const press = () => {
    const { s } = atRef.current;
    wasStill.current = atRef.current.still;
    touched.current = performance.now();
    if (mode === 'plays') setMode('off');
    else if (mode === 'rewinds') setStays(!stays);
    else if (s == null || s > LAST) rewinds(true);
    else setMode('plays');
  };
  /** From wherever one is; switched on it plays on after that. Once more: one is there. */
  const back = () => {
    touched.current = performance.now();
    if (mode !== 'rewinds') return rewinds(mode !== 'off');
    begin();
    return began();
  };
  const began = () => setMode(stays ? 'plays' : 'off');

  // On, once there has been enough to see. By the film's own clock: a machine that can't keep up, or a tab that was away, does not miss the end of it.
  useEffect(() => {
    if (mode !== 'plays' || !at.lit || at.reading || at.s == null) return undefined;
    const { s, beat, beats } = at;
    const whole = STAYS[STORY[s].id] ?? 12;
    const needs = beat < beats - 1 ? BEAT : Math.max(BEAT, whole - BEAT * (beats - 1));
    let [sum, was, wall] = [0, null, performance.now()];
    const timer = setInterval(() => {
      const now = performance.now();
      const passed = Math.min((now - wall) / 1000, 1);
      wall = now;
      const clock = atRef.current.still ? null : flightRef.current.clock?.() ?? null;
      if (atRef.current.still && !wasStill.current) return; // (somebody stopped the movement: this waits as well)
      if (document.hidden) return;
      sum += clock == null ? passed : Math.max(0, clock - (was ?? clock));
      was = clock;
      if (sum < needs) return;
      if (s >= LAST && beat >= beats - 1) return void rewinds(true);
      ours.current = true;
      doesRef.current.on();
    }, TICK);
    return () => clearInterval(timer);
  }, [mode, at.place, at.beat, at.lit, at.reading]);

  // Somebody else went somewhere: it is theirs from there.
  const wasAt = useRef('');
  useEffect(() => {
    const is = `${at.place} ${at.beat} ${at.reading || ''}`;
    const moved = wasAt.current && wasAt.current !== is;
    wasAt.current = is;
    if (!moved) return;
    if (!ours.current && mode !== 'off') setMode('rests');
    ours.current = false;
  }, [at.place, at.beat, at.reading]);

  useEffect(() => {
    if (mode === 'off') return setQuiet(false);
    touched.current = performance.now();
    const looks = () => { touched.current = performance.now(); setQuiet(false); };
    let from = null; // (a pointer that trembles, or lies on a table somebody leans on, is nobody)
    const moves = ({ clientX, clientY }) => {
      if (from && Math.hypot(clientX - from[0], clientY - from[1]) < 6) return;
      from = [clientX, clientY];
      looks();
    };
    const keys = (event) => {
      looks();
      if (mode === 'rests' || (event.key !== 'Escape' && event.key !== ' ') || event.target.closest?.('button, a, input, textarea')) return;
      event.preventDefault();
      event.stopPropagation();
      if (mode === 'plays') setMode('off');
      else setStays(false);
    };
    const timer = setInterval(() => {
      const since = performance.now() - touched.current;
      if (mode !== 'rests') setQuiet(since > QUIET);
      else if (!document.hidden && since > (atRef.current.reading ? ALONE.page : ALONE.film)) {
        if (atRef.current.reading) { ours.current = true; doesRef.current.shut(); }
        if (atRef.current.s == null || atRef.current.s > LAST) rewinds(true);
        else setMode('plays');
      }
    }, 400);
    const on = { passive: true, capture: true };
    window.addEventListener('pointermove', moves, on);
    ['pointerdown', 'wheel', 'touchstart'].forEach((kind) => window.addEventListener(kind, looks, on));
    window.addEventListener('keydown', keys, true);
    return () => {
      clearInterval(timer);
      window.removeEventListener('pointermove', moves, on);
      ['pointerdown', 'wheel', 'touchstart'].forEach((kind) => window.removeEventListener(kind, looks, on));
      window.removeEventListener('keydown', keys, true);
    };
  }, [mode]);

  // The screen of a laptop on a stand does not go dark meanwhile. (Where that can't be asked, it is for who set it up.)
  useEffect(() => {
    if (mode === 'off' || !navigator.wakeLock) return undefined;
    let [lock, live] = [null, true];
    const asks = () => document.visibilityState === 'visible' && navigator.wakeLock.request('screen').then((it) => (live ? (lock = it) : it.release())).catch(() => {});
    asks();
    document.addEventListener('visibilitychange', asks);
    return () => {
      live = false;
      lock?.release().catch(() => {});
      document.removeEventListener('visibilitychange', asks);
    };
  }, [mode === 'off']);

  return { mode, on: mode === 'plays' || (mode === 'rewinds' && stays), quiet: quiet && mode !== 'off' && mode !== 'rests', press, back, begin, began };
}
