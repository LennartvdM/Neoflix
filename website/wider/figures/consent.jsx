/** consent.jsx — who is asked, and where a recording can still stop. */
import React, { useState } from 'react';
import { Person } from './people';

/** What a parent has in their hands there: a form that is signed, one with which they can say no, or nothing. */
const Form = ({ kind }) => (
  <svg viewBox="0 0 76 88" aria-hidden="true">
    <Person x={32} y={82} k={1.02} as="partner" look={0.35} hands={kind === 'none' ? undefined : [[-22, -19], [16, -22]]} />
    {kind === 'none' ? null : <g transform="translate(54 58) rotate(5)"><rect x="-14" y="-18" width="28" height="36" rx="3" fill="#fff" stroke={kind === 'yes' ? '#5f76e6' : '#8b9ac2'} strokeWidth="1.8" /><path d="M-8 -10 h16 M-8 -4 h16" stroke="#b9c8e4" strokeWidth="2.6" strokeLinecap="round" />{kind === 'yes' ? <path d="M-8 10 q4 -9 7 -1 q2 5 5 -1 q2 -4 5 1" fill="none" stroke="#5f76e6" strokeWidth="2.4" strokeLinecap="round" /> : <><rect x="-8" y="3" width="10" height="10" rx="2" fill="none" stroke="#5f76e6" strokeWidth="1.8" /><path d="M-5.4 5.6 l4.8 4.8 M-0.6 5.6 l-4.8 4.8" stroke="#5f76e6" strokeWidth="1.8" strokeLinecap="round" /></>}</g>}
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
      <p>{words.map((w) => (about(w) ? <span key={w} className="nfg-says" onPointerEnter={() => setOn(about(w))} onPointerLeave={() => setOn(null)}>{w}</span> : w))}</p>
      {/* (The sentence above says all of it.) */}
      <div aria-hidden="true">{kinds.map(([kind, n, what]) => <span key={kind} className={on && !on.includes(kind) ? 'dim' : ''}><span aria-hidden="true">{Array.from({ length: n }, (_, k) => <Form key={k} kind={kind} />)}</span><small>{what}</small></span>)}</div>
      <p className="key" aria-hidden="true">One parent for each hospital.</p>
    </div>
  );
}

/** On a scale from 1 to 5, before and a year later: so far from the camera. Beside the text that says it. */
const at = (n) => 60 + (n - 1) * 36;
export const Discomfort = () => (
  <svg viewBox="0 0 220 190" role="img" aria-label="Discomfort about being recorded, on a scale from 1 to 5: 3 before they began, 2 a year later.">
    <path d="M22 72 L10 140 M22 72 L34 140 M22 72 V134" stroke="#8b9ac2" strokeWidth="3.6" strokeLinecap="round" /><rect x="2" y="48" width="36" height="27" rx="6" fill="#cfdaf0" stroke="#8b9ac2" strokeWidth="1.8" /><circle cx="29" cy="61" r="7.6" fill="#5d698a" />
    <g opacity="0.45" style={{ filter: 'blur(1.2px)' }}><Person x={at(3)} y={140} k={0.84} as="doctor" look={-0.8} /></g>
    <g className="nfg-a-back"><Person x={at(2)} y={140} k={0.84} as="doctor" look={-0.8} /></g>
    <text x={at(2) - 6} y="58" textAnchor="middle" className="s">a year later</text><text x={at(3) + 24} y="74" className="s">before</text>
    <path d={`M${at(1)} 154 H${at(5)}`} stroke="#b9c5de" strokeWidth="2" />
    {[1, 2, 3, 4, 5].map((n) => <g key={n}><path d={`M${at(n)} 149 v10`} stroke={n === 2 ? '#5f76e6' : '#b9c5de'} strokeWidth={n === 2 ? 3.4 : 2} /><text x={at(n)} y="174" textAnchor="middle">{n}</text></g>)}
    <text x={at(3)} y="189" textAnchor="middle" className="s">discomfort, 1 to 5</text>
  </svg>
);
