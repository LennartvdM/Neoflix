/** counts.jsx — small counts beside a text that says them: a mark for each, and never more certain than the text. */
import React from 'react';

const Marks = ({ kinds, columns = 13, name }) => {
  let n = 0;
  return (
    <div className="nfg-count">
      <span role="img" aria-label={name} style={{ '--columns': columns }}>{kinds.flatMap(([kind, many]) => Array.from({ length: many }, () => { n += 1; return <i key={n} className={kind} style={{ '--n': n }} />; }))}</span>
      <ul aria-hidden="true">{kinds.filter(([, , says]) => says).map(([kind, , says]) => <li key={kind}><i className={kind} />{says}</li>)}</ul>
    </div>
  );
};
export const Pemba = () => <Marks columns={12} name="139 mothers who had agreed to it: 126 were comfortable with it, one wasn’t, twelve didn’t answer" kinds={[['yes', 126, '126 mothers comfortable'], ['no', 1, '1 wasn’t'], ['none', 12, '12 didn’t answer']]} />;
export const Stopwatch = () => <Marks columns={8} name="48 times that were written down and also timed on the recording: 44 were longer on the recording, 4 were shorter" kinds={[['yes', 44, '44 longer on the recording'], ['no', 4, '4 shorter']]} />;
export const Stopped = () => <Marks columns={10} name="One in ten trauma centres had recorded and given it up" kinds={[['no', 1, 'one in ten had given it up'], ['none', 9]]} />;

/** Two times, on one scale. */
export const Attempt = () => (
  <svg viewBox="0 0 220 130" role="img" aria-label="An attempt took 65 seconds on average. The guideline there says 30.">
    <rect x="4" y="30" width="195" height="16" rx="4" fill="#5f76e6" /><rect x="4" y="88" width="90" height="16" rx="4" fill="#aebbdb" />
    <text x="4" y="21"><tspan>65</tspan> seconds, on average</text><text x="4" y="79"><tspan>30</tspan> says the guideline</text>
  </svg>
);
/** Of the time during ventilation. */
export const Cords = () => (
  <svg viewBox="0 0 220 130" role="img" aria-label="In the eight babies who weren’t breathing, the vocal cords were closed for a median of 93 percent of the time during ventilation.">
    <text x="4" y="22">Eight babies who</text><text x="4" y="41">weren’t breathing</text>
    <rect x="4" y="54" width="212" height="20" rx="5" fill="#dfe6f4" /><rect x="4" y="54" width="197" height="20" rx="4" fill="#1f9298" />
    <text x="4" y="97"><tspan>93%</tspan> of the time closed</text><text x="4" y="116" className="s">median, during ventilation</text>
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
