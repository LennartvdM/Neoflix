/** uses.jsx — what each unit records with, as a grid: a mark where the unit says so, nothing where it doesn't. The table with the models is folded under it. */
import React from 'react';

const L = '#6c7aa8';
const I = ({ children }) => <svg viewBox="0 0 40 30" aria-hidden="true" fill="none" stroke={L} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{children}</svg>;
const COLUMNS = [
  ['The whole room', <I><path d="M4 6 H36 V25 H4 Z" /><circle cx="13" cy="14" r="3" /><circle cx="20" cy="12" r="3" /><circle cx="27" cy="14" r="3" /><path d="M9 21 H31" /></I>],
  ['The baby and the hands', <I><ellipse cx="22" cy="16" rx="12" ry="6" /><circle cx="7" cy="15" r="4" /><circle cx="18" cy="6" r="3" /><circle cx="28" cy="26" r="3" /></I>],
  ['The monitor', <I><path d="M4 4 H36 V24 H4 Z" /><path d="M8 15 H14 L17 9 L21 20 L24 15 H32" /></I>],
  ['Sound', <I><rect x="15" y="3" width="10" height="15" rx="5" /><path d="M10 13 a10 9 0 0 0 20 0 M20 22 V27" /></I>],
  ['Eye-tracking glasses', <I><circle cx="11" cy="16" r="7" /><circle cx="29" cy="16" r="7" /><path d="M18 15 Q20 13 22 15 M4 14 L2 9 M36 14 L38 9" /></I>],
];
/** 1 where the unit's row (or its short answer) names it. */
export const USES = {
  Leiden: [1, 1, 1, 1, 1],
  Vienna: [1, 0, 0, 1, 1],
  'Philadelphia, University hospital': [1, 1, 1, 1, 1],
  'Philadelphia, Children’s Hospital': [1, 1, 1, 1, 0],
  Melbourne: [0, 1, 1, 1, 0],
};
export function Uses({ part, line }) {
  return (
    <div className="nfg-card">
      <table>
        <thead><tr><td />{COLUMNS.map(([name, icon]) => <th key={name} scope="col">{icon}{name}</th>)}<th scope="col" className="who">{part.heads[3]}</th></tr></thead>
        <tbody>
          {part.rows.map(([name, , , who]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              {USES[name].map((is, n) => <td key={COLUMNS[n][0]}>{is ? <><i /><span className="nfg-hear">yes</span></> : <span className="nfg-hear">not mentioned</span>}</td>)}
              <td className="who">{line(who)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="nfg-key">Nothing in a column: the unit doesn’t mention it.</p>
    </div>
  );
}
