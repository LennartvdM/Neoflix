/** tables.jsx — tables that stay words, but have something to hold on to: who asks, who one needs, where it is taught, and what each of two ways gives. */
import React from 'react';
import { Dot, Head, Person, TONES } from './people';

const L = '#8b9ac2'; const BLUE = '#5f76e6'; const TEAL = '#1f9298';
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

const Icon = ({ children }) => <svg viewBox="0 0 90 64" aria-hidden="true">{children}</svg>;
const Frame = ({ children }) => <><rect x="15" y="4" width="60" height="38" rx="5" fill="#fff" stroke={L} strokeWidth="1.8" />{children}</>;
const Play = ({ x = 45, y = 23 }) => <path d={`M${x - 6} ${y - 8} l14 8 l-14 8 z`} fill={BLUE} />;
const Backs = ({ of }) => of.map(([as, x]) => <Head key={x} x={x} y={53} k={0.4} as={as} turned />);
const TEACH = {
  'Highlights in a course': <Icon><Frame><Play /></Frame><Backs of={[['doctor', 13], ['nurse', 34], ['other', 56], ['doctor', 77]]} /></Icon>,
  'Sessions for one group': <Icon><Backs of={[]} /><Head x={24} y={24} k={0.46} as="doctor" look={0.7} /><Head x={24} y={49} k={0.46} as="doctor" look={0.5} /><path d="M45 12 V60" {...line} stroke={L} strokeWidth="2" /><Head x={66} y={24} k={0.46} as="nurse" look={-0.7} /><Head x={66} y={49} k={0.46} as="nurse" look={-0.5} /></Icon>,
  'One-to-one coaching': <Icon><Frame><Play /></Frame><Backs of={[['doctor', 34], ['guide', 57]]} /></Icon>,
  'A film of one skill': <Icon><path d="M24 14 V40 q0 14 14 14 h16" {...line} stroke={TEAL} strokeWidth="8" /><rect x="16" y="6" width="16" height="12" rx="3" fill="#3b5bdb" /><path d="M66 48 V20 M58 28 L66 19 L74 28" {...line} stroke={BLUE} strokeWidth="3.4" /></Icon>,
  'Trainees who record themselves': <Icon><path d="M62 34 L54 62 M62 34 L70 62" {...line} stroke={L} strokeWidth="3" /><rect x="48" y="14" width="28" height="20" rx="4" fill="#dbe4f6" stroke={L} strokeWidth="1.8" /><circle cx="62" cy="24" r="5" fill="#6c7aa8" /><Person x={22} y={62} k={0.66} as="doctor" look={0.9} hands={[[-22.4, -18.7], [30, -38]]} /></Icon>,
  'Something new on the unit': <Icon><rect x="20" y="6" width="36" height="44" rx="5" fill="#dbe4f6" stroke={L} strokeWidth="1.8" /><rect x="25" y="12" width="26" height="16" rx="2" fill="#26325c" /><path d="M28 21 h5 l3 -5 l4 8 l3 -3 h5" {...line} stroke="#9fdde3" strokeWidth="1.8" /><path d="M38 50 V60 M26 61 H50" {...line} stroke={L} strokeWidth="3" /><path d="M64 14 q2 -7 8 -6 q7 1 5 8 q-1 4 -6 6 v5" {...line} stroke={BLUE} strokeWidth="3" /><circle cx="71" cy="35" r="2" fill={BLUE} /></Icon>,
};
export const Teach = ({ part, line: say }) => <ul>{part.rows.map(([what, how, where]) => <li key={what}>{TEACH[what]}<div><h3>{what}</h3><p>{say(how)} <small>({where})</small></p></div></li>)}</ul>;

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
