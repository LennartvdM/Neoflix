/** time.jsx — how long a recording is kept. */
import React from 'react';
import { bare } from '../content/places.js';

/** In days, where a number is given at all. One scale, from 0: that is the point of it. */
export const KEPT = { 'Philadelphia, University hospital': 28, 'Philadelphia, Children’s Hospital': 45, Melbourne: 7 * 365.25 };
const YEARS = 7;
export function Kept({ part }) {
  return (
    <div className="nfg-card nfg-long">
      <dl>
        {part.rows.map(([name, long, where, who]) => {
          const days = KEPT[name];
          return (
            <div key={name}>
              <dt>{name}</dt>
              <dd>
                {days ? <span className="nfg-years" aria-hidden="true">{Array.from({ length: YEARS - 1 }, (_, n) => <u key={n} style={{ left: `${((n + 1) / YEARS) * 100}%` }} />)}<i style={{ '--w': days / (YEARS * 365.25) }} /></span> : null}
                <b>{bare(long)}</b>
              </dd>
              <dd className="who">{/The same/.test(where) ? 'The same server' : bare(where)}{/Not described/.test(who) ? '. Who can open it isn’t described' : `. ${bare(who).replace(/^The same, and/, 'The same people, and')}`}.</dd>
            </div>
          );
        })}
      </dl>
      <p className="nfg-axis" aria-hidden="true">{Array.from({ length: YEARS + 1 }, (_, n) => <span key={n} style={{ left: `${(n / YEARS) * 100}%` }}>{n === YEARS ? '7 years' : n}</span>)}</p>
    </div>
  );
}
