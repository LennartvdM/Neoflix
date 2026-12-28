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

/** When there's less room for it: what goes wrong, in a few squares, and what one could do. Session after session, week after week. */
const Q = ({ x, y = 14, is = 'on', w = 13 }) => <rect x={x} y={y} width={w} height="13" rx="3.5" fill={is === 'on' ? '#5f76e6' : is === 'half' ? '#c6cffa' : '#fff'} stroke={is === 'off' ? '#aebbdb' : 'none'} strokeWidth="1.5" strokeDasharray={is === 'off' ? '3 3' : undefined} />;
const ROOM = {
  'A bad winter': <><Q x={2} /><Q x={21} /><Q x={40} is="off" /><Q x={59} /></>,
  'Hardly any time to prepare': <><rect x="2" y="14" width="70" height="13" rx="3.5" fill="#dfe6f4" /><Q x={30} w={9} /></>,
  'Few recordings': <>{[0, 1, 2, 3, 4, 5].map((n) => <Q key={n} x={2 + n * 12.2} w={8} />)}</>,
  'It’s always the same people': <>{[0, 1, 2, 3].map((n) => <circle key={n} cx={10 + n * 18} cy="20" r="7.4" fill={n < 2 ? '#8fa1f4' : '#e9eef8'} stroke={n < 2 ? '#5f76e6' : '#b9c5de'} strokeWidth="1.5" />)}</>,
  'Points pile up and nobody follows them': <>{[0, 1, 2, 3, 4].map((n) => <rect key={n} x={14 + (n % 2) * 4} y={33 - n * 7} width="36" height="5.4" rx="2" fill={n > 2 ? '#1f9298' : '#c3cfe8'} />)}</>,
  'A recording has been used for something else': <><path d="M4 21 H28" stroke="#5f76e6" strokeWidth="5" strokeLinecap="round" /><path d="M41 9 V33 M52 9 V33" stroke="#1c1c6e" strokeWidth="5" strokeLinecap="round" /></>,
};
export const LessRoom = ({ part, line }) => (
  <div className="nfg-card"><dl>{part.rows.map(([when, what]) => <div key={when}><svg viewBox="0 0 76 42" aria-hidden="true">{ROOM[when]}</svg><dt>{when}</dt><dd>{line(what)}</dd></div>)}</dl></div>
);
