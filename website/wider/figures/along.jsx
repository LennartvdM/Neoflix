/**
 * along.jsx — asked three times, read along. The first figure that goes together with its text (BRIEF.md, at the top): the steps are there as they stand on the
 * page, and a recording comes along beside them at the height one is reading. Whoever is asked says yes when it has passed. The words that say no are doors:
 * under the pointer, with the keyboard or with a finger the recording leaves there, over the edge of the card, and what comes after stays empty.
 *
 * It is the reader who moves it, nothing moves by itself. With reduced motion and on paper it has arrived; the text never needs it.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Dot, Person } from './people';

/** The words in each step that are the way out (where.js, `holds`), and who is asked by whom. */
const NO = ['If somebody in the team would rather not, you don’t record.', 'say whether it can be used', 'Somebody who agreed earlier can still say no.'];
const WHO = [['nurse', 'doctor'], ['guide', 'doctor'], ['guide', 'nurse']];
const SAYS = { ask: <><path d="M-5 -4 q1 -5 6 -5 q5 0 5 4.4 q0 3 -5 5" /><circle cx="1" cy="6" r="1.2" fill="#1c1c6e" /></>, yes: <path d="M-6 0 l5 5 l9 -10" stroke="#1f9298" />, no: <path d="M-5 -6 l11 11 M6 -6 l-11 11" /> };

export function Along({ part, line }) {
  const all = useRef(null);
  const rail = useRef(null);
  const [at, setAt] = useState(3); // how many have been passed
  const [out, setOut] = useState(null); // where it left, if it did
  useEffect(() => {
    const el = all.current;
    const page = el.closest('.trv-pg__scroll');
    if (!page || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let due = 0;
    const follows = () => {
      due = 0;
      const box = el.getBoundingClientRect();
      const seen = page.getBoundingClientRect();
      const y = Math.min(Math.max(seen.top + seen.height * 0.52 - box.top, 20), box.height - 52);
      rail.current.style.setProperty('--y', `${y}px`);
      setAt([...el.querySelectorAll('li')].filter((li) => li.offsetTop + li.offsetHeight * 0.62 < y).length);
    };
    const asks = () => { due ||= requestAnimationFrame(follows); };
    follows();
    page.addEventListener('scroll', asks, { passive: true });
    window.addEventListener('resize', asks);
    return () => { page.removeEventListener('scroll', asks); window.removeEventListener('resize', asks); cancelAnimationFrame(due); };
  }, []);
  const leaves = (n) => {
    const li = all.current.querySelectorAll('li')[n];
    rail.current.style.setProperty('--out', `${li.offsetTop + li.offsetHeight * 0.5}px`);
    setOut(n);
  };
  const back = () => setOut(null);
  return (
    <div className={`nfg-card${out == null ? '' : ' left'}`} ref={all}>
      <span className="rail" aria-hidden="true" ref={rail}><i /><b><svg viewBox="0 0 44 32"><rect x="1.5" y="1.5" width="41" height="29" rx="6" fill="#fff" stroke="#5f76e6" strokeWidth="2.4" /><path d="M17 9 L30 16 L17 23 Z" fill="#5f76e6" /></svg></b></span>
      <ol>
        {part.steps.map(({ title, text }, n) => {
          const [before, after] = text.split(NO[n]);
          const says = out === n ? 'no' : out != null ? (n < out ? 'yes' : null) : n < at ? 'yes' : n === at ? 'ask' : null;
          return (
            <li key={title}>
              <svg viewBox="-42 -104 122 108" aria-hidden="true">
                <Person x={-10} as={WHO[n][0]} look={0.8} /><Person x={46} as={WHO[n][1]} look={-0.8} />
                <g className={`says ${says || ''}`} transform="translate(46 -90)"><path d="M-14 -13 h28 q6 0 6 6 v13 q0 6 -6 6 h-9 l-6 6 v-6 h-13 q-6 0 -6 -6 v-13 q0 -6 6 -6 z" fill="#fff" stroke="#8b9ac2" strokeWidth="1.7" /><g fill="none" stroke="#1c1c6e" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">{SAYS[says]}</g></g>
              </svg>
              <div>
                <h3>{title}</h3>
                <p>{line(before)}<span role="button" tabIndex={0} onMouseEnter={() => leaves(n)} onMouseLeave={back} onFocus={() => leaves(n)} onBlur={back} onClick={() => leaves(n)} aria-pressed={out === n}>{NO[n]}</span>{after ? line(after) : null}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="end" aria-hidden="true"><span className="screen" /><span>{['doctor', 'nurse', 'nurse', 'doctor', 'other'].map((as, n) => <Dot key={n} as={as} look={-0.9} />)}</span></p>
    </div>
  );
}
