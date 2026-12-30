/**
 * moments.jsx — at the head of the five lists under *What there is to use* (/questions): who is doing what at that moment, so that one finds one's list before reading any of them. By the name of the list
 * (content/tools.js). 240 by 104, everybody on a floor at y = 98; they repeat the name above them, so they are hidden from a screen reader.
 */
import React from 'react';
import { Child, Recorded } from './child';
import { Head, Person, TONES } from './people';
import { Hand, LINE, Stroke } from './ranin';

const [BLUE, TEAL, PALE, FLOOR] = ['var(--c-doctor)', 'var(--c-nurse)', 'var(--c-pen-soft)', 98];
const Ground = ({ from = 14, to = 226 }) => <Stroke d={`M${from} ${FLOOR + 2} H${to}`} w={2.4} c="var(--c-rule)" />;
export const MOMENTS = {
  'Before you begin': (
    <><Ground /><Person x={56} y={FLOOR} k={1.06} as="doctor" look={0.8} hands={[[-22.4, -18.7]]} /><Person x={176} y={FLOOR} k={1.06} as="nurse" look={-0.8} />
      <g transform="translate(104 58) rotate(5)"><rect x="-19" y="-25" width="38" height="50" rx="4" fill="#fff" stroke={LINE} strokeWidth="1.8" /><Stroke d="M-11 -15 h22 M-11 -7 h22 M-11 1 h13" w={2.6} c={PALE} /><Stroke d="M-10 14 q5 -9 8 -1 q3 5 7 -2 q3 -4 6 1" w={2.2} c={BLUE} /></g><Hand x={86} y={70} as="doctor" /></>
  ),
  'To record': (
    <><Ground /><Person x={58} y={FLOOR - 16} k={1} as="nurse" look={0.7} /><path d="M46 76 V98 M124 76 V98" stroke={LINE} strokeWidth="4" strokeLinecap="round" /><rect x="34" y="68" width="102" height="10" rx="5" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.7" /><Child x={88} y={56} k={0.92} />
      <path d="M176 32 L138 26 V72 Z" fill="var(--c-nurse-cap)" opacity="0.22" /><Stroke d="M196 48 L182 98 M196 48 L210 98 M196 48 V92" w={3.8} /><rect x="176" y="18" width="42" height="30" rx="7" fill="var(--c-wash-deep)" stroke={LINE} strokeWidth="1.9" /><circle cx="188" cy="33" r="8.6" fill="var(--c-pen-dark)" /><circle cx="209" cy="26" r="2.8" fill={TEAL} /></>
  ),
  'For a session': (
    <><Ground from={40} to={200} /><g transform="translate(120 32) scale(0.72)"><rect x="-76" y="-43" width="152" height="86" rx="9" fill="var(--c-wash)" stroke={LINE} strokeWidth="2.4" /><g className="nfg-film"><Recorded /></g></g>
      {[['doctor', 62], ['nurse', 101], ['guide', 140], ['nurse', 179]].map(([as, x], n) => <g key={x}><path d={`M${x - 16} 100 q1 -15 16 -15 q15 0 16 15 z`} fill={TONES[as].body} stroke={TONES[as].line} strokeWidth="1.5" /><Head x={x} y={72 + (n % 2) * 2} k={0.66} as={as} turned /></g>)}</>
  ),
  Afterwards: (
    <><Ground /><Person x={62} y={FLOOR} k={1.06} as="nurse" look={0.7} hands={[[-22.4, -18.7]]} /><rect x="96" y="14" width="52" height="66" rx="5" fill="#fff" stroke={LINE} strokeWidth="1.8" />
      {[27, 41, 55, 69].map((y, n) => <g key={y}><rect x="103" y={y - 5} width="10" height="10" rx="2.6" fill="#fff" stroke={n < 3 ? TEAL : LINE} strokeWidth="1.6" />{n < 3 ? <Stroke d={`M105.4 ${y} l2.3 2.3 l4.2 -5`} w={2.1} c={TEAL} /> : null}<Stroke d={`M119 ${y} h${n % 2 ? 15 : 21}`} w={2.6} c={PALE} /></g>)}<Hand x={95} y={62} as="nurse" />
      <Stroke d="M205 52 a19 19 0 1 1 -7 -15 M199 25 v12 h-12" w={3.4} c={BLUE} /></>
  ),
  'To look something up': (
    <><Ground /><Person x={64} y={FLOOR} k={1.06} as="other" look={0.8} hands={[[-22.4, -18.7]]} />
      {[[122, 52, 'var(--c-doctor-pale)'], [141, 60, 'var(--c-nurse-pale)'], [160, 48, 'var(--c-wash-light)'], [179, 57, 'var(--c-doctor-pale)'], [198, 52, 'var(--c-none)']].map(([x, h, fill]) => <g key={x}><rect x={x} y={FLOOR - h} width="17" height={h} rx="2.6" fill={fill} stroke={LINE} strokeWidth="1.6" /><Stroke d={`M${x + 5.5} ${FLOOR - h + 11} h6`} w={2.4} c="var(--c-pen)" /></g>)}
      <Stroke d="M99 70 L112 58" w={5} /><circle cx="124" cy="46" r="16" fill="var(--c-wash-light)" fillOpacity="0.8" stroke={LINE} strokeWidth="4" /><Hand x={97} y={72} as="other" /></>
  ),
};
export const Moment = ({ part }) => <svg viewBox="0 0 240 104" aria-hidden="true">{MOMENTS[part.name]}</svg>;
