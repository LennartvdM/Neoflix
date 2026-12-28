/** consent.jsx — who is asked, and where a recording can still stop. */
import React from 'react';
import { Person } from './people';

/** Three times the same question, and each time a way out. What the "no" leads to is said in the steps and on the sheet. */
const OUT = ['It isn’t recorded', 'It isn’t used', 'It isn’t shown'];
const ASKED = [[['nurse', 0.8], ['doctor', -0.8]], [['guide', 0.8], ['doctor', -0.8]], [['guide', 0.8], ['nurse', -0.8]]];
export function Thrice({ part, line }) {
  return (
    <div className="nfg-card">
      <ol>
        {part.steps.map(({ title, text }, n) => (
          <li key={title} style={{ '--n': n }}>
            <svg viewBox="0 0 260 120" aria-hidden="true">
              <Person x={92} y={98} as={ASKED[n][0][0]} look={0.8} hands={[[-21, -13], [27, -24]]} /><Person x={166} y={98} as={ASKED[n][1][0]} look={-0.8} />
              <path d="M112 12 h34 q8 0 8 8 v10 q0 8 -8 8 h-22 l-8 8 v-8 h-4 q-8 0 -8 -8 v-10 q0 -8 8 -8 z" fill="#fff" stroke="#8b9ac2" strokeWidth="1.6" /><path d="M124 21.5 q1 -4.5 5.5 -4.5 q5 0 5 4.2 q0 3 -5 5 v1.5" fill="none" stroke="#1c1c6e" strokeWidth="2.4" strokeLinecap="round" /><circle cx="129.5" cy="32" r="1.6" fill="#1c1c6e" />
            </svg>
            <div className="nfg-way" aria-hidden="true"><i /><u /></div>
            <p className="no"><b>No?</b> {OUT[n]}.</p>
            <h3>{title}</h3>
            <p>{line(text)}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Nine hospitals: a square each. */
export function Nine() {
  const kinds = [['yes', 4, 'require consent'], ['out', 2, 'don’t, but families can opt out'], ['none', 3, 'don’t']];
  return (
    <div className="nfg-card nfg-nine">
      <p>Nine hospitals there that use video review in neonatal care, and how they arrange it with families</p>
      <div>{kinds.map(([kind, n, what]) => <span key={kind}><span aria-hidden="true">{Array.from({ length: n }, (_, k) => <i key={k} className={kind} style={{ '--n': k }} />)}</span><small>{what}</small></span>)}</div>
    </div>
  );
}

/** On a scale from 1 to 5, before and a year later. Beside the text that says it. */
export const Discomfort = () => (
  <svg viewBox="0 0 220 150" role="img" aria-label="Discomfort about being recorded, on a scale from 1 to 5: 3 before they began, 2 a year later.">
    <path d="M22 84 H198" stroke="#b9c5de" strokeWidth="2" />
    {[1, 2, 3, 4, 5].map((n) => <g key={n}><path d={`M${22 + (n - 1) * 44} 79 v10`} stroke="#b9c5de" strokeWidth="2" /><text x={22 + (n - 1) * 44} y="108" textAnchor="middle">{n}</text></g>)}
    <path d="M110 84 H66" stroke="#5f76e6" strokeWidth="4" /><circle cx="110" cy="84" r="8" fill="#fff" stroke="#5f76e6" strokeWidth="3.2" /><circle className="nfg-a-back" cx="66" cy="84" r="9" fill="#5f76e6" />
    <text x="122" y="64" className="s">before</text><text x="66" y="64" textAnchor="end" className="s" dx="14">a year later</text><text x="110" y="136" textAnchor="middle" className="s">discomfort, 1 to 5</text>
  </svg>
);
