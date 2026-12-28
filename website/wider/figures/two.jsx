/** two.jsx — Leiden and Vienna: what each did, and which of the two moved. Nobody is right here: an arrow says who took something over, no more. */
import React from 'react';
import { Dot } from './people';

/** After the column "What changed", row by row: 'v' Vienna, 'l' Leiden, 'both', or '?' where the paper isn't clear. */
export const MOVED = ['v', '?', 'l', 'both', 'v', 'both', 'l'];
const Arrow = ({ to }) => (
  <svg viewBox="0 0 74 26" aria-hidden="true">
    {to === '?' ? <path d="M12 13 H62" stroke="#aebbdb" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" /> : <path d="M12 13 H62" stroke="#5f76e6" strokeWidth="3" strokeLinecap="round" />}
    {to === 'v' || to === 'both' ? <path d="M54 5 L63 13 L54 21" fill="none" stroke="#5f76e6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /> : null}
    {to === 'l' || to === 'both' ? <path d="M20 5 L11 13 L20 21" fill="none" stroke="#5f76e6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /> : null}
  </svg>
);
export function Moved({ part, line }) {
  return (
    <div className="nfg-card">
      <p className="nfg-key nineteen"><span className="row" aria-hidden="true">{Array.from({ length: 19 }, (_, n) => <i key={n} className={n < 7 ? 'yes' : undefined} />)}</span><span>Of nineteen relevant differences, these seven led to a change or a new insight. The arrow points to who changed something.</span></p>
      <div className="head"><b><Dot as="doctor" look={0.7} /> Leiden</b><b>Vienna <Dot as="guide" look={-0.7} /></b></div>
      <ol>
        {part.rows.map(([what, leiden, vienna, came], n) => (
          <li key={what}>
            <h3>{what}</h3>
            <p className="came">{line(came)}</p>
            <p className={/l|both/.test(MOVED[n]) ? 'moved' : undefined}><span className="nfg-hear">Leiden: </span>{line(leiden)}</p>
            <Arrow to={MOVED[n]} />
            <p className={/v|both/.test(MOVED[n]) ? 'moved' : undefined}><span className="nfg-hear">Vienna: </span>{line(vienna)}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
