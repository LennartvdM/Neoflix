/**
 * aside.jsx — small scenes in what is left free beside a list: the characters doing what it says, or just not managing it. They say nothing that isn't
 * in the text, and have no caption. One scene is 220 wide and stands on its floor at y = 200.
 */
import React from 'react';
import { Dots } from './counts';
import { edge, real } from './filmed.js';
import { Child, Recorded } from './child';
import { Head, Person, TONES } from './people';

export const LINE = 'var(--c-pen)';
export const FLOOR = 200;
export const Scene = ({ children, high = 212 }) => <svg viewBox={`0 ${212 - high} 220 ${high}`} aria-hidden="true">{children}</svg>;
export const Shade = ({ x, w = 34 }) => <ellipse cx={x} cy={FLOOR + 1} rx={w} ry="5" fill="var(--c-screen-light)" opacity="0.1" />;
export const Hand = ({ x, y, as, r = 7 }) => <circle cx={x} cy={y} r={r} fill="var(--c-wash-white)" stroke={TONES[as].line} strokeWidth="1.8" />;
/** A sheet of paper with lines on it, round (x, y). */
export const Sheet = ({ x, y, w = 34, h = 44, turn = 0, lines = 4 }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="3.5" fill="#fff" stroke={LINE} strokeWidth="1.6" />
    {Array.from({ length: lines }, (_, n) => <path key={n} d={`M${-w / 2 + 6} ${-h / 2 + 10 + n * 8} h${(w - 12) * (n % 3 === 2 ? 0.6 : 1)}`} stroke="var(--c-pen-soft)" strokeWidth="2.6" strokeLinecap="round" />)}
  </g>
);

/** Who would rather not say something in the group, for now. */
const Behind = () => (
  <Scene>
    <Shade x={128} w={42} />
    <Shade x={62} w={26} /><g className="nfg-a-peek"><Person x={70} y={FLOOR} k={1.12} as="nurse" look={0.5} hands={[[-22.4, -18.7]]} /></g>
    <Person x={140} y={FLOOR} k={1.62} as="doctor" look={0.6} />
  </Scene>
);

/** And under it who the 22 were (Weimar 2025, table 1 and the paragraph above it): to how many sessions they had been, 11, 3, 3, 1 and 4, and who had gone through a recording of their own, four of the eleven doctors and none of the nurses.
 *  Which of them were doctors isn't said for the first, so there the dots have nobody's colour; and they stand eleven in a row, so that the ones who came once are the half the text speaks of. */
const Asked = () => (
  <>
    <Behind />
    <div className="nfg-counted" aria-hidden="true">
      <p><b>22 people</b>, by how many sessions they had been to</p>
      <ul className="half"><li><span><b>11</b> to one</span><Dots many={11} as="once" /></li><li><span><b>11</b> to more, four of them to five or more</span><Dots many={11} as="any" /></li></ul>
      <p>Had gone through <b>their own recording</b></p>
      <ul><li><span><b>4</b> of 11 doctors</span><Dots many={4} of={11} as="doctors" /></li><li><span><b>0</b> of 11 nurses</span><Dots many={0} of={11} as="nurses" /></li></ul>
    </div>
  </>
);

/** What had to be adjusted: the chair's chair goes round. */
const Chair = () => (
  <Scene>
    <Shade x={44} /><Shade x={178} /><Shade x={112} w={26} />
    <Person x={42} y={FLOOR} k={1.25} as="doctor" look={0.9} hands={[[-22.4, -18.7]]} />
    <Person x={180} y={FLOOR} k={1.25} as="nurse" look={-0.9} />
    <g className="nfg-a-pass">
      <path d="M96 198 V162 H128 V198 M96 162 V120 Q96 114 102 114 H104 Q108 114 108 120 V162" fill="none" stroke={LINE} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><rect x="92" y="156" width="40" height="9" rx="4.5" fill="var(--c-pen-soft)" stroke={LINE} strokeWidth="1.6" />
    </g>
    <Hand x={90} y={140} as="doctor" /><path d="M72 84 Q112 58 150 82 M150 82 l-12 -1 M150 82 l-4 -11" fill="none" stroke="var(--c-doctor)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
  </Scene>
);

/** And under it what the 68 points were about (the guideline, 2024: 24, 18, 10, 10 and 6): all of them in one block, so that "a third" and "a quarter" in the text are to be seen as that. The two it names are filled. */
const ABOUT = [['safe', 24, 'a safe place to learn'], ['log', 18, 'logistics'], ['open', 26, 'the rest: all professions there (10), technical things (10) and improving care (6)']];
const POINTS = ABOUT.flatMap(([kind, many]) => Array(many).fill(kind));
const Adjusted = () => (
  <>
    <Chair />
    <div className="nfg-counted" aria-hidden="true">
      <p>The <b>68 points</b> were about</p>
      <svg aria-hidden="true" viewBox="0 0 180 90" className="block">{POINTS.map((kind, n) => <circle key={n} cx={6.5 + (n % 12) * 15} cy={7.5 + Math.floor(n / 12) * 15} r="5" className={kind} />)}</svg>
      <ul className="key">{ABOUT.map(([kind, many, what]) => <li key={kind}><svg aria-hidden="true" viewBox="0 0 14 14"><circle cx="7" cy="7" r="5" className={kind} /></svg><span><b>{many}</b> {what}</span></li>)}</ul>
    </div>
  </>
);

/** The two of them at a screen, before anybody else. */
const Two = () => (
  <Scene>
    <Shade x={110} w={84} />
    <Person x={64} y={FLOOR - 12} k={1.25} as="guide" look={0.5} hands={[]} />
    <Person x={156} y={FLOOR - 12} k={1.25} as="doctor" look={-0.5} hands={[]} />
    <rect x="18" y="168" width="184" height="10" rx="5" fill="var(--c-wash-cool)" stroke={LINE} strokeWidth="1.6" /><path d="M36 178 V200 M184 178 V200" stroke={LINE} strokeWidth="5" strokeLinecap="round" />
    <path d="M80 168 l5 -34 q1 -4 5 -4 h40 q4 0 5 4 l5 34 z" fill="var(--c-colleague-cap)" stroke={LINE} strokeWidth="1.6" /><circle cx="110" cy="150" r="4" fill="#fff" />
    <Hand x={60} y={163} as="guide" /><g className="nfg-a-up"><Hand x={160} y={161} as="doctor" /></g>
  </Scene>
);

/** Somebody would rather not: the camera gets a cap on, and that is all there is to it. */
const Cover = () => (
  <Scene>
    <Shade x={78} /><Shade x={164} w={30} />
    <path d="M164 118 L146 198 M164 118 L182 198 M164 118 V190" stroke={LINE} strokeWidth="4" strokeLinecap="round" />
    <rect x="128" y="76" width="62" height="42" rx="8" fill="var(--c-pen-soft)" stroke={LINE} strokeWidth="1.8" /><circle cx="140" cy="97" r="13" fill="var(--c-pen-dark)" />
    <g className="nfg-a-on"><path d="M120 84 h26 q5 0 5 5 v16 q0 5 -5 5 h-26 z" fill={TONES.nurse.cap} stroke={TONES.nurse.line} strokeWidth="1.8" /><Hand x={114} y={102} as="nurse" /></g>
    <Person x={74} y={FLOOR} k={1.35} as="nurse" look={0.9} hands={[[-22.4, -18.7]]} />
  </Scene>
);

/** Faces are blurred before it goes anywhere else. Here that is soon done. */
const Blur = () => (
  <Scene>
    <Shade x={74} /><Shade x={160} />
    <Person x={160} y={FLOOR} k={1.4} as="doctor" look={0} />
    <g className="nfg-a-pass">{[0, 1, 2, 3].flatMap((c) => [0, 1, 2].map((r) => <rect key={`${c}${r}`} x={132 + c * 14} y={118 + r * 14} width="14.4" height="14.4" fill={['var(--c-wash-deep)', 'var(--c-doctor-skin)', 'var(--c-pen-pale)', 'var(--c-wash)'][(c * 3 + r * 2 + ((c * r) % 3)) % 4]} />))}</g>
    <Hand x={126} y={146} as="nurse" /><Person x={74} y={FLOOR} k={1.3} as="nurse" look={0.9} hands={[[-22.4, -18.7]]} />
  </Scene>
);

/** Commenting on every small thing somebody does. */
const Glass = () => (
  <Scene>
    <Shade x={64} /><Shade x={166} />
    <Person x={166} y={FLOOR} k={1.35} as="doctor" look={-0.5} hands={[[-20, -22], [22.4, -18.7]]} />
    <g className="nfg-a-lean"><path d="M104 146 L88 164" stroke={LINE} strokeWidth="7" strokeLinecap="round" /><circle cx="118" cy="130" r="22" fill="var(--c-wash-light)" fillOpacity="0.85" stroke={LINE} strokeWidth="5" /><Hand x={138 - 20} y={132} as="doctor" r={12} /><Person x={64} y={FLOOR} k={1.35} as="guide" look={1} hands={[[-22.4, -18.7]]} /><Hand x={90} y={162} as="guide" /></g>
  </Scene>
);

/** Two chairs too many this time, and it goes on. */
const Few = () => (
  <Scene>
    <Shade x={110} w={90} />
    {[36, 86, 136, 186].map((x, n) => <g key={x}><path d={`M${x - 15} 198 V168 M${x + 15} 198 V168`} stroke={LINE} strokeWidth="5" strokeLinecap="round" /><rect x={x - 19} y="126" width="38" height="34" rx="8" fill="var(--c-wash-cool)" stroke={LINE} strokeWidth="1.8" /><rect x={x - 20} y="160" width="40" height="9" rx="4.5" fill="var(--c-pen-soft)" stroke={LINE} strokeWidth="1.6" />{n === 1 ? <Person x={x} y={172} k={1.1} as="nurse" look={0.15} /> : n === 2 ? <g className="nfg-a-pass"><Person x={x} y={172} k={1.1} as="doctor" look={-0.15} /></g> : null}</g>)}
  </Scene>
);

/** Anonymised, and recognised all the same: the squares are over the face, and the hair isn't. */
const SQUARES = ['familySkin', 'nurseSkin', 'otherSkin', 'learnerSkin', 'doctorSkin'].map(real);
const Known = () => (
  <Scene>
    <rect x="34" y="14" width="152" height="104" rx="10" fill="var(--c-wash-light)" /><g className="nfg-film"><rect x="34" y="14" width="152" height="104" rx="10" fill={real('wall')} stroke={LINE} strokeWidth="1.8" />
    <svg x="35" y="15" width="150" height="102" viewBox="35 15 150 102">
      <path d="M76 122 q2 -34 34 -34 q32 0 34 34 z" fill={real('nurse')} stroke={edge('nurse')} strokeWidth="1.8" />
      <Head x={110} y={64} k={1.35} as="nurse" look={-0.35} film />
      <g>{Array.from({ length: 16 }, (_, n) => <rect key={n} x={78 + (n % 4) * 12} y={49 + Math.floor(n / 4) * 11} width="12.4" height="11.4" fill={SQUARES[(n * 7 + Math.floor(n / 4)) % 5]} />)}</g>
    </svg></g>
    <Shade x={74} w={30} /><Shade x={150} w={30} />
    <Person x={74} y={FLOOR} k={1.02} as="partner" turned />
    <Person x={150} y={FLOOR} k={1.02} as="parent" look={-0.8} />
  </Scene>
);

/** Several presentations, and hardly anybody knows how it works: from behind one sees three who have a question. */
const Presented = () => (
  <Scene>
    <rect x="27" y="16" width="118" height="74" rx="8" fill="#fff" stroke={LINE} strokeWidth="1.8" /><path d="M41 34 h52 M41 48 h84 M41 61 h84 M41 74 h46" stroke="var(--c-pen-soft)" strokeWidth="4" strokeLinecap="round" />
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
    <rect x="84" y="34" width="122" height="76" rx="8" fill="none" stroke="var(--c-pen-light)" strokeWidth="2" strokeDasharray="6 7" strokeLinecap="round" /><path d="M136 56 L160 72 L136 88 Z" fill="var(--c-none)" />
    <path d="M145 114 v14 M122 132 h46" stroke="var(--c-pen-pale)" strokeWidth="5" strokeLinecap="round" />
    <path d="M96 150 H212 M108 150 V200 M202 150 V200" stroke={LINE} strokeWidth="5" strokeLinecap="round" />
    <Shade x={54} /><Person x={54} y={FLOOR} k={1.35} as="guide" look={0.85} hands={[[-22.4, -18.7]]} />
    <g className="nfg-a-up"><circle cx="100" cy="126" r="13" fill="var(--c-wash-light)" stroke={LINE} strokeWidth="4" /><path d="M91 136 L82 148" stroke={LINE} strokeWidth="6" strokeLinecap="round" /></g><Hand x={82} y={149} as="guide" />
  </Scene>
);

/** Most of them forget that it is there: one works on, and somebody has hung a stethoscope on it. One doesn't forget (Being recorded yourself). */
const Forgotten = () => (
  <Scene>
    <Shade x={76} w={72} /><Shade x={178} w={28} />
    <Person x={37} y={FLOOR - 26} k={1.2} as="doctor" look={0.45} hands={[]} /><Person x={103} y={FLOOR - 26} k={1.2} as="nurse" look={0.95} hands={[]} />
    <path d="M26 190 V200 M122 190 V200" stroke={LINE} strokeWidth="5" strokeLinecap="round" /><path d="M16 164 H132 V184 Q132 190 126 190 H22 Q16 190 16 184 Z" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.8" /><rect x="10" y="158" width="128" height="10" rx="5" fill="#fff" stroke={LINE} strokeWidth="1.8" />
    <g transform="translate(74 149) scale(0.8)"><Child /></g><Hand x={50} y={151} as="doctor" /><Hand x={34} y={155} as="doctor" /><Hand x={114} y={155} as="nurse" />
    <path d="M178 112 L162 200 M178 112 L194 200 M178 112 V192" stroke={LINE} strokeWidth="4" strokeLinecap="round" /><path d="M180 112 L208 122" stroke={LINE} strokeWidth="4.6" strokeLinecap="round" />
    <rect x="154" y="74" width="48" height="36" rx="8" fill="var(--c-pen-soft)" stroke={LINE} strokeWidth="1.8" /><circle cx="164" cy="92" r="11" fill="var(--c-pen-dark)" />
    <g fill="none" stroke="var(--c-senior)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M201 117 Q194 136 198 156" /><path d="M201 117 Q212 128 210 142 M210 142 Q204 148 205 156 M210 142 Q216 148 215 156" /></g><circle cx="198" cy="160" r="6" fill="var(--c-wash-cool)" stroke="var(--c-senior)" strokeWidth="2" />
  </Scene>
);

export const SCENES = {
  forgotten: Forgotten,
  beforehand: Beforehand, deleted: Deleted,
  presented: Presented,
  known: Known,
  blur: Blur, glass: Glass, few: Few,
  cover: Cover, behind: Asked, chair: Adjusted, two: Two };
