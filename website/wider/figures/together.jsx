/**
 * together.jsx — *How they went about it* (Can two units watch together?): the six steps with every word as it was, and at each of them what lies on the table. The two units are the two colours of the page:
 * indigo and teal. It stands in place of the list, so it is the list: numbered, and the drawings are hidden.
 */
import React from 'react';
import { Child } from './child';
import { Head, TONES } from './people';
import { LINE, Screen, Stroke } from './ranin';

const [BLUE, TEAL, PALE] = ['#5f76e6', '#1f9298', '#b9c8e4'];
const Paper = ({ x, y, c, turn = 0, children }) => <g transform={`translate(${x} ${y}) rotate(${turn})`}><rect x="-15" y="-20" width="30" height="40" rx="3.5" fill="#fff" stroke={c} strokeWidth="1.8" />{children || <Stroke d="M-9 -11 h18 M-9 -3 h18 M-9 5 h11" w={2.6} c={PALE} />}</g>;
const Back = ({ x, y, k = 0.5, as }) => <g><path d={`M${x - 12} 78 q1 -13 12 -13 q11 0 12 13 z`} fill={TONES[as].body} stroke={TONES[as].line} strokeWidth="1.4" /><Head x={x} y={y} k={k} as={as} turned /></g>;
const Ward = ({ x, c, fill }) => <g transform={`translate(${x} 0)`}><path d="M-25 33 L0 11 L25 33 V69 H-25 Z" fill={fill} fillOpacity="0.55" stroke={c} strokeWidth="1.9" strokeLinejoin="round" /><rect x="-12" y="31" width="24" height="31" rx="3" fill="#fff" stroke={c} strokeWidth="1.6" /><Stroke d="M-6.5 39 h13 M-6.5 46 h13 M-6.5 53 h7" w={2.4} c={PALE} /></g>;
const STEPS = {
  // the tube that goes in, and two who both know it
  'Choose a procedure': <><Head x={22} y={48} k={0.66} as="doctor" look={0.8} /><Head x={98} y={48} k={0.66} as="nurse" look={-0.8} /><path d="M47 18 q3 32 26 36" fill="none" stroke={LINE} strokeWidth="8" strokeLinecap="round" /><path d="M47 18 q3 32 26 36" fill="none" stroke="#eaf6f8" strokeWidth="4.8" strokeLinecap="round" /><rect x="40.5" y="9" width="13" height="9" rx="2.4" fill="#c9d3fb" stroke={BLUE} strokeWidth="1.6" /></>,
  'Find a recording on each side': <>{[[31, BLUE], [89, TEAL]].map(([x, c]) => <g key={x}><rect x={x - 26} y="16" width="52" height="38" rx="5" fill="#fff" stroke={c} strokeWidth="1.9" /><Child x={x} y={36} k={0.56} /></g>)}<Stroke d="M52 64 q4 -4.4 8 -1.4 q4 3 8 -1.4 M52 70.5 q4 -4.4 8 -1.4 q4 3 8 -1.4" w={2.6} c={LINE} /></>,
  'Make a checklist from both guidelines': <><Paper x={20} y={28} c={BLUE} turn={-5} /><Paper x={100} y={28} c={TEAL} turn={5} /><g transform="translate(60 44)"><rect x="-19" y="-27" width="38" height="54" rx="4" fill="#fff" stroke={LINE} strokeWidth="1.9" />{[BLUE, TEAL, TEAL, BLUE].map((c, n) => <g key={n}><rect x="-13" y={-20 + n * 11.4} width="7.4" height="7.4" rx="2" fill="#fff" stroke={c} strokeWidth="1.7" /><Stroke d={`M-0.6 ${-16.3 + n * 11.4} h${n % 2 ? 8 : 12}`} w={2.6} c={PALE} /></g>)}</g></>,
  'Take out what identifies somebody': <><rect x="20" y="9" width="80" height="58" rx="6" fill="#fff" stroke={LINE} strokeWidth="1.9" /><Child x={62} y={48} k={0.74} /><rect x="27" y="16" width="34" height="8.6" rx="2" fill="#26325c" /><rect x="65" y="16" width="16" height="8.6" rx="2" fill="#26325c" /></>,
  'Watch both, with a chair from each unit': <><g className="nfg-film">{[34, 86].map((x) => <g key={x}><Screen x={x} y={25} k={0.32} /></g>)}</g>{[['doctor', 17], ['doctor', 43], ['nurse', 77], ['nurse', 103]].map(([as, x]) => <Back key={x} x={x} y={59} as={as} />)}</>,
  'Take it home': <><Ward x={28} c={BLUE} fill="#c9d3fb" /><Ward x={92} c={TEAL} fill="#bfe6e9" /></>,
};
export const STEP_NAMES = Object.keys(STEPS);
export const Together = ({ part, line }) => (
  <ol className="nfg-card nfg-by-step">
    {part.steps.map((step, n) => <li key={step.title}><svg viewBox="0 0 120 78" aria-hidden="true">{STEPS[step.title]}</svg><div><b><i aria-hidden="true">{n + 1}</i>{step.title}</b><p>{line(step.text)}</p></div></li>)}
  </ol>
);
