/** two.jsx — Leiden and Vienna: what each did, and which of the two moved. Nobody is right here: an arrow says who took something over, no more. */
import React from 'react';
import { Child } from './child';
import { Dot } from './people';

const L = 'var(--c-pen)'; const TEAL = 'var(--c-nurse)';
const Stroke = ({ d, w = 2, c = L, f = 'none' }) => <path d={d} fill={f} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
/** The thing each row is about, from close by, over its arrow: 74 by 46. As in stayed.jsx, and it says nothing of who does what. */
const THINGS = [
  // A CO2 detector, on its tube.
  <><Stroke d="M4 23 H22 M52 23 H70" w={9} /><Stroke d="M4 23 H22 M52 23 H70" w={6} c="#fff" /><circle cx="37" cy="23" r="17" fill="#fff" stroke={L} strokeWidth="1.8" /><circle cx="37" cy="23" r="10.5" fill="var(--c-doctor-pale)" stroke="var(--c-doctor-cap)" strokeWidth="1.4" /><Stroke d="M30.5 27 q3 -8 6.5 -4 t6.5 -4" w={2} c="var(--c-doctor)" /></>,
  // A mask, from the side.
  <><path d="M12 41 Q10 38 13 36 Q20 20 30 15 H44 Q54 20 61 36 Q64 38 62 41 Z" fill="var(--c-nurse-wash)" stroke={TEAL} strokeWidth="1.8" strokeLinejoin="round" /><Stroke d="M11 40 H63" w={5.4} c={TEAL} /><Stroke d="M11 40 H63" w={2.8} c="var(--c-nurse-light)" /><path d="M31 15 V4 H43 V15" fill="#fff" stroke={L} strokeWidth="1.8" strokeLinejoin="round" /></>,
  // Held, while it breathes for itself.
  <><g transform="translate(37 27) scale(0.86)"><Child /></g><Stroke d="M4 44 Q12 47 20 39 M70 44 Q62 47 54 39" w={9.4} c="var(--c-doctor)" /><Stroke d="M4 44 Q12 47 20 39 M70 44 Q62 47 54 39" w={6.6} c="var(--c-doctor-light)" /></>,
  // The clamp on the cord.
  <><Stroke d="M4 36 Q20 30 34 24 T70 12" w={9.6} c="var(--c-pen-light)" /><Stroke d="M4 36 Q20 30 34 24 T70 12" w={6.8} c="var(--c-senior-skin)" /><g transform="rotate(68 37 23)"><Stroke d="M18 19 H56 M18 27 H56" w={5.6} c={TEAL} /><Stroke d="M18 19 H56 M18 27 H56" w={3} c="var(--c-nurse-light)" /><circle cx="17" cy="23" r="4.6" fill="var(--c-nurse-light)" stroke={TEAL} strokeWidth="1.4" /></g></>,
  // Ultrasound.
  <><path d="M27 20 L10 44 H64 L47 20 Z" fill="var(--c-screen)" /><Stroke d="M24 34 Q37 38 50 34 M19 40 Q37 45 55 40" w={1.6} c="var(--c-senior-body)" /><circle cx="41" cy="31" r="2.2" fill="#fff" /><path d="M29 2 H45 V10 Q50 13 50 20 H24 Q24 13 29 10 Z" fill="var(--c-wash-cool)" stroke={L} strokeWidth="1.7" strokeLinejoin="round" /></>,
  // A long line, in a small arm.
  <><Stroke d="M4 38 Q24 40 38 33 T58 22" w={13.4} c="var(--c-senior)" /><Stroke d="M4 38 Q24 40 38 33 T58 22" w={10.6} c="var(--c-wash-white)" /><circle cx="61" cy="20" r="7" fill="var(--c-wash-white)" stroke="var(--c-senior)" strokeWidth="1.5" /><Stroke d="M8 38 Q24 39.6 36 33.4 Q34 22 24 14 T6 8" w={2.2} c={TEAL} /><circle cx="36" cy="33" r="2" fill={TEAL} /></>,
  // The trolley at the table.
  <><Stroke d="M18 32 V44 M56 32 V44" w={3} /><rect x="8" y="26" width="58" height="7" rx="3.5" fill="#fff" stroke={L} strokeWidth="1.6" /><g transform="translate(37 18) scale(0.74)"><Child /></g><circle cx="18" cy="44" r="2.4" fill={L} /><circle cx="56" cy="44" r="2.4" fill={L} /></>,
];

/** After the column "What changed", row by row: 'v' Vienna, 'l' Leiden, 'both', or '?' where the paper isn't clear. */
export const MOVED = ['v', '?', 'l', 'both', 'v', 'both', 'l'];
const Arrow = ({ to }) => (
  <svg viewBox="0 0 74 26" aria-hidden="true">
    {to === '?' ? <path d="M12 13 H62" stroke="var(--c-pen-light)" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" /> : <path d="M12 13 H62" stroke="var(--c-doctor)" strokeWidth="3" strokeLinecap="round" />}
    {to === 'v' || to === 'both' ? <path d="M54 5 L63 13 L54 21" fill="none" stroke="var(--c-doctor)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /> : null}
    {to === 'l' || to === 'both' ? <path d="M20 5 L11 13 L20 21" fill="none" stroke="var(--c-doctor)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /> : null}
  </svg>
);
export function Moved({ part, line }) {
  return (
    <div className="nfg-card">
      <p className="nfg-key nineteen"><span className="row" aria-hidden="true">{Array.from({ length: 19 }, (_, n) => <i key={n} className={n < 7 ? 'yes' : undefined} />)}</span><span>Of nineteen relevant differences, these seven led to a change or a new insight. In the boxes is how each did it before, and the arrow points to who changed something.</span></p>
      <div className="head"><b><Dot as="other" look={0.7} /> Leiden, before</b><b>Vienna, before <Dot as="guide" look={-0.7} /></b></div>
      <ol>
        {part.rows.map(([what, leiden, vienna, came], n) => (
          <li key={what}>
            <h3>{what}</h3>
            <p className={/l|both/.test(MOVED[n]) ? 'moved' : undefined}><span className="nfg-hear">Leiden, before: </span>{line(leiden)}</p>
            <span className="mid" aria-hidden="true"><svg aria-hidden="true" viewBox="0 0 74 48">{THINGS[n]}</svg><Arrow to={MOVED[n]} /></span>
            <p className={/v|both/.test(MOVED[n]) ? 'moved' : undefined}><span className="nfg-hear">Vienna, before: </span>{line(vienna)}</p>
            <p className="came">{line(came)}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
