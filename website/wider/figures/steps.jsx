/**
 * steps.jsx — steps with a small picture each, where the number stood: for the pages beside the film, that have no free strip for a scene. As high as the
 * list was. The number stays, small. A picture shows the one thing that is done, 120 by 78.
 */
import React from 'react';
import { Head, TONES } from './people';

const L = '#8b9ac2';
const Hand = ({ x, y, as, r = 6 }) => <circle cx={x} cy={y} r={r} fill="#fbfcff" stroke={TONES[as].line} strokeWidth="1.7" />;
const Screen = ({ children }) => <g><rect x="24" y="5" width="72" height="42" rx="6" fill="#fff" stroke={L} strokeWidth="1.6" />{children}</g>;
const Baby = ({ x, y, k = 1 }) => <g transform={`translate(${x} ${y}) scale(${k})`}><ellipse cx="9" rx="17" ry="8" fill="#eef3fb" stroke={L} strokeWidth="1.5" /><circle cx="-13" r="7" fill="#eef3fb" stroke={L} strokeWidth="1.5" /></g>;
const Backs = ({ of }) => of.map(([as, x]) => <g key={x}><path d={`M${x - 14} 80 q1 -13 14 -13 q13 0 14 13 z`} fill={TONES[as].body} stroke={TONES[as].line} strokeWidth="1.5" /><Head x={x} y={58} k={0.52} as={as} turned /></g>);
const Play = ({ x, y, k = 1 }) => <path d={`M${x - 5 * k} ${y - 7 * k} l${12 * k} ${7 * k} l${-12 * k} ${7 * k} z`} fill="#5f76e6" />;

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
export const Melbourne = drawn(MELBOURNE);
