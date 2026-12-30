/**
 * crew.jsx — who you need (How do we start?): the five of the table, each beside their own words (over them on a phone). They show what each of them does; how many there were in Leiden is in the words.
 */
import React from 'react';
import { Recorded } from './child';
import { Person } from './people';
import { Hand, LINE, Stroke } from './ranin';

/** A few people who go first: one step before the others, with the camera. */
const First = () => (
  <>
    <Person x={-46} y={-14} k={1.02} as="nurse" look={0.5} hands={[]} /><Person x={-6} y={-18} k={1.02} as="doctor" look={0.6} hands={[]} />
    <Person x={-62} y={0} k={1.1} as="other" look={0.6} hands={[]} /><Person x={-22} y={0} k={1.12} as="doctor" look={0.6} hands={[]} /><Person x={34} y={4} k={1.3} as="nurse" look={0.75} hands={[[-22.4, -18.7]]} />
    <g transform="translate(66 -36)"><rect x="-16" y="-12" width="32" height="24" rx="5" fill="var(--c-wash-cool)" stroke={LINE} strokeWidth="1.8" /><circle cx="4" r="7" fill="var(--c-pen-dark)" /></g><Hand x={56} y={-25} as="nurse" r={7.4} />
  </>
);
const Chair = () => (
  <>
    <rect x="-66" y="-150" width="92" height="60" rx="7" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.8" /><svg x="-64.5" y="-148.5" width="89" height="57" viewBox="-75 -43 150 86" preserveAspectRatio="xMidYMid slice"><Recorded who={false} /></svg><Stroke d="M-20 -90 V0 M-38 0 H-2" w={4} />
    <Person x={30} y={4} k={1.4} as="guide" look={0.5} hands={[[22.4, -18.7]]} /><Hand x={0} y={-48} as="guide" r={8} />
  </>
);
/** A small group behind it: round a table, and the notes are on it. */
const Group = () => (
  <>
    <Person x={-52} y={-10} k={1.08} as="doctor" look={0.8} hands={[]} /><Person x={-17} y={-18} k={1.04} as="nurse" look={0.12} hands={[]} /><Person x={18} y={-18} k={1.04} as="doctor" look={-0.12} hands={[]} /><Person x={53} y={-10} k={1.08} as="other" look={-0.8} hands={[]} />
    <path d="M-72 -26 H72 L82 -12 H-82 Z" fill="#fff" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" /><Stroke d="M-68 -11 V4 M68 -11 V4" w={5} /><path d="M-34 -23 h22 l2 7 h-26 z M12 -23 h22 l2 7 h-26 z" fill="var(--c-wash-deep)" stroke={LINE} strokeWidth="1.4" strokeLinejoin="round" />
  </>
);
const Management = () => (
  <>
    <Person x={-4} y={-10} k={1.36} as="guide" look={-0.55} hands={[]} />
    <rect x="-60" y="-42" width="120" height="10" rx="4" fill="#fff" stroke={LINE} strokeWidth="1.8" /><path d="M-54 -32 H54 V4 H-54 Z" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.8" />
    <path d="M-40 -43 L-34 -54 H-8 L-10 -43 Z" fill="#fff" stroke={LINE} strokeWidth="1.5" strokeLinejoin="round" /><Stroke d="M-30 -47 q3 -4 5 0 t5 -1" w={1.8} c="var(--c-doctor)" /><Stroke d="M-15 -46 L-5 -60" w={3.4} c="var(--c-doctor)" /><Hand x={-7} y={-55} as="guide" r={7.4} />
  </>
);
/** Legal, privacy and IT: the one with the book, and the one with the key. */
const Three = () => (
  <>
    <Person x={-34} y={2} k={1.26} as="other" look={0.1} hands={[]} /><Person x={34} y={2} k={1.26} as="doctor" look={0.15} hands={[[22.4, -18.7]]} />
    <g transform="translate(-28 -30)"><path d="M0 -12 Q-10 -18 -22 -13 V12 Q-10 7 0 12 Q10 7 22 12 V-13 Q10 -18 0 -12 Z M0 -12 V12" fill="#fff" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" /><Stroke d="M-16 -7 q5 -2 10 1 M-16 1 q5 -2 10 1 M6 -6 q5 -3 10 -1 M6 2 q5 -3 10 -1" w={1.8} c="var(--c-pen-soft)" /></g><Hand x={-51} y={-26} as="other" r={7} /><Hand x={-5} y={-26} as="other" r={7} />
    <g transform="translate(26 -28)"><path d="M-7 -9 v-6 a7 7 0 0 1 14 0 v6" fill="none" stroke="var(--c-senior)" strokeWidth="3.2" /><rect x="-12" y="-10" width="24" height="19" rx="4" fill="var(--c-doctor-cap)" stroke="var(--c-doctor)" strokeWidth="1.8" /><circle cy="-2" r="2.6" fill="#fff" /></g><Hand x={13} y={-24} as="doctor" r={7} />
  </>
);
/** (`low`: nothing over their heads. Under each other on a phone that room is taken off the top, figures.css.) */
const THEM = { 'A few people who go first': First, 'Somebody to chair': Chair, 'A small group behind it': Group, Management, 'Legal, privacy and IT': Three };

export const Need = ({ part, line }) => (
  <div className="nfg-desk-of nfg-crew-of">
    <dl>
      {part.rows.map(([who, what, leiden]) => { const Them = THEM[who]; return <div key={who}>{Them ? <svg className={`own${Them === Chair ? '' : ' low'}`} viewBox="-92 -156 184 166" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><Them /></svg> : null}<dt>{who}</dt><dd>{line(what)}</dd><dd className="more"><b>{part.heads[2]}</b> {line(leiden)}</dd></div>; })}
    </dl>
  </div>
);
