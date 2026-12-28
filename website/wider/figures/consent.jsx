/** consent.jsx — who is asked, and where a recording can still stop. */
import React, { useState } from 'react';

/** Nine hospitals: a square each, under the sentence that says it. Its numbers are the squares: point at one, and the others step back. */
export function Nine({ part }) {
  const [on, setOn] = useState(null);
  const words = part.text.split(/(Four require consent|Five don’t|in two of those five families can opt out)/);
  const about = (text) => ({ Four: ['yes'], Five: ['out', 'none'], 'in t': ['out'] })[text.slice(0, 4)];
  const kinds = [['yes', 4, 'require consent'], ['out', 2, 'don’t, but families can opt out'], ['none', 3, 'don’t']];
  return (
    <div className="nfg-card nfg-nine">
      <p>{words.map((w) => (about(w) ? <span key={w} className="nfg-says" onPointerEnter={() => setOn(about(w))} onPointerLeave={() => setOn(null)}>{w}</span> : w))}</p>
      <div>{kinds.map(([kind, n, what]) => <span key={kind} className={on && !on.includes(kind) ? 'dim' : ''}><span aria-hidden="true">{Array.from({ length: n }, (_, k) => <i key={k} className={kind} style={{ '--n': k }} />)}</span><small>{what}</small></span>)}</div>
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
