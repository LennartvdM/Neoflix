/**
 * elsewhere.jsx — where else it has been done (Outside neonatal care): six places, each as a recording of it, so in the colours of the footage (travelling/film/FOOTAGE.md) and seen from the camera in the
 * corner. The words under them are the table's own. Nobody has seen these recordings, and none of the pictures is after one: they show the place, and what was looked for in it.
 */
import React, { useId } from 'react';
import { edge, real } from './filmed.js';
import { Child } from './child';
import { Head, Person } from './people';

const Stroke = ({ d, w = 4, c = edge('steel') }) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
const Hand = ({ x, y, as, r = 6.4 }) => <circle cx={x} cy={y} r={r} fill={real(`${as}Skin`)} stroke={edge(as)} strokeWidth="1.5" />;
const Room = ({ children, floor = 104 }) => <g className="nfg-film"><rect width="260" height="152" fill={real('wall')} /><rect y={floor} width="260" height={152 - floor} fill={real('floorLit')} /><rect y={floor - 4} width="260" height="4" fill={real('low')} opacity="0.6" />{children}</g>;
/** A grown-up on a trolley, the head on the left. */
const Lying = ({ x, y, k = 1, as = 'partner', cover = 'sheet' }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <Stroke d="M-46 12 V40 M46 12 V40" w={4.4} /><rect x="-66" y="2" width="132" height="12" rx="6" fill={real('sheet')} stroke={edge('sheet')} strokeWidth="1.6" />
    <path d="M-28 3 C-26 -18 -12 -22 6 -20 C30 -18 54 -12 58 3 Z" fill={real(cover)} stroke={edge(cover)} strokeWidth="1.6" strokeLinejoin="round" />
    <g transform="rotate(-78 -42 -14)"><Head x={-42} y={-14} k={0.72} as={as} look={0.6} film /></g>
  </g>
);

const Pace = () => (
  <Room>
    <rect x="98" y="14" width="150" height="90" fill={real('low')} opacity="0.35" /><circle cx="44" cy="34" r="18" fill="#fff" stroke={edge('steel')} strokeWidth="2.4" /><Stroke d="M44 34 V22 M44 34 L53 39" w={2.6} c="var(--c-pen-dark)" />
    <Person x={104} y={122} k={0.94} as="nurse" look={-0.8} film hands={[]} />
    <Lying x={118} y={104} /><circle cx="72" cy="146" r="4.6" fill={edge('steel')} /><circle cx="164" cy="146" r="4.6" fill={edge('steel')} />
    <g transform="rotate(-7 214 140)"><Person x={214} y={142} k={1.2} as="doctor" look={-0.85} film hands={[]} /></g><Hand x={186} y={107} as="doctor" /><Stroke d="M236 58 h16 M242 72 h13 M238 118 h14" w={2.6} c="#fff" />
  </Room>
);
const Leads = () => (
  <Room>
    <Person x={54} y={112} k={0.86} as="doctor" look={0.75} film /><Person x={98} y={104} k={0.84} as="nurse" look={0.7} film hands={[]} /><Person x={150} y={104} k={0.84} as="doctor" look={0.6} film hands={[]} />
    <Lying x={106} y={102} k={0.98} as="parent" />
    <Person x={214} y={142} k={1.32} as="guide" look={-0.8} film hands={[[22.4, -18.7]]} /><Hand x={179} y={76} as="guide" r={8.4} />
  </Room>
);
const Ward = () => (
  <Room>
    <Lying x={64} y={92} k={0.72} /><Stroke d="M118 14 H254" w={3} /><path d="M196 15 Q202 60 194 106 H250 Q256 60 252 15 Z" fill={real('sheet')} stroke={edge('sheet')} strokeWidth="1.8" /><Stroke d="M210 18 Q214 60 208 103 M224 18 Q228 60 222 103 M238 18 Q241 60 236 103" w={1.6} c={edge('sheet')} />
    <Person x={112} y={138} k={1.2} as="nurse" look={0.85} film hands={[[-22.4, -18.7]]} /><Hand x={147} y={88} as="nurse" r={8.4} />
    <Person x={204} y={144} k={1.16} as="doctor" look={-0.85} film />
  </Room>
);
const Skin = () => (
  <Room>
    <rect x="28" y="112" width="190" height="14" rx="7" fill={real('sheet')} stroke={edge('sheet')} strokeWidth="1.6" /><Stroke d="M52 126 V150 M194 126 V150" w={5} />
    <path d="M36 113 V78 Q36 70 45 70 H78 Q90 70 94 84 L100 113 Z" fill="#fff" stroke={edge('sheet')} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M78 113 C78 88 92 80 112 82 C150 84 200 94 206 113 Z" fill={real('hat')} stroke={edge('hat')} strokeWidth="1.8" strokeLinejoin="round" />
    <Head x={82} y={60} k={1.12} as="partner" look={0.7} film /><Child x={124} y={76} k={0.92} film /><Hand x={146} y={88} as="family" r={7.4} />
    <Person x={222} y={146} k={1.12} as="parent" look={-0.85} film hands={[[-24, -32]]} />
  </Room>
);
const TimeOut = () => (
  <Room>
    <Stroke d="M96 0 V10" w={4} /><rect x="58" y="10" width="76" height="46" rx="6" fill="var(--c-screen)" stroke={edge('steel')} strokeWidth="1.8" /><circle cx="96" cy="33" r="16" fill={real('baby')} opacity="0.8" /><circle cx="99" cy="31" r="6.5" fill="var(--c-screen)" opacity="0.7" />
    <Person x={150} y={112} k={0.88} as="doctor" look={-0.6} film hands={[]} /><Lying x={134} y={106} as="parent" />
    <Person x={36} y={144} k={1.18} as="nurse" look={0.8} film hands={[]} /><g transform="translate(58 112) rotate(7)"><rect x="-15" y="-21" width="30" height="42" rx="3" fill="#fff" stroke={edge('steel')} strokeWidth="1.6" /><Stroke d="M-9 -11 l2.6 2.6 l4.6 -5 M-9 0 l2.6 2.6 l4.6 -5 M2 -11 h7 M2 0 h7 M-8 11 h17" w={2} c={edge('gloves')} /></g><Hand x={44} y={122} as="nurse" /><Hand x={72} y={121} as="nurse" />
    <Person x={224} y={144} k={1.18} as="guide" look={-0.85} film />
  </Room>
);
const Arrest = () => (
  <Room>
    <rect x="10" y="54" width="44" height="50" rx="6" fill={real('steel')} stroke={edge('steel')} strokeWidth="1.8" /><rect x="15" y="60" width="34" height="22" rx="3" fill="var(--c-screen)" /><Stroke d="M18 71 q4 -7 7 0 t7 0 t7 0 t7 0" w={2} c="var(--c-nurse-light)" /><Stroke d="M54 92 Q70 96 84 84" w={2} />
    <g transform="rotate(9 134 90)"><Person x={128} y={100} k={1.08} as="doctor" look={0.35} film hands={[]} /></g>
    <Lying x={132} y={112} k={1.04} />
    <Stroke d="M118 70 L131 88 M148 72 L136 88" w={10} c={edge('doctor')} /><Stroke d="M118 70 L131 88 M148 72 L136 88" w={7.4} c={real('doctor')} /><Hand x={134} y={91} as="doctor" r={8} />
    <Person x={226} y={146} k={1.2} as="nurse" look={-0.85} film />
  </Room>
);
const FIELDS = { 'Trauma: the pace': Pace, 'Trauma: leadership': Leads, 'Intensive care': Ward, 'Caesarean section': Skin, Endoscopy: TimeOut, 'Emergency department': Arrest };
export function Fields({ part, line }) {
  const id = useId().replace(/:/g, '');
  return (
    <ul className="nfg-got-of nfg-teach-of nfg-places-of">
      {part.rows.map(([field, what, study], n) => {
        const It = FIELDS[field];
        return (
          <li key={field}>
            {It ? <svg viewBox="0 0 260 152" aria-hidden="true"><clipPath id={`${id}${n}`}><rect width="260" height="152" rx="9" /></clipPath><g clipPath={`url(#${id}${n})`}><rect width="260" height="152" fill="var(--c-wash-light)" /><It /></g><path d="M10 22 V10 H22 M238 10 H250 V22 M250 130 V142 H238 M22 142 H10 V130" fill="none" stroke="var(--c-pen)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" /></svg> : null}
            <h3>{field}</h3><p>{line(what)} <small>({study})</small></p>
          </li>
        );
      })}
    </ul>
  );
}
