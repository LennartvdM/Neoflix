/**
 * thisweek.jsx — a first session this week (What does a session look like?): one room in which everything stands, as a camera would see it. What has to be there is in focus and what can wait is
 * slightly out of it. Under it the part's own rows; at a row, or at one half of it, those things come into focus and the rest steps back. The names of the things are the numbers of the rows.
 */
import React, { useState } from 'react';
import { Recorded } from './child';
import { Person } from './people';
import { Camera, Sheet } from './props';

const Bubble = ({ x, y, children }) => <g transform={`translate(${x} ${y})`}><path d="M-13 -13 h26 q6 0 6 6 v13 q0 6 -6 6 h-8 l-6 7 v-7 h-12 q-6 0 -6 -6 v-13 q0 -6 6 -6 z" className="paper" />{children}</g>;
const Tick = (at) => <Bubble {...at}><path d="M-6 -1 l4 5 l9 -9" className="yes" /></Bubble>;
/** Row by row: what has to be there, and what can wait. */
const THERE = [
  <g transform="translate(372 92) scale(1.5)"><rect x="-76" y="-44" width="152" height="88" rx="8" className="screen" /><Recorded /></g>,
  <><Person x={214} y={262} k={1.12} as="guide" look={0.5} hands={[[-22.4, -18.7], [25, -34]]} /></>,
  <>{[['nurse', 312], ['doctor', 382], ['nurse', 452]].map(([as, x]) => <Person key={x} x={x} y={288} k={1.12} as={as} turned />)}</>,
  <g transform="translate(556 84) scale(0.86)"><Sheet x={0} y={0} /></g>,
  <><g transform="translate(156 70)"><circle r="30" className="paper" /><path d="M0 0 V-22 A22 22 0 0 1 0 22 Z" className="half" /><path d="M0 0 V-21 M0 0 V15" className="ink" /></g><path d="M238 78 q-10 14 0 28 M228 70 q-16 22 0 44" className="ink" /></>,
  <><Person x={552} y={270} k={1.12} as="other" look={-0.7} hands={[[-24, -22], [18, -24]]} /><g transform="translate(544 246) rotate(-6)"><rect x="-19" y="-13" width="38" height="25" rx="3" className="paper" /><path d="M-12 -5 h23 M-12 2 h15" className="written" /></g></>,
];
const LATER = [
  <Camera x={52} y={278} />,
  <g transform="translate(78 78)"><rect x="-30" y="-22" width="60" height="44" rx="4" className="paper" /><path d="M-18 -9 h36 M-12 0 h24" className="written" /><circle cx="14" cy="13" r="7" className="seal" /></g>,
  <><Tick x={314} y={184} /><Tick x={384} y={184} /><Tick x={454} y={184} /></>,
  <g transform="translate(704 254)">{[0, 1, 2, 3].map((n) => <rect key={n} x={-38 + (n % 2) * 5} y={12 - n * 17} width="72" height="15" rx="3" className={n % 2 ? 'paper' : 'box'} />)}</g>,
  <g transform="translate(676 88)"><rect x="-46" y="-30" width="92" height="60" rx="7" className="screen" />{[-26, 0, 26].map((x) => <circle key={x} cx={x} cy="0" r="10" className="paper" />)}</g>,
  <g transform="translate(616 270)">{[-10, -3, 5].map((turn, n) => <g key={turn} transform={`translate(${n * 5} ${-n * 6}) rotate(${turn})`}><rect x="-20" y="-26" width="40" height="52" rx="3" className="paper" /><path d="M-12 -15 h24 M-12 -6 h24 M-12 3 h16" className="written" /></g>)}</g>,
];
/** The same things, one by one: on a phone nobody points at a row and the room is too small to find them in, so every row has its own two there. */
const SEEN = [['247 14 250 160', '-65 140 234 150'], ['126 160 172 110', '-2 27 160 102'], ['266 172 232 148', '274 111 220 141'], ['470 29 172 110', '622 195 164 105'], ['97 22 172 110', '591 35 170 109'], ['464 168 172 110', '533 205 170 109']];
const Own = ({ row, half }) => <svg viewBox={SEEN[row][half]} className={`own nfg-has${half ? ' far' : ''}`} aria-hidden="true">{(half ? LATER : THERE)[row]}</svg>;
export function ThisWeek({ part, line }) {
  const [at, setAt] = useState(null); // [row, which half: 1 is what has to be there, 2 what can wait]
  const near = (row, half) => (at ? at[0] === row && (!at[1] || at[1] === half) : half === 1);
  const points = (row, half) => ({ onPointerEnter: () => setAt([row, half]), onFocus: () => setAt([row, half]), onBlur: () => setAt(null) });
  return (
    <div className="nfg-week">
      <svg viewBox="0 0 760 312" className="nfg-has" aria-hidden="true">
        <rect y="214" width="760" height="98" className="ground" />
        {[0, 4, 3, 1, 5, 2].flatMap((row) => [[LATER, 2], [THERE, 1]].map(([all, half]) => <g key={`${row}${half}`} className={near(row, half) ? 'near' : 'far'} onPointerEnter={() => setAt([row, half])} onPointerLeave={() => setAt(null)}>{all[row]}</g>))}
      </svg>
      <table onPointerLeave={() => setAt(null)}>
        <thead><tr>{part.heads.map((h, n) => <th key={h || n} scope="col">{h || <span className="nfg-hear">What</span>}</th>)}</tr></thead>
        <tbody>{part.rows.map(([name, there, later], row) => (
          <tr key={name}><th scope="row">{name}</th><td data-head={part.heads[1]} className={at && near(row, 1) ? 'on' : undefined} {...points(row, 1)}><Own row={row} half={0} />{line(there)}</td><td data-head={part.heads[2]} className={at && near(row, 2) ? 'on' : undefined} {...points(row, 2)}><Own row={row} half={1} />{line(later)}</td></tr>
        ))}</tbody>
      </table>
    </div>
  );
}
