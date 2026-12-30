/** compare.jsx — the four side by side: the table's own words, with a small picture above them where there is something to count or to measure. */
import React from 'react';
import { Child } from './child';
import { Dot } from './people';

const L = 'var(--c-senior)';
const Cam = () => <svg aria-hidden="true" viewBox="0 0 26 20"><rect x="1" y="2" width="24" height="16" rx="4" fill="var(--c-wash-deep)" stroke={L} strokeWidth="1.6" /><circle cx="13" cy="10" r="4.6" fill={L} /></svg>;
/** More than one, and the page doesn't say how many. */
const Cams = () => <svg aria-hidden="true" viewBox="0 0 36 20"><path d="M12 1.5 h17 q5 0 5 5 v7" fill="none" stroke={L} strokeWidth="1.6" strokeLinecap="round" /><rect x="1" y="5" width="25" height="14" rx="4" fill="var(--c-wash-deep)" stroke={L} strokeWidth="1.6" /><circle cx="13.5" cy="12" r="4.2" fill={L} /></svg>;
const Monitor = () => <svg aria-hidden="true" viewBox="0 0 28 20" fill="none" stroke={L} strokeWidth="1.8" strokeLinejoin="round"><rect x="1" y="1.5" width="26" height="17" rx="3" /><path d="M5 11 h5 l2 -5 l3 9 l2 -4 h6" /></svg>;
const Glasses = () => <svg aria-hidden="true" viewBox="0 0 34 20" fill="none" stroke={L} strokeWidth="2" strokeLinecap="round"><circle cx="10" cy="11" r="6.5" /><circle cx="24" cy="11" r="6.5" /><path d="M16.5 10 h1" /></svg>;
const Ask = () => <svg aria-hidden="true" viewBox="0 0 24 22"><path d="M5 1 h14 q4 0 4 4 v7 q0 4 -4 4 h-7 l-5 5 v-5 h-2 q-4 0 -4 -4 v-7 q0 -4 4 -4 z" fill="#fff" stroke="var(--c-doctor)" strokeWidth="1.6" /><path d="M9.5 6.5 q0.5 -2.5 3 -2.5 q2.5 0 2.5 2.2 q0 1.5 -2.6 2.6" fill="none" stroke="var(--c-brand)" strokeWidth="1.6" strokeLinecap="round" /><circle cx="12.4" cy="12" r="1" fill="var(--c-brand)" /></svg>;
const Told = () => <svg aria-hidden="true" viewBox="0 0 24 22"><path d="M5 1 h14 q4 0 4 4 v7 q0 4 -4 4 h-7 l-5 5 v-5 h-2 q-4 0 -4 -4 v-7 q0 -4 4 -4 z" fill="#fff" stroke="var(--c-pen)" strokeWidth="1.6" /><path d="M7 6.5 h10 M7 10.5 h6" stroke="var(--c-pen)" strokeWidth="1.8" strokeLinecap="round" /></svg>;
const Long = ({ days }) => <span className="long"><i style={{ width: `max(3px, ${(days / (7 * 365.25)) * 100}%)` }} /></span>;
const Heads = ({ of }) => of.map((as, n) => <Dot key={n} as={as} look={((n * 7) % 5) / 3 - 0.7} />);

const Baby = (at) => <svg {...at} aria-hidden="true" viewBox="-41 -20 78 34"><Child /></svg>;
const Tube = (at) => <svg {...at} aria-hidden="true" viewBox="0 0 24 22" fill="none" strokeLinecap="round"><path d="M5 5 q0 12 14 13" stroke={L} strokeWidth="5.4" /><path d="M5 6 q0.6 11 14 12" stroke="#fff" strokeWidth="2.4" /><path d="M1.6 2.6 h7" stroke={L} strokeWidth="3" /></svg>;
/** A line, and what goes in by it. */
const Drip = (at) => <svg {...at} aria-hidden="true" viewBox="0 0 24 22" fill="none" stroke={L} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 1.5 h9 v8 q0 2 -2 2 h-5 q-2 0 -2 -2 z" fill="var(--c-nurse-pale)" stroke="var(--c-nurse)" /><path d="M8.5 12 v3 q0 5 5 5 h9" /></svg>;
const More = (at) => <svg {...at} aria-hidden="true" viewBox="0 0 16 22"><path d="M3 11 h10 M8 6 v10" stroke={L} strokeWidth="2" strokeLinecap="round" /></svg>;
const Signed = () => <svg aria-hidden="true" viewBox="0 0 18 22"><rect x="1" y="1" width="16" height="20" rx="3" fill="#fff" stroke={L} strokeWidth="1.6" /><path d="M5 6 h8 M5 10 h8 M5 16.5 q2 -4 3.4 -0.6 q1.4 2.4 4.4 -0.8" fill="none" stroke={L} strokeWidth="1.5" strokeLinecap="round" /></svg>;
/** One can say no. */
const No = () => <svg aria-hidden="true" viewBox="0 0 24 22"><path d="M5 1 h14 q4 0 4 4 v7 q0 4 -4 4 h-7 l-5 5 v-5 h-2 q-4 0 -4 -4 v-7 q0 -4 4 -4 z" fill="#fff" stroke="var(--c-doctor)" strokeWidth="1.6" /><path d="M9 5.2 l6 6.4 M15 5.2 l-6 6.4" stroke="var(--c-brand)" strokeWidth="1.7" strokeLinecap="round" /></svg>;
/** Nobody asks. */
const Waived = () => <svg aria-hidden="true" viewBox="0 0 24 22"><path d="M5 1 h14 q4 0 4 4 v7 q0 4 -4 4 h-7 l-5 5 v-5 h-2 q-4 0 -4 -4 v-7 q0 -4 4 -4 z" fill="none" stroke="var(--c-pen)" strokeWidth="1.6" strokeDasharray="3 2.6" /></svg>;
/** A stretch of a recording: there, or not. */
const Shot = ({ gone }) => <svg aria-hidden="true" viewBox="0 0 28 20"><rect x="1" y="2" width="26" height="16" rx="3.5" fill={gone ? 'none' : 'var(--c-wash-deep)'} stroke={gone ? 'var(--c-pen)' : L} strokeWidth="1.6" strokeDasharray={gone ? '3 2.6' : undefined} /></svg>;
const Locked = () => <svg aria-hidden="true" viewBox="0 0 18 22"><path d="M5 10 v-4 a4 4 0 0 1 8 0 v4" fill="none" stroke={L} strokeWidth="1.8" /><rect x="2" y="9.5" width="14" height="10.5" rx="2.6" fill="var(--c-wash-deep)" stroke={L} strokeWidth="1.6" /></svg>;
const Hot = () => <svg aria-hidden="true" viewBox="0 0 42 20"><rect x="1" y="2" width="24" height="16" rx="4" fill="var(--c-wash-deep)" stroke={L} strokeWidth="1.6" /><circle cx="13" cy="10" r="4.6" fill={L} /><path d="M31 15 q-3 -2.5 0 -5 t0 -5 M37 15 q-3 -2.5 0 -5 t0 -5" fill="none" stroke="var(--c-nurse)" strokeWidth="1.8" strokeLinecap="round" /></svg>;

/** What each of them records, for the first mark on its own sheet (glance.jsx, 84 by 46): the signs of the row below, over each other because it is small. */
const under = (...signs) => signs.map((Sign, n) => <Sign key={n} x={42 - signs.length * 13.5 + n * 27} y={22} width="27" height="24" />);
const child = <Baby x={13} y={-3} width="58" height="25" />;
export const RECORDS = { leiden: <>{child}{under(Tube, Drip)}</>, vienna: <>{child}{under(Tube, Drip, More)}</>, philadelphia: <>{child}{under(More)}</>, melbourne: <Baby x={8} y={9} width="68" height="29" /> };

/** Row by row, Leiden, Vienna, Philadelphia, Melbourne. Where nothing is told, nothing stands. */
const PICTURES = {
  'What they record': [<><Baby /><Tube /><Drip /></>, <><Baby /><Tube /><Drip /><More /></>, <><Baby /><More /></>, <Baby />],
  'With what': [<><Cam /><Cam /><Glasses /></>, <><Cams /><Glasses /></>, <><Cams /><Monitor /><Glasses /></>, <Cam />],
  'Who reviews': [<Heads of={['doctor', 'nurse']} />, <Heads of={['doctor', 'nurse']} />, <Heads of={['doctor', 'nurse', 'other']} />, <><Heads of={['doctor']} /><s /><Heads of={['nurse']} /></>],
  Staff: [<><Ask /><Ask /><Ask /></>, <Ask />, <Told />, <><Ask /><Ask /></>],
  Parents: [<Ask />, <No />, <><Signed /><No /></>, <Waived />],
  'How long it’s kept': [null, null, <Long days={45} />, <Long days={7 * 365.25} />],
  'What they find difficult': [<Shot gone />, <><Signed /><Locked /></>, <><Shot gone /><Shot /></>, <Hot />],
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
