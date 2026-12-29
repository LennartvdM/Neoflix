/**
 * sees.jsx — who sees a recording in each unit, and after whom (Who sees it first?). Whoever sees it first stands with it, in focus; whoever comes after stands further back and slightly out of it. Only an
 * order the unit describes is drawn: in Vienna nothing is said about it, so there both are in focus. They say who, not how many.
 */
import React from 'react';
import { Recorded } from './child';
import { Person } from './people';

/** first, what the unit says of them; then (or `also`: it isn't said when), and what it says of those. */
const ORDER = {
  Leiden: { first: ['doctor', 'nurse', 'guide'], says: 'The people in it, with the chair', then: ['nurse', 'doctor', 'nurse', 'doctor'], after: 'the session' },
  Vienna: { first: ['guide', 'other'], says: 'The study team, on a computer with a password', also: ['doctor', 'nurse', 'other', 'doctor'], after: 'staff, during a review', computer: true },
  'Philadelphia, University hospital': { first: ['nurse', 'doctor', 'other', 'nurse', 'doctor', 'nurse'], says: 'Everybody who works on the unit, also on their own' },
  'Philadelphia, Children’s Hospital': { first: ['other', 'other'], says: 'Those with permission from the audiovisual committee' },
  Melbourne: { first: ['doctor', 'guide'], says: 'Whoever led it can look first, with a senior doctor', then: ['nurse', 'doctor', 'doctor', 'nurse'], after: 'a group, unless they decide against it' },
};
const Scene = ({ first, then, also, computer }) => {
  const from = 168 + first.length * 45;
  return (
    <svg viewBox="0 0 460 128" aria-hidden="true">
      <rect y="92" width="460" height="36" className="ground" />
      {then ? <g className="after">{then.map((as, n) => <Person key={n} x={from + 20 + n * 35} y={98} k={0.76} as={as} look={-0.8} />)}</g> : null}
      {also ? also.map((as, n) => <Person key={n} x={from + 20 + n * 43} y={114} k={0.92} as={as} look={-0.8} />) : null}
      <g transform="translate(70 52) scale(0.78)"><rect x="-76" y="-44" width="152" height="88" rx="8" className="screen" /><Recorded /></g>
      {computer ? <path d="M58 86 L50 104 H90 L82 86 Z M42 104 H98" className="foot" /> : null}
      {first.map((as, n) => <Person key={n} x={168 + n * 45} y={114} k={0.92} as={as} look={-0.85} />)}
    </svg>
  );
};
export const WhoSees = ({ part, line }) => (
  <>
  <p className="nfg-key" aria-hidden="true">The people say who, not how many.</p>
  <ul className="nfg-near-it">
    {part.rows.map(([name, , asked]) => {
      const it = ORDER[name];
      const staff = <p className="asked"><span>{part.heads[2]}</span> {line(asked)}</p>;
      const long = asked.length > 150; // (then it stands under both, or the people would stand low in a lot of white)
      return (
        <li key={name}>
          <Scene {...it} />
          <div>
            <h3>{name}</h3>
            <p>{it.says}{it.after ? <>{', '}<b>{it.then ? 'then' : 'and'}</b>{' '}{it.after}</> : null}.</p>
            {long ? null : staff}
          </div>
          {long ? staff : null}
        </li>
      );
    })}
  </ul>
  </>
);
