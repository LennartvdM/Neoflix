/** tables.jsx — tables that stay words, but have something to hold on to: who asks, and what each of two ways gives. */
import React from 'react';
import { Recorded } from './child';
import { edge, real } from './filmed.js';
import { Head, Person } from './people';

const L = 'var(--c-pen)';
const line = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' };

/** What each of the three brings up: a piece that went well; something one hadn't seen, and how long it took; and a question for the others, about the bend in the catheter (the film's own). */
const Clip = ({ children, film }) => <><rect x="3" y="7" width="82" height="50" rx="7" fill={film ? real('wall') : 'var(--c-wash)'} stroke={L} strokeWidth="1.8" />{children}</>;
const Small = ({ x = 4, w = 80 }) => <svg x={x} y="8" width={w} height="48" viewBox="-75 -43 150 86" preserveAspectRatio="xMidYMid slice"><Recorded who={false} /></svg>;
const BRINGS = [
  <><Clip><Small /></Clip><circle cx="84" cy="14" r="12" fill="var(--c-nurse)" stroke="#fff" strokeWidth="2.4" /><path d="M78.4 14.4 l4 4 l7 -8" {...line} stroke="#fff" strokeWidth="2.8" /></>,
  <><Clip><Small /></Clip><circle cx="26" cy="34" r="13" fill="none" stroke="var(--c-doctor)" strokeWidth="2.6" /><g transform="translate(82 42)"><path d="M0 -15 V-20 M-4.5 -20.5 H4.5" {...line} stroke={L} strokeWidth="3" /><circle r="15" fill="#fff" stroke={L} strokeWidth="2" /><path d="M0 -10.6 A10.6 10.6 0 1 1 -10.6 0 L0 0 Z" fill="var(--c-doctor-light)" /></g></>,
  <><Clip film><path d="M4 24 H28 Q42 24 47 35 T66 46 H84" {...line} stroke={edge('nurse')} strokeWidth="5" /></Clip><circle cx="47" cy="35" r="12" fill="none" stroke="var(--c-doctor)" strokeWidth="2.6" /><g transform="translate(83 15)"><path d="M-10 -11 h20 q5 0 5 5 v11 q0 5 -5 5 h-7 l-6 7 v-7 h-7 q-5 0 -5 -5 v-11 q0 -5 5 -5 z" fill="#fff" stroke="var(--c-doctor)" strokeWidth="1.9" /><path d="M-3.4 -4.4 q0.6 -3.4 4 -3.4 q3.6 0 3.6 3.2 q0 2.4 -3.6 4 M0.4 3.8 v0.2" {...line} stroke="var(--c-doctor)" strokeWidth="2.4" /></g></>,
];
/** What to ask: as it is asked, and beside it why. */
export const Asks = ({ part, line: say }) => (
  <div className="nfg-card">
    <svg viewBox="-34 -77 68 81" aria-hidden="true"><Person as="guide" look={0.8} hands={[[-22.4, -18.7], [26, -21]]} /></svg>
    <dl>{part.rows.map(([asks, why], n) => <div key={asks}><dt>{asks}</dt><dd>{BRINGS[n] ? <svg viewBox="0 0 100 64" aria-hidden="true">{BRINGS[n]}</svg> : null}<span>{say(why)}</span></dd></div>)}</dl>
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
