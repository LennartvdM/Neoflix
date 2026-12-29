/**
 * crew.jsx — who you need (How do we start?): the five of the table on one floor, in its order, and whoever one reads about comes up a little (as in desk.jsx). They show what each of them does; how
 * many there were in Leiden is in the words.
 */
import React, { useState } from 'react';
import { Recorded } from './child';
import { Person } from './people';
import { Hand, LINE, Stroke } from './ranin';

const FLOOR = 176;
/** A few people who go first: one step before the others, with the camera. */
const First = () => (
  <>
    <Person x={-46} y={-14} k={1.02} as="nurse" look={0.5} hands={[]} /><Person x={-6} y={-18} k={1.02} as="doctor" look={-0.4} hands={[]} />
    <Person x={-62} y={0} k={1.1} as="other" look={0.6} hands={[]} /><Person x={-22} y={0} k={1.12} as="doctor" look={0.6} hands={[]} /><Person x={34} y={4} k={1.3} as="nurse" look={0.75} hands={[[-22.4, -18.7]]} />
    <g transform="translate(66 -36)"><rect x="-16" y="-12" width="32" height="24" rx="5" fill="#dde6f3" stroke={LINE} strokeWidth="1.8" /><circle cx="4" r="7" fill="#5d698a" /></g><Hand x={56} y={-25} as="nurse" r={7.4} />
  </>
);
const Chair = () => (
  <>
    <rect x="-66" y="-150" width="92" height="60" rx="7" fill="#e4ebfb" stroke={LINE} strokeWidth="1.8" /><svg x="-64.5" y="-148.5" width="89" height="57" viewBox="-75 -43 150 86" preserveAspectRatio="xMidYMid slice"><Recorded who={false} /></svg><Stroke d="M-20 -90 V0 M-38 0 H-2" w={4} />
    <Person x={30} y={4} k={1.4} as="guide" look={0.5} hands={[[22.4, -18.7]]} /><Hand x={0} y={-48} as="guide" r={8} />
  </>
);
/** A small group behind it: round a table, and the notes are on it. */
const Group = () => (
  <>
    <Person x={-52} y={-10} k={1.08} as="doctor" look={0.8} hands={[]} /><Person x={-17} y={-18} k={1.04} as="nurse" look={0.3} hands={[]} /><Person x={18} y={-18} k={1.04} as="doctor" look={-0.3} hands={[]} /><Person x={53} y={-10} k={1.08} as="other" look={-0.8} hands={[]} />
    <path d="M-72 -26 H72 L82 -12 H-82 Z" fill="#fff" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" /><Stroke d="M-68 -11 V4 M68 -11 V4" w={5} /><path d="M-34 -23 h22 l2 7 h-26 z M12 -23 h22 l2 7 h-26 z" fill="#dbe4f6" stroke={LINE} strokeWidth="1.4" strokeLinejoin="round" />
  </>
);
const Management = () => (
  <>
    <Person x={-4} y={-10} k={1.36} as="guide" look={-0.55} hands={[]} />
    <rect x="-60" y="-42" width="120" height="10" rx="4" fill="#fff" stroke={LINE} strokeWidth="1.8" /><path d="M-54 -32 H54 V4 H-54 Z" fill="#e6ecf8" stroke={LINE} strokeWidth="1.8" />
    <path d="M-40 -43 L-34 -54 H-8 L-10 -43 Z" fill="#fff" stroke={LINE} strokeWidth="1.5" strokeLinejoin="round" /><Stroke d="M-30 -47 q3 -4 5 0 t5 -1" w={1.8} c="#5f76e6" /><Stroke d="M-15 -46 L-5 -60" w={3.4} c="#5f76e6" /><Hand x={-7} y={-55} as="guide" r={7.4} />
  </>
);
/** Legal, privacy and IT: the one with the book, and the one with the key. */
const Three = () => (
  <>
    <Person x={-34} y={2} k={1.26} as="other" look={0.6} hands={[]} /><Person x={34} y={2} k={1.26} as="doctor" look={-0.5} hands={[[22.4, -18.7]]} />
    <g transform="translate(-28 -30)"><path d="M0 -12 Q-10 -18 -22 -13 V12 Q-10 7 0 12 Q10 7 22 12 V-13 Q10 -18 0 -12 Z M0 -12 V12" fill="#fff" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" /><Stroke d="M-16 -7 q5 -2 10 1 M-16 1 q5 -2 10 1 M6 -6 q5 -3 10 -1 M6 2 q5 -3 10 -1" w={1.8} c="#b9c8e4" /></g><Hand x={-51} y={-26} as="other" r={7} /><Hand x={-5} y={-26} as="other" r={7} />
    <g transform="translate(26 -28)"><path d="M-7 -9 v-6 a7 7 0 0 1 14 0 v6" fill="none" stroke="#6c7aa8" strokeWidth="3.2" /><rect x="-12" y="-10" width="24" height="19" rx="4" fill="#8fa1f4" stroke="#5f76e6" strokeWidth="1.8" /><circle cy="-2" r="2.6" fill="#fff" /></g><Hand x={13} y={-24} as="doctor" r={7} />
  </>
);
const THEM = { 'A few people who go first': [90, First], 'Somebody to chair': [262, Chair], 'A small group behind it': [428, Group], Management: [598, Management], 'Legal, privacy and IT': [744, Three] };

/** On a phone everybody stands over their own words. */
const Own = ({ children: it }) => { if (!it) return null; const It = it[1]; return <svg className="own" viewBox="-92 -156 184 166" aria-hidden="true"><It /></svg>; };

export function Need({ part, line }) {
  const [lit, setLit] = useState(null);
  const at = (who) => ({ onPointerEnter: () => setLit(who), onPointerLeave: () => setLit(null) });
  return (
    <div className={`nfg-desk-of nfg-crew-of${lit ? ' is-lit' : ''}`}>
      <svg viewBox="0 0 820 196" aria-hidden="true">
        <path d={`M8 ${FLOOR + 8} H812`} stroke="#d3dcf0" strokeWidth="2" strokeLinecap="round" />
        {part.rows.map(([who]) => { const it = THEM[who]; if (!it) return null; const [x, It] = it; return <g key={who} transform={`translate(${x} ${FLOOR})`}><g className={`thing${lit === who ? ' lit' : ''}`} {...at(who)}><rect x="-76" y="-150" width="152" height="156" fill="transparent" /><It /></g></g>; })}
      </svg>
      <dl>
        {part.rows.map(([who, what, leiden]) => <div key={who} className={lit === who ? 'lit' : undefined} {...at(who)}><Own>{THEM[who]}</Own><dt>{who}</dt><dd>{line(what)}</dd><dd className="more"><b>{part.heads[2]}</b> {line(leiden)}</dd></div>)}
      </dl>
    </div>
  );
}
