// THE LOGO, drawn and animated by the owner for the old homepage (pages/home/intro/NeoflixLogo.jsx), in the corner as the door to the contents
// (the owner, 2027-01-02: "it'd be a waste not to subtly include, like in the top as a home button. No need to slap it everywhere
// … it's not about branding, it's just a very cool logo"). One on a screen, always in the same corner, and nowhere else. Since later
// that day it is the contents' own button ("Let the logo eat the 'contents' function so it gets more space"); on the contents it leads to the story.
//
// Its movement is the owner's idea, two rings round one eye on a spring, and very little of it ("make the animation much more subtle"):
// they settle into place once per visit, and give a little when one points at it. Nothing else. The spring is worked out beforehand and
// handed to the browser (no library, and it goes on while the film is still loading).
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { useStill } from '../lib/stillness';
import './logo.css';

const INNER = 'M68.664 203.057c0 31.323 6.78 58.493 19.181 80.236 27.063 8.452 61.456 13.315 104.457 13.315-50.166 0-80.117-34.965-80.117-93.53 0-51.308 42.387-93.05 94.485-93.05 42.066 0 76.288 34.008 76.288 75.808 0-41.614-4.335-75.061-11.905-101.505a118.552 118.552 0 0 0-63.596-18.507c-76.531 0-138.793 61.563-138.793 137.233Z';
const OUTER = 'M24.017 244.38c4.284 54.074 50.404 96.432 167.829 96.432-46.821 0-83.27-21.173-104.001-57.52-29.517-9.218-50.277-22.719-63.828-38.911Zm206.89-227.371C133.3-60.031-60.1 143.865 24.017 244.38c-7.567-95.518 115.45-227.574 206.89-227.372Zm95.571 167.314c0-122.473-42.457-167.197-95.57-167.314 16.905 13.343 30.929 35.126 40.145 67.322 33.252 21.039 55.425 57.945 55.425 99.992Z';
const WORD = 'M129.67 137.377 26.207 3.003H0v192.458h32.486V60.476l103.736 134.985h25.934V3.003H129.67v134.374zm163.518-69.949q-13.654-8.19-32.759-8.19-19.387 0-34.534 8.873a63.203 63.203 0 0 0-23.75 24.433q-8.6 15.56-8.599 36.307 0 21.294 8.872 36.854a60.123 60.123 0 0 0 25.252 24.024q16.38 8.464 39.038 8.462a94.357 94.357 0 0 0 28.936-4.64q14.467-4.64 24.024-12.558l-9.555-22.931a61.517 61.517 0 0 1-20.474 10.783 76.356 76.356 0 0 1-22.385 3.412q-13.655 0-22.932-4.914a31.287 31.287 0 0 1-13.922-14.741 50.002 50.002 0 0 1-4.183-16.107h95.635v-10.1q0-20.743-7.507-35.762a55.137 55.137 0 0 0-21.158-23.204Zm-50.913 20.338q8.049-5.323 19.519-5.323 15.285 0 23.477 9.964 7.26 8.838 8.08 24.433h-67.052a50.525 50.525 0 0 1 3.691-14.06 33.567 33.567 0 0 1 12.285-15.014Zm203.512-20.064q-15.292-8.46-36.035-8.463-20.749 0-36.035 8.463a59.168 59.168 0 0 0-23.75 24.023q-8.465 15.56-8.462 36.853 0 21.294 8.463 36.99a58.914 58.914 0 0 0 23.75 24.16q15.285 8.464 36.034 8.463 20.743 0 36.035-8.463a58.966 58.966 0 0 0 23.75-24.16q8.459-15.694 8.463-36.99 0-21.293-8.463-36.853a59.22 59.22 0 0 0-23.75-24.023ZM434.321 161.2q-9.284 11.055-24.569 11.056-15.291 0-24.57-11.056-9.283-11.056-9.28-32.623 0-21.837 9.28-32.622 9.279-10.781 24.57-10.783 15.285 0 24.57 10.783 9.277 10.787 9.281 32.622 0 21.569-9.282 32.623ZM552.25 40.949a21.29 21.29 0 0 1 9.555-9.419q6.552-3.41 17.471-3.958l12.558-.819-2.184-25.115-13.377.819q-31.396 1.913-46.272 16.38-14.882 14.472-14.877 42.86v.272h-25.661V87.63h25.661v107.831h34.123V87.63h36.308V61.969h-36.308v-5.733q0-9.277 3.004-15.287Zm108.104 129.124a22.255 22.255 0 0 1-11.465-2.73 16.656 16.656 0 0 1-6.961-8.327 35.192 35.192 0 0 1-2.32-13.512V3.003h-34.125v144.139q0 25.119 11.33 38.083 11.324 12.968 35.08 12.966a70.83 70.83 0 0 0 9.963-.683q4.773-.683 9.691-1.774l.547-27.026a28.85 28.85 0 0 1-5.734 1.092q-3.007.275-6.006.273Zm32.209-108.104h34.124v133.493h-34.124zM690.379 0h38.219v33.305h-38.219zm204.467 195.461-56.274-68.807 52.725-64.685H851.44l-32.213 41.186-32.213-41.186h-39.856l52.426 64.562-55.975 68.93h39.856l35.508-45.148 35.743 45.148h40.13z';

/** How the spring is made, and how far each ring turns. (On the old homepage: damping 24, stiffness 500, and 62 and 97 degrees apart. Here it goes past its place once, just.) */
const SPRING = { mass: 9, damping: 54, stiffness: 240 };
const RINGS = [{ apart: -13, aimed: -3.5 }, { apart: 18, aimed: 3 }];
const WAITS = 400;

const OMEGA = Math.sqrt(SPRING.stiffness / SPRING.mass);
const DECAY = SPRING.damping / (2 * SPRING.mass);
const TURNS = Math.sqrt(OMEGA ** 2 - DECAY ** 2);
const LASTS = 2400;
/** Where a ring is, and how fast it goes, `t` seconds after it was let go at `from` (degrees from where it wants to be) with a speed of `speed`. */
export function swing(from, speed, t) {
  const b = (speed + DECAY * from) / TURNS;
  const [fades, c, s] = [Math.exp(-DECAY * t), Math.cos(TURNS * t), Math.sin(TURNS * t)];
  return [fades * (from * c + b * s), fades * ((b * TURNS - DECAY * from) * c - (from * TURNS + DECAY * b) * s)];
}
/** One ring: `to` sends it somewhere, from wherever it is by then. */
function ring(el, at) {
  let [goal, off, speed, began] = [at, 0, 0, 0];
  el.style.rotate = `${at}deg`;
  return (to, still) => {
    const [x, v] = swing(off, speed, (performance.now() - began) / 1000);
    [off, speed, began] = [goal + x - to, v, performance.now()];
    goal = to;
    el.style.rotate = `${to}deg`;
    el.getAnimations().forEach((one) => one.cancel());
    if (still) { off = 0; speed = 0; return; }
    el.animate(Array.from({ length: 73 }, (_, n) => ({ rotate: `${(to + swing(off, speed, (n / 72) * (LASTS / 1000))[0]).toFixed(2)}deg` })), { duration: LASTS });
  };
}

/** It swings into place once: whoever comes back to this corner finds it there. */
let came = false;

/** `word`: with the name beside the eye. It answers to the button it stands in. */
export default function Logo({ word = true }) {
  const still = useStill();
  const ref = useRef(null);
  const stillRef = useRef(still);
  stillRef.current = still;
  useLayoutEffect(() => {
    const box = ref.current;
    const door = box.closest('button, a') || box;
    const opens = !came && !stillRef.current;
    const rings = [...box.querySelectorAll('.trv-logo__ring')].map((el, n) => ring(el, opens ? RINGS[n].apart : 0));
    let [apart, aimed, timer] = [opens, false, 0];
    const turns = () => rings.forEach((to, n) => to(apart ? RINGS[n].apart : aimed ? RINGS[n].aimed : 0, stillRef.current));
    const gathers = () => { clearTimeout(timer); timer = setTimeout(() => { apart = false; came = true; turns(); }, WAITS); };
    const aims = (is) => () => { if (aimed === is) return; aimed = is; if (!apart) turns(); };
    const [on, off] = [aims(true), aims(false)];
    const hears = [['pointerenter', (event) => event.pointerType === 'mouse' && on()], ['pointerleave', off], ['focus', () => door.matches(':focus-visible') && on()], ['blur', off]];
    // (Coming back from the contents the focus is on it again, and at the next arrow key the browser would draw a frame round it: that is only for who comes to it with the Tab key.)
    hears.push(['keyup', (event) => event.key === 'Tab' && door.setAttribute('data-tabbed', '')], ['blur', () => door.removeAttribute('data-tabbed')]);
    hears.forEach(([what, does]) => door.addEventListener(what, does));
    if (opens) gathers();
    return () => { clearTimeout(timer); hears.forEach(([what, does]) => door.removeEventListener(what, does)); };
  }, []);
  // Asked to stand still while it turns: then it does.
  useEffect(() => { if (still) ref.current.querySelectorAll('.trv-logo__ring').forEach((el) => { el.getAnimations().forEach((one) => one.cancel()); el.style.rotate = '0deg'; }); }, [still]);
  return (
    <span className={`trv-logo${word ? '' : ' eye'}`} ref={ref} aria-hidden="true">
      <svg className="trv-logo__ring" viewBox="0 0 395.143 395.143"><path d={INNER} /><circle cx="197.571" cy="197.571" r="34.485" /></svg>
      <svg className="trv-logo__ring outer" viewBox="0 0 395.143 395.143"><path d={OUTER} /></svg>
      {word ? <svg className="trv-logo__word" viewBox="0 0 894.846 198.191"><path d={WORD} /></svg> : null}
    </span>
  );
}
