/**
 * budget.jsx — what to put in a budget (What does it take?): what one takes along to begin with, and later on, as the heads of the two columns that say it. On the trolley is what the second column names: more
 * cameras, glasses, microphones, more storage, a screen with several recordings side by side, and the monitor that has to be connected. No prices: the table gives the only one there is.
 */
import React from 'react';
import { Recorded } from './child';
import { Person } from './people';
import { Hand, LINE, Stroke } from './ranin';

const Cam = ({ x, y, k = 1 }) => <g transform={`translate(${x} ${y}) scale(${k})`}><rect x="-19" y="-13" width="38" height="26" rx="6" fill="var(--c-wash-cool)" stroke={LINE} strokeWidth="1.8" /><circle cx="-4" r="8" fill="var(--c-pen-dark)" /></g>;
const Shot = ({ x, y, w, h }) => <svg x={x} y={y} width={w} height={h} viewBox="-60 -36 118 74" preserveAspectRatio="xMidYMid slice"><Recorded who={false} line={false} /></svg>;

const Begin = () => (
  <svg viewBox="0 0 250 190" aria-hidden="true">
    <Person x={86} y={180} k={1.6} as="nurse" look={0.7} hands={[[-22.4, -18.7]]} />
    <Stroke d="M166 92 L148 182 M166 92 L186 182 M166 92 V174" /><rect x="140" y="52" width="54" height="40" rx="6" fill="var(--c-pen-dark)" /><Shot x={145} y={57} w={44} h={30} /><Hand x={134} y={116} as="nurse" r={9.6} />
  </svg>
);
const Later = () => (
  <svg viewBox="0 0 400 190" aria-hidden="true">
    <Person x={48} y={180} k={1.6} as="doctor" look={0.8} hands={[]} />
    <Stroke d="M104 84 H116 L132 156 H352" w={5} /><path d="M118 100 H372 L360 144 H128 Z" fill="var(--c-wash-cool)" stroke={LINE} strokeWidth="2" strokeLinejoin="round" />
    <circle cx="156" cy="172" r="9" fill="#fff" stroke={LINE} strokeWidth="4" /><circle cx="334" cy="172" r="9" fill="#fff" stroke={LINE} strokeWidth="4" />
    <rect x="140" y="58" width="46" height="42" rx="4" fill="var(--c-senior-skin)" stroke={LINE} strokeWidth="1.8" /><Stroke d="M148 69 H168 M148 80 H168 M148 91 H168" w={2.4} /><circle cx="177" cy="69" r="2.4" fill="var(--c-nurse)" /><circle cx="177" cy="80" r="2.4" fill="var(--c-nurse)" /><circle cx="177" cy="91" r="2.4" fill="var(--c-nurse)" />
    <Cam x={163} y={44} /><Cam x={157} y={18} k={0.92} />
    <Stroke d="M246 90 V100 M230 99 H262" w={4} /><rect x="194" y="40" width="104" height="52" rx="6" fill="var(--c-pen-dark)" /><Shot x={199} y={45} w={46} h={42} /><Shot x={248} y={45} w={45} h={42} />
    <g fill="#fff" stroke="var(--c-senior)" strokeWidth="2.6"><circle cx="230" cy="29" r="9.4" /><circle cx="253" cy="29" r="9.4" /><path d="M239.4 28 q2 -3 4.2 0 M262.4 27 L276 36 M220.6 27 L212 36" fill="none" strokeLinecap="round" /></g>
    <rect x="306" y="50" width="54" height="50" rx="6" fill="var(--c-wash-cool)" stroke={LINE} strokeWidth="1.8" /><rect x="312" y="56" width="42" height="26" rx="3" fill="var(--c-screen)" /><Stroke d="M315 70 h6 l3 -8 l5 14 l3 -6 h19" w={2} c="var(--c-nurse-light)" /><Stroke d="M333 91 h0.1 M343 91 h0.1" w={5} />
    <g><rect x="313" y="20" width="13" height="22" rx="6.5" fill="var(--c-doctor-pale)" stroke="var(--c-senior)" strokeWidth="1.8" /><rect x="337" y="20" width="13" height="22" rx="6.5" fill="var(--c-doctor-pale)" stroke="var(--c-senior)" strokeWidth="1.8" /><Stroke d="M319.5 42 V50 M343.5 42 V50" w={2.6} c="var(--c-senior)" /></g>
    <Stroke d="M360 88 Q388 90 384 122 T392 184" w={2.6} /><Hand x={104} y={86} as="doctor" r={9.6} />
  </svg>
);
export const Budget = ({ part, line }) => (
  <table className="nfg-budget-of">
    <thead><tr><td />{[Begin, Later].map((It, n) => <th key={part.heads[n + 1]} scope="col"><It />{part.heads[n + 1]}</th>)}</tr></thead>
    <tbody>{part.rows.map(([what, begin, later]) => <tr key={what}><th scope="row">{what}</th><td data-head={part.heads[1]}>{line(begin)}</td><td data-head={part.heads[2]}>{line(later)}</td></tr>)}</tbody>
  </table>
);
