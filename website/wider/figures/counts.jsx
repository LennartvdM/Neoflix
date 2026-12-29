/** counts.jsx — small counts beside a text that says them: a mark for each, and never more certain than the text. */
import React from 'react';
import { Child } from './child';

const Marks = ({ kinds, columns = 13, name }) => {
  let n = 0;
  return (
    <div className="nfg-count">
      <span role="img" aria-label={name} style={{ '--columns': columns }}>{kinds.flatMap(([kind, many]) => Array.from({ length: many }, () => { n += 1; return <i key={n} className={kind} style={{ '--n': n }} />; }))}</span>
      <ul aria-hidden="true">{kinds.filter(([, , says]) => says).map(([kind, , says]) => <li key={kind}><i className={kind} />{says}</li>)}</ul>
    </div>
  );
};
/** 139 mothers, a small head each. One wasn't comfortable with it; the last twelve didn't answer, and of them there is only an outline. */
export const Pemba = () => (
  <div className="nfg-count nfg-mothers">
    <svg viewBox="0 0 220 214" role="img" aria-label="139 mothers who had agreed to it: 126 were comfortable with it, one wasn’t, twelve didn’t answer">
      {Array.from({ length: 139 }, (_, n) => {
        const [x, y] = [11 + (n % 12) * 18, 14 + Math.floor(n / 12) * 17.6];
        return n > 126 ? <circle key={n} cx={x} cy={y} r="6.4" fill="none" stroke="#aebbdb" strokeWidth="1.3" strokeDasharray="2 2.6" />
          : <g key={n} transform={`translate(${x} ${y})`}><circle cx="2.4" cy="-6.6" r="2.7" className={n === 126 ? 'one' : 'hair'} /><circle r="6.4" className={n === 126 ? 'one' : 'hair'} /><path d="M-5.6 -1.6 Q0 -3.4 5.2 -3 A6 6 0 0 1 -2.6 5.4 A6 6 0 0 1 -5.6 -1.6 Z" fill="#fff" /><circle r="6.4" className="round" /></g>;
      })}
    </svg>
    <ul aria-hidden="true"><li><i className="hair" />126 comfortable with it</li><li><i className="one" />1 wasn’t</li><li><i className="none" />12 didn’t answer</li></ul>
  </div>
);
export const Stopwatch = () => <Marks columns={8} name="48 times that were written down and also timed on the recording: 44 were longer on the recording, 4 were shorter" kinds={[['yes', 44, '44 longer on the recording'], ['no', 4, '4 shorter']]} />;
/** Ten centres, and before one of them the camera that was given up, under a cloth with a plant on it. Of the others it says nothing: some do it, and some never did. */
const Centre = () => <><path d="M-16 0 V-34 Q-16 -37 -13 -37 H13 Q16 -37 16 -34 V0 Z" fill="#eef2fb" stroke="#aebbdb" strokeWidth="1.6" strokeLinejoin="round" /><path d="M-5 0 V-10 H5 V0" fill="#fff" stroke="#aebbdb" strokeWidth="1.4" strokeLinejoin="round" /><path d="M0 -31 V-21 M-5 -26 H5" stroke="#8fa1f4" strokeWidth="2.6" strokeLinecap="round" /></>;
export const Stopped = () => (
  <svg viewBox="0 0 220 208" role="img" aria-label="Ten trauma centres. In front of one stands a camera under a cloth, with a plant on top: one in ten had recorded and given it up.">
    {Array.from({ length: 10 }, (_, n) => <g key={n} transform={`translate(${24 + (n % 5) * 43} ${n < 5 ? 50 : 110})`}><Centre /></g>)}
    <g transform="translate(153 202) scale(1.02)">
      <path d="M0 -36 L-11 0 M0 -36 L11 0 M0 -36 V-4" fill="none" stroke="#8b9ac2" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M-18 -60 Q0 -65 18 -60 L21 -22 Q16 -27 11 -21 Q5 -27 0 -21 Q-6 -27 -11 -21 Q-16 -27 -21 -22 Z" fill="#97e0e5" stroke="#1f9298" strokeWidth="1.6" strokeLinejoin="round" /><path d="M-9 -56 Q-11 -40 -10 -30 M8 -56 Q10 -42 9 -31" fill="none" stroke="#1f9298" strokeWidth="1.1" strokeLinecap="round" opacity="0.6" />
      <path d="M-6 -72 H6 L4.4 -62 H-4.4 Z" fill="#fff" stroke="#8b9ac2" strokeWidth="1.5" strokeLinejoin="round" /><path d="M0 -72 V-80 M0 -76 Q-8 -78 -8 -85 Q0 -85 0 -77 M0 -78 Q7 -81 7 -88 Q0 -87 0 -79" fill="#74cdd4" stroke="#1f9298" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" />
    </g>
  </svg>
);

/** Two times on a watch that goes round in a minute: the guideline stops half way, and the attempts go all the way round and past it. */
const Watch = ({ x, children }) => <g transform={`translate(${x} 60)`}><path d="M0 -50 V-43 M-7 -51 H7" stroke="#8b9ac2" strokeWidth="4" strokeLinecap="round" /><circle r="42" fill="#fff" stroke="#8b9ac2" strokeWidth="2" />{children}{[0, 90, 180, 270].map((r) => <path key={r} d="M0 -39 v5" transform={`rotate(${r})`} stroke="#8b9ac2" strokeWidth="1.8" strokeLinecap="round" />)}</g>;
export const Attempt = () => (
  <svg viewBox="0 0 220 178" role="img" aria-label="An attempt took 65 seconds on average. The guideline there says 30.">
    <Watch x={54}><circle r="32" fill="#aebcfa" /><path d="M0 0 L0 -32 A32 32 0 0 1 16.00 -27.71 Z" fill="#5f76e6" /></Watch>
    <Watch x={166}><path d="M0 0 L0 -32 A32 32 0 0 1 0.00 32.00 Z" fill="#8fd3d8" /></Watch>
    <text x="54" y="130" textAnchor="middle"><tspan>65</tspan> sec.</text><text x="54" y="150" textAnchor="middle">on average</text>
    <text x="166" y="130" textAnchor="middle"><tspan>30</tspan> sec.</text><text x="166" y="150" textAnchor="middle">guideline</text>
  </svg>
);
/** One of the eight, and round it how much of the time the cords were shut. */
export const Cords = () => (
  <svg viewBox="0 0 220 236" role="img" aria-label="In the eight babies who weren’t breathing, the vocal cords were closed for a median of 93 percent of the time during ventilation.">
    <g transform="translate(110 74)">
      <circle r="64" fill="none" stroke="#dfe6f4" strokeWidth="11" /><path d="M0 -64 A64 64 0 1 1 -27.25 -57.91" fill="none" stroke="#1f9298" strokeWidth="11" />
      <circle r="50" fill="#eef2fb" /><Child x={3} y={2} k={1.24} />
    </g>
    <text x="110" y="172" textAnchor="middle"><tspan>93%</tspan> of the time closed</text>
    <text x="110" y="192" textAnchor="middle" className="s">vocal cords, during ventilation</text><text x="110" y="212" textAnchor="middle" className="s">(median of eight babies)</text>
  </svg>
);

/** Of the programmes that use it and of those that don't: which have it somewhere else in the hospital. A square is a programme, as in What holds other units back. */
const Squares = ({ y, many, have, says }) => (
  <g transform={`translate(4 ${y})`}>
    <text y="0">{says}</text>
    {Array.from({ length: many }, (_, n) => <rect key={n} x={(n % 11) * 19.4} y={11 + Math.floor(n / 11) * 19.4} width="15" height="15" rx="3.5" fill={n < have ? '#1f9298' : '#cfd9ee'} />)}
  </g>
);
export const Trauma = () => (
  <svg viewBox="0 0 220 204" role="img" aria-label="Of the eight programmes that use it, four also have it elsewhere in the hospital. Of the 44 that don’t, three have it elsewhere.">
    <Squares y={18} many={8} have={4} says={<><tspan>4</tspan> of the 8 that use it</>} />
    <Squares y={82} many={44} have={3} says={<><tspan>3</tspan> of the 44 that don’t</>} />
    <text x="4" y="196" className="s">have it elsewhere too</text>
  </svg>
);
