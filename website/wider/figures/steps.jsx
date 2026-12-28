/**
 * steps.jsx — steps with a picture each: for the pages beside the film. The number stays, small. A picture shows the one thing that is done, 200 by 124; the recording is the same one every time.
 */
import React from 'react';
import { Recorded } from './child';
import { Head, Person, TONES } from './people';

const L = '#8b9ac2';
const Screen = ({ x = 100, y = 46, k = 1, children }) => <g transform={`translate(${x} ${y}) scale(${k})`}><rect x="-76" y="-44" width="152" height="88" rx="8" fill="#e4ebfb" stroke={L} strokeWidth="1.8" /><Recorded who={false} />{children}</g>;
const Back = ({ x, y, k = 1, as }) => <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M-24 46 q2 -26 24 -26 q22 0 24 26 z" fill={TONES[as].body} stroke={TONES[as].line} strokeWidth="1.8" /><Head as={as} turned /></g>;
/** How far it has played: in one go, or with stops. */
const Played = ({ d }) => <path d={d} fill="none" stroke="#5f76e6" strokeWidth="6" strokeLinecap="round" />;

const MELBOURNE = [
  <><Screen y={44} k={0.92} /><Back x={70} y={100} k={0.8} as="doctor" /><Back x={130} y={100} k={0.8} as="guide" /></>,
  // Four at least, and up to ten.
  <><g className="nfg-further">{[25, 55, 85, 115, 145, 175].map((x) => <Person key={x} x={x} y={74} k={0.72} as="doctor" look={(100 - x) / 200} />)}</g>{[46, 82, 118, 154].map((x) => <Person key={x} x={x} y={116} k={0.95} as="doctor" look={(100 - x) / 160} />)}</>,
  <><rect x="64" y="8" width="72" height="98" rx="7" fill="#fff" stroke={L} strokeWidth="1.8" />{[26, 40, 54].map((y) => <path key={y} d={`M76 ${y} h${y === 54 ? 28 : 48}`} stroke="#b9c8e4" strokeWidth="4.6" strokeLinecap="round" />)}<path d="M77 86 q8 -14 12 -1 q4 8 10 -3 q4 -7 11 2" fill="none" stroke="#5f76e6" strokeWidth="3.2" strokeLinecap="round" /><circle cx="124" cy="88" r="10" fill={TONES.nurse.skin} stroke={TONES.nurse.line} strokeWidth="1.8" /></>,
  <><Screen y={48} /><Played d="M27 108 H173" /></>,
  <><g className="nfg-further"><Screen y={48} /></g><path d="M88 30 V66 M112 30 V66" stroke="#5f76e6" strokeWidth="11" strokeLinecap="round" /></>,
  <><Screen y={48} /><Played d="M27 108 H48 M64 108 H92 M108 108 H120 M136 108 H173" /></>,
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
