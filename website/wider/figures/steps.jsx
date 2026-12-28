/**
 * steps.jsx — steps with a small picture each, where the number stood: for the pages beside the film, that have no free strip for a scene. As high as the
 * list was. The number stays, small. A picture shows the one thing that is done, 120 by 78.
 */
import React from 'react';
import { Head, Person, TONES } from './people';

const L = '#8b9ac2';
const Hand = ({ x, y, as, r = 6 }) => <circle cx={x} cy={y} r={r} fill="#fbfcff" stroke={TONES[as].line} strokeWidth="1.7" />;
const Camera = ({ x, y, on }) => <g transform={`translate(${x} ${y})`}><rect x="-15" y="-11" width="30" height="22" rx="5" fill="#b9c8e4" stroke={L} strokeWidth="1.6" /><circle r="7" fill="#5d698a" /><circle cx="-2" cy="-2" r="2" fill="#fff" />{on ? <circle className="nfg-a-on2" cx="10" cy="-6" r="2.6" fill="#1f9298" /> : null}</g>;
const Screen = ({ children }) => <g><rect x="24" y="5" width="72" height="42" rx="6" fill="#fff" stroke={L} strokeWidth="1.6" />{children}</g>;
const Baby = ({ x, y, k = 1 }) => <g transform={`translate(${x} ${y}) scale(${k})`}><ellipse cx="9" rx="17" ry="8" fill="#eef3fb" stroke={L} strokeWidth="1.5" /><circle cx="-13" r="7" fill="#eef3fb" stroke={L} strokeWidth="1.5" /></g>;
const Backs = ({ of }) => of.map(([as, x]) => <g key={x}><path d={`M${x - 14} 80 q1 -13 14 -13 q13 0 14 13 z`} fill={TONES[as].body} stroke={TONES[as].line} strokeWidth="1.5" /><Head x={x} y={58} k={0.52} as={as} turned /></g>);
const Bubble = ({ x, y, w, children }) => <g transform={`translate(${x} ${y})`}><path d={`M8 0 h${w - 16} q8 0 8 8 v8 q0 8 -8 8 h${-(w - 24)} l-8 7 v-7 q-8 0 -8 -8 v-8 q0 -8 8 -8 z`} fill="#fff" stroke={L} strokeWidth="1.5" />{children}</g>;
const Play = ({ x, y, k = 1 }) => <path d={`M${x - 5 * k} ${y - 7 * k} l${12 * k} ${7 * k} l${-12 * k} ${7 * k} z`} fill="#5f76e6" />;

const DAY = [
  <><path d="M42 24 V76 M42 40 L28 76 M42 40 L56 76" stroke={L} strokeWidth="3" strokeLinecap="round" /><Camera x={42} y={20} /><Person x={88} y={76} k={0.78} as="nurse" look={-0.9} hands={[[16, -11]]} /><Hand x={64} y={24} as="nurse" /></>,
  <><Person x={34} y={77} k={0.78} as="doctor" look={0.8} hands={[[-16, -11], [23, -22]]} /><Bubble x={54} y={6} w={54}><circle cx="16" cy="12" r="5" fill="#1f9298" /><path d="M27 12 h17" stroke="#b9c8e4" strokeWidth="4" strokeLinecap="round" /></Bubble></>,
  <><path d="M10 54 H112" stroke="#c9d4ee" strokeWidth="5" strokeLinecap="round" /><path d="M22 54 H112" stroke="#5f76e6" strokeWidth="5" strokeLinecap="round" /><circle cx="22" cy="54" r="8" fill="#5f76e6" /><Baby x={84} y={34} k={0.95} /><path d="M66 46 V62" stroke={L} strokeWidth="2.4" strokeLinecap="round" /></>,
  <><Camera x={60} y={34} on /><path d="M10 62 H28 l6 -12 l8 22 l7 -16 l5 6 H112" fill="none" stroke="#5f76e6" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" /></>,
  <><Camera x={26} y={40} /><path d="M48 40 H72 M65 33 L73 40 L65 47" fill="none" stroke="#5f76e6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /><rect x="80" y="12" width="32" height="56" rx="5" fill="#dde6f3" stroke={L} strokeWidth="1.6" />{[22, 36].map((y) => <path key={y} d={`M87 ${y} h18`} stroke={L} strokeWidth="3" strokeLinecap="round" />)}<path d="M90 56 v-4 a6 6 0 0 1 12 0 v4" fill="none" stroke="#1c1c6e" strokeWidth="2" /><rect x="88" y="54" width="16" height="10" rx="2" fill="#1c1c6e" /></>,
];
const MELBOURNE = [
  <><Screen><Baby x={58} y={27} /></Screen><Backs of={[['doctor', 42], ['guide', 78]]} /></>,
  <Backs of={[['doctor', 16], ['doctor', 38], ['doctor', 60], ['doctor', 82], ['doctor', 104]]} />,
  <><rect x="38" y="6" width="50" height="64" rx="5" fill="#fff" stroke={L} strokeWidth="1.6" />{[18, 28, 38].map((y) => <path key={y} d={`M46 ${y} h${y === 38 ? 20 : 34}`} stroke="#b9c8e4" strokeWidth="3.4" strokeLinecap="round" />)}<path d="M47 57 q6 -10 9 -1 q3 6 7 -2 q3 -5 8 1" fill="none" stroke="#5f76e6" strokeWidth="2.4" strokeLinecap="round" /><Hand x={80} y={60} as="nurse" r={8} /></>,
  <><Screen><Play x={59} y={26} k={1.1} /></Screen><path d="M24 62 H96" stroke="#5f76e6" strokeWidth="5" strokeLinecap="round" /></>,
  <><path d="M48 20 V58 M72 20 V58" stroke="#5f76e6" strokeWidth="10" strokeLinecap="round" /></>,
  <><Screen><Play x={59} y={26} k={1.1} /></Screen><path d="M24 62 H34 M42 62 H56 M64 62 H70 M78 62 H96" stroke="#5f76e6" strokeWidth="5" strokeLinecap="round" /></>,
];
const drawn = (pictures) => function Steps({ part, line }) {
  return (
    <ol>
      {part.steps.map(({ title, text }, n) => (
        <li key={title}>
          <svg viewBox="0 0 120 80" aria-hidden="true">{pictures[n]}</svg>
          <p><b><i>{n + 1}</i>{title}</b>{text ? line(text) : null}</p>
        </li>
      ))}
    </ol>
  );
};
export const Day = drawn(DAY);
export const Melbourne = drawn(MELBOURNE);
