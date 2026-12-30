/**
 * glance.jsx — the small marks on a sheet to take along (travelling/Page.jsx, sheetMark), part by part: 84 by 46, after the words beside them. Small on purpose: a sheet is one sheet of paper.
 */
import React from 'react';
import { real } from './filmed.js';
import { Child, Recorded } from './child';
import { RECORDS } from './compare';
import { Head, Person } from './people';

const L = 'var(--c-pen)'; const BLUE = 'var(--c-doctor)'; const TEAL = 'var(--c-nurse)';
const line = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' };
const Heads = ({ of, x = 15, y = 25, gap = 23 }) => of.map((as, n) => (as ? <Head key={n} x={x + n * gap} y={y} k={0.46} as={as} look={((n * 7) % 5) / 3 - 0.7} /> : <path key={n} d={`M${x + n * gap} 12 V38`} stroke={L} strokeWidth="2" strokeLinecap="round" />));
const Cam = ({ x, y = 25 }) => <g transform={`translate(${x} ${y})`}><rect x="-14" y="-10" width="28" height="20" rx="5" fill="var(--c-wash-deep)" stroke={L} strokeWidth="1.7" /><circle r="5.5" fill="var(--c-senior)" /></g>;
const Ask = ({ x, y = 25, says = '?' }) => (
  <g transform={`translate(${x} ${y})`}><path d="M-9 -13 h18 q5 0 5 5 v9 q0 5 -5 5 h-9 l-6 6 v-6 h-3 q-5 0 -5 -5 v-9 q0 -5 5 -5 z" fill="#fff" stroke={says === '?' ? BLUE : says === 'yes' ? TEAL : L} strokeWidth="1.8" />
    {says === '?' ? <><path d="M-3 -6 q0.5 -3 3.5 -3 q3 0 3 2.6 q0 1.7 -3 3" {...line} stroke="var(--c-brand)" strokeWidth="1.9" /><circle cx="0.4" cy="1.8" r="1.2" fill="var(--c-brand)" /></> : says === 'yes' ? <path d="M-5 -3 l4 4 l7 -8" {...line} stroke={TEAL} strokeWidth="2.4" /> : <path d="M-7 -6 h14 M-7 -1 h9" {...line} stroke={L} strokeWidth="2.2" />}
  </g>
);
const On = ({ x, y = 25 }) => <path d={`M${x - 7} ${y} h13 m-5 -5 l5 5 l-5 5`} {...line} stroke={BLUE} strokeWidth="2.4" />;
const Paper = ({ x, y = 25, tick }) => <g transform={`translate(${x} ${y})`}><rect x="-12" y="-16" width="24" height="32" rx="3" fill="#fff" stroke={L} strokeWidth="1.7" /><path d="M-7 -9 h14 M-7 -3 h14" {...line} stroke="var(--c-pen-soft)" strokeWidth="2.4" />{tick ? <path d="M-6 7 l4 4 l8 -8" {...line} stroke={TEAL} strokeWidth="2.4" /> : <rect x="-7" y="3" width="8" height="8" rx="2" fill="none" stroke={L} strokeWidth="1.5" />}</g>;
const Lock = ({ x, y = 25 }) => <g transform={`translate(${x} ${y})`}><path d="M-6 -2 v-5 a6 6 0 0 1 12 0 v5" {...line} stroke="var(--c-brand)" strokeWidth="2.2" /><rect x="-9" y="-3" width="18" height="14" rx="3" fill="var(--c-brand)" /></g>;
const Laptop = ({ x, y = 25 }) => <g transform={`translate(${x} ${y})`}><rect x="-17" y="-14" width="34" height="23" rx="3" fill="var(--c-wash-deep)" stroke={L} strokeWidth="1.7" /><path d="M-23 13 h46" {...line} stroke={L} strokeWidth="3.4" /></g>;
const Screen = ({ x, y = 23, children, off }) => <g transform={`translate(${x} ${y})`}><rect x="-26" y="-17" width="52" height="34" rx="5" fill="#fff" stroke={L} strokeWidth="1.7" strokeDasharray={off ? '3 4' : undefined} />{children}</g>;
/** The same with a recording on it, in its colours (travelling/film/FOOTAGE.md); `play`: it can be played. */
const Film = ({ x, y = 25, who = false, play }) => <g transform={`translate(${x} ${y})`}><svg x="-26" y="-17" width="52" height="34" viewBox="-68 -44 136 88"><Recorded who={who} /></svg><rect x="-26" y="-17" width="52" height="34" rx="5" fill="none" stroke={L} strokeWidth="1.7" />{play ? <><circle r="10" fill="#fff" opacity="0.92" /><path d="M-3 -5.4 L6 0 L-3 5.4 Z" fill={BLUE} /></> : null}</g>;

const Letter = ({ x, y = 24, k = 1 }) => <g transform={`translate(${x} ${y}) scale(${k})`}><rect x="-21" y="-14" width="42" height="28" rx="4" fill="#fff" stroke={L} strokeWidth="1.8" /><path d="M-20 -11 L0 4 L20 -11" {...line} stroke={BLUE} strokeWidth="2.4" /></g>;
/** How each of the four does it (content/units.js): the same nine parts on every sheet, so the same marks, and two sheets side by side can be compared at a glance. A mark names the subject and not the
 * answer, since that differs: whether parents can see a recording is a question here, and what everybody has is a camera and sound. Only the first, what they record, is each unit's own (compare.jsx, `RECORDS`): on the page
 * the four sheets stand under each other with that part open, and four times the same mark said that they all do the same. */
const REST = [
  <><Cam x={20} /><g transform="translate(62 25)" {...line}><rect x="-5.5" y="-16" width="11" height="19" rx="5.5" fill="var(--c-nurse-wash)" stroke={TEAL} strokeWidth="1.8" /><path d="M-10 -4 v1 a10 10 0 0 0 20 0 v-1 M0 7 V14 M-6 14 H6" stroke={TEAL} strokeWidth="2.2" /></g></>,
  <><Heads of={['doctor', 'nurse']} x={13} y={27} gap={22} /><Ask x={67} y={20} /></>,
  <><Heads of={['parent', 'partner']} x={13} y={27} gap={22} /><Ask x={67} y={20} /></>,
  <><Film x={28} /><g transform="translate(29.5 28)"><circle cx="-1.5" cy="-3" r="11" fill="#fff" opacity="0.94" /><path d="M-4.5 -6 q0.5 -3 3.5 -3 q3 0 3 2.6 q0 1.7 -3 3" {...line} stroke="var(--c-brand)" strokeWidth="1.9" /><circle cx="-1.1" cy="1.8" r="1.2" fill="var(--c-brand)" /></g><Head x={69} y={27} k={0.46} as="partner" look={-0.7} /></>,
  <><Film x={42} y={18} who /><Heads x={20} y={38} of={['doctor', 'nurse', 'doctor']} gap={22} /></>,
  <><Laptop x={26} /><Lock x={68} /></>,
  <><Ask x={22} says="yes" /><Ask x={60} says="told" /></>,
  <Letter x={59} />,
];
/** The sheets, part by part: 84 by 46. */
export const MARKS = {
  // What you can tell the team, and what came out of a session (content/own-sheets.js).
  team: [
    <><Letter x={18} k={0.8} /><Heads of={['doctor', 'nurse']} x={50} y={27} gap={22} /></>,
    <><Head x={13} y={27} k={0.46} as="nurse" look={0.7} /><Ask x={41} y={20} says="told" /><Head x={70} y={27} k={0.46} as="doctor" look={-0.7} /></>,
    <><Heads of={['doctor', 'nurse']} x={13} y={27} gap={22} /><Ask x={67} y={20} /></>,
  ],
  points: [
    <><Film x={28} who /><Paper x={67} y={23} /></>,
    <><Paper x={20} tick /><path d="M74 25 a13 13 0 1 1 -5 -10 m0 -7 v8 h-8" {...line} stroke={BLUE} strokeWidth="2.4" /></>,
    <><path d="M16 23 C40 23 40 6 66 6 M16 23 C40 23 44 17.5 66 17.5 M16 23 C40 23 44 29 66 29 M16 23 C40 23 40 40.5 66 40.5" {...line} stroke="var(--c-pen-soft)" strokeWidth="2.4" /><circle cx="14" cy="23" r="6.5" fill={BLUE} />{[6, 17.5, 29, 40.5].map((y) => <circle key={y} cx="70" cy={y} r="4.4" fill="#fff" stroke={TEAL} strokeWidth="2" />)}</>,
  ],
  ...Object.fromEntries(Object.entries(RECORDS).map(([unit, mark]) => [unit, [mark, ...REST]])),
  // Nothing in these two but who is there: the words are for a bedside, and for signing.
  parents: [
    <><Head x={13} y={27} k={0.46} as="nurse" look={0.7} /><Ask x={41} y={20} says="told" /><Head x={70} y={27} k={0.46} as="partner" look={-0.7} /></>,
    <><Film x={29} y={23} /><Head x={70} y={26} k={0.46} as="partner" look={-0.7} /></>,
    <><Heads of={['parent', 'partner']} x={14} y={27} gap={22} /><Ask x={68} y={20} /></>,
  ],
  agreement: [
    <><Heads of={['doctor', 'nurse']} x={12} y={26} gap={22} /><Paper x={68} y={23} tick /></>,
    <><Paper x={54} y={23} /><path d="M64 39 l11 -13" {...line} stroke={BLUE} strokeWidth="4" /></>,
  ],
  overview: [
    <><Ask x={18} /><Cam x={62} /></>,
    <><Heads of={['doctor', 'guide']} gap={19} x={12} /><Laptop x={62} /></>,
    <><Film x={42} y={18} who /><Heads x={20} y={38} of={['doctor', 'nurse', 'doctor']} gap={22} /></>,
    <><Paper x={20} tick /><path d="M74 25 a13 13 0 1 1 -5 -10 m0 -7 v8 h-8" {...line} stroke={BLUE} strokeWidth="2.4" /></>,
  ],
  proposal: [
    <><Cam x={16} /><Heads x={46} gap={22} of={['doctor', 'nurse']} /></>,
    <><Ask x={18} /><On x={44} /><Heads x={70} of={['nurse']} /></>,
    <><circle cx="60" cy="24" r="17" fill="#fff" stroke={L} strokeWidth="2" /><path d="M60 24 V13 M60 24 h8" {...line} stroke={BLUE} strokeWidth="2.6" /></>,
    <><Paper x={60} /><path d="M70 40 l10 -12" {...line} stroke={BLUE} strokeWidth="4" /></>,
    <><Laptop x={26} /><Lock x={68} /></>,
  ],
  chair: [
    <><Heads of={['guide', 'doctor']} gap={19} x={12} /><Laptop x={62} /></>,
    <><Head x={24} y={27} k={0.5} as="guide" look={0.7} /><Ask x={58} y={20} says="told" /></>,
    <><Ask x={26} /><Ask x={62} y={20} says="told" /></>,
    <><circle cx="60" cy="24" r="17" fill="#fff" stroke={L} strokeWidth="2" /><path d="M60 24 V7 A17 17 0 0 0 45.3 15.5 Z" fill="var(--c-nurse-cap)" /><path d="M60 24 V10" {...line} stroke={TEAL} strokeWidth="2.6" /></>,
  ],
  'first-look': [
    <><Film x={52} y={23} who play /></>,
    <><Screen x={50} off><Head x={34} y={2} k={0.42} as="nurse" look={-0.7} /></Screen></>,
    <><Head x={24} y={27} k={0.5} as="doctor" look={0.7} /><Ask x={58} y={20} /></>,
    <><Ask x={26} /><Ask x={62} says="yes" /></>,
  ],
};
export const Mark = ({ part }) => <svg viewBox="0 0 84 46" aria-hidden="true">{MARKS[part.sheet]?.[part.n]}</svg>;
