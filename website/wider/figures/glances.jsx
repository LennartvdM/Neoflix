/**
 * glances.jsx — the four short answers to one of the eight questions (travelling/Page.jsx, Units), each with a small scene at the foot of its card: 200 by 96, everybody stands on y = 92. Drawn after the
 * words of the card and nothing else; the four in a row are the comparison. Where a unit has no answer yet there is nothing. How many people there are is no count, but how long is: on `Kept` seven years is
 * the whole of the line.
 */
import React from 'react';
import { real } from './filmed.js';
import { Child, Recorded } from './child';
import { Person, TONES } from './people';
import { Back, LINE, Paper, Stroke } from './ranin';

const BLUE = 'var(--c-doctor)'; const TEAL = 'var(--c-nurse)';
export const P = ({ x, as, look = 0.6, k = 0.8, y = 92, hands, ...more }) => <Person x={x} y={y} k={k} as={as} look={look} hands={hands || [[-22.4, -18.7], [22.4, -18.7]]} {...more} />;
export const Hand = ({ x, y, as, r = 4.8 }) => <circle cx={x} cy={y} r={r} fill={TONES[as].skin} stroke={TONES[as].line} strokeWidth="1.3" />;
export const Row = ({ of, y = 78, k = 0.56 }) => of.map(([as, x]) => <Back key={x} x={x} y={y} k={k} as={as} />);
/** A screen round (x, y), 100 by 58 times `k`; `off`: there is nothing on it. */
export const Screen = ({ x, y = 32, k = 1, off, who, children }) => (
  <g transform={`translate(${x} ${y}) scale(${k * 0.658})`}><rect x="-76" y="-44" width="152" height="88" rx="10" fill={off ? 'none' : 'var(--c-wash)'} stroke={LINE} strokeWidth="2.6" strokeDasharray={off ? '6 7' : undefined} strokeLinecap="round" />{off ? null : children ? <g className="nfg-film">{children}</g> : <Recorded who={!!who} />}</g>
);
/** `left`: its tail is on the right, for who stands there. */
export const Says = ({ x, y, is = '?', k = 1, left }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}><path transform={left ? 'scale(-1 1)' : undefined} d="M-10 -15 h20 q6 0 6 6 v10 q0 6 -6 6 h-7 l-5 6 v-6 h-8 q-6 0 -6 -6 v-10 q0 -6 6 -6 z" fill="#fff" stroke={is === 'yes' ? TEAL : is === '?' ? BLUE : LINE} strokeWidth="1.7" strokeLinejoin="round" />
    {is === '?' ? <><Stroke d="M-3.4 -7.4 q0.5 -3.6 4 -3.6 q3.6 0 3.6 3 q0 2 -3.6 3.6" w={2} c="var(--c-brand)" /><circle cx="0.6" cy="1" r="1.4" fill="var(--c-brand)" /></> : is === 'yes' ? <Stroke d="M-5.6 -4.4 l4 4 l7.6 -8.4" w={2.5} c={TEAL} /> : <Stroke d="M-9 -8.6 h18 M-9 -3 h12" w={2.5} c="var(--c-pen-pale)" />}</g>
);
/** Yes or no: it is up to whoever stands under it. */
export const Either = ({ x, y }) => <g transform={`translate(${x} ${y})`}><path d="M-17 -15 h34 q6 0 6 6 v10 q0 6 -6 6 h-18 l-5 6 v-6 h-11 q-6 0 -6 -6 v-10 q0 -6 6 -6 z" fill="#fff" stroke={TEAL} strokeWidth="1.7" strokeLinejoin="round" /><Stroke d="M-15 -4 l3.4 3.4 l6.6 -7.4" w={2.4} c={TEAL} /><Stroke d="M6 -8 l7.4 7.4 M13.4 -8 l-7.4 7.4" w={2.4} c="var(--c-brand)" /></g>;
export const Lens = ({ x, y, r = 0, k = 1 }) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}><rect x="-13" y="-9" width="26" height="18" rx="4.4" fill="var(--c-wash-cool)" stroke={LINE} strokeWidth="1.6" /><circle cx="-3" r="5.4" fill="var(--c-pen-dark)" /></g>;
export const Bed = ({ x, y = 72, k = 1 }) => <g transform={`translate(${x} ${y}) scale(${k})`}><Stroke d="M-30 4 V20 M30 4 V20" w={3.6} /><rect x="-42" y="-2" width="84" height="9" rx="4.5" fill="#fff" stroke={LINE} strokeWidth="1.5" /><Child y={-11} k={0.78} /></g>;
export const Desk = ({ x, w = 70, y = 68 }) => <><Stroke d={`M${x - w / 2 + 7} ${y + 6} V92 M${x + w / 2 - 7} ${y + 6} V92`} w={3.6} /><rect x={x - w / 2} y={y} width={w} height="7" rx="3.5" fill="#fff" stroke={LINE} strokeWidth="1.5" /></>;
export const Laptop = ({ x, y = 68, children }) => <g transform={`translate(${x} ${y})`}><rect x="-22" y="-32" width="44" height="29" rx="4" fill="var(--c-pen-dark)" />{children || <svg x="-19" y="-29" width="38" height="23" viewBox="-60 -36 118 74" preserveAspectRatio="xMidYMid slice"><Recorded who={false} line={false} /></svg>}<path d="M-28 -4 H28 L25 0 H-25 Z" fill="var(--c-pen-soft)" stroke={LINE} strokeWidth="1.3" strokeLinejoin="round" /></g>;
/** Seven years is the whole line. */
const Kept = ({ share }) => <><rect x="8" y="80" width="184" height="9" rx="4.5" fill="var(--c-wash)" /><rect x="8" y="80" width={Math.max(3.2, 184 * share)} height="9" rx={share < 0.1 ? 1.6 : 4.5} fill={BLUE} /></>;

export const GLANCES = {
  'what-is-recorded': [
    <>
      <rect x="24" y="4" width="152" height="68" rx="7" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.7" /><svg x="28" y="8" width="88" height="60" viewBox="-62 -36 122 78" preserveAspectRatio="xMidYMid slice"><Recorded who={false} line={false} /></svg>
      <g className="nfg-film"><rect x="120" y="8" width="52" height="34" rx="2" fill={real('wall')} /><rect x="120" y="32" width="52" height="10" fill={real('floorLit')} />{[['nurse', 131, 0.6], ['doctor', 146, 0.2], ['nurse', 161, -0.6]].map(([as, x, look]) => <Person key={x} x={x} y={39} k={0.3} as={as} look={look} film hands={[]} />)}</g>
      <rect x="120" y="46" width="52" height="22" rx="2" fill="var(--c-screen)" /><Stroke d="M124 58 h8 l3 -7 l5 12 l3 -5 h26" w={1.8} c="var(--c-nurse-light)" />
      {Array.from({ length: 25 }, (_, n) => { const h = 1.6 + 5.4 * Math.abs(Math.sin(n * 1.7) * 0.6 + Math.sin(n * 0.9 + 1) * 0.4); return <rect key={n} x={27 + n * 5.9} y={84 - h} width="2.8" height={h * 2} rx="1.4" fill={n < 13 ? 'var(--c-doctor-cap)' : 'var(--c-nurse-body)'} />; })}
    </>,
    <>
      <Stroke d="M20 14 V92 M12 92 H28 M20 15 H34 v5" w={2.6} /><path d="M27 20 H41 L43 40 Q34 44 25 40 Z" fill="var(--c-nurse-pale)" stroke={LINE} strokeWidth="1.4" strokeLinejoin="round" /><path d="M34 43 V54 Q34 62 46 62 H54" fill="none" stroke={TEAL} strokeWidth="1.6" />
      <Stroke d="M104 1 V9" w={3.2} /><Lens x={100} y={16} r={-24} /><Bed x={84} /><P x={158} as="nurse" look={-0.7} k={0.94} /><g fill="var(--c-doctor-pale)" fillOpacity="0.75" stroke="var(--c-pen-dark)" strokeWidth="2"><circle cx="143" cy="46" r="6" /><circle cx="156.6" cy="46" r="6" /><path d="M149 45 h1.6 M162.6 45 L175 41" fill="none" strokeLinecap="round" /></g>
    </>,
    <><path d="M100 24 L50 78 H150 Z" fill={BLUE} opacity="0.09" /><Stroke d="M100 2 V8" w={3.4} /><g transform="translate(100 17)"><rect x="-15" y="-9" width="30" height="17" rx="4.4" fill="var(--c-wash-cool)" stroke={LINE} strokeWidth="1.6" /><path d="M-7 8 H7 L5 13 H-5 Z" fill="var(--c-pen-dark)" /></g><Bed x={100} /><P x={36} as="doctor" look={0.7} /><P x={166} as="nurse" look={-0.7} /></>,
    <><Stroke d="M150 12 V92" w={5} /><path d="M76 8 H152 Q158 8 158 13 V18 H70 V13 Q70 8 76 8 Z" fill="var(--c-wash-cool)" stroke={LINE} strokeWidth="1.6" /><path d="M92 36 L68 70 H134 L104 36 Z" fill={BLUE} opacity="0.09" /><Lens x={98} y={28} /><Stroke d="M116 24 q4 -4 0 -8 M123 24 q4 -4 0 -8" w={1.8} c="var(--c-doctor-cap)" /><Bed x={104} /><P x={36} as="doctor" look={0.7} /></>,
  ],
  'the-first-look': [
    <><Screen x={100} who /><Row of={[['doctor', 62], ['guide', 100], ['nurse', 138]]} /></>,
    // (Vienna doesn't say: the review is there, and what comes before it is an open place.)
    <><Screen x={40} y={40} k={0.62} off /><g transform="translate(40 40)"><Stroke d="M-5.5 -4 q0.6 -6 6 -6 q5.8 0 5.8 5 q0 3 -5.8 6" w={2.8} c={LINE} /><circle cx="0.5" cy="8.5" r="1.9" fill={LINE} /></g><Stroke d="M80 40 h13 m-5 -5 l5 5 l-5 5" w={2.2} /><Screen x={146} y={30} k={0.86} who /><Row of={[['doctor', 114], ['nurse', 146], ['other', 178]]} k={0.5} /></>,
    <><P x={64} as="nurse" look={0.7} k={0.94} hands={[]} /><Desk x={112} w={92} /><Laptop x={122} /></>,
    <><Screen x={100} who /><Row of={[['doctor', 78], ['guide', 122]]} k={0.62} y={75} /></>,
  ],
  'the-room': [
    <>{[['doctor', 26, 0.7], ['nurse', 63, 0.4], ['nurse', 100, 0], ['doctor', 137, -0.4], ['nurse', 174, -0.7]].map(([as, x, look]) => <P key={x} as={as} x={x} look={look} />)}</>,
    <>{[['doctor', 34, 0.7], ['nurse', 78, 0.15], ['other', 122, -0.15], ['guide', 166, -0.7]].map(([as, x, look]) => <P key={x} as={as} x={x} look={look} />)}</>,
    <><P x={36} as="doctor" look={0.8} k={0.82} hands={[[-22.4, -18.7], [25, -34]]} />{[['nurse', 88], ['other', 118], ['doctor', 148], ['nurse', 178]].map(([as, x]) => <P key={x} x={x} as={as} look={-0.8} k={0.7} />)}</>,
    <><rect x="96.5" y="4" width="7" height="88" rx="3" fill="var(--c-rule)" stroke={LINE} strokeWidth="1.3" />{[['doctor', 28, 0.15], ['doctor', 68, -0.15], ['nurse', 132, 0.15], ['nurse', 172, -0.15]].map(([as, x, look]) => <P key={x} as={as} x={x} look={look} />)}</>,
  ],
  'the-staffs-say': [
    <>{[34, 100, 166].map((x, n) => <g key={x}><P x={x} as="nurse" look={0.5} k={0.72} /><Either x={x + 9} y={20} />{n < 2 ? <Stroke d={`M${x + 28} 76 h10 m-4 -4 l4 4 l-4 4`} w={2} /> : null}</g>)}</>,
    <><P x={56} as="doctor" look={0.8} k={0.9} /><P x={144} as="nurse" look={-0.8} k={0.9} /><Says x={78} y={18} /><Says left x={122} y={18} is="yes" /></>,
    <><P x={46} as="guide" look={0.8} k={0.94} hands={[[-22.4, -18.7], [25, -32]]} /><Says x={74} y={18} is="told" /><P x={122} as="nurse" look={-0.8} /><P x={164} as="doctor" look={-0.8} /></>,
    <><P x={44} as="doctor" look={0.6} /><Says x={64} y={20} is="yes" /><Stroke d="M88 72 h14 m-5 -5 l5 5 l-5 5" w={2.2} /><P x={144} as="doctor" look={0.6} k={0.9} hands={[[-22.4, -18.7]]} /><Paper x={172} y={66} w={26} h={34} /><Stroke d="M162 76 L168 70" w={3} c={BLUE} /><Hand x={162} y={78} as="doctor" /></>,
  ],
  'the-familys-say': [
    <><Screen x={58} y={36}><rect x="-75" y="-43" width="150" height="86" rx="9" fill={real('wall')} /><Person x={-24} y={48} k={0.96} as="parent" look={0.15} film hands={[]} /><Person x={24} y={48} k={0.92} as="partner" look={-0.15} film hands={[]} /></Screen><P x={150} as="nurse" look={-0.8} k={0.96} /><Says left x={124} y={16} /></>,
    <><P x={64} as="parent" look={0.7} k={0.92} /><P x={140} as="partner" look={-0.7} k={0.92} /><Paper x={102} y={66} w={28} h={36} /><Hand x={87} y={72} as="parent" /><Hand x={117} y={72} as="partner" /></>,
    <><path d="M12 92 V8 H56 V92" fill="var(--c-wash-cool)" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" /><circle cx="48" cy="52" r="2.6" fill={LINE} /><P x={82} as="partner" look={0.7} /><P x={120} as="parent" look={0.7} hands={[[-22.4, -18.7]]} /><g transform="translate(164 58)"><Paper x={0} y={0} w={28} h={38} /><Stroke d="M-7 12 l4 4 l8 -9" w={2.6} c={TEAL} /></g><Hand x={148} y={66} as="parent" /></>,
    <><Screen x={100} /><Row of={[['doctor', 46], ['nurse', 82], ['doctor', 118], ['doctor', 154]]} /></>,
  ],
  'kept-for': [
    <><P x={62} as="guide" look={0.8} k={0.96} hands={[[-22.4, -18.7]]} /><g transform="translate(118 34) rotate(14)"><rect x="-22" y="-14.5" width="44" height="29" rx="4" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.5" /><svg x="-20" y="-12.6" width="40" height="25.2" viewBox="-60 -36 118 74" preserveAspectRatio="xMidYMid slice"><Recorded line={false} /></svg></g><Hand x={95} y={40} as="guide" /><path d="M108 62 H156 L150 92 H114 Z" fill="var(--c-wash-cool)" stroke={LINE} strokeWidth="1.7" strokeLinejoin="round" /><Stroke d="M121 68 L123 86 M132 68 V86 M143 68 L141 86" w={1.6} /></>,
    <><Desk x={100} w={104} /><Laptop x={82}><rect x="-19" y="-29" width="38" height="23" rx="2" fill="var(--c-wash-deep)" /></Laptop><g transform="translate(128 53)"><path d="M-7 -4 v-7 a7 7 0 0 1 14 0 v7" fill="none" stroke="var(--c-senior)" strokeWidth="3" /><rect x="-12" y="-6" width="24" height="20" rx="4" fill="var(--c-doctor-cap)" stroke={BLUE} strokeWidth="1.6" /><circle cy="3" r="2.6" fill="#fff" /></g></>,
    <><rect x="70" y="10" width="60" height="56" rx="5" fill="#fff" stroke={LINE} strokeWidth="1.7" /><path d="M71 24 V15 Q71 11 75 11 H125 Q129 11 129 15 V24 Z" fill="var(--c-doctor-pale)" /><Stroke d="M84 6 V14 M116 6 V14" w={3} />{Array.from({ length: 15 }, (_, n) => <rect key={n} x={77 + (n % 5) * 9.6} y={30 + Math.floor(n / 5) * 11} width="7" height="7.6" rx="1.6" fill="var(--c-none)" />)}<Kept share={45 / (7 * 365.25)} /></>,
    <>{[44, 82, 120, 158].map((x, n) => <g key={x}><rect x={x - 16} y="8" width="32" height="58" rx="3" fill={n % 2 ? 'var(--c-wash-deep)' : 'var(--c-wash-light)'} stroke={LINE} strokeWidth="1.6" /><rect x={x - 10} y="16" width="20" height="12" rx="2" fill="#fff" stroke={LINE} strokeWidth="1.2" /><circle cx={x} cy="52" r="4" fill="none" stroke={LINE} strokeWidth="1.6" /></g>)}<Kept share={1} /></>,
  ],
  'the-family-sees-it': [
    <><Screen x={62} y={34} /><P x={132} as="parent" look={-0.8} k={0.9} /><P x={172} as="partner" look={-0.8} k={0.9} hands={[[22.4, -18.7]]} /><g transform="translate(152 74) rotate(-6)"><rect x="-11" y="-8" width="22" height="16" rx="3" fill="var(--c-pen-dark)" /><path d="M-3 -4 L4.5 0 L-3 4 Z" fill="#fff" /></g></>,
    <><Screen x={100} /><Row of={[['parent', 62], ['partner', 100], ['nurse', 138]]} /></>,
    <><Screen x={60} y={36} off /><P x={134} as="parent" look={-0.6} k={0.9} /><P x={172} as="partner" look={-0.6} k={0.9} /></>,
    <><Screen x={60} y={36} off /><P x={134} as="partner" look={-0.6} k={0.9} /><P x={172} as="parent" look={-0.6} k={0.9} /></>,
  ],
  'what-changed': [
    <><Desk x={36} w={58} /><path d="M14 68 L18 57 H54 L58 68 Z" fill="#fff" stroke={LINE} strokeWidth="1.4" strokeLinejoin="round" />{[28, 44].map((x) => <g key={x}><Stroke d={`M${x - 4} 64 V59 M${x} 64 V57 M${x + 4} 64 V59`} w={4.6} c={TEAL} /><Stroke d={`M${x - 4} 64 V59 M${x} 64 V57 M${x + 4} 64 V59`} w={2.8} c="var(--c-nurse-light)" /></g>)}<P x={100} as="doctor" look={0.5} k={0.84} /><Says x={122} y={20} is="told" /><P x={164} as="nurse" look={-0.6} k={0.84} hands={[[22.4, -18.7]]} /><Hand x={142} y={50} as="nurse" r={6.4} /></>,
    <>{[46, 90, 134].map((x, n) => <g key={x} transform={`translate(${x} ${52 - n * 2})`}><Paper x={0} y={0} w={32} h={44} /><Stroke d="M-8 13 l4.4 4.4 l9 -10" w={3} c={TEAL} /></g>)}<P x={174} as="guide" look={-0.8} k={0.9} /></>,
    <><P x={58} as="doctor" look={0.8} k={0.9} /><P x={142} as="nurse" look={-0.8} k={0.9} /><Says x={82} y={18} is="told" /><Says left x={118} y={30} is="told" /></>,
    <><Screen x={100} y={28} k={0.9} />{[24, 54, 84, 114, 144, 174].map((x, n) => <Back key={x} x={x} y={78} k={0.5} as={n % 3 === 1 ? 'nurse' : 'doctor'} />)}</>,
  ],
};
export function Glance({ part }) {
  const it = GLANCES[part.slug]?.[part.u];
  return it ? <svg viewBox="0 0 200 96" aria-hidden="true">{it}</svg> : <span />;
}
