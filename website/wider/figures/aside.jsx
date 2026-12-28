/**
 * aside.jsx — small scenes in what is left free beside a list: the characters doing what it says, or just not managing it. They say nothing that isn't
 * in the text, and have no caption. One scene is 220 wide and stands on its floor at y = 200.
 */
import React from 'react';
import { Head, Person, TONES } from './people';

const LINE = '#8b9ac2';
const FLOOR = 200;
const Scene = ({ children, high = 212 }) => <svg viewBox={`0 ${212 - high} 220 ${high}`} aria-hidden="true">{children}</svg>;
const Shade = ({ x, w = 34 }) => <ellipse cx={x} cy={FLOOR + 1} rx={w} ry="5" fill="#2a3a72" opacity="0.1" />;
const Hand = ({ x, y, as, r = 7 }) => <circle cx={x} cy={y} r={r} fill="#fbfcff" stroke={TONES[as].line} strokeWidth="1.8" />;
/** A sheet of paper with lines on it, round (x, y). */
const Sheet = ({ x, y, w = 34, h = 44, turn = 0, lines = 4 }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="3.5" fill="#fff" stroke={LINE} strokeWidth="1.6" />
    {Array.from({ length: lines }, (_, n) => <path key={n} d={`M${-w / 2 + 6} ${-h / 2 + 10 + n * 8} h${(w - 12) * (n % 3 === 2 ? 0.6 : 1)}`} stroke="#b9c8e4" strokeWidth="2.6" strokeLinecap="round" />)}
  </g>
);

/** Before anything is recorded: it is explained, and not for the first time. */
const Explain = () => (
  <Scene>
    <Shade x={52} /><Shade x={150} /><Shade x={190} w={24} />
    <Person x={52} y={FLOOR} k={1.25} as="nurse" look={0.9} hands={[[-22, -14]]} />
    <g className="nfg-a-up"><Sheet x={101} y={118} turn={6} /><Hand x={86} y={130} as="nurse" /></g>
    <Person x={188} y={FLOOR - 4} k={0.98} as="doctor" look={-0.8} />
    <Person x={150} y={FLOOR} k={1.1} as="guide" look={-0.9} hands={[[-20, -12], [17, -11]]} />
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
    <g className="nfg-a-lean"><Person x={66} y={FLOOR} k={1.4} as="doctor" look={0.95} hands={[[-22, -14]]} /><Hand x={112} y={96} as="doctor" r={8} /></g>
  </Scene>
);

/** A first session: seen from the last row. One of them has a question. */
const Row = () => (
  <Scene>
    <rect x="38" y="34" width="144" height="84" rx="9" fill="#fff" stroke={LINE} strokeWidth="1.8" />
    <ellipse cx="116" cy="80" rx="35" ry="15" fill="#eef3fb" stroke={LINE} strokeWidth="1.6" /><circle cx="76" cy="77" r="13" fill="#eef3fb" stroke={LINE} strokeWidth="1.6" />
    <Hand x={102} y={56} as="doctor" r={9} /><Hand x={138} y={58} as="doctor" r={9} /><Hand x={118} y={101} as="nurse" r={9} />
    <g className="nfg-a-up"><path d="M176 170 V130" stroke={TONES.nurse.body} strokeWidth="10" strokeLinecap="round" /><Hand x={176} y={124} as="nurse" r={8} /></g>
    {[['doctor', 34], ['nurse', 88], ['doctor', 142], ['nurse', 196]].map(([as, x], n) => <g key={x}><path d={`M${x - 23} 214 q2 -24 23 -24 q21 0 23 24 z`} fill={TONES[as].body} stroke={TONES[as].line} strokeWidth="1.8" /><Head x={x} y={170 - (n % 2) * 3} k={0.98} as={as} turned /></g>)}
  </Scene>
);

/** Afterwards: a form has to lie on something. */
const Form = () => (
  <Scene>
    <Shade x={72} /><Shade x={146} />
    <Person x={150} y={FLOOR} k={1.3} as="doctor" look={0.9} hands={[[24, -14]]} />
    <Sheet x={118} y={152} w={30} h={38} turn={-7} lines={3} />
    <Person x={66} y={FLOOR} k={1.3} as="nurse" look={0.95} hands={[[-22, -14]]} />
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
    <Person x={42} y={FLOOR} k={1.25} as="doctor" look={0.9} hands={[[-22, -14]]} />
    <Person x={180} y={FLOOR} k={1.25} as="nurse" look={-0.9} hands={[[22, -14]]} />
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
    <Person x={74} y={FLOOR} k={1.35} as="nurse" look={0.9} hands={[[-22, -14]]} />
  </Scene>
);

/** Two parents and their child, who will have questions. The child is well. */
const Parents = () => (
  <Scene>
    <Shade x={110} w={72} />
    <Person x={76} y={FLOOR} k={1.4} as="other" look={0.8} hands={[[-20, -13]]} /><Person x={146} y={FLOOR} k={1.4} as="guide" look={-0.8} hands={[[21, -13]]} />
    <g className="nfg-a-up"><path d="M88 176 q-4 -22 18 -24 q34 -2 36 12 q0 14 -26 16 q-22 2 -28 -4 z" fill="#fff" stroke={LINE} strokeWidth="1.8" /><circle cx="99" cy="152" r="13" fill="#fff" stroke={LINE} strokeWidth="1.8" /><path d="M87 148 a13 13 0 0 1 22 -5" fill="#9fdde3" stroke={TONES.nurse.line} strokeWidth="1.4" /></g>
    <Hand x={92} y={178} as="other" /><Hand x={136} y={174} as="guide" />
  </Scene>
);

export const SCENES = {
  cover: Cover, parents: Parents, explain: Explain, phone: Phone, row: Row, form: Form, behind: Behind, chair: Chair, two: Two };
