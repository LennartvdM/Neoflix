/** tables.jsx — tables that stay words, but have something to hold on to: who asks, and what each of two ways gives. */
import React from 'react';
import { Recorded } from './child';
import { Head, Person } from './people';

const L = 'var(--c-pen)';
const line = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' };

/** What to ask: as it is asked, and beside it why. */
export const Asks = ({ part, line: say }) => (
  <div className="nfg-card">
    <svg viewBox="-34 -77 68 81" aria-hidden="true"><Person as="guide" look={0.8} hands={[[-22.4, -18.7], [26, -21]]} /></svg>
    <dl>{part.rows.map(([asks, why]) => <div key={asks}><dt>{asks}</dt><dd>{say(why)}</dd></div>)}</dl>
  </div>
);

/** Talking it over, and with the recording: which of the two tells you what. A full mark, half of one, or none, after the words beside it. */
const GIVES = [['some', 'yes'], ['yes', 'no'], ['yes', 'no'], [null, null], [null, null]];
export const Ways = ({ part, line: say }) => (
  <div className="nfg-card">
    {/* (In a narrow section the rows are laid out as a grid, and then only these roles still say that it is a table.) */}
    <table role="table">
      <thead role="rowgroup"><tr role="row"><td />
        <th scope="col" role="columnheader"><svg viewBox="0 0 110 60" aria-hidden="true"><Head x={24} y={30} k={0.8} as="doctor" look={0.8} /><Head x={86} y={30} k={0.8} as="nurse" look={-0.8} /><path d="M44 4 h22 q5 0 5 5 v6 q0 5 -5 5 h-9 l-6 6 v-6 h-7 q-5 0 -5 -5 v-6 q0 -5 5 -5 z" fill="#fff" stroke={L} strokeWidth="1.8" /></svg>{part.heads[1]}</th>
        <th scope="col" role="columnheader"><svg viewBox="7 0 110 60" aria-hidden="true"><rect x="8" y="6" width="74" height="46" rx="6" fill="#fff" stroke={L} strokeWidth="1.8" /><svg x="9.5" y="7.5" width="71" height="43" viewBox="-75 -43 150 86" preserveAspectRatio="xMidYMid slice"><Recorded /></svg></svg>{part.heads[2]}</th></tr></thead>
      <tbody role="rowgroup">{part.rows.map(([what, ...cells], r) => <tr key={what} role="row"><th scope="row" role="rowheader">{what}</th>{cells.map((cell, n) => <td role="cell" key={part.heads[n + 1]} data-head={part.heads[n + 1]}>{GIVES[r]?.[n] ? <i className={GIVES[r][n]} aria-hidden="true" /> : null}<span>{say(cell)}</span></td>)}</tr>)}</tbody>
    </table>
  </div>
);
