/** consent.jsx — who is asked, and where a recording can still stop. */
import React, { useState } from 'react';
import { Person } from './people';

/** What a parent has in their hands there: a form that is signed, one with which they can say no, or nothing. */
const Form = ({ kind }) => (
  <svg viewBox="0 0 76 88" aria-hidden="true">
    <Person x={32} y={82} k={1.02} as="partner" look={0.35} hands={kind === 'none' ? undefined : [[-22, -19], [16, -22]]} />
    {kind === 'none' ? null : <g transform="translate(54 58) rotate(5)"><rect x="-14" y="-18" width="28" height="36" rx="3" fill="#fff" stroke={kind === 'yes' ? 'var(--c-doctor)' : 'var(--c-pen)'} strokeWidth="1.8" /><path d="M-8 -10 h16 M-8 -4 h16" stroke="var(--c-pen-soft)" strokeWidth="2.6" strokeLinecap="round" />{kind === 'yes' ? <path d="M-8 10 q4 -9 7 -1 q2 5 5 -1 q2 -4 5 1" fill="none" stroke="var(--c-doctor)" strokeWidth="2.4" strokeLinecap="round" /> : <><rect x="-8" y="3" width="10" height="10" rx="2" fill="none" stroke="var(--c-doctor)" strokeWidth="1.8" /><path d="M-5.4 5.6 l4.8 4.8 M-0.6 5.6 l-4.8 4.8" stroke="var(--c-doctor)" strokeWidth="1.8" strokeLinecap="round" /></>}</g>}
  </svg>
);
/** Nine hospitals: a parent each, under the sentence that says it. Its numbers are the parents: point at one, and the others step back. */
export function Nine({ part }) {
  const [on, setOn] = useState(null);
  const words = part.text.split(/(Four require consent|Five don’t|in two of those five families can opt out)/);
  const about = (text) => ({ Four: ['yes'], Five: ['out', 'none'], 'in t': ['out'] })[text.slice(0, 4)];
  const kinds = [['yes', 4, 'require consent'], ['out', 2, 'don’t, but families can opt out'], ['none', 3, 'don’t']];
  return (
    <div className="nfg-card nfg-nine">
      <p>{words.map((w) => (about(w) ? <span key={w} className={`nfg-says nfg-stroke${on && (on.of ? on.of === w : about(w).includes(on[0])) ? ' on' : ''}`} onPointerEnter={() => setOn(Object.assign(about(w), { of: w }))} onPointerLeave={() => setOn(null)}>{w}</span> : w))}</p>
      {/* (The sentence above says all of it.) */}
      <div aria-hidden="true">{kinds.map(([kind, n, what]) => <span key={kind} className={on && !on.includes(kind) ? 'dim' : ''} onPointerEnter={() => setOn([kind])} onPointerLeave={() => setOn(null)}><span aria-hidden="true">{Array.from({ length: n }, (_, k) => <Form key={k} kind={kind} />)}</span><small>{what}</small></span>)}</div>
      <p className="key" aria-hidden="true">One parent for each hospital.</p>
    </div>
  );
}

/** On a scale from 1 to 5, before and a year later: a row each, over one scale, and so far from the camera. Beside the text that says it. */
const at = (n) => 48 + (n - 1) * 40;
const Row = ({ y, n, name, now }) => <><text x={at(n) + 33} y={y - 9}>{name}</text><g opacity={now ? 1 : 0.5}><Person x={at(n)} y={y} k={0.92} as="doctor" look={-0.8} /></g><path d={`M${at(1)} ${y + 6} H${at(5)}`} stroke="var(--c-rule)" strokeWidth="2" /></>;
export const Discomfort = () => (
  <svg viewBox="0 0 220 262" role="img" aria-label="Discomfort about being recorded, on a scale from 1 to 5: 3 before they began, 2 a year later.">
    <path d="M22 122 L8 206 M22 122 L36 206 M22 122 V198" stroke="var(--c-pen)" strokeWidth="4" strokeLinecap="round" /><rect x="0" y="92" width="42" height="32" rx="7" fill="var(--c-rule)" stroke="var(--c-pen)" strokeWidth="1.9" /><circle cx="31" cy="108" r="8.6" fill="var(--c-pen-dark)" />
    <Row y={100} n={3} name="before" /><path d={`M${at(3)} 101 v10`} stroke="var(--c-doctor-cap)" strokeWidth="3.6" /><text x={at(3)} y="129" textAnchor="middle" className="n">3</text><g className="nfg-a-back"><Row y={204} n={2} name="a year later" now /></g>
    {[1, 2, 3, 4, 5].map((n) => <g key={n}><path d={`M${at(n)} 205 v10`} stroke={n === 2 ? 'var(--c-doctor)' : 'var(--c-pen-soft)'} strokeWidth={n === 2 ? 3.6 : 2} /><text x={at(n)} y="233" textAnchor="middle" className="n">{n}</text></g>)}
    <text x={at(1) - 5} y="256">less</text><text x={at(5) + 9} y="256" textAnchor="end">more discomfort</text>
  </svg>
);
