/**
 * twice.jsx — tables with something to look at in them, and every word as it was. *When once wasn't enough* (What changed because of it?): four points that came back, each with what was done first, what was done
 * next, and how it was after that. *Cutting and blurring* (Who sees it first?): what each of the six is, at the head of its row. A real table, so that somebody who only hears it gets rows and columns.
 */
import React from 'react';
import { Child } from './child';
import { Head } from './people';
import { LINE, Screen, Stroke } from './ranin';

const [BLUE, TEAL, PALE] = ['var(--c-doctor)', 'var(--c-nurse)', 'var(--c-pen-soft)'];
const Pic = ({ children }) => <svg viewBox="0 0 120 76" aria-hidden="true">{children}</svg>;
const Paper = ({ x, y, w = 34, h = 44, lines = 4, children }) => <g transform={`translate(${x} ${y})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx="3.5" fill="#fff" stroke={LINE} strokeWidth="1.7" />{Array.from({ length: lines }, (_, k) => <Stroke key={k} d={`M${-w / 2 + 6} ${-h / 2 + 9 + k * 8} h${(w - 12) * (k % 3 === 2 ? 0.6 : 1)}`} w={2.6} c={PALE} />)}{children}</g>;
const Tip = ({ x, y, children }) => <g transform={`translate(${x} ${y})`}><path d="M-15 -12 h30 q5 0 5 5 v12 q0 5 -5 5 h-18 l-7 7 v-7 h-5 q-5 0 -5 -5 v-12 q0 -5 5 -5 z" fill="#fff" stroke={BLUE} strokeWidth="1.8" strokeLinejoin="round" />{children || <Stroke d="M-10 -4 h20 M-10 3 h12" w={2.8} c="var(--c-doctor-light)" />}</g>;
const Tick = ({ x, y }) => <g transform={`translate(${x} ${y})`}><circle r="9.5" fill={TEAL} /><Stroke d="M-4.4 0.2 l3.2 3.2 l6 -7" w={2.6} c="#fff" /></g>;
const Glove = ({ x, y, k = 1 }) => <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M-6 9 V-2 q-5 -4 -4 -7 q2 -2 5 2 V-11 q0 -2.4 2 -2.4 q2 0 2 2.4 v-2 q0 -2.4 2 -2.4 q2 0 2 2.4 v2 q0 -2 1.8 -2 q1.9 0 1.9 2.2 V0 q0 3 -1.7 5 v4 z" fill="var(--c-nurse-cap)" stroke={TEAL} strokeWidth="1.6" strokeLinejoin="round" /></g>;
const Sink = ({ x }) => <g transform={`translate(${x} 0)`}><path d="M-19 40 H19 L13 53 H-13 Z" fill="#fff" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" /><Stroke d="M0 53 V68 M-9 40 V27 q0 -6 6 -6 q6 0 6 6 v3" w={3.6} /><path d="M3 34 q-3 4 0 5.4 q3 -1.4 0 -5.4" fill="var(--c-doctor-cap)" /></g>;
const Table = ({ x, w = 46 }) => <><rect x={x - w / 2} y="42" width={w} height="7" rx="3.5" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.7" /><Stroke d={`M${x - w / 2 + 7} 50 V68 M${x + w / 2 - 7} 50 V68`} w={3.6} /></>;
/** A lamp on a stick, and the bag it has to go into: `w`, `h` how large that is. */
const Lamp = ({ x, y = 34 }) => <g transform={`translate(${x} ${y})`}><rect x="-3.5" y="2" width="7" height="27" rx="3.5" fill="var(--c-colleague-cap)" stroke={LINE} strokeWidth="1.6" /><path d="M-13 3 q0 -15 13 -15 q13 0 13 15 z" fill="var(--c-wash-light)" stroke={BLUE} strokeWidth="1.8" strokeLinejoin="round" /></g>;
const Bag = ({ x, y, w, h }) => <rect x={x - w / 2} y={y} width={w} height={h} rx="5" fill="var(--c-nurse-cap)" fillOpacity="0.32" stroke={TEAL} strokeWidth="1.8" />;
const Foot = ({ x, y = 40, loose }) => <g transform={`translate(${x} ${y})`}><path d="M-30 -9 H-2 q14 -1 15 -15 q0 -5 5 -5 q6 0 6 8 V6 q0 8 -9 8 H-30 Z" fill="#fff" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" />{[[14.4, -26.5, 3.5], [20.4, -25, 2.8], [24.4, -21.4, 2.4], [26.4, -17, 2.1], [27, -12.8, 1.9]].map(([a, b, r]) => <circle key={a} cx={a} cy={b} r={r} fill="#fff" stroke={LINE} strokeWidth="1.5" />)}{loose ? <g transform="translate(10 25) rotate(24)"><rect x="-10" y="-5" width="20" height="10" rx="3" fill="var(--c-doctor-wash)" stroke={BLUE} strokeWidth="1.7" /></g> : <rect x="2" y="-11" width="12" height="27" rx="3.5" fill="var(--c-doctor-wash)" stroke={BLUE} strokeWidth="1.7" />}<Stroke d={loose ? 'M0 21 q-14 6 -26 2' : 'M8 16 q-8 14 -34 10'} w={2} c={BLUE} /></g>;
const Heads = ({ of, y = 60, x = 60, gap = 25, turned }) => of.map((as, n) => <Head key={n} x={x + (n - (of.length - 1) / 2) * gap} y={y} k={0.52} as={as} look={turned ? 0 : (n - (of.length - 1) / 2) * -0.5} turned={turned} />);

const TWICE = [
  [
    <><Paper x={38} y={38}><rect x="-12" y="-14" width="24" height="7" rx="2" fill="var(--c-doctor-pale)" /></Paper><Tip x={86} y={28} /></>,
    <><g transform="translate(60 38) rotate(-3)"><rect x="-34" y="-26" width="68" height="52" rx="3.5" fill="#fff" stroke={LINE} strokeWidth="1.8" /><rect x="-28" y="-20" width="56" height="9" rx="2" fill="var(--c-doctor-light)" /><Stroke d="M4 -3 h23 M4 5 h23 M4 13 h15" w={2.6} c={PALE} /><rect x="-28" y="-6" width="26" height="25" rx="2.5" fill="var(--c-wash-light)" stroke={PALE} strokeWidth="1.4" /><Glove x={-15} y={10} k={0.78} /></g></>,
    <><Sink x={28} /><Table x={86} /><Glove x={79} y={33} /><Glove x={95} y={33} /><Tick x={109} y={13} /></>,
  ],
  [
    <><Lamp x={36} y={26} /><Bag x={36} y={36} w={20} h={32} /><Tip x={88} y={26} /></>,
    <><Bag x={32} y={8} w={42} h={60} /><Screen x={89} y={38} k={0.36}><g><rect x="-75" y="-43" width="150" height="86" rx="9" fill="var(--c-wash-light)" /><g transform="translate(0 -6) scale(1.7)"><Lamp x={0} y={-4} /></g></g></Screen></>,
    <><Lamp x={54} y={28} /><Bag x={54} y={7} w={44} h={62} /><Tick x={94} y={16} /></>,
  ],
  [
    <><Foot x={42} y={36} loose /><Tip x={94} y={24} /></>,
    <><rect x="26" y="4" width="68" height="38" rx="4" fill="#fff" stroke={LINE} strokeWidth="1.8" /><g transform="translate(38 9) scale(0.62)"><Foot x={36} y={25} /></g><Heads of={['nurse', 'doctor', 'nurse']} y={60} turned /></>,
    <><Foot x={50} y={38} /><Tick x={98} y={16} /></>,
  ],
  [
    <><rect x="18" y="4" width="84" height="48" rx="6" fill="#fff" stroke={LINE} strokeWidth="1.8" /><Head x={40} y={36} k={0.46} as="doctor" look={0.7} /><Head x={80} y={36} k={0.46} as="nurse" look={-0.7} /><Stroke d="M32 14 h16 M32 20 h10" w={2.6} c="var(--c-doctor-light)" /><Stroke d="M75 17 l3.4 3.4 l7 -8" w={3} c={TEAL} /><Stroke d="M44 62 h32" w={4.4} c="var(--c-pen-pale)" /></>,
    <><Paper x={36} y={38} lines={0} w={38} h={54}>{[-17, -5, 7, 19].map((y, k) => <g key={y}><rect x="-13" y={y - 3.6} width="7.4" height="7.4" rx="2" fill="#fff" stroke={k < 2 ? TEAL : LINE} strokeWidth="1.6" />{k < 2 ? <Stroke d={`M-11.4 ${y} l1.8 1.8 l3.4 -4`} w={1.8} c={TEAL} /> : null}<Stroke d={`M-1 ${y} h13`} w={2.6} c={PALE} /></g>)}</Paper><circle cx="86" cy="38" r="20" fill="#fff" stroke={LINE} strokeWidth="1.9" /><Stroke d="M81 30 V46 M91 30 V46" w={4.6} c={BLUE} /></>,
    <><Child x={62} y={52} k={0.62} /><Heads of={['nurse', 'doctor', 'nurse']} y={24} gap={30} x={56} /><Tick x={108} y={48} /><Stroke d="M36 66 H88" w={5} c="var(--c-pen-pale)" /></>,
  ],
];
/** All 120 points, a dot each: the 25 that came back after something had been done about them, and in the darkest the four that stand below, since those are the ones the paper describes. */
const Back = () => (
  <div className="nfg-back">
    <svg viewBox="0 0 300 40" aria-hidden="true">{Array.from({ length: 120 }, (_, n) => <circle key={n} cx={5 + (n % 30) * 10} cy={5 + Math.floor(n / 30) * 10} r={n < 25 ? 3.9 : 3.2} className={n < 4 ? 'these' : n < 25 ? 'back' : undefined} />)}</svg>
    <p><b>25 of the 120 points</b> came back. These are four of them.</p>
  </div>
);
export const Twice = ({ part, line }) => (
  <div className="nfg-card nfg-in-cells">
    <Back />
    <table>
      <thead><tr>{part.heads.map((h, n) => (h ? <th key={h} scope="col">{h}</th> : <td key={n} />))}</tr></thead>
      <tbody>{part.rows.map(([name, ...cells], r) => <tr key={name}><th scope="row">{name}</th>{cells.map((cell, n) => <td key={part.heads[n + 1]} data-head={part.heads[n + 1]}><Pic>{TWICE[r]?.[n]}</Pic><span>{line(cell)}</span></td>)}</tr>)}</tbody>
    </table>
  </div>
);

const Strip = ({ from = 0, to = 5, children }) => <><rect x="8" y="22" width="104" height="32" rx="5" fill="var(--c-wash-light)" stroke={LINE} strokeWidth="1.7" />{[0, 1, 2, 3, 4].map((n) => <rect key={n} x={12 + n * 19.6} y="27" width="17.6" height="22" rx="2.5" fill={n >= from && n < to ? 'var(--c-doctor-light)' : 'var(--c-none)'} />)}{children}</>;
/** What each row is about, by its name. */
const EDITS = {
  'Showing only a part': <Strip from={1} to={4}><path d="M28 14 h12 l-6 8 z M81 14 h12 l-6 8 z" fill={BLUE} /></Strip>,
  'Cutting something off': <><Strip from={0} to={4} /><Stroke d="M90 12 V64" w={2.4} c={BLUE} strokeDasharray="1 6" /><g transform="translate(90 12)" fill="none" stroke={BLUE} strokeWidth="2.2"><circle cx="-6" cy="-4" r="4" /><circle cx="6" cy="-4" r="4" /><path d="M-3.4 -1 L5 13 M3.4 -1 L-5 13" strokeLinecap="round" /></g></>,
  'A few words in the picture': <><g transform="translate(60 38)"><Screen x={0} y={0} k={0.64} /></g><rect x="19" y="52" width="46" height="11" rx="3" fill="#fff" stroke={BLUE} strokeWidth="1.5" /><Stroke d="M25 57.5 h22 M53 57.5 h6" w={2.8} c={BLUE} /></>,
  'Blurring a face': <><Head x={60} y={38} k={1.12} as="doctor" look={0.3} />{Array.from({ length: 12 }, (_, n) => <rect key={n} x={42 + (n % 4) * 8.6} y={30 + Math.floor(n / 4) * 8} width="8.8" height="8.2" fill={['var(--c-wash-deep)', 'var(--c-doctor-skin)', 'var(--c-pen-pale)', 'var(--c-wash)', 'var(--c-rule)'][(n * 7 + Math.floor(n / 4)) % 5]} />)}</>,
  'What else gives somebody away': <><rect x="12" y="24" width="50" height="28" rx="5" fill="#fff" stroke={LINE} strokeWidth="1.7" /><path d="M31 24 v-6 h12 v6" fill="none" stroke={LINE} strokeWidth="1.7" /><rect x="18" y="33" width="38" height="10" rx="2" fill="var(--c-screen)" /><Stroke d="M76 32 V44 M84 24 V52 M92 30 V46 M100 26 V50 M108 34 V42" w={4} c="var(--c-doctor-cap)" /></>,
  'Where you do it': <><path d="M10 68 V22 h40 V68 Z" fill="#fff" stroke={LINE} strokeWidth="1.8" /><Stroke d="M30 28 V42 M23 35 H37" w={4} c={BLUE} /><path d="M24 68 V54 h12 V68" fill="var(--c-none)" stroke={LINE} strokeWidth="1.6" /><g transform="translate(86 42)"><rect x="-19" y="-15" width="38" height="25" rx="3.5" fill="var(--c-wash-deep)" stroke={LINE} strokeWidth="1.7" /><path d="M-4 -8 L6 -2.5 L-4 3 Z" fill={BLUE} /><Stroke d="M-25 14 h50" w={3.8} /></g><Stroke d="M5 69 H115" w={2.6} c={PALE} /></>,
};
export const Edits = ({ part, line }) => (
  <div className="nfg-card nfg-in-cells nfg-by-row">
    <table>
      <thead><tr>{part.heads.map((h, n) => (h ? <th key={h} scope="col">{h}</th> : <td key={n} />))}</tr></thead>
      <tbody>{part.rows.map(([name, ...cells]) => <tr key={name}><th scope="row">{EDITS[name] ? <Pic>{EDITS[name]}</Pic> : null}{name}</th>{cells.map((cell, n) => <td key={part.heads[n + 1]} data-head={part.heads[n + 1]}><span>{line(cell)}</span></td>)}</tr>)}</tbody>
    </table>
  </div>
);
