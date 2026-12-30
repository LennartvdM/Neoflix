/**
 * steps.jsx — steps with a picture each: for the pages beside the film. The number stays, small. A picture shows the one thing that is done, 200 by 124; the recording is the same one every time.
 */
import React from 'react';
import { Recorded } from './child';
import { Head, Person, TONES } from './people';

const L = 'var(--c-pen)';
const Screen = ({ x = 100, y = 46, k = 1, children }) => <g transform={`translate(${x} ${y}) scale(${k})`}><rect x="-76" y="-44" width="152" height="88" rx="8" fill="var(--c-wash)" stroke={L} strokeWidth="1.8" /><Recorded who={false} />{children}</g>;
const Back = ({ x, y, k = 1, as }) => <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M-24 46 q2 -26 24 -26 q22 0 24 26 z" fill={TONES[as].body} stroke={TONES[as].line} strokeWidth="1.8" /><Head as={as} turned /></g>;
/** How far it has played: in one go, or with stops. */
const Played = ({ d }) => <path d={d} fill="none" stroke="var(--c-doctor)" strokeWidth="6" strokeLinecap="round" />;

const FOUR = [40, 80, 120, 160];
const MELBOURNE = [
  <><Screen y={44} k={0.92} /><Back x={70} y={100} k={0.8} as="doctor" /><Back x={130} y={100} k={0.8} as="guide" /></>,
  // Four at least, and up to ten.
  <><g className="nfg-further">{[25, 55, 85, 115, 145, 175].map((x) => <Person key={x} x={x} y={74} k={0.72} as="doctor" look={(100 - x) / 200} />)}</g>{[46, 82, 118, 154].map((x) => <Person key={x} x={x} y={116} k={0.95} as="doctor" look={(100 - x) / 160} />)}</>,
  // Each their own.
  <>{[34, 78, 122, 166].map((x, n) => <g key={x}><Person x={x} y={118} k={0.94} as="doctor" look={n === 1 ? 0.15 : -0.35} hands={[]} /><g transform={`translate(${x} 98) rotate(${[-5, 4, -3, 6][n]})`}><rect x="-14" y="-14" width="28" height="30" rx="2.6" fill="#fff" stroke={L} strokeWidth="1.5" /><path d="M-9 -8 h18 M-9 -2 h13" stroke="var(--c-pen-soft)" strokeWidth="2.4" strokeLinecap="round" />{n < 2 ? <path d="M-9 9 q4 -7 6 0 t5 -1 t5 0" fill="none" stroke="var(--c-doctor)" strokeWidth="2.2" strokeLinecap="round" /> : null}</g>{n === 1 ? <path d={`M${x + 11} 105 L${x + 19} 92`} stroke="var(--c-doctor)" strokeWidth="3.4" strokeLinecap="round" /> : null}<circle cx={x - 15} cy={104} r="5.4" fill={TONES.doctor.skin} stroke={TONES.doctor.line} strokeWidth="1.4" /><circle cx={x + (n === 1 ? 17 : 15)} cy={n === 1 ? 98 : 103} r="5.4" fill={TONES.doctor.skin} stroke={TONES.doctor.line} strokeWidth="1.4" /></g>)}</>,
  <><Screen y={38} k={0.78} /><Played d="M42 81 H158" />{FOUR.map((x) => <Back key={x} x={x} y={105} k={0.62} as="doctor" />)}</>,
  // Nobody is talking yet.
  <><g opacity="0.5"><Screen y={38} k={0.78} /></g><path d="M91 24 V50 M109 24 V50" stroke="var(--c-doctor)" strokeWidth="8" strokeLinecap="round" />{FOUR.map((x, n) => <Person key={x} x={x} y={121} k={0.74} as="doctor" look={[0.15, -0.5, 0.15, -0.15][n]} hands={n === 1 ? [[9, -29], [22.4, -18.7]] : [[-22.4, -18.7], [22.4, -18.7]]} />)}</>,
  <><Screen y={38} k={0.78} /><Played d="M42 81 H60 M74 81 H96 M110 81 H118 M132 81 H158" />{FOUR.map((x) => <Back key={x} x={x} y={105} k={0.62} as="doctor" />)}<path d="M160 50 H188 Q194 50 194 56 V68 Q194 74 188 74 H176 L166 83 L167 74 H160 Q154 74 154 68 V56 Q154 50 160 50 Z" fill="#fff" stroke={TONES.doctor.line} strokeWidth="1.6" strokeLinejoin="round" /><path d="M163 58 h22 M163 66 h15" stroke="var(--c-doctor-pale)" strokeWidth="3" strokeLinecap="round" /></>,
];
const drawn = (pictures) => function Steps({ part, line }) {
  return (
    <ol>
      {part.steps.map(({ title, text }, n) => (
        <li key={title}>
          <svg viewBox="0 0 200 124" aria-hidden="true">{pictures[n]}</svg>
          <p><b><i>{n + 1}</i>{title}</b>{text ? line(text) : null}</p>
        </li>
      ))}
    </ol>
  );
};
export const Melbourne = drawn(MELBOURNE);
