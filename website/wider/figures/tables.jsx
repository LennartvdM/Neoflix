/** tables.jsx — tables that stay words, but have something to hold on to: who asks, who one needs, where it is taught, and what each of two ways gives. */
import React from 'react';
import { Dot, Head, Person, TONES } from './people';

const L = '#8b9ac2'; const BLUE = '#5f76e6';
const line = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' };

/** What to ask: as it is asked, and beside it why. */
export const Asks = ({ part, line: say }) => (
  <div className="nfg-card">
    <svg viewBox="-34 -77 68 81" aria-hidden="true"><Person as="guide" look={0.8} hands={[[-22.4, -18.7], [26, -21]]} /></svg>
    <dl>{part.rows.map(([asks, why]) => <div key={asks}><dt>{asks}</dt><dd>{say(why)}</dd></div>)}</dl>
  </div>
);

/** Who one needs. The heads are of Leiden, and as many as the text gives; where it gives no number they only say who. */
const NEED = {
  'A few people who go first': ['other', 'other', 'other', 'other', 'other'],
  'Somebody to chair': ['doctor', 'nurse', 'doctor', 'nurse', 'doctor'],
  'A small group behind it': ['doctor', 'doctor', 'nurse', 'other', 'guide'],
};
export const Need = ({ part, line: say }) => (
  <div className="nfg-card">
    <p className="nfg-key"><b>{part.heads[2]}</b></p>
    <dl>{part.rows.map(([who, what, leiden]) => (
      <div key={who}><dt>{who}</dt><dd>{say(what)}</dd>
        <dd className="there">{NEED[who] ? <span aria-hidden="true">{NEED[who].map((as, n) => <Dot key={n} as={as} look={((n * 7) % 5) / 3 - 0.7} />)}</span> : null}{say(leiden)}</dd></div>
    ))}</dl>
  </div>
);

const Play = ({ x = 45, y = 23 }) => <path d={`M${x - 6} ${y - 8} l14 8 l-14 8 z`} fill={BLUE} />;
/** Talking it over, and with the recording: which of the two tells you what. A full mark, half of one, or none, after the words beside it. */
const GIVES = [['some', 'yes'], ['yes', 'no'], ['yes', 'no'], [null, null], [null, null]];
export const Ways = ({ part, line: say }) => (
  <div className="nfg-card">
    <table>
      <thead><tr><td />
        <th scope="col"><svg viewBox="0 0 110 60" aria-hidden="true"><Head x={24} y={30} k={0.8} as="doctor" look={0.8} /><Head x={86} y={30} k={0.8} as="nurse" look={-0.8} /><path d="M44 4 h22 q5 0 5 5 v6 q0 5 -5 5 h-9 l-6 6 v-6 h-7 q-5 0 -5 -5 v-6 q0 -5 5 -5 z" fill="#fff" stroke={L} strokeWidth="1.8" /></svg>{part.heads[1]}</th>
        <th scope="col"><svg viewBox="0 0 110 60" aria-hidden="true"><rect x="8" y="6" width="74" height="46" rx="6" fill="#fff" stroke={L} strokeWidth="1.8" /><Play x={45} y={29} /></svg>{part.heads[2]}</th></tr></thead>
      <tbody>{part.rows.map(([what, ...cells], r) => <tr key={what}><th scope="row">{what}</th>{cells.map((cell, n) => <td key={part.heads[n + 1]} data-head={part.heads[n + 1]}>{GIVES[r]?.[n] ? <i className={GIVES[r][n]} aria-hidden="true" /> : null}<span>{say(cell)}</span></td>)}</tr>)}</tbody>
    </table>
  </div>
);
