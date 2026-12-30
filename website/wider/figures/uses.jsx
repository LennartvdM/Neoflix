/**
 * uses.jsx — what each unit records with, as a grid: where the unit says so stands what one gets, small, as it looks on a screen (on film in its colours, travelling/film/FOOTAGE.md), and nothing where it
 * doesn't. The table with the models is folded under it.
 */
import React from 'react';
import { edge, real } from './filmed.js';
import { Child, Recorded } from './child';
import { Head } from './people';

const Shot = ({ children, box = '0 0 64 44' }) => <svg viewBox={box} preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g className="nfg-film">{children}</g></svg>;
const BARS = [3, 6, 10, 7, 12, 8, 4, 2, 2, 5, 9, 13, 9, 6, 3];
const COLUMNS = [
  ['The whole room', <Shot><rect width="64" height="44" fill={real('wall')} /><rect y="31" width="64" height="13" fill={real('floorLit')} />{[['doctor', 15, 0.7], ['nurse', 33, 0], ['doctor', 50, -0.7]].map(([as, x, look]) => <g key={x}><rect x={x - 5} y="19" width="10" height="13" rx="4" fill={real(as)} /><Head x={x} y={14} k={0.32} as={as} look={look} film /></g>)}<rect x="17" y="33" width="31" height="3" rx="1.5" fill={real('sheet')} /><Child x={32} y={29} k={0.32} film /></Shot>],
  ['The baby and the hands', <Shot box="-60 -30 118 66"><Recorded who={false} line={false} /></Shot>],
  ['The monitor', <Shot><rect width="64" height="44" fill="var(--c-screen)" /><path d="M4 17 h8 l3 -9 l4 14 l3 -5 h11 l3 -9 l4 14 l3 -5 h18" fill="none" stroke="var(--c-nurse-light)" strokeWidth="1.8" strokeLinejoin="round" /><path d="M4 34 q5 -9 9 0 t9 0 t9 0 t9 0 t9 0 t9 0" fill="none" stroke="var(--c-doctor-light)" strokeWidth="1.8" /></Shot>],
  ['Sound', <Shot><rect width="64" height="44" fill="var(--c-doctor-skin)" />{BARS.map((h, k) => <rect key={k} x={6.6 + k * 3.5} y={22 - h} width="2" height={h * 2} rx="1" fill={k < 7 ? 'var(--c-doctor)' : 'var(--c-nurse)'} />)}</Shot>],
  ['Eye-tracking glasses', <Shot><rect width="64" height="44" fill={real('wall')} /><ellipse cx="38" cy="27" rx="33" ry="17" fill={real('towel')} stroke={edge('towel')} strokeWidth="1" /><path d="M35 29 C39 21 44 18 52 10" fill="none" stroke={edge('nurse')} strokeWidth="2" strokeLinecap="round" /><circle cx="54" cy="9" r="7.5" fill={real('gloves')} stroke={edge('gloves')} strokeWidth="1" /><circle cx="35" cy="29" r="5.4" fill="none" stroke="var(--c-brand)" strokeWidth="1.5" /><circle cx="35" cy="29" r="1.3" fill="var(--c-brand)" /></Shot>],
];
/** Melbourne has the whole room as well, but of the staff one sees hands and arms: no heads there. */
const ARMS = <Shot><rect width="64" height="44" fill={real('wall')} /><rect y="31" width="64" height="13" fill={real('floorLit')} /><rect x="17" y="33" width="31" height="3" rx="1.5" fill={real('sheet')} /><Child x={32} y={29} k={0.32} film />{[['nurse', 'M4 -2 Q8 16 21 24', 21, 24], ['doctor', 'M60 -2 Q56 16 43 24', 43, 24], ['doctor', 'M36 -2 Q38 8 36 16', 36, 17]].map(([as, d, x, y]) => <g key={d}><path d={d} fill="none" stroke={edge(as)} strokeWidth="7.4" strokeLinecap="round" /><path d={d} fill="none" stroke={real(as)} strokeWidth="5.8" strokeLinecap="round" /><circle cx={x} cy={y} r="3.4" fill={real('gloves')} stroke={edge('gloves')} strokeWidth="0.9" /></g>)}</Shot>;
/** 1 where the unit's row (or its short answer) names it. */
export const USES = {
  Leiden: [1, 1, 1, 1, 1],
  Vienna: [1, 0, 0, 1, 1],
  'Philadelphia, University hospital': [1, 1, 1, 1, 1],
  'Philadelphia, Children’s Hospital': [1, 1, 1, 1, 0],
  Melbourne: [1, 1, 1, 1, 0],
};
export function Uses({ part, line }) {
  return (
    <div className="nfg-card">
      <table>
        <thead><tr><td />{COLUMNS.map(([name]) => <th key={name} scope="col">{name}</th>)}<th scope="col" className="who">{part.heads[3]}</th></tr></thead>
        <tbody>
          {part.rows.map(([name, , , who]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              {USES[name].map((is, n) => <td key={COLUMNS[n][0]}>{is ? <>{n === 0 && name === 'Melbourne' ? ARMS : COLUMNS[n][1]}<span className="nfg-hear">yes</span></> : <span className="nfg-hear">not mentioned</span>}</td>)}
              <td className="who">{line(who)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="nfg-key">Nothing in a column: the unit doesn’t mention it.</p>
    </div>
  );
}
