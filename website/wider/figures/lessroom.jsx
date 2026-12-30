/**
 * lessroom.jsx — when there's less room for it (To keep going): six ways in which it gets less, and what one could do then, a scene each. The words are the table's own; the layout is that of ranin.jsx.
 * Only the six sessions of Philadelphia are counted, on a calendar of twelve months; which months they are in nobody says, so it is every other one.
 */
import React from 'react';
import { real } from './filmed.js';
import { Recorded } from './child';
import { Person } from './people';
import { Back, Chair, Hand, LINE, Screen, Stroke, Told } from './ranin';

/** Snow outside, and one who came anyway. */
const Winter = () => (
  <>
    <rect x="18" y="12" width="62" height="54" rx="5" fill="var(--c-wash-deep)" stroke={LINE} strokeWidth="1.8" /><path d="M19 58 Q32 48 48 55 T79 52 V61 Q79 65 75 65 H23 Q19 65 19 61 Z" fill="#fff" />
    {[[28, 22], [41, 32], [57, 20], [69, 30], [34, 42], [62, 42], [50, 44]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.3" fill="#fff" />)}<Stroke d="M49 13 V65 M19 39 H79" w={1.8} />
    <Screen x={140} y={39} k={0.62}><rect x="-75" y="-43" width="150" height="86" rx="9" fill="var(--c-senior-skin)" /></Screen>
    <Chair x={52} /><Chair x={100} /><Chair x={148} /><Person x={148} y={95} k={0.72} as="nurse" look={-0.7} />
  </>
);
/** The meeting that is there already, and five minutes on whatever is at hand. */
const Five = () => (
  <>
    <Person x={36} y={108} k={1.02} as="doctor" look={0.75} /><Person x={164} y={108} k={1.02} as="other" look={-0.75} /><Person x={78} y={98} k={0.94} as="nurse" look={0.12} hands={[]} /><Person x={124} y={98} k={0.94} as="doctor" look={-0.12} hands={[]} />
    <path d="M18 98 H182 L190 114 H10 Z" fill="#fff" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" /><Stroke d="M24 115 V130 M176 115 V130" w={5} />
    <g transform="translate(101 89)"><rect x="-24" y="-16" width="48" height="31" rx="5" fill="var(--c-pen-dark)" /><svg x="-20" y="-13" width="40" height="25" viewBox="-60 -36 118 74" preserveAspectRatio="xMidYMid slice"><Recorded who={false} line={false} /></svg></g>
  </>
);
const Six = () => (
  <>
    <rect x="16" y="14" width="106" height="98" rx="7" fill="#fff" stroke={LINE} strokeWidth="1.8" /><path d="M17 30 V21 Q17 15 23 15 H115 Q121 15 121 21 V30 Z" fill="var(--c-doctor-pale)" /><Stroke d="M42 9 V20 M96 9 V20" w={3.4} />
    {Array.from({ length: 12 }, (_, n) => <rect key={n} x={26 + (n % 4) * 23} y={38 + Math.floor(n / 4) * 23} width="17" height="17" rx="4" fill={n % 2 ? 'var(--c-wash)' : 'var(--c-doctor)'} />)}
    <Person x={160} y={124} k={1.14} as="guide" look={-0.8} />
  </>
);
/** Whichever recording one takes. */
const Same = () => (
  <>
    {[[42, 34, 0.7], [104, 34, -0.5], [42, 88, -0.7], [104, 88, 0.4]].map(([x, y, look], n) => <g key={n}><clipPath id={`nfg-room-${n}`}><rect x={x - 27} y={y - 22} width="54" height="44" rx="5" /></clipPath><g clipPath={`url(#nfg-room-${n})`} className="nfg-film"><rect x={x - 27} y={y - 22} width="54" height="44" fill={real('wall')} /><rect x={x - 27} y={y + 13} width="54" height="9" fill={real('floorLit')} /><Person x={x + look * 8} y={y + 18} k={0.48} as="doctor" look={look} film /></g><rect x={x - 27} y={y - 22} width="54" height="44" rx="5" fill="none" stroke={LINE} strokeWidth="1.6" /></g>)}
    <Person x={166} y={124} k={1.04} as="nurse" look={-0.8} />
  </>
);
/** Two of them, and the pile can wait. */
const Slip = ({ x, y, turn = 0, on }) => <g transform={`translate(${x} ${y}) rotate(${turn})`}><rect x="-23" y="-4.4" width="46" height="8.8" rx="2" fill={on ? 'var(--c-nurse-glove)' : '#fff'} stroke={on ? 'var(--c-nurse)' : LINE} strokeWidth="1.5" /></g>;
const Pile = () => (
  <>
    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => <Slip key={n} x={50 + [0, 3, -2, 2, -3, 1, 4, -1, 3, -3, 2][n]} y={119 - n * 9.2} turn={[0, 1, -2, 1, 2, -1, -3, 2, 3, -2, -5][n]} />)}
    <Person x={138} y={124} k={1.26} as="nurse" look={0.5} hands={[]} /><Slip x={134} y={106} turn={-4} on /><Slip x={137} y={96} turn={3} on /><Hand x={110} y={103} as="nurse" /><Hand x={161} y={101} as="nurse" />
  </>
);
/** It's off, and first they talk. */
const Stop = () => (
  <>
    <Screen x={100} y={40} k={0.76}><rect x="-75" y="-43" width="150" height="86" rx="9" fill="var(--c-none)" /></Screen>
    <Person x={100} y={112} k={1.04} as="guide" look={0.3} hands={[[-22.4, -18.7]]} /><circle cx="139" cy="54" r="9" fill="var(--c-wash-white)" stroke="var(--c-pen)" strokeWidth="1.6" />
    <Back x={26} y={101} k={0.7} as="doctor" /><Back x={66} y={110} k={0.7} as="nurse" /><Back x={136} y={110} k={0.7} as="doctor" /><Back x={176} y={101} k={0.7} as="nurse" />
  </>
);
const ROOM = { 'A bad winter': Winter, 'Hardly any time to prepare': Five, 'Few recordings': Six, 'It’s always the same people': Same, 'Points pile up and nobody follows them': Pile, 'A recording has been used for something else': Stop };
export const LessRoom = (props) => <Told {...props} scenes={ROOM} />;
