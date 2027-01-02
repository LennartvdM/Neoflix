/**
 * autoplay.js — the story by itself, for a stand or a conference.
 *
 * The owner, 2027-01-02: "give the story an autoplay button and a rewind button (same button just click it multiple times) that way they can play it at stands and
 * conferences. The story … loops back after the 2D whiteboard slide with a rewind animation".
 *
 * One button. It plays: every place for as long as there is something to see (`STAYS`), and then on, with the same step as a scroll. After the class at the whiteboard
 * (`LAST`) it is run back (Rewind.jsx) and begins again. Pressed while it plays, it runs back from where one is, to the beginning, and stands there; pressed again, it plays.
 * Whoever scrolls, swipes or opens something has it in their own hands from there; a stand where nobody has touched anything for a while goes on by itself (`ALONE`).
 * Space or Escape stops it where it is. Nobody moving the pointer: no buttons and no pointer in the picture (`QUIET`, autoplay.css).
 */
import { useEffect, useRef, useState } from 'react';
import { STORY } from './places.js';

/** So many seconds of film after one has come somewhere it walks on: the last thing there that one should have seen has happened by then (film/storyboard.js). */
export const STAYS = { moment: 13.5, beside: 17, offer: 11, rounds: 9, onfilm: 7.5, desk: 13, notes: 18, peer: 14.5, plan: 16.5, together: 19.5, packet: 10, wider: 16.5, teach: 40.7 };
export const LAST = STORY.findIndex(({ id }) => id === 'teach');
/** Where in the drawing on the whiteboard (film/marker.js, its seconds) each of them is: from there it is run back. */
const DRAWN = { moment: 2.7, beside: 3.0, offer: 5.2, rounds: 6.2, onfilm: 8.4, desk: 11, notes: 12.6, peer: 15.4, plan: 16.6, together: 19, packet: 21.4, wider: 22.6, teach: 27.4 };
export const drawnAt = (s) => DRAWN[STORY[s]?.id] ?? DRAWN.teach;
/** On a phone a place is said in beats (phone.js): so long for each before the last. */
const BEAT = 5;
const QUIET = 2600; // (ms)
const ALONE = { film: 90000, page: 240000 };
const TICK = 200;

/**
 * `at`: { s, place, beat, beats, lit, reading, still, runs (whether a rewind is to be seen here) }; `does`: { on(): one step; again(): the beginning, at once; shut(): out of a page }.
 * Gives { mode: 'off' | 'plays' | 'rewinds' | 'rests', stays: it plays on after the rewind, quiet, press, begin, began (the rewind has been run, and is over) }.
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
    if (mode === 'plays') rewinds(false);
    else if (mode === 'rewinds') setStays(!stays);
    else if (s == null || s > LAST) rewinds(true);
    else setMode('plays');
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

  return { mode, stays, quiet: quiet && mode !== 'off' && mode !== 'rests', press, begin, began };
}
