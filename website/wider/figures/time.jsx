/** time.jsx — figures with time in them: how long a recording is kept, and how it grew in Leiden. */
import React from 'react';
import { bare } from '../content/places.js';
import { Dot } from './people';
import { onHead } from './shape';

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

/** What the camera saw, and who looked at it, from which year on. The years stand where they fall. */
const Screen = ({ whole }) => (
  <svg viewBox="0 0 92 62" aria-hidden="true">
    <rect x="1" y="1" width="90" height="60" rx="7" fill="#f2f6fd" stroke="#9aa9cf" strokeWidth="1.6" />
    {whole ? (
      <>
        <rect x="26" y="40" width="40" height="5" rx="2.5" fill="#b9c8e4" />
        <ellipse cx="46" cy="36.5" rx="12" ry="4.5" fill="#fff" stroke="#8b9ac2" strokeWidth="1.3" /><circle cx="33" cy="35.5" r="4.5" fill="#fff" stroke="#8b9ac2" strokeWidth="1.3" />
        {[['#8296f0', '#5f76e6', 17, 28], ['#86d3d9', '#1f9298', 46, 18], ['#8296f0', '#5f76e6', 75, 28]].map(([f, l, x, y]) => <g key={x}><path d={`M${x - 6} ${y + 20} q0 -12 6 -12 q6 0 6 12 z`} fill={f} stroke={l} strokeWidth="1.2" /><circle cx={x} cy={y} r="8" fill="#fbfcff" stroke={l} strokeWidth="1.2" /><path d={onHead('cap', x === 46 ? -0.3 : 0.4)} transform={`translate(${x} ${y}) scale(0.332)`} fill={f} stroke={l} strokeWidth="3.4" strokeLinejoin="round" /></g>)}
      </>
    ) : (
      <>
        <ellipse cx="50" cy="33" rx="23" ry="10" fill="#fff" stroke="#8b9ac2" strokeWidth="1.5" /><circle cx="24" cy="31" r="9" fill="#fff" stroke="#8b9ac2" strokeWidth="1.5" />
        {[[40, 17, '#5f76e6'], [63, 19, '#5f76e6'], [52, 48, '#1f9298']].map(([x, y, l]) => <circle key={x} cx={x} cy={y} r="6.5" fill="#fbfcff" stroke={l} strokeWidth="1.8" />)}
      </>
    )}
  </svg>
);
const LOOKS = [{ year: 2009 }, { year: 2014, who: ['doctor', 'doctor', 'doctor', 'doctor'] }, { year: 2021, whole: true, who: ['doctor', 'nurse', 'nurse', 'doctor'] }];
export function Grew({ part }) {
  return (
    <div className="nfg-card nfg-steps3">
      <ol>
        {part.rows.map(([from, what, why], n) => (
          <li key={from} style={{ '--n': n, '--grow': [5, 7, 7][n] }}>
            <b>{from}</b>
            <div aria-hidden="true"><Screen whole={LOOKS[n]?.whole} /><span>{LOOKS[n]?.who?.map((as, k) => <Dot key={k} as={as} look={-0.8} />)}</span></div>
            <p>{what === 'The same' ? 'The same recordings' : what}.<small>{why}</small></p>
          </li>
        ))}
      </ol>
    </div>
  );
}
