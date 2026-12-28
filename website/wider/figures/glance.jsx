/**
 * glance.jsx — the four short answers to one of the eight questions, each with the one thing in it that can be seen (travelling/Page.jsx, Units). They stand
 * at the foot of the cards, in a row: with the names above them that is the whole comparison. 120 by 46, drawn after the words of the card and nothing else.
 */
import React from 'react';
import { real } from '../../travelling/film/palette.js';
import { Child, Recorded } from './child';
import { Head, Person } from './people';

const L = '#8b9ac2'; const BLUE = '#5f76e6'; const TEAL = '#1f9298';
const line = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' };
const Heads = ({ of, x = 15, y = 25, gap = 23 }) => of.map((as, n) => (as ? <Head key={n} x={x + n * gap} y={y} k={0.46} as={as} look={((n * 7) % 5) / 3 - 0.7} /> : <path key={n} d={`M${x + n * gap} 12 V38`} stroke={L} strokeWidth="2" strokeLinecap="round" />));
const Cam = ({ x, y = 25 }) => <g transform={`translate(${x} ${y})`}><rect x="-14" y="-10" width="28" height="20" rx="5" fill="#dbe4f6" stroke={L} strokeWidth="1.7" /><circle r="5.5" fill="#6c7aa8" /></g>;
const Glasses = ({ x, y = 25 }) => <g transform={`translate(${x} ${y})`} {...line} stroke="#6c7aa8" strokeWidth="2"><circle cx="-9" r="7" /><circle cx="9" r="7" /><path d="M-2 -1 h4" /></g>;
const Monitor = ({ x, y = 25 }) => <g transform={`translate(${x} ${y})`}><rect x="-17" y="-12" width="34" height="24" rx="4" fill="#26325c" /><path d="M-12 3 h6 l3 -9 l5 14 l3 -5 h7" {...line} stroke="#9fdde3" strokeWidth="2" /></g>;
const Ask = ({ x, y = 25, says = '?' }) => (
  <g transform={`translate(${x} ${y})`}><path d="M-9 -13 h18 q5 0 5 5 v9 q0 5 -5 5 h-9 l-6 6 v-6 h-3 q-5 0 -5 -5 v-9 q0 -5 5 -5 z" fill="#fff" stroke={says === '?' ? BLUE : says === 'yes' ? TEAL : L} strokeWidth="1.8" />
    {says === '?' ? <><path d="M-3 -6 q0.5 -3 3.5 -3 q3 0 3 2.6 q0 1.7 -3 3" {...line} stroke="#1c1c6e" strokeWidth="1.9" /><circle cx="0.4" cy="1.8" r="1.2" fill="#1c1c6e" /></> : says === 'yes' ? <path d="M-5 -3 l4 4 l7 -8" {...line} stroke={TEAL} strokeWidth="2.4" /> : <path d="M-7 -6 h14 M-7 -1 h9" {...line} stroke={L} strokeWidth="2.2" />}
  </g>
);
const On = ({ x, y = 25 }) => <path d={`M${x - 7} ${y} h13 m-5 -5 l5 5 l-5 5`} {...line} stroke={BLUE} strokeWidth="2.4" />;
const Paper = ({ x, y = 25, tick }) => <g transform={`translate(${x} ${y})`}><rect x="-12" y="-16" width="24" height="32" rx="3" fill="#fff" stroke={L} strokeWidth="1.7" /><path d="M-7 -9 h14 M-7 -3 h14" {...line} stroke="#b9c8e4" strokeWidth="2.4" />{tick ? <path d="M-6 7 l4 4 l8 -8" {...line} stroke={TEAL} strokeWidth="2.4" /> : <rect x="-7" y="3" width="8" height="8" rx="2" fill="none" stroke={L} strokeWidth="1.5" />}</g>;
const Lock = ({ x, y = 25 }) => <g transform={`translate(${x} ${y})`}><path d="M-6 -2 v-5 a6 6 0 0 1 12 0 v5" {...line} stroke="#1c1c6e" strokeWidth="2.2" /><rect x="-9" y="-3" width="18" height="14" rx="3" fill="#1c1c6e" /></g>;
const Laptop = ({ x, y = 25 }) => <g transform={`translate(${x} ${y})`}><rect x="-17" y="-14" width="34" height="23" rx="3" fill="#dbe4f6" stroke={L} strokeWidth="1.7" /><path d="M-23 13 h46" {...line} stroke={L} strokeWidth="3.4" /></g>;
/** How long: one scale for the four, seven years is the whole of it. */
const Kept = ({ share }) => <><rect x="2" y="19" width="116" height="12" rx="4" fill="#e8edf8" />{share ? <rect x="2" y="19" width={Math.max(3, 116 * share)} height="12" rx="3" fill={BLUE} /> : null}</>;
const Screen = ({ x, y = 23, children, off }) => <g transform={`translate(${x} ${y})`}><rect x="-26" y="-17" width="52" height="34" rx="5" fill="#fff" stroke={L} strokeWidth="1.7" strokeDasharray={off ? '3 4' : undefined} />{children}</g>;
/** The same with a recording on it, in its colours (travelling/film/FOOTAGE.md); `play`: it can be played. */
const Film = ({ x, y = 25, who = false, play }) => <g transform={`translate(${x} ${y})`}><svg x="-26" y="-17" width="52" height="34" viewBox="-68 -44 136 88"><Recorded who={who} /></svg><rect x="-26" y="-17" width="52" height="34" rx="5" fill="none" stroke={L} strokeWidth="1.7" />{play ? <><circle r="10" fill="#fff" opacity="0.92" /><path d="M-3 -5.4 L6 0 L-3 5.4 Z" fill={BLUE} /></> : null}</g>;

export const GLANCES = {
  'what-is-recorded': [
    <><Film x={28} who /><path d="M62 25 h10 M67 20 v10" {...line} stroke={BLUE} strokeWidth="2.4" /><Monitor x={97} /></>,
    <><Cam x={16} /><Cam x={49} /><Glasses x={86} /></>,
    <><Film x={28} /><Monitor x={78} /></>,
    <><Cam x={16} /><Monitor x={56} /></>,
  ],
  'the-first-look': [
    <><Heads of={['doctor', 'nurse', 'guide']} gap={20} /><On x={76} /><Screen x={114} y={24} off /></>,
    null,
    <><Head x={16} y={25} k={0.46} as="nurse" look={0.7} /><Laptop x={54} /></>,
    <><Heads of={['doctor', 'guide']} gap={26} /></>,
  ],
  'the-room': [
    <Heads of={['doctor', 'nurse', 'nurse', 'doctor', 'nurse']} />,
    <Heads of={['doctor', 'nurse', 'other', 'guide']} />,
    <><Person x={17} y={43} k={0.5} as="doctor" look={0.8} hands={[[-22.4, -18.7], [24, -34]]} /><Heads x={51} y={27} gap={21} of={['nurse', 'other', 'doctor', 'nurse']} /></>,
    <Heads of={['doctor', 'doctor', null, 'nurse', 'nurse']} />,
  ],
  'the-staffs-say': [
    <><Ask x={17} /><On x={42} /><Ask x={65} /><On x={90} /><Ask x={112} /></>,
    <><Ask x={17} /><Ask x={53} says="yes" /></>,
    <Ask x={17} says="told" />,
    <><Ask x={17} /><On x={43} /><Paper x={70} tick /></>,
  ],
  'the-familys-say': [
    <><Screen x={29}><rect x="-25" y="-16" width="50" height="32" rx="4" fill={real('wall')} /><g transform="translate(0 4)"><Head x={-9} y={0} k={0.32} as="parent" film /><Head x={9} y={0} k={0.32} as="partner" film /></g></Screen><On x={68} /><Ask x={94} /></>,
    <Paper x={16} />,
    <><path d="M6 42 V8 H34 V42 M2 42 H40" {...line} stroke={L} strokeWidth="2" /><circle cx="28" cy="26" r="1.8" fill={L} /><On x={54} /><Paper x={82} tick /></>,
    <><Paper x={16} tick /></>,
  ],
  'kept-for': [
    <><Film x={29} who play /><On x={66} /><Screen x={103} off /></>,
    <><Laptop x={26} /><Lock x={72} /></>,
    <Kept share={45 / (7 * 365.25)} />,
    <Kept share={1} />,
  ],
  'the-family-sees-it': [
    <><Heads of={['parent', 'partner']} gap={18} /><On x={53} /><Film x={92} y={24} /></>,
    <><Heads of={['parent', 'partner', 'nurse']} gap={18} /><Film x={93} y={24} /></>,
    <><Heads of={['parent', 'partner']} gap={21} /><Screen x={92} y={24} off /></>,
    <><Heads of={['parent', 'partner']} gap={21} /><Screen x={92} y={24} off /></>,
  ],
  'what-changed': [
    <><rect x="3" y="18" width="32" height="22" rx="4" fill="#74bcc6" stroke={TEAL} strokeWidth="1.7" /><path d="M12 18 v-8 a3 3 0 0 1 6 0 v-2 a3 3 0 0 1 6 0 v10" fill="#fff" stroke={L} strokeWidth="1.5" /><Ask x={59} says="told" /><path d="M94 12 v24 M106 12 v24" {...line} stroke={BLUE} strokeWidth="6" /></>,
    <><Paper x={16} tick /><Paper x={48} tick /><Paper x={80} tick /></>,
    <><Head x={16} y={28} k={0.46} as="doctor" look={0.7} /><Ask x={46} y={18} says="told" /><Ask x={82} y={26} says="told" /><Head x={114} y={28} k={0.46} as="nurse" look={-0.7} /></>,
    <><Film x={29} who play /><Heads x={73} of={['doctor', 'nurse']} /></>,
  ],
};
export function Glance({ part }) {
  const it = GLANCES[part.slug]?.[part.u];
  return it ? <svg viewBox="0 0 120 46" aria-hidden="true">{it}</svg> : <span />;
}

/** The sheets, part by part: 84 by 46. */
export const MARKS = {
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
    <><circle cx="60" cy="24" r="17" fill="#fff" stroke={L} strokeWidth="2" /><path d="M60 24 V7 A17 17 0 0 0 45.3 15.5 Z" fill="#8fd3d8" /><path d="M60 24 V10" {...line} stroke={TEAL} strokeWidth="2.6" /></>,
  ],
  'first-look': [
    <><Film x={52} y={23} who play /></>,
    <><Screen x={50} off><Head x={34} y={2} k={0.42} as="nurse" look={-0.7} /></Screen></>,
    <><Head x={24} y={27} k={0.5} as="doctor" look={0.7} /><Ask x={58} y={20} /></>,
    <><Ask x={26} /><Ask x={62} says="yes" /></>,
  ],
};
export const Mark = ({ part }) => <svg viewBox="0 0 84 46" aria-hidden="true">{MARKS[part.sheet]?.[part.n]}</svg>;

const Icon = ({ children }) => <svg viewBox="0 0 90 64" aria-hidden="true">{children}</svg>;
const FIELDS = {
  'Trauma: the pace': <Icon><circle cx="45" cy="36" r="22" fill="#fff" stroke={L} strokeWidth="2.2" /><path d="M39 8 h12 M45 8 v6 M62 17 l4 4" {...line} stroke={L} strokeWidth="3" /><path d="M45 36 V20 A16 16 0 0 1 59 44 Z" fill="#c6cffa" /><path d="M45 36 V21" {...line} stroke={BLUE} strokeWidth="3" /></Icon>,
  'Trauma: leadership': <Icon><Person x={45} y={62} k={0.7} as="guide" hands={[[-22.4, -18.7], [26, -36]]} /><Person x={17} y={62} k={0.5} as="doctor" look={0.8} hands={[]} /><Person x={74} y={62} k={0.5} as="nurse" look={-0.8} hands={[]} /></Icon>,
  'Intensive care': <Icon>{[[10, 8], [50, 8], [10, 38], [50, 38]].map(([x, y]) => <g key={`${x}${y}`}><rect x={x} y={y} width="30" height="18" rx="4" fill="#fff" stroke={L} strokeWidth="1.8" /><rect x={x + 3} y={y + 4} width="7" height="10" rx="2" fill="#c3cfe8" /></g>)}<path d="M4 32 H86" {...line} stroke={BLUE} strokeWidth="2.2" strokeDasharray="1 6" /></Icon>,
  'Caesarean section': <Icon><Person x={45} y={64} k={0.8} as="partner" hands={[]} /><Child x={46} y={49} k={0.6} /><circle cx="58" cy="54" r="5" fill="#fbfcff" stroke={L} strokeWidth="1.8" /></Icon>,
  Endoscopy: <Icon><rect x="24" y="5" width="42" height="54" rx="5" fill="#fff" stroke={L} strokeWidth="2" />{[18, 32, 46].map((y) => <g key={y}><path d={`M31 ${y} l3 3 l6 -6`} {...line} stroke={TEAL} strokeWidth="2.4" /><path d={`M45 ${y} h14`} {...line} stroke="#b9c8e4" strokeWidth="3" /></g>)}</Icon>,
  'Emergency department': <Icon><path d="M4 38 H24 l6 -8 l8 24 l10 -42 l9 32 l5 -6 H86" {...line} stroke={BLUE} strokeWidth="3" /></Icon>,
};
/** Outside neonatal care: where it has been done, and for what. */
export function Fields({ part, line: say }) {
  return <ul>{part.rows.map(([field, what, study]) => <li key={field}>{FIELDS[field]}<div><h3>{field}</h3><p>{say(what)} <small>({study})</small></p></div></li>)}</ul>;
}

/** Rows with something small in front: what it is about, and what one does. */
const Rows = ({ part, say, pictures }) => (
  <div className="nfg-card"><dl>{part.rows.map(([what, does, more]) => <div key={what}><svg viewBox="0 0 84 46" aria-hidden="true">{pictures[what]}</svg><dt>{what}</dt><dd>{say(does)}</dd>{more ? <dd className="more">{say(more)}</dd> : null}</div>)}</dl></div>
);
const Clock = ({ x, y = 24 }) => <><circle cx={x} cy={y} r="16" fill="#fff" stroke={L} strokeWidth="2" /><path d={`M${x} ${y} v-10 M${x} ${y} h8`} {...line} stroke={BLUE} strokeWidth="2.6" /></>;
const DECIDE = {
  Assessment: <><Paper x={18} /><path d="M46 14 l20 20 M66 14 l-20 20" {...line} stroke={L} strokeWidth="3" /></>,
  Time: <><Clock x={20} /><Heads x={52} gap={20} of={['doctor', 'nurse']} /></>,
  'Patients and families': <><Heads x={14} gap={20} of={['parent', 'partner']} /><Ask x={64} /></>,
  Storage: <><Laptop x={25} /><Lock x={66} /></>,
  'An incident': <><Film x={29} who play /><Ask x={71} /></>,
  'Follow-up': <><Paper x={18} tick /><On x={42} /><Head x={66} y={25} k={0.46} as="nurse" /></>,
};
const RAN = {
  'People forgot to record': <><Cam x={18} /><Ask x={56} says="told" /></>,
  'It wasn’t clear what would happen to a recording': <><Cam x={18} /><On x={43} /><Ask x={66} /></>,
  'Some people were nervous about being recorded': <><Heads x={12} gap={19} of={['nurse', 'doctor', 'nurse']} /></>,
  'You couldn’t hear what was said': <g transform="translate(24 24)" {...line} stroke="#6c7aa8" strokeWidth="2.4"><rect x="-6" y="-18" width="12" height="20" rx="6" fill="#dbe4f6" /><path d="M-12 -4 a12 11 0 0 0 24 0 M0 8 v8" /><path d="M22 -12 q6 8 0 16 M30 -17 q10 13 0 26" stroke={BLUE} /></g>,
  'It’s a lot of work for one chair': <><Clock x={20} /><Heads x={50} gap={19} of={['doctor', 'nurse']} /></>,
  'Not everybody can come': <><Head x={16} y={25} k={0.46} as="doctor" look={0.7} /><Laptop x={54} /></>,
  'What comes out of it has to reach everybody': <><Paper x={18} /><On x={42} /><Heads x={62} gap={16} of={['nurse', 'doctor']} /></>,
};
export const Decide = ({ part, line: say }) => <Rows part={part} say={say} pictures={DECIDE} />;
export const RanInto = ({ part, line: say }) => <Rows part={part} say={say} pictures={RAN} />;
