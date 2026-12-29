/**
 * lists.jsx — small scenes beside the short lists that had nothing yet, made as those in aside.jsx: 220 wide, the floor at y = 200. They do what the list says, or overdo it a little. A paper with lines
 * on it has no words, and what is tallied or ringed counts nothing.
 */
import React from 'react';
import { FLOOR, LINE, Scene, Shade } from './aside';
import { Person, TONES } from './people';

const Stroke = ({ d, w = 4, c = LINE }) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
const Hand = ({ x, y, as, r = 8 }) => <circle cx={x} cy={y} r={r} fill="#fbfcff" stroke={TONES[as].line} strokeWidth="1.7" />;

/** What you could ask first: one was only asked whether it's all right. */
export const AskFirst = () => (
  <Scene>
    <Shade x={64} /><Shade x={184} w={28} />
    <Stroke d="M190 146 L176 199 M190 146 L206 199" /><rect x="166" y="112" width="50" height="36" rx="8" fill="#dde6f3" stroke={LINE} strokeWidth="1.8" /><circle cx="176" cy="130" r="10" fill="#5d698a" />
    <path d="M96 92 H138 V178 Q138 190 126 190 H102 Q92 190 92 197 Q92 204 102 204 H158 Q168 204 168 197 Q168 191 160 191 H140" fill="none" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" /><path d="M96 92 H138 V178 Q138 190 126 190 H102 Q96 190 96 184 Z" fill="#fff" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" />
    {[104, 120, 136, 152, 168].map((y, n) => <g key={y}><circle cx="104" cy={y} r="2.6" fill="#1f9298" /><Stroke d={`M111 ${y} h${[19, 15, 20, 13, 18][n]}`} w={2.6} c="#b9c8e4" /></g>)}
    <Person x={56} y={FLOOR} k={1.36} as="nurse" look={0.85} hands={[[-22.4, -18.7]]} /><Hand x={96} y={104} as="nurse" />
  </Scene>
);
/** To ask your legal department: behind the books somebody is at home. */
export const Legal = () => (
  <Scene>
    <Shade x={48} /><Shade x={156} w={56} />
    <Person x={150} y={176} k={1.24} as="guide" look={-0.75} hands={[]} />
    <rect x="98" y="150" width="116" height="10" rx="4" fill="#fff" stroke={LINE} strokeWidth="1.8" /><path d="M104 160 H208 V200 H104 Z" fill="#e6ecf8" stroke={LINE} strokeWidth="1.8" />
    {[[176, 139, 34, 11, '#dbe4f6'], [178, 127, 32, 12, '#c6cffa'], [174, 116, 36, 11, '#fff'], [179, 103, 30, 13, '#bfeaed'], [175, 93, 35, 10, '#dbe4f6']].map(([x, y, w, h, fill]) => <g key={y}><rect x={x} y={y} width={w} height={h} rx="2.4" fill={fill} stroke={LINE} strokeWidth="1.6" /><Stroke d={`M${x + 6} ${y + 2} v${h - 4}`} w={1.6} /></g>)}
    <g transform="translate(120 141) rotate(-6)"><rect x="-13" y="-10" width="26" height="19" rx="3.4" fill="#5d698a" /><path d="M-4 -5.4 L5 -0.5 L-4 4.4 Z" fill="#fff" /></g>
    <Person x={46} y={FLOOR} k={1.36} as="doctor" look={0.85} hands={[[-22.4, -18.7]]} /><Hand x={100} y={143} as="doctor" />
  </Scene>
);
/** What keeps it small: half an hour, and not longer. */
export const Small = () => (
  <Scene>
    <Shade x={60} /><Shade x={160} />
    <path d="M124 38 H196 Q206 38 206 48 V70 Q206 80 196 80 H172 L160 93 L162 80 H124 Q114 80 114 70 V48 Q114 38 124 38 Z" fill="#fff" stroke={TONES.doctor.line} strokeWidth="1.8" strokeLinejoin="round" /><Stroke d="M126 51 H194 M126 60 H188 M126 69 H192" w={3} c="#c6cffa" />
    <Person x={160} y={FLOOR} k={1.32} as="doctor" look={-0.5} hands={[[-26, -30], [26, -30]]} />
    <Person x={56} y={FLOOR} k={1.36} as="guide" look={0.85} hands={[[-22.4, -18.7]]} />
    <Stroke d="M97 62 V68 M92 60 H102" w={3.4} /><circle cx="97" cy="87" r="19" fill="#fff" stroke={LINE} strokeWidth="2" /><path d="M97 87 V72 A15 15 0 0 1 97 102 Z" fill="#8fd3d8" /><Stroke d="M97 87 V102" w={2.6} c="#1f9298" /><Hand x={96} y={112} as="guide" />
  </Scene>
);
/** What seems to matter: again, and at the same time. */
export const Again = () => (
  <Scene>
    <Shade x={166} />
    <rect x="14" y="46" width="112" height="104" rx="8" fill="#fff" stroke={LINE} strokeWidth="1.8" /><path d="M15 66 V54 Q15 47 22 47 H118 Q125 47 125 54 V66 Z" fill="#c6cffa" /><Stroke d="M42 40 V53 M98 40 V53" w={3.6} />
    {[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3, 4].map((c) => <rect key={`${r}${c}`} x={24 + c * 19.4} y={74 + r * 18} width="14" height="12.6" rx="3" fill={c === 3 ? '#1f9298' : '#e6ecf8'} />))}
    <Person x={168} y={FLOOR} k={1.36} as="nurse" look={-0.85} hands={[[22.4, -18.7]]} /><Stroke d="M107 142 L119 134" w={4} c="#5f76e6" /><Hand x={124} y={132} as="nurse" />
  </Scene>
);
/** What you could keep count of. */
export const Tally = () => (
  <Scene>
    <Shade x={64} />
    <rect x="92" y="40" width="118" height="92" rx="7" fill="#fff" stroke={LINE} strokeWidth="1.8" /><Stroke d="M108 134 L102 199 M194 134 L200 199" w={4} />
    {[[104, 58, 5, '#5f76e6'], [146, 58, 5, '#5f76e6'], [104, 96, 5, '#1f9298'], [146, 96, 3, '#1f9298']].map(([x, y, n, c]) => <g key={`${x}${y}`}><Stroke d={Array.from({ length: Math.min(n, 4) }, (_, k) => `M${x + k * 7} ${y} v20`).join(' ')} w={3.2} c={c} />{n > 4 ? <Stroke d={`M${x - 4} ${y + 16} L${x + 25} ${y + 4}`} w={3.2} c={c} /> : null}</g>)}
    <Person x={52} y={FLOOR} k={1.36} as="other" look={0.85} hands={[[-22.4, -18.7]]} /><Hand x={88} y={142} as="other" /><Stroke d="M92 137 L102 126" w={4.4} c="#5f76e6" />
  </Scene>
);
