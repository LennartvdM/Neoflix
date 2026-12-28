/**
 * aside.jsx — small scenes in what is left free beside a list: the characters doing what it says, or just not managing it. They say nothing that isn't
 * in the text, and have no caption. One scene is 220 wide and stands on its floor at y = 200.
 */
import React from 'react';
import { edge, real } from '../../travelling/film/palette.js';
import { Child, Recorded } from './child';
import { Head, Person, TONES } from './people';

export const LINE = '#8b9ac2';
export const FLOOR = 200;
export const Scene = ({ children, high = 212 }) => <svg viewBox={`0 ${212 - high} 220 ${high}`} aria-hidden="true">{children}</svg>;
export const Shade = ({ x, w = 34 }) => <ellipse cx={x} cy={FLOOR + 1} rx={w} ry="5" fill="#2a3a72" opacity="0.1" />;
export const Hand = ({ x, y, as, r = 7 }) => <circle cx={x} cy={y} r={r} fill="#fbfcff" stroke={TONES[as].line} strokeWidth="1.8" />;
/** A sheet of paper with lines on it, round (x, y). */
export const Sheet = ({ x, y, w = 34, h = 44, turn = 0, lines = 4 }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="3.5" fill="#fff" stroke={LINE} strokeWidth="1.6" />
    {Array.from({ length: lines }, (_, n) => <path key={n} d={`M${-w / 2 + 6} ${-h / 2 + 10 + n * 8} h${(w - 12) * (n % 3 === 2 ? 0.6 : 1)}`} stroke="#b9c8e4" strokeWidth="2.6" strokeLinecap="round" />)}
  </g>
);

/** Before anything is recorded: it is explained, and not for the first time. */
const Explain = () => (
  <Scene>
    <Shade x={52} /><Shade x={150} /><Shade x={190} w={24} />
    <Person x={52} y={FLOOR} k={1.25} as="nurse" look={0.9} hands={[[-22.4, -18.7]]} />
    <g className="nfg-a-up"><Sheet x={101} y={118} turn={6} /><Hand x={86} y={130} as="nurse" /></g>
    <Person x={188} y={FLOOR - 4} k={0.98} as="doctor" look={-0.8} />
    <Person x={150} y={FLOOR} k={1.1} as="guide" look={-0.9} hands={[[-22.4, -18.7], [22.4, -18.7]]} />
  </Scene>
);

/** A first recording: whoever sets the phone up is in the picture, and nothing else is. */
const Phone = () => (
  <Scene>
    <Shade x={66} /><Shade x={156} w={30} />
    <path d="M156 128 L138 198 M156 128 L174 198 M156 128 V190" stroke={LINE} strokeWidth="4" strokeLinecap="round" />
    <rect x="118" y="58" width="76" height="50" rx="8" fill="#5d698a" />
    <svg x="123" y="63" width="66" height="40" viewBox="0 0 66 40"><rect width="66" height="40" rx="3" fill="#e4ecfa" /><g className="nfg-a-near"><Head x={30} y={30} k={1.35} as="doctor" look={0.5} /></g></svg>
    <rect x="149" y="108" width="14" height="22" rx="4" fill={LINE} />
    <g className="nfg-a-lean"><Person x={66} y={FLOOR} k={1.4} as="doctor" look={0.95} hands={[[-22.4, -18.7]]} /><Hand x={112} y={96} as="doctor" r={8} /></g>
  </Scene>
);

/** A first session: seen from the last row. One of them has a question. */
const Row = () => (
  <Scene>
    <rect x="38" y="34" width="144" height="84" rx="9" fill="#fff" stroke={LINE} strokeWidth="1.8" />
    <Child x={108} y={79} k={1.4} />
    <Hand x={102} y={56} as="doctor" r={9} /><Hand x={138} y={58} as="doctor" r={9} /><Hand x={118} y={101} as="nurse" r={9} />
    <g className="nfg-a-up"><path d="M176 170 V130" stroke={TONES.nurse.body} strokeWidth="10" strokeLinecap="round" /><Hand x={176} y={124} as="nurse" r={8} /></g>
    {[['doctor', 34], ['nurse', 88], ['doctor', 142], ['nurse', 196]].map(([as, x], n) => <g key={x}><path d={`M${x - 23} 214 q2 -24 23 -24 q21 0 23 24 z`} fill={TONES[as].body} stroke={TONES[as].line} strokeWidth="1.8" /><Head x={x} y={170 - (n % 2) * 3} k={0.98} as={as} turned /></g>)}
  </Scene>
);

/** Afterwards: a form has to lie on something. */
const Form = () => (
  <Scene>
    <Shade x={72} /><Shade x={146} />
    <Person x={150} y={FLOOR} k={1.3} as="doctor" look={0.9} hands={[[22.4, -18.7]]} />
    <Sheet x={118} y={152} w={30} h={38} turn={-7} lines={3} />
    <Person x={66} y={FLOOR} k={1.3} as="nurse" look={0.95} hands={[[-22.4, -18.7]]} />
    <g className="nfg-a-write"><path d="M108 150 l14 -13" stroke="#5f76e6" strokeWidth="4" strokeLinecap="round" /><Hand x={105} y={153} as="nurse" /></g>
  </Scene>
);

/** Who would rather not say something in the group, for now. */
const Behind = () => (
  <Scene>
    <Shade x={128} w={42} />
    <g className="nfg-a-peek"><Person x={88} y={FLOOR} k={1.3} as="nurse" look={-0.7} hands={[]} /></g>
    <Person x={132} y={FLOOR} k={1.62} as="doctor" look={0.6} />
    <Hand x={104} y={166} as="nurse" />
  </Scene>
);

/** What had to be adjusted: the chair's chair goes round. */
const Chair = () => (
  <Scene>
    <Shade x={44} /><Shade x={178} /><Shade x={112} w={26} />
    <Person x={42} y={FLOOR} k={1.25} as="doctor" look={0.9} hands={[[-22.4, -18.7]]} />
    <Person x={180} y={FLOOR} k={1.25} as="nurse" look={-0.9} hands={[[22.4, -18.7]]} />
    <g className="nfg-a-pass">
      <path d="M96 198 V162 H128 V198 M96 162 V120 Q96 114 102 114 H104 Q108 114 108 120 V162" fill="none" stroke={LINE} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><rect x="92" y="156" width="40" height="9" rx="4.5" fill="#b9c8e4" stroke={LINE} strokeWidth="1.6" />
    </g>
    <Hand x={90} y={140} as="doctor" /><Hand x={136} y={158} as="nurse" />
  </Scene>
);

/** The two of them at a screen, before anybody else. */
const Two = () => (
  <Scene>
    <Shade x={110} w={84} />
    <Person x={74} y={FLOOR - 12} k={1.25} as="guide" look={0.7} hands={[]} />
    <Person x={146} y={FLOOR - 12} k={1.25} as="doctor" look={-0.7} hands={[]} />
    <rect x="18" y="168" width="184" height="10" rx="5" fill="#dde6f3" stroke={LINE} strokeWidth="1.6" /><path d="M36 178 V200 M184 178 V200" stroke={LINE} strokeWidth="5" strokeLinecap="round" />
    <path d="M80 168 l5 -34 q1 -4 5 -4 h40 q4 0 5 4 l5 34 z" fill="#c9d4ea" stroke={LINE} strokeWidth="1.6" /><circle cx="110" cy="150" r="4" fill="#fff" />
    <Hand x={60} y={163} as="guide" /><g className="nfg-a-up"><Hand x={160} y={161} as="doctor" /></g>
  </Scene>
);

/** Somebody would rather not: the camera gets a cap on, and that is all there is to it. */
const Cover = () => (
  <Scene>
    <Shade x={78} /><Shade x={164} w={30} />
    <path d="M164 118 L146 198 M164 118 L182 198 M164 118 V190" stroke={LINE} strokeWidth="4" strokeLinecap="round" />
    <rect x="128" y="76" width="62" height="42" rx="8" fill="#b9c8e4" stroke={LINE} strokeWidth="1.8" /><circle cx="140" cy="97" r="13" fill="#5d698a" />
    <g className="nfg-a-on"><path d="M120 84 h26 q5 0 5 5 v16 q0 5 -5 5 h-26 z" fill={TONES.nurse.cap} stroke={TONES.nurse.line} strokeWidth="1.8" /><Hand x={114} y={102} as="nurse" /></g>
    <Person x={74} y={FLOOR} k={1.35} as="nurse" look={0.9} hands={[[-22.4, -18.7]]} />
  </Scene>
);

/** Two parents and their child, who will have questions. The child is well. */
const Parents = () => (
  <Scene>
    <Shade x={110} w={72} />
    <Person x={76} y={FLOOR} k={1.4} as="parent" look={0.8} hands={[[-22.4, -18.7]]} /><Person x={146} y={FLOOR} k={1.4} as="partner" look={-0.8} hands={[[22.4, -18.7]]} />
    <g className="nfg-a-up"><path d="M88 176 q-4 -22 18 -24 q34 -2 36 12 q0 14 -26 16 q-22 2 -28 -4 z" fill="#fff" stroke={LINE} strokeWidth="1.8" /><circle cx="99" cy="152" r="13" fill="#fff" stroke={LINE} strokeWidth="1.8" /><path d="M87 148 a13 13 0 0 1 22 -5" fill="#9fdde3" stroke={TONES.nurse.line} strokeWidth="1.4" /></g>
    <Hand x={92} y={178} as="parent" /><Hand x={136} y={174} as="partner" />
  </Scene>
);

/** Faces are blurred before it goes anywhere else. Here that is soon done. */
const Blur = () => (
  <Scene>
    <Shade x={74} /><Shade x={160} />
    <Person x={160} y={FLOOR} k={1.4} as="doctor" look={0} />
    <g className="nfg-a-pass">{[0, 1, 2, 3].flatMap((c) => [0, 1, 2].map((r) => <rect key={`${c}${r}`} x={132 + c * 14} y={118 + r * 14} width="14.4" height="14.4" fill={['#dbe4f6', '#f2f6fd', '#c3cfe8', '#e6edf9'][(c * 3 + r * 2 + ((c * r) % 3)) % 4]} />))}</g>
    <Hand x={126} y={146} as="nurse" /><Person x={74} y={FLOOR} k={1.3} as="nurse" look={0.9} hands={[[-22.4, -18.7]]} />
  </Scene>
);

/** Commenting on every small thing somebody does. */
const Glass = () => (
  <Scene>
    <Shade x={64} /><Shade x={166} />
    <Person x={166} y={FLOOR} k={1.35} as="doctor" look={-0.5} hands={[[-20, -22], [22.4, -18.7]]} />
    <g className="nfg-a-lean"><path d="M104 146 L88 164" stroke={LINE} strokeWidth="7" strokeLinecap="round" /><circle cx="118" cy="130" r="22" fill="#eaf4fb" fillOpacity="0.85" stroke={LINE} strokeWidth="5" /><Hand x={138 - 20} y={132} as="doctor" r={12} /><Person x={64} y={FLOOR} k={1.35} as="guide" look={1} hands={[[-22.4, -18.7]]} /><Hand x={90} y={162} as="guide" /></g>
  </Scene>
);

/** What each of two remembers of the same moment. */
const Memory = () => (
  <Scene>
    <Shade x={62} /><Shade x={160} />
    <Person x={62} y={FLOOR} k={1.3} as="doctor" look={0.7} /><Person x={160} y={FLOOR} k={1.3} as="nurse" look={-0.7} />
    <g className="nfg-a-up">{[[62, 'doctor'], [160, 'nurse']].map(([x, as]) => <g key={x}><rect x={x - 40} y="24" width="80" height="54" rx="20" fill="#fff" stroke={TONES[as].line} strokeWidth="1.8" /><circle cx={x + (x < 100 ? 10 : -10)} cy="87" r="4.5" fill="#fff" stroke={TONES[as].line} strokeWidth="1.6" /></g>)}
      <circle cx="62" cy="51" r="17" fill="#eef3fb" stroke={LINE} strokeWidth="1.8" /><path d="M62 40 V51 H70" fill="none" stroke={TONES.doctor.line} strokeWidth="3" strokeLinecap="round" />
      <circle cx="160" cy="51" r="17" fill="#eef3fb" stroke={LINE} strokeWidth="1.8" /><path d="M160 40 V51 L151 59" fill="none" stroke={TONES.nurse.line} strokeWidth="3" strokeLinecap="round" />
    </g>
  </Scene>
);

/** Seeing oneself at work: the hand goes up on both sides of the glass. */
const Self = () => (
  <Scene>
    <Shade x={62} />
    <rect x="112" y="66" width="98" height="76" rx="9" fill="#fff" stroke={LINE} strokeWidth="1.8" /><path d="M161 142 V196 M136 198 H186" stroke={LINE} strokeWidth="5" strokeLinecap="round" />
    <svg x="117" y="71" width="88" height="66" viewBox="0 0 88 66"><rect width="88" height="66" rx="5" fill="#e9effb" /><Person x={46} y={76} k={0.95} as="nurse" look={-0.7} hands={[[22.4, -18.7], [-30, -42]]} /></svg>
    <Person x={60} y={FLOOR} k={1.35} as="nurse" look={0.8} hands={[[-22.4, -18.7]]} /><g className="nfg-a-up"><Hand x={98} y={136} as="nurse" /></g>
  </Scene>
);

/** The one in charge says it themselves, and they listen. */
const Told = () => (
  <Scene>
    <Shade x={42} /><Shade x={118} w={26} /><Shade x={158} w={26} /><Shade x={196} w={22} />
    <Person x={196} y={FLOOR - 6} k={0.95} as="nurse" look={-0.9} hands={[]} /><Person x={158} y={FLOOR - 3} k={1.02} as="doctor" look={-0.9} hands={[]} /><Person x={118} y={FLOOR} k={1.08} as="nurse" look={-0.9} />
    <Person x={42} y={FLOOR} k={1.4} as="guide" look={0.9} hands={[[-22.4, -18.7]]} /><g className="nfg-a-up"><Hand x={78} y={150} as="guide" /></g>
  </Scene>
);

/** Two chairs too many this time, and it goes on. */
const Few = () => (
  <Scene>
    <Shade x={110} w={90} />
    {[36, 86, 136, 186].map((x, n) => <g key={x}><path d={`M${x - 15} 198 V168 M${x + 15} 198 V168`} stroke={LINE} strokeWidth="5" strokeLinecap="round" /><rect x={x - 19} y="126" width="38" height="34" rx="8" fill="#dde6f3" stroke={LINE} strokeWidth="1.8" /><rect x={x - 20} y="160" width="40" height="9" rx="4.5" fill="#b9c8e4" stroke={LINE} strokeWidth="1.6" />{n === 1 ? <Person x={x} y={172} k={1.1} as="nurse" look={0.8} /> : n === 2 ? <g className="nfg-a-pass"><Person x={x} y={172} k={1.1} as="doctor" look={-0.8} /></g> : null}</g>)}
  </Scene>
);

/** Two parents, and somebody of the team with them, before a recording of hands. Nothing in it moves. */
const Watch = () => (
  <Scene>
    <rect x="46" y="40" width="128" height="80" rx="9" fill="#fff" stroke={LINE} strokeWidth="1.8" />
    <Child x={108} y={83} k={1.25} /><Hand x={104} y={63} as="nurse" r={8} /><Hand x={130} y={65} as="doctor" r={8} />
    {[['parent', 74], ['partner', 118], ['nurse', 182]].map(([as, x]) => <g key={x}><path d={`M${x - 24} 212 q2 -26 24 -26 q22 0 24 26 z`} fill={TONES[as].body} stroke={TONES[as].line} strokeWidth="1.8" /><Head x={x} y={166} as={as} turned /></g>)}
  </Scene>
);

/** Anonymised, and recognised all the same: the squares are over the face, and the hair isn't. */
const SQUARES = ['familySkin', 'nurseSkin', 'otherSkin', 'learnerSkin', 'doctorSkin'].map(real);
const Known = () => (
  <Scene>
    <rect x="34" y="14" width="152" height="104" rx="10" fill={real('wall')} stroke={LINE} strokeWidth="1.8" />
    <svg x="35" y="15" width="150" height="102" viewBox="35 15 150 102">
      <path d="M76 122 q2 -34 34 -34 q32 0 34 34 z" fill={real('family')} stroke={edge('dark')} strokeWidth="1.8" />
      <Head x={110} y={64} k={1.35} as="partner" look={-0.35} film />
      <g>{Array.from({ length: 16 }, (_, n) => <rect key={n} x={78 + (n % 4) * 12} y={49 + Math.floor(n / 4) * 11} width="12.4" height="11.4" fill={SQUARES[(n * 7 + Math.floor(n / 4)) % 5]} />)}</g>
    </svg>
    <Shade x={74} w={30} /><Shade x={150} w={30} />
    <Person x={74} y={FLOOR} k={1.02} as="partner" turned />
    <Person x={150} y={FLOOR} k={1.02} as="parent" look={-0.8} />
  </Scene>
);

/** Several presentations, and hardly anybody knows how it works: from behind one sees three who have a question. */
const Presented = () => (
  <Scene>
    <rect x="27" y="16" width="118" height="74" rx="8" fill="#fff" stroke={LINE} strokeWidth="1.8" /><path d="M41 34 h52 M41 48 h84 M41 61 h84 M41 74 h46" stroke="#b9c8e4" strokeWidth="4" strokeLinecap="round" />
    <Person x={194} y={FLOOR - 66} k={0.86} as="guide" look={-0.7} hands={[[-26, -34], [22.4, -18.7]]} />
    {[['nurse', 30], ['doctor', 86], ['nurse', 142]].map(([as, x], n) => (
      <g key={x}><g className="nfg-a-up"><path d={`M${x - 11} 96 h22 q6 0 6 6 v11 q0 6 -6 6 h-7 l-5 6 v-6 h-10 q-6 0 -6 -6 v-11 q0 -6 6 -6 z`} fill="#fff" stroke={TONES[as].line} strokeWidth="1.6" /><path d={`M${x - 4} 104 q1 -4 4.5 -4 q4 0 4 3.6 q0 2.6 -4 4.4 M${x + 0.4} 113.6 v0.2`} fill="none" stroke={TONES[as].line} strokeWidth="2.3" strokeLinecap="round" /></g>
        <path d={`M${x - 24} 212 q2 -26 24 -26 q22 0 24 26 z`} fill={TONES[as].body} stroke={TONES[as].line} strokeWidth="1.8" /><Head x={x} y={160 + (n % 2) * 3} as={as} turned /></g>
    ))}
  </Scene>
);

/** Watching it before anybody else does, and not alone: a hand on a shoulder (Who sees it first?). */
const Beforehand = () => (
  <Scene>
    <g transform="translate(110 62)"><rect x="-76" y="-44" width="152" height="88" rx="9" fill="#fff" stroke={LINE} strokeWidth="1.8" /><Recorded /></g>
    <Shade x={84} /><Shade x={146} />
    <Person x={84} y={FLOOR} k={1.25} as="doctor" turned /><Person x={146} y={FLOOR} k={1.25} as="guide" turned hands={[[22.4, -18.7]]} />
    <g className="nfg-a-up"><path d="M133 176 Q122 160 104 168" fill="none" stroke={TONES.guide.line} strokeWidth="9" strokeLinecap="round" /><path d="M133 176 Q122 160 104 168" fill="none" stroke={TONES.guide.body} strokeWidth="6" strokeLinecap="round" /><Hand x={101} y={169} as="guide" /></g>
  </Scene>
);
/** Wanting to look something up, and it has been deleted (How long do you keep it?). */
const Deleted = () => (
  <Scene>
    <rect x="84" y="34" width="122" height="76" rx="8" fill="none" stroke="#aebbdb" strokeWidth="2" strokeDasharray="6 7" strokeLinecap="round" /><path d="M136 56 L160 72 L136 88 Z" fill="#dfe6f4" />
    <path d="M145 114 v14 M122 132 h46" stroke="#c3cfe8" strokeWidth="5" strokeLinecap="round" />
    <path d="M96 150 H212 M108 150 V200 M202 150 V200" stroke={LINE} strokeWidth="5" strokeLinecap="round" />
    <Shade x={54} /><Person x={54} y={FLOOR} k={1.35} as="guide" look={0.85} hands={[[-22.4, -18.7]]} />
    <g className="nfg-a-up"><circle cx="100" cy="126" r="13" fill="#eaf4fb" stroke={LINE} strokeWidth="4" /><path d="M91 136 L82 148" stroke={LINE} strokeWidth="6" strokeLinecap="round" /></g><Hand x={82} y={149} as="guide" />
  </Scene>
);

export const SCENES = {
  beforehand: Beforehand, deleted: Deleted,
  presented: Presented,
  known: Known,
  watch: Watch,
  blur: Blur, glass: Glass, memory: Memory, self: Self, told: Told, few: Few,
  cover: Cover, parents: Parents, explain: Explain, phone: Phone, row: Row, form: Form, behind: Behind, chair: Chair, two: Two };
