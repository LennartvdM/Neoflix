/**
 * backs.js — what the browser's Back does (on a phone: a swipe from the edge, always at hand).
 *
 * It used to leave the site, from anywhere, also from a room one had only just looked into. Now it goes out the way
 * one came in: from a question to the wall with all eight, from the wall to where one was in the story, and from there off the site.
 * So there are at most two stops more than before: walking on, from slide to slide or from one question to the next, adds none
 * (that way back is in the interface itself).
 *
 * Every stop knows how deep it is (`at`) and what lies under it (`under`), in the browser's own history: so it still holds after a
 * reload, and after reading a source somewhere else. react-router keeps `idx` there; a stop of ours counts along.
 */
import { useEffect, useRef } from 'react';
import { FORK, FORK_ADDRESS, addressOf, placeAt } from './world.js';
import { readAt } from './site.js';

/** The story, the wall, and what lies behind that. */
const deep = ({ s }) => (s == null || s > FORK ? 2 : s === FORK ? 1 : 0);

export function useBacks({ s, q, u, step }, flow, { toStory, go }, reads = false) {
  const waits = useRef(false); // we go back ourselves, and the browser takes its time over that
  const hereRef = useRef(null);
  hereRef.current = { s, q, u, step };
  const doesRef = useRef(null);
  doesRef.current = { toStory, go };

  const readsRef = useRef(reads);
  readsRef.current = reads;
  const marks = () => {
    // (While a page is open over the place the address is that page's: site.js, and Travelling.jsx keeps it.)
    if (waits.current || readsRef.current) return;
    const here = hereRef.current;
    const { history, location } = window;
    try {
      const was = history.state?.trv;
      const at = deep(here);
      // (Who has not moved yet keeps the address they came in by; the slides of the story and the closing one have none of their own.)
      const own = here.s == null ? addressOf(here.q, here.u) : here.s === FORK ? FORK_ADDRESS : here.s < FORK && placeAt(location.search) ? '' : null;
      const to = here.step === 0 || own == null ? undefined : location.pathname + own;
      const under = was?.under || [];
      if (was && !flow && at > was.at) {
        const { idx } = history.state;
        history.pushState({ ...history.state, idx: idx == null ? idx : idx + 1, key: `trv${Date.now()}`, trv: { at, s: here.s, under: [...under, was.at] } }, '', to);
      } else if (was && !flow && at < was.at && under.includes(at)) {
        waits.current = true;
        history.go(under.indexOf(at) - under.length);
      } else {
        history.replaceState({ ...history.state, trv: { at, s: here.s, under: under.filter((n) => n < at) } }, '', to);
      }
    } catch {
      // A sandboxed frame may refuse; the address is a convenience.
    }
  };
  useEffect(marks, [step, s, q, u, flow, reads]);

  useEffect(() => {
    const onPop = ({ state }) => {
      if (waits.current) {
        waits.current = false;
        marks(); // (and if they have moved on since)
        return;
      }
      const to = state?.trv;
      if (!to || readAt(window.location.search)) return; // (back at a page: it says itself where the film goes)
      const here = hereRef.current;
      if (to.s != null) {
        if (to.s !== here.s) doesRef.current.toStory(to.s);
        return;
      }
      // Forward again, into the question.
      const there = placeAt(window.location.search);
      if (there && there.s == null && (here.s != null || there.q !== here.q || there.u !== here.u)) doesRef.current.go(there.q, there.u, 'on');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
}
