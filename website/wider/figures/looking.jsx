/**
 * looking.jsx — “Two ways of looking”: the same eleven recordings twice. In one the eye goes to the single one that is off, in the other to how all of them
 * differ. A picture of the two ideas, without a number anywhere: nothing here is counted.
 */
import React from 'react';

const OFF = [3, -5, 6, -2, 1, 21, -4, 5, -6, 2, -3];
const Eye = ({ x, y }) => <g transform={`translate(${x} ${y})`}><path d="M-15 0 Q0 -14 15 0 Q0 14 -15 0 Z" fill="#fff" stroke="#1c1c6e" strokeWidth="2.2" /><circle r="5" fill="#1c1c6e" /></g>;
function Row({ one }) {
  return (
    <svg viewBox="0 0 330 104" aria-hidden="true">
      <path d="M12 56 H318" stroke={one ? '#8b9ac2' : '#dfe6f4'} strokeWidth={one ? 1.8 : 32} strokeDasharray={one ? '5 5' : undefined} strokeLinecap="round" />
      {OFF.map((dy, n) => { const x = 25 + n * 28; const is = one ? dy === 21 : true; return <circle key={n} className="nfg-a-dot" cx={x} cy={56 + dy} r="7" fill={is ? '#5f76e6' : '#dfe6f4'} stroke={is ? '#5f76e6' : '#c3cfe8'} strokeWidth="1.4" />; })}
      {one ? <><circle cx="165" cy="77" r="14" fill="none" stroke="#1c1c6e" strokeWidth="2" /><Eye x={165} y={18} /><path d="M165 32 V58" stroke="#1c1c6e" strokeWidth="1.6" strokeDasharray="2 5" strokeLinecap="round" /></> : <><Eye x={165} y={18} /><path d="M150 27 L40 44 M180 27 L290 44" stroke="#1c1c6e" strokeWidth="1.6" strokeDasharray="2 5" strokeLinecap="round" /></>}
    </svg>
  );
}
export function Looking({ part, line }) {
  return (
    <div className="nfg-card">
      {[1, 2].map((side) => (
        <section key={side}>
          <Row one={side === 1} />
          <h3>{part.heads[side]}</h3>
          <dl>{part.rows.map((row) => <div key={row[0]}><dt>{row[0]}</dt><dd>{line(row[side])}</dd></div>)}</dl>
        </section>
      ))}
    </div>
  );
}
