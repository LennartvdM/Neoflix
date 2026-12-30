/**
 * yours.jsx — which one looks like yours? (How the four compare): four situations one may be in, and the unit to look at for each. The scene is the reader's own, not the unit's; the words are the table's.
 */
import React from 'react';
import { Child } from './child';
import { Person } from './people';
import { Back, Hand, LINE, Screen, Stroke } from './ranin';

const Lens = ({ x, y, k = 1 }) => <g transform={`translate(${x} ${y}) scale(${k})`}><rect x="-15" y="-11" width="30" height="22" rx="5" fill="var(--c-wash-cool)" stroke={LINE} strokeWidth="1.7" /><circle cx="-3" r="6.4" fill="var(--c-pen-dark)" /></g>;
const Bed = ({ x, y, k = 1 }) => <g transform={`translate(${x} ${y}) scale(${k})`}><Stroke d="M-38 6 V38 M38 6 V38" w={4.4} /><rect x="-52" y="-2" width="104" height="11" rx="5.5" fill="#fff" stroke={LINE} strokeWidth="1.7" /><Child y={-13} k={0.95} /></g>;

/** One person, and what there is: one camera, held against the warmer with one hand to see whether it stays. */
const Alone = () => (
  <>
    <Stroke d="M176 20 V126" w={6} /><path d="M92 16 H180 Q186 16 186 22 V28 H92 Q86 28 86 22 Q86 16 92 16 Z" fill="var(--c-wash-cool)" stroke={LINE} strokeWidth="1.8" /><Lens x={112} y={40} />
    <path d="M100 52 L84 84 H156 L124 52 Z" fill="var(--c-doctor)" opacity="0.08" /><Bed x={126} y={90} k={0.92} />
    <Person x={46} y={126} k={1.24} as="doctor" look={0.75} hands={[[-22.4, -18.7]]} /><Hand x={92} y={46} as="doctor" />
  </>
);
const Together = () => (
  <>
    <Screen x={100} y={40} k={0.8} /><Back x={34} y={96} k={0.76} as="nurse" /><Back x={78} y={96} k={0.76} as="doctor" /><Back x={122} y={96} k={0.76} as="nurse" /><Back x={166} y={96} k={0.76} as="doctor" />
  </>
);
/** The whole house at once: a camera in every room. */
const House = () => (
  <>
    <rect x="82" y="5" width="36" height="22" rx="4" fill="#fff" stroke={LINE} strokeWidth="1.7" /><Stroke d="M100 10 V22 M94 16 H106" w={3.4} c="var(--c-doctor)" />
    <path d="M22 128 V30 Q22 24 28 24 H172 Q178 24 178 30 V128 Z" fill="#fff" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" /><path d="M74 25 V97 M126 25 V97 M23 61 H177 M23 97 H177" stroke={LINE} strokeWidth="1.6" /><path d="M23 98 H177 V127 H23 Z" fill="var(--c-wash-cool)" />
    <rect x="86" y="103" width="28" height="25" fill="var(--c-senior-skin)" stroke={LINE} strokeWidth="1.6" /><path d="M100 103 V128" stroke={LINE} strokeWidth="1.6" />{[34, 56, 128, 150].map((x) => <rect key={x} x={x} y="105" width="15" height="13" rx="2" fill="#fff" stroke={LINE} strokeWidth="1.4" />)}
    {['doctor', 'nurse', 'other', 'nurse', 'doctor', 'nurse'].map((as, n) => <g key={n} transform={`translate(${[49, 101, 153][n % 3]} ${n < 3 ? 60 : 96})`}><Person x={7} y={-1} k={0.38} as={as} look={-0.7} /><Lens x={-14} y={-26} k={0.44} /></g>)}
  </>
);
/** Many kinds of things: the bed with a line, and one who sees it through the glasses. */
const Unit = () => (
  <>
    <Stroke d="M34 14 V126 M22 126 H46 M34 16 H50 M50 16 v5" w={3} /><path d="M42 22 H58 L60 46 Q50 51 40 46 Z" fill="var(--c-nurse-pale)" stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" /><path d="M50 49 V66 Q50 76 62 76 H72" fill="none" stroke="var(--c-nurse)" strokeWidth="1.8" strokeLinecap="round" />
    <Bed x={94} y={92} />
    <Person x={164} y={126} k={1.22} as="nurse" look={-0.75} hands={[[22.4, -18.7]]} /><g fill="var(--c-doctor-pale)" fillOpacity="0.75" stroke="var(--c-pen-dark)" strokeWidth="2.4"><circle cx="146" cy="66" r="7.4" /><circle cx="163" cy="66" r="7.4" /><path d="M153.4 65 q1.2 -2 2.4 0 M170.4 65 L186 60" fill="none" strokeLinecap="round" /></g><Hand x={132} y={86} as="nurse" />
  </>
);
const SCENES = [Alone, Together, House, Unit];
export const Yours = ({ part, line }) => (
  <dl className="nfg-ran-of nfg-yours-of">
    {part.rows.map(([yours, look, ran], n) => { const It = SCENES[n]; return <div key={yours}>{It ? <svg viewBox="0 0 200 132" aria-hidden="true"><It /></svg> : null}<dt>{yours}</dt><dd><p><b>{part.heads[1]}</b> {line(look)}</p><p><b>{part.heads[2]}</b> {line(ran)}</p></dd></div>; })}
  </dl>
);
