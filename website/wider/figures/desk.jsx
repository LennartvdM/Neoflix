/**
 * desk.jsx — what there is to decide (For a head of department): their desk, with the six things on it in the order of the table under it. Where one reads, that thing comes up a little, and the
 * other way round. The table is whole without it: names, what it comes down to, and where there is more.
 */
import React, { useId, useState } from 'react';
import { Child, Recorded } from './child';
import { Head, Person } from './people';
import { Hand, LINE, Paper, Stroke } from './ranin';

const TOP = 178;
/** Everything stands on the desk, round x = 0, its foot at y = 0. */
const Agreement = () => <><path d="M-22 0 L-15 -66 H31 L24 0 Z" fill="var(--c-wash-deep)" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" /><g transform="translate(5 -33) skewX(-6)"><Paper x={0} y={0} w={36} h={54} /><Stroke d="M-10 17 q4 -8 7 -1 t6 -2 t6 0" w={2.2} c="var(--c-doctor)" /></g></>;
const Clock = () => <><Stroke d="M-16 -6 L-22 0 M16 -6 L22 0" w={4} /><circle cy="-30" r="27" fill="#fff" stroke={LINE} strokeWidth="2" />{[0, 90, 180, 270].map((r) => <path key={r} d="M0 -53 v4" transform={`rotate(${r} 0 -30)`} stroke={LINE} strokeWidth="2" strokeLinecap="round" />)}<Stroke d="M0 -30 V-47 M0 -30 H12" w={3} c="var(--c-doctor)" /><path d="M-24 -56 a10 10 0 0 1 15 -5 Z M24 -56 a10 10 0 0 0 -15 -5 Z" fill="var(--c-doctor-pale)" stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" /></>;
const Family = () => { const id = useId().replace(/:/g, ''); return (
  <>
    <rect x="-36" y="-62" width="72" height="62" rx="5" fill="var(--c-doctor-pale)" stroke={LINE} strokeWidth="1.8" /><rect x="-29" y="-55" width="58" height="48" rx="2" fill="#fff" />
    <clipPath id={id}><rect x="-29" y="-55" width="58" height="48" /></clipPath><g clipPath={`url(#${id})`}><path d="M-27 -4 Q-26 -24 -13 -24 Q0 -24 1 -4 Z" fill="var(--c-senior-cap)" /><path d="M0 -4 Q1 -22 14 -22 Q27 -22 28 -4 Z" fill="var(--c-pen-soft)" /><Head x={-13} y={-34} k={0.62} as="parent" look={0.15} /><Head x={14} y={-32} k={0.58} as="partner" look={-0.15} /><Child x={3} y={-14} k={0.5} /></g>
  </>
); };
const Safe = () => <><rect x="-32" y="-56" width="64" height="54" rx="7" fill="var(--c-wash-cool)" stroke={LINE} strokeWidth="1.8" /><rect x="-25" y="-49" width="50" height="40" rx="4" fill="var(--c-senior-skin)" stroke={LINE} strokeWidth="1.4" /><circle cx="4" cy="-29" r="11" fill="#fff" stroke={LINE} strokeWidth="1.8" /><Stroke d="M4 -37 V-21 M-4 -29 H12" w={2.4} c="var(--c-doctor)" /><Stroke d="M-18 -37 V-21" w={3.4} /><Stroke d="M-22 -1 H-16 M16 -1 H22" w={4} /></>;
const Tape = () => <><path d="M-14 0 L-6 -14 H6 L14 0 Z" fill="var(--c-pen-soft)" stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" /><rect x="-43" y="-62" width="86" height="52" rx="6" fill="var(--c-pen-dark)" /><svg x="-38" y="-57" width="76" height="42" viewBox="-74 -42 148 82" preserveAspectRatio="xMidYMid slice"><Recorded /></svg></>;
const Tray = () => <>{[0, 1, 2, 3, 4].map((n) => <rect key={n} x={-27 + [1, -2, 3, 0, 2][n]} y={-16 - n * 7} width="54" height="7" rx="1.8" fill={n === 4 ? 'var(--c-nurse-glove)' : '#fff'} stroke={n === 4 ? 'var(--c-nurse)' : LINE} strokeWidth="1.4" />)}<path d="M-36 -20 V-3 Q-36 0 -33 0 H33 Q36 0 36 -3 V-20 H30 V-8 H-30 V-20 Z" fill="var(--c-wash-deep)" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" /></>;
const THINGS = { Assessment: [62, Agreement], Time: [156, Clock], 'Patients and families': [252, Family], Storage: [352, Safe], 'An incident': [452, Tape], 'Follow-up': [552, Tray] };

/** And once more, small, beside its own words (on a phone over them, and without the desk): on its own piece of it. */
const Own = ({ children: it }) => { if (!it) return null; const It = it[1]; return <svg className="own" viewBox="-92 -84 184 106" aria-hidden="true"><rect x="-100" y="0" width="200" height="13" fill="#fff" stroke={LINE} strokeWidth="1.6" /><It /></svg>; };

export function Decide({ part, line }) {
  const [lit, setLit] = useState(null);
  const at = (what) => ({ onPointerEnter: () => setLit(what), onPointerLeave: () => setLit(null) });
  return (
    <div className={`nfg-desk-of${lit ? ' is-lit' : ''}`}>
      <svg viewBox="0 0 760 262" aria-hidden="true">
        <Person x={302} y={206} k={2.1} as="guide" look={0.55} hands={[]} />
        <ellipse cx="690" cy="252" rx="70" ry="5" fill="var(--c-screen-light)" opacity="0.08" />
        <Person x={726} y={248} k={1.44} as="nurse" look={-0.85} /><Person x={668} y={252} k={1.52} as="doctor" look={-0.8} hands={[[22.4, -18.7]]} />
        <path d="M46 190 H574 V244 Q574 250 568 250 H52 Q46 250 46 244 Z" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.8" /><Stroke d="M36 192 V252 M584 192 V252" w={9} /><rect x="8" y={TOP} width="604" height="16" rx="7" fill="#fff" stroke={LINE} strokeWidth="1.8" />
        {part.rows.map(([what]) => { const it = THINGS[what]; if (!it) return null; const [x, It] = it; return <g key={what} transform={`translate(${x} ${TOP})`}><g className={`thing${lit === what ? ' lit' : ''}`} {...at(what)}><rect x="-46" y="-72" width="92" height="76" fill="transparent" /><It /></g></g>; })}
        <Hand x={402} y={171} as="guide" r={13} />
      </svg>
      <dl>
        {part.rows.map(([what, does, more]) => <div key={what} className={lit === what ? 'lit' : undefined} {...at(what)} onFocus={() => setLit(what)} onBlur={() => setLit(null)}><Own>{THINGS[what]}</Own><dt><span className={`nfg-stroke${lit === what ? ' on' : ''}`}>{what}</span></dt><dd>{line(does)}</dd><dd className="more">{line(more)}</dd></div>)}
      </dl>
    </div>
  );
}
