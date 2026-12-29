/** compare.jsx — the four side by side: the table's own words, with a small picture above them where there is something to count or to measure. */
import React from 'react';
import { Dot } from './people';

const L = '#6c7aa8';
const Cam = () => <svg aria-hidden="true" viewBox="0 0 26 20"><rect x="1" y="2" width="24" height="16" rx="4" fill="#dbe4f6" stroke={L} strokeWidth="1.6" /><circle cx="13" cy="10" r="4.6" fill={L} /></svg>;
/** More than one, and the page doesn't say how many. */
const Cams = () => <svg aria-hidden="true" viewBox="0 0 36 20"><path d="M12 1.5 h17 q5 0 5 5 v7" fill="none" stroke={L} strokeWidth="1.6" strokeLinecap="round" /><rect x="1" y="5" width="25" height="14" rx="4" fill="#dbe4f6" stroke={L} strokeWidth="1.6" /><circle cx="13.5" cy="12" r="4.2" fill={L} /></svg>;
const Monitor = () => <svg aria-hidden="true" viewBox="0 0 28 20" fill="none" stroke={L} strokeWidth="1.8" strokeLinejoin="round"><rect x="1" y="1.5" width="26" height="17" rx="3" /><path d="M5 11 h5 l2 -5 l3 9 l2 -4 h6" /></svg>;
const Glasses = () => <svg aria-hidden="true" viewBox="0 0 34 20" fill="none" stroke={L} strokeWidth="2" strokeLinecap="round"><circle cx="10" cy="11" r="6.5" /><circle cx="24" cy="11" r="6.5" /><path d="M16.5 10 h1" /></svg>;
const Ask = () => <svg aria-hidden="true" viewBox="0 0 24 22"><path d="M5 1 h14 q4 0 4 4 v7 q0 4 -4 4 h-7 l-5 5 v-5 h-2 q-4 0 -4 -4 v-7 q0 -4 4 -4 z" fill="#fff" stroke="#5f76e6" strokeWidth="1.6" /><path d="M9.5 6.5 q0.5 -2.5 3 -2.5 q2.5 0 2.5 2.2 q0 1.5 -2.6 2.6" fill="none" stroke="#1c1c6e" strokeWidth="1.6" strokeLinecap="round" /><circle cx="12.4" cy="12" r="1" fill="#1c1c6e" /></svg>;
const Told = () => <svg aria-hidden="true" viewBox="0 0 24 22"><path d="M5 1 h14 q4 0 4 4 v7 q0 4 -4 4 h-7 l-5 5 v-5 h-2 q-4 0 -4 -4 v-7 q0 -4 4 -4 z" fill="#fff" stroke="#8b9ac2" strokeWidth="1.6" /><path d="M7 6.5 h10 M7 10.5 h6" stroke="#8b9ac2" strokeWidth="1.8" strokeLinecap="round" /></svg>;
const Long = ({ days }) => <span className="long"><i style={{ width: `max(3px, ${(days / (7 * 365.25)) * 100}%)` }} /></span>;
const Heads = ({ of }) => of.map((as, n) => <Dot key={n} as={as} look={((n * 7) % 5) / 3 - 0.7} />);

/** Row by row, Leiden, Vienna, Philadelphia, Melbourne. Where nothing is told, nothing stands. */
const PICTURES = {
  'With what': [<><Cam /><Cam /><Glasses /></>, <><Cams /><Glasses /></>, <><Cams /><Monitor /><Glasses /></>, <Cam />],
  'Who reviews': [<Heads of={['doctor', 'nurse']} />, <Heads of={['doctor', 'nurse']} />, <Heads of={['doctor', 'nurse', 'other']} />, <><Heads of={['doctor']} /><s /><Heads of={['nurse']} /></>],
  Staff: [<><Ask /><Ask /><Ask /></>, <Ask />, <Told />, <><Ask /><Ask /></>],
  'How long it’s kept': [null, null, <Long days={45} />, <Long days={7 * 365.25} />],
};
export function Compare({ part, line }) {
  return (
    <div className="nfg-card">
      <table>
        <thead><tr>{part.heads.map((h, n) => (n ? <th key={h} scope="col">{h}</th> : <td key="0" />))}</tr></thead>
        <tbody>{part.rows.map(([name, ...cells]) => <tr key={name}><th scope="row">{name}</th>{cells.map((cell, n) => <td key={part.heads[n + 1]} data-head={part.heads[n + 1]}>{PICTURES[name]?.[n] ? <span className="pic" aria-hidden="true">{PICTURES[name][n]}</span> : null}{line(cell)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
