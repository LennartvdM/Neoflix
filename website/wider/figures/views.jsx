/**
 * views.jsx — one moment, as each piece of equipment sees it: the same baby, the same two doctors and the same nurse. What is in the picture and what
 * isn't is the difference between them, so the pictures are of that and of nothing else.
 */
import React from 'react';
import { Head, TONES } from './people';

const L = '#8b9ac2';
const HAND = { fill: '#fbfcff', strokeWidth: 2.2 };
/** From above: caps, shoulders and hands round the bed. */
const Above = ({ x, y, as, turn }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <ellipse rx="22" ry="12" fill={TONES[as].body} stroke={TONES[as].line} strokeWidth="1.8" /><circle r="13.5" fill={TONES[as].cap} stroke={TONES[as].line} strokeWidth="1.8" />
    <circle cx="-12" cy="-22" r="5" {...HAND} stroke={TONES[as].line} /><circle cx="12" cy="-22" r="5" {...HAND} stroke={TONES[as].line} />
  </g>
);
const Baby = ({ x, y, k = 1 }) => <g transform={`translate(${x} ${y}) scale(${k})`}><ellipse cx="14" rx="27" ry="13" fill="#fff" stroke={L} strokeWidth="1.8" /><circle cx="-21" r="11" fill="#fff" stroke={L} strokeWidth="1.8" /></g>;
/** From the side: somebody behind the bed. */
const Behind = ({ x, y, k = 1, as, look }) => <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M-22 44 q0 -26 22 -26 q22 0 22 26 z" fill={TONES[as].body} stroke={TONES[as].line} strokeWidth="1.8" /><Head as={as} look={look} /></g>;
const Bed = ({ x, y, w }) => <rect x={x - w / 2} y={y} width={w} height="9" rx="4.5" fill="#cfd9ee" stroke={L} strokeWidth="1.6" />;

const VIEWS = {
  'A camera on the wall or ceiling': (
    <>
      <rect x="82" y="42" width="98" height="52" rx="9" fill="#e3ebf8" stroke={L} strokeWidth="1.6" /><Baby x={122} y={68} k={0.95} />
      <Above x={92} y={118} as="doctor" turn={0} /><Above x={158} y={116} as="nurse" turn={0} /><Above x={64} y={64} as="doctor" turn={90} />
      <rect x="206" y="24" width="34" height="50" rx="5" fill="#dbe4f5" stroke={L} strokeWidth="1.6" /><rect x="212" y="30" width="22" height="15" rx="2" fill="#fff" stroke={L} strokeWidth="1.2" />
    </>
  ),
  'A phone or tablet': (
    <>
      <g transform="rotate(-5 130 70)"><Behind x={76} y={62} as="doctor" look={0.7} /><Behind x={134} y={56} as="nurse" look={0} /><Behind x={194} y={62} as="doctor" look={-0.7} /><Baby x={128} y={100} k={0.8} /><Bed x={134} y={110} w={168} /></g>
      <g className="nfg-a-drop"><rect x="58" y="7" width="144" height="30" rx="9" fill="#fff" stroke={L} strokeWidth="1.6" /><circle cx="75" cy="22" r="8" fill={TONES.nurse.line} /><path d="M92 18 h66 M92 27 h92" stroke="#b9c8e4" strokeWidth="4" strokeLinecap="round" /></g>
    </>
  ),
  'An action camera, such as a GoPro': (
    <>
      <path d="M-6 14 Q130 -16 266 14 M-6 128 Q130 164 266 128 M34 -6 Q8 70 34 146 M226 -6 Q252 70 226 146" fill="none" stroke="#c6d2ea" strokeWidth="2" />
      <Behind x={56} y={64} k={0.62} as="doctor" look={0.8} /><Behind x={122} y={50} k={0.8} as="nurse" look={0} /><Behind x={190} y={64} k={0.62} as="doctor" look={-0.8} /><Baby x={120} y={90} k={0.68} />
      <path d="M50 98 Q128 112 206 98 L204 105 Q128 119 52 105 Z" fill="#cfd9ee" stroke={L} strokeWidth="1.6" />
      <rect x="8" y="46" width="15" height="42" rx="3" fill="#dbe4f5" stroke={L} strokeWidth="1.4" transform="skewY(-8) translate(0 5)" /><rect x="236" y="44" width="16" height="46" rx="3" fill="#dbe4f5" stroke={L} strokeWidth="1.4" />
    </>
  ),
  'Eye-tracking glasses': (
    <>
      <ellipse cx="158" cy="78" rx="104" ry="50" fill="#fff" stroke={L} strokeWidth="2" /><circle cx="24" cy="74" r="42" fill="#fff" stroke={L} strokeWidth="2" />
      <path d="M150 88 C160 66 176 56 198 34" fill="none" stroke={TONES.nurse.line} strokeWidth="4" strokeLinecap="round" />
      <circle cx="204" cy="38" r="23" {...HAND} stroke={TONES.doctor.line} /><circle cx="112" cy="112" r="24" {...HAND} stroke={TONES.doctor.line} />
      <g className="nfg-a-look"><circle cx="150" cy="87" r="13" fill="none" stroke="#1c1c6e" strokeWidth="2.4" /><circle cx="150" cy="87" r="2.6" fill="#1c1c6e" /></g>
    </>
  ),
  'The videolaryngoscope': (
    <>
      <rect width="260" height="140" fill="#c9d5ee" />
      <ellipse cx="130" cy="70" rx="92" ry="64" fill="#b3c3e6" /><ellipse cx="130" cy="72" rx="66" ry="48" fill="#94a8d8" /><ellipse cx="130" cy="75" rx="36" ry="30" fill="#6c82bd" />
      <path d="M130 52 L114 97 M130 52 L146 97" stroke="#f4f7fd" strokeWidth="6.5" strokeLinecap="round" /><path d="M96 38 Q130 14 164 38 Q130 54 96 38 Z" fill="#dbe4f6" stroke="#8b9ac2" strokeWidth="1.5" />
    </>
  ),
  'The respiratory function monitor': (
    <>
      <rect width="260" height="140" fill="#26325c" />
      <path d="M14 46 H246 M14 92 H246 M14 126 H246" stroke="#44538a" strokeWidth="1" />
      <path className="nfg-a-draw" pathLength="1" d="M14 46 h12 q4 -28 10 -28 h14 q6 0 9 28 h18 q4 -28 10 -28 h14 q6 0 9 28 h18 q4 -28 10 -28 h14 q6 0 9 28 h18 q4 -28 10 -28 h14 q6 0 9 28 h16" fill="none" stroke="#9fdde3" strokeWidth="2.6" strokeLinejoin="round" />
      <path className="nfg-a-draw" pathLength="1" d="M14 92 h12 q5 -26 11 -8 q4 8 14 8 q5 24 10 5 q3 -5 16 -5 q5 -26 11 -8 q4 8 14 8 q5 24 10 5 q3 -5 16 -5 q5 -26 11 -8 q4 8 14 8 q5 24 10 5 q3 -5 16 -5 q5 -26 11 -8 q4 8 14 8 q5 24 10 5 q3 -5 13 -5" fill="none" stroke="#a9b8f8" strokeWidth="2.6" strokeLinejoin="round" />
    </>
  ),
};

export function Views({ part, line }) {
  return (
    <>
    <p className="nfg-views__head" aria-hidden="true"><b>{part.heads[1]}</b><b>{part.heads[2]}</b></p>
    <ul>
      {part.rows.map(([name, gets, but]) => (
        <li key={name}>
          <svg viewBox="0 0 260 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="260" height="140" fill="#eef3fb" />{VIEWS[name]}</svg>
          <h3>{name}</h3>
          <p>{line(gets)}</p>
          <p className="but">{line(but)}</p>
        </li>
      ))}
    </ul>
    </>
  );
}
