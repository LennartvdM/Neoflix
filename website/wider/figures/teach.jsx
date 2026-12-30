/**
 * teach.jsx — where recordings are used for teaching (What else can you use it for?): six ways, each with a small scene over the table's own words. What is on a screen has the colours of the footage; the
 * rest is pale. How many people sit there says nothing: the numbers are in the words.
 */
import React from 'react';
import { edge, real } from './filmed.js';
import { Child, Recorded } from './child';
import { Head, Person, TONES } from './people';

const LINE = 'var(--c-pen)';
const Stroke = ({ d, w = 4, c = LINE }) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
/** A screen round (x, y), 152 by 88 times `k`. */
const Screen = ({ x, y, k = 1, children }) => <g transform={`translate(${x} ${y}) scale(${k})`}><rect x="-76" y="-44" width="152" height="88" rx="10" fill="var(--c-wash)" stroke={LINE} strokeWidth={1.8 / k} />{children ? <g className="nfg-film">{children}</g> : <Recorded />}</g>;
/** Whoever sits there, from behind. */
const Row = ({ y, k, of }) => of.map(([as, x]) => <g key={x} transform={`translate(${x} ${y}) scale(${k})`}><path d="M-24 46 Q-22 21 0 21 Q22 21 24 46 Z" fill={TONES[as].body} stroke={TONES[as].line} strokeWidth="1.6" /><Head as={as} turned /></g>);
const Hand = ({ x, y, as, r = 7 }) => <circle cx={x} cy={y} r={r} fill="var(--c-wash-white)" stroke={TONES[as].line} strokeWidth="1.6" />;

const Course = () => (
  <>
    <Screen x={130} y={42} k={0.8} />
    <Row y={98} k={0.36} of={[['nurse', 40], ['doctor', 66], ['other', 92], ['doctor', 118], ['nurse', 144], ['doctor', 170], ['nurse', 196], ['doctor', 222]]} />
    <Row y={116} k={0.48} of={[['doctor', 28], ['nurse', 62], ['doctor', 96], ['doctor', 130], ['other', 164], ['nurse', 198], ['doctor', 232]]} />
    <Row y={141} k={0.64} of={[['doctor', 20], ['doctor', 64], ['nurse', 108], ['doctor', 152], ['nurse', 196], ['doctor', 240]]} />
  </>
);
const Apart = () => (
  <>
    <Screen x={64} y={44} k={0.6} /><Screen x={196} y={44} k={0.6} />
    <Row y={110} k={0.72} of={[['doctor', 28], ['doctor', 64], ['doctor', 100]]} /><Row y={110} k={0.72} of={[['nurse', 160], ['nurse', 196], ['nurse', 232]]} />
    <rect x="126" y="8" width="8" height="142" rx="3" fill="var(--c-rule)" stroke={LINE} strokeWidth="1.4" />
  </>
);
/** The one on the screen is the one who sits there. */
const Coach = () => (
  <>
    <Screen x={130} y={50} k={0.98}>
      <rect x="-75" y="-43" width="150" height="86" rx="9" fill={real('wall')} /><path d="M-75 22 H75 V34 Q75 43 66 43 H-66 Q-75 43 -75 34 Z" fill={real('floorLit')} />
      <g transform="translate(26 28)"><rect x="-30" y="-14" width="60" height="9" rx="4.5" fill={real('sheet')} stroke={edge('sheet')} strokeWidth="1.2" /><Stroke d="M-22 -4 V8 M22 -4 V8" w={3} c={edge('steel')} /><Child y={-22} k={0.7} film /></g>
      <Person x={-32} y={37} k={0.9} as="doctor" look={0.85} film hands={[[-22.4, -18.7], [27, -25]]} />
    </Screen>
    <Row y={124} k={1} of={[['doctor', 92], ['guide', 168]]} />
    <Stroke d="M190 142 Q206 118 196 92" w={8} c={TONES.guide.body} /><Hand x={195} y={86} as="guide" />
  </>
);
/** What one hears, "lift", as a hand does it: from where to where. */
const Blade = ({ pale }) => (
  <g opacity={pale ? 0.32 : 1}>
    <Stroke d="M0 -26 V12" w={15} c={edge('steel')} /><Stroke d="M0 -26 V12" w={12} c={real('steel')} /><Stroke d="M0 18 Q4 38 40 34" w={9} c={edge('steel')} /><Stroke d="M0 18 Q4 38 40 34" w={6} c="var(--c-wash)" />
    <Stroke d="M-90 -22 L-22 -8" w={25} c={edge('doctor')} /><Stroke d="M-90 -22 L-22 -8" w={22} c={real('doctor')} /><ellipse cx="-5" cy="-8" rx="17" ry="14" fill={real('gloves')} stroke={edge('gloves')} strokeWidth="1.5" /><Stroke d="M3 -15 H9 M4 -8 H11 M3 -1 H9" w={6.4} c={edge('gloves')} /><Stroke d="M3 -15 H9 M4 -8 H11 M3 -1 H9" w={4} c={real('gloves')} />
  </g>
);
const Skill = () => (
  <>
    <clipPath id="nfg-teach-a"><rect x="-75" y="-43" width="150" height="86" rx="7" /></clipPath>
    <Screen x={130} y={76} k={1.4}><g clipPath="url(#nfg-teach-a)"><rect x="-75" y="-43" width="150" height="86" fill={real('wall')} /><g transform="translate(-14 14)"><Blade pale /></g><g transform="translate(6 -4)"><Blade /></g></g></Screen>
  </>
);
const Self = () => (
  <>
    <Stroke d="M218 70 L200 146 M218 70 L236 146 M218 70 V138" /><rect x="186" y="34" width="58" height="42" rx="9" fill="var(--c-wash-cool)" stroke={LINE} strokeWidth="1.8" /><circle cx="196" cy="55" r="12" fill="var(--c-pen-dark)" />
    <Stroke d="M94 112 V146 M160 112 V146" w={5} /><rect x="82" y="100" width="92" height="13" rx="6.5" fill="#fff" stroke={LINE} strokeWidth="1.8" /><Child x={130} y={87} k={1.06} />
    <Person x={38} y={147} k={1.3} as="doctor" look={0.8} hands={[[-22.4, -18.7], [27, -33]]} />
  </>
);
/** The new one stands in the middle, and nobody has touched it yet. */
const New = () => (
  <>
    <Stroke d="M130 104 V140 M108 146 L130 136 L152 146" w={5} /><rect x="98" y="18" width="64" height="88" rx="10" fill="var(--c-wash-cool)" stroke={LINE} strokeWidth="1.8" /><rect x="106" y="26" width="48" height="38" rx="4" fill="var(--c-screen)" /><Stroke d="M111 47 h7 l4 -9 l6 15 l4 -6 h15" w={2.2} c="var(--c-nurse-light)" /><Stroke d="M111 57 q5 -6 9 0 t9 0 t9 0 t9 0" w={2} c="var(--c-doctor-light)" />
    {[112, 130, 148].map((x) => <circle key={x} cx={x} cy="82" r="6" fill="#fff" stroke={LINE} strokeWidth="1.6" />)}
    <Stroke d="M162 72 Q180 74 178 96 T190 128" w={3.4} c="var(--c-nurse-glove)" />
    <Person x={48} y={147} k={1.26} as="nurse" look={0.7} hands={[[-22.4, -18.7], [13, -25]]} /><Person x={216} y={147} k={1.26} as="doctor" look={-0.6} hands={[]} />
    <g transform="translate(206 116) rotate(-4)"><path d="M0 -14 Q-11 -20 -23 -15 V13 Q-11 8 0 14 Q11 8 23 13 V-15 Q11 -20 0 -14 Z M0 -14 V14" fill="#fff" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" /><Stroke d="M-17 -8 q6 -2 11 1 M-17 0 q6 -2 11 1 M6 -7 q6 -3 11 -1 M6 1 q6 -3 11 -1" w={1.8} c="var(--c-pen-soft)" /></g><Hand x={183} y={120} as="doctor" /><Hand x={229} y={117} as="doctor" />
  </>
);
const TEACH = { 'Highlights in a course': Course, 'Sessions for one group': Apart, 'One-to-one coaching': Coach, 'A film of one skill': Skill, 'Trainees who record themselves': Self, 'Something new on the unit': New };
export const Teach = ({ part, line }) => (
  <ul className="nfg-got-of nfg-teach-of">
    {part.rows.map(([what, how, where]) => { const It = TEACH[what]; return <li key={what}>{It ? <svg viewBox="0 0 260 152" aria-hidden="true"><It /></svg> : null}<h3>{what}</h3><p>{line(how)} <small>({where})</small></p></li>; })}
  </ul>
);
