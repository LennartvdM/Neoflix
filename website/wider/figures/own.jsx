/**
 * own.jsx — scenes beside the parts about the reader's own ward: what somebody does this week, with what is there already. Who does it is in grey, since we don't know what they are. And beside
 * What courts have said: how little there was to find. 220 wide, on a floor at y = 200 (aside.jsx); what each shows is said in alt.js.
 */
import React from 'react';
import { FLOOR, Hand, LINE, Scene, Shade, Sheet } from './aside';
import { Child } from './child';
import { Head, Person, TONES } from './people';
import { Stroke } from './ranin';

const BLUE = 'var(--c-doctor)'; const TEAL = 'var(--c-nurse)';
const Bubble = ({ x, y, to = 1, line = LINE, children }) => <g transform={`translate(${x} ${y})`}><path transform={`scale(${to} 1)`} d="M-14 -11 h28 q5 0 5 5 v10 q0 5 -5 5 h-18 l-6 7 v-7 h-4 q-5 0 -5 -5 v-10 q0 -5 5 -5 z" fill="#fff" stroke={line} strokeWidth="1.8" strokeLinejoin="round" />{children}</g>;

/** What else can you use it for: two minutes in which something goes well, for two who are new. */
export const Keep = () => (
  <Scene>
    <rect x="28" y="10" width="164" height="98" rx="10" fill="#fff" stroke={LINE} strokeWidth="2" />
    <svg x="29" y="11" width="162" height="96" viewBox="29 11 162 96"><Person x={74} y={122} k={0.92} as="doctor" look={0.7} /><Person x={146} y={122} k={0.92} as="nurse" look={-0.7} /></svg>
    <Bubble x={58} y={29} line={TONES.doctor.line}><Stroke d="M-9 -4 h18 M-9 2 h11" w={2.6} c="var(--c-doctor-light)" /></Bubble><Bubble x={162} y={29} to={-1} line={TONES.nurse.line}><Stroke d="M-6 -1 l4 4 l8 -8" w={3} c={TEAL} /></Bubble>
    <Shade x={74} /><Shade x={148} /><Person x={74} y={FLOOR + 6} k={1.15} as="doctor" turned /><Person x={148} y={FLOOR + 6} k={1.15} as="nurse" turned />
  </Scene>
);
/** Can two units watch together: two guidelines on one table, and one line that isn't the same. */
export const Guidelines = () => (
  <Scene>
    <Shade x={112} w={88} />
    <Person x={112} y={177} k={1.5} as="other" look={-0.35} hands={[]} />
    <path d="M22 146 H202 L214 176 H10 Z" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" /><Stroke d="M26 178 V200 M198 178 V200" w={5} />
    {[62, 162].map((x, n) => <g key={x} transform={`translate(${x} 148)`}><rect x="-27" y="-32" width="54" height="56" rx="4" fill="#fff" stroke={LINE} strokeWidth="1.8" />{[-22, -13, -4, 5, 14].map((y, k) => (k === 2 ? <rect key={y} x="-21" y={y - 4.5} width={n ? 25 : 41} height="9" rx="2.5" fill={n ? 'var(--c-nurse-pale)' : 'var(--c-doctor-pale)'} /> : <path key={y} d={`M-19 ${y} h${k % 2 ? 28 : 37}`} stroke="var(--c-pen-soft)" strokeWidth="2.8" strokeLinecap="round" />))}</g>)}
    <Hand x={93} y={146} as="other" /><Hand x={132} y={146} as="other" />
  </Scene>
);
/** What changed because of it: one point on a card, with what it is, who takes it further, and when one looks again. */
export const Three = () => (
  <Scene>
    <Shade x={54} /><Person x={54} y={FLOOR} k={1.4} as="other" look={0.75} hands={[[-22.4, -18.7]]} />
    <rect x="104" y="42" width="104" height="138" rx="9" fill="#fff" stroke={LINE} strokeWidth="2" />
    <g transform="translate(130 70)"><rect x="-15" y="-11" width="30" height="22" rx="4" fill="var(--c-wash)" stroke={BLUE} strokeWidth="1.8" /><path d="M-4 -5.5 L6 0 L-4 5.5 Z" fill={BLUE} /></g>
    <Head x={130} y={111} k={0.56} as="nurse" look={0.4} />
    <g transform="translate(130 152)"><rect x="-14" y="-11" width="28" height="24" rx="4" fill="#fff" stroke={LINE} strokeWidth="1.8" /><path d="M-14 -4 h28 M-7 -15 v6 M7 -15 v6" stroke={LINE} strokeWidth="2" strokeLinecap="round" /><rect x="1" y="1" width="8" height="7" rx="1.6" fill={BLUE} /></g>
    <Stroke d="M156 66 h38 M156 75 h24 M156 107 h36 M156 116 h20 M156 148 h38 M156 157 h27" w={3.2} c="var(--c-pen-soft)" />
    <Hand x={102} y={134} as="other" r={8} />
  </Scene>
);
/** How the four compare: a letter to somebody who has done it already. */
export const Write = () => (
  <Scene>
    <Shade x={74} w={60} />
    <Person x={62} y={FLOOR - 10} k={1.4} as="other" look={0.6} hands={[]} />
    <rect x="16" y="156" width="124" height="11" rx="5.5" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.8" /><Stroke d="M30 168 V200 M126 168 V200" w={5} />
    <path d="M78 156 L88 128 H124 L114 156 Z" fill="#fff" stroke={LINE} strokeWidth="1.7" strokeLinejoin="round" /><Stroke d="M93 136 h20 M90 144 h14" w={2.6} c="var(--c-pen-soft)" /><Stroke d="M110 144 L124 122" w={4.2} c={BLUE} /><Hand x={112} y={143} as="other" />
    <path d="M136 112 C150 86 162 100 170 74" fill="none" stroke="var(--c-doctor-light)" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="1 7" />
    <g transform="translate(180 50) rotate(9)"><rect x="-26" y="-17" width="52" height="34" rx="5" fill="#fff" stroke={BLUE} strokeWidth="2" /><Stroke d="M-24 -13 L0 5 L24 -13" w={2.4} c={BLUE} /></g>
  </Scene>
);
/** What if it captured a mistake: a whole wall of drawers, and only two cases in them. */
export const Cases = () => (
  <Scene>
    <Shade x={148} w={64} /><Shade x={50} />
    <rect x="96" y="18" width="112" height="182" rx="6" fill="var(--c-rule)" stroke={LINE} strokeWidth="2" />
    {[0, 1, 2, 3, 4].flatMap((r) => [0, 1].map((c) => <g key={`${r}${c}`} transform={`translate(${102 + c * 51} ${25 + r * 34.6})`}><rect width="48" height="30" rx="3.5" fill="var(--c-wash-light)" stroke={LINE} strokeWidth="1.5" /><Stroke d="M18 15 h12" w={3} c="var(--c-senior-cap)" /></g>))}
    {/* One drawer stands open: two folders in it. */}
    <path d="M88 98 H146 V130 H88 Z" fill="var(--c-pen-pale)" stroke={LINE} strokeWidth="1.8" />{[[96, -2], [112, 3]].map(([x, turn]) => <g key={x} transform={`translate(${x} 98) rotate(${turn})`}><path d="M-3 4 V-23 q0 -3 3 -3 h9 l3 4 h11 q3 0 3 3 V4 Z" fill="#fff" stroke={BLUE} strokeWidth="1.8" strokeLinejoin="round" /><Stroke d="M4 -13 h14" w={2.4} c="var(--c-doctor-light)" /></g>)}
    <rect x="86" y="98" width="62" height="33" rx="4" fill="var(--c-colleague-skin)" stroke={LINE} strokeWidth="1.8" /><Stroke d="M110 114 h14" w={3} c="var(--c-pen)" />
    <Person x={46} y={FLOOR} k={1.4} as="guide" look={0.8} hands={[[-22.4, -18.7]]} /><Hand x={82} y={116} as="guide" r={8} />
  </Scene>
);
/** Who sees it first: out of several recordings, one. */
export const Which = () => (
  <Scene>
    <Shade x={112} w={62} />
    {[[30, 40], [104, 26], [178, 40], [48, 100], [176, 100]].map(([x, y], n) => <g key={x + y} transform={`translate(${x} ${y})`} opacity={n === 1 ? 1 : 0.62}><rect x="-27" y="-19" width="54" height="38" rx="6" fill={n === 1 ? 'var(--c-doctor-wash)' : '#fff'} stroke={n === 1 ? BLUE : LINE} strokeWidth={n === 1 ? 2.6 : 1.8} /><path d="M-6 -9 L10 0 L-6 9 Z" fill={n === 1 ? BLUE : 'var(--c-pen-pale)'} /></g>)}
    <Person x={112} y={FLOOR} k={1.4} as="guide" look={0.05} hands={[[-22.4, -18.7]]} /><Hand x={122} y={52} as="guide" r={8} />
  </Scene>
);
/** What else can you use it for: a new device, with its ribbon still on, and a manual that nobody has got through. */
export const Newcomer = () => (
  <Scene>
    <Shade x={48} /><Shade x={134} w={30} /><Shade x={192} w={26} />
    <Person x={46} y={FLOOR} k={1.32} as="nurse" look={0.8} />
    <Stroke d="M134 140 V190 M116 196 H152" w={6} /><rect x="96" y="44" width="76" height="98" rx="9" fill="#fff" stroke={LINE} strokeWidth="2" /><rect x="105" y="54" width="58" height="36" rx="4" fill="var(--c-screen)" /><Stroke d="M110 78 h7 q3 -16 7 -16 h5 q4 0 6 16 h6 q3 -16 7 -16 h4 q3 0 5 14" w={2.4} c="var(--c-nurse-light)" />
    {[114, 134, 154].map((x) => <circle key={x} cx={x} cy="103" r="5" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.6" />)}
    <path d="M96 118 H172 V127 H96 Z" fill="var(--c-doctor-light)" /><g transform="translate(134 122)" fill="var(--c-doctor-pale)" stroke={BLUE} strokeWidth="1.8" strokeLinejoin="round"><path d="M0 0 C-8 -16 -26 -14 -22 -2 C-20 6 -8 6 0 0 Z" /><path d="M0 0 C8 -16 26 -14 22 -2 C20 6 8 6 0 0 Z" /><circle r="4.6" /></g>
    <g transform="translate(194 178)"><rect x="-20" y="-6" width="40" height="28" rx="3" fill="#fff" stroke={LINE} strokeWidth="1.8" /><path d="M-4 3.5 q0.5 -4 4.5 -4 q4 0 4 3.6 q0 2.6 -4 4.6 M0.5 15 v0.1" fill="none" stroke={BLUE} strokeWidth="2.6" strokeLinecap="round" /><path d="M-22 -14 h42 q4 0 4 4 v4 h-46 z" fill="var(--c-doctor-cap)" stroke={BLUE} strokeWidth="1.6" strokeLinejoin="round" /></g>
  </Scene>
);
/** What do you record: the same child twice. How it is doing can't be told from the one; beside the other is the monitor. */
export const Unseen = () => (
  <Scene>
    <Shade x={112} w={34} />
    <rect x="8" y="22" width="92" height="66" rx="8" fill="#fff" stroke={LINE} strokeWidth="1.9" /><Child x={53} y={64} k={0.94} /><g transform="translate(54 38)"><circle r="11" fill="var(--c-wash-light)" stroke={BLUE} strokeWidth="1.6" /><Stroke d="M-3.4 -2.6 q0.6 -3.4 3.8 -3.4 q3.4 0 3.4 2.9 q0 1.9 -3.3 3.3" w={2} c="var(--c-brand)" /><circle cx="0.5" cy="4.8" r="1.3" fill="var(--c-brand)" /></g>
    <rect x="118" y="22" width="92" height="66" rx="8" fill="#fff" stroke={LINE} strokeWidth="1.9" /><Child x={163} y={41} k={0.84} /><path d="M119 60 H209 V80 q0 7 -7 7 H126 q-7 0 -7 -7 Z" fill="var(--c-screen)" /><Stroke d="M124 75 h12 l4 -9 l5 15 l4 -6 h16 l4 -9 l5 15 l4 -6 h22" w={2.4} c="var(--c-nurse-light)" />
    <Person x={112} y={FLOOR} k={1.28} as="guide" look={0.7} hands={[[-22.4, -18.7]]} /><g className="nfg-a-up"><Hand x={150} y={106} as="guide" r={8} /></g>
  </Scene>
);

/** Finding a time: a week on the wall, full of what the two of them have to do, and one afternoon in it that is free for both. */
const FULL = [[0, 0, 'n'], [0, 1, 'd'], [0, 2, 'n'], [1, 0, 'd'], [1, 1, 'n'], [1, 2, 'd'], [2, 0, 'n'], [2, 1, 'd'], [3, 0, 'd'], [3, 1, 'n'], [3, 2, 'n'], [4, 0, 'n'], [4, 1, 'n'], [4, 2, 'd']]; // [day, part of the day, whose]
export const Afternoon = () => (
  <Scene>
    <Shade x={40} w={24} /><Shade x={182} w={24} />
    <rect x="34" y="26" width="152" height="94" rx="8" fill="#fff" stroke={LINE} strokeWidth="1.9" /><path d="M34 40 V34 q0 -8 8 -8 h136 q8 0 8 8 v6 Z" fill="var(--c-wash-deep)" stroke={LINE} strokeWidth="1.9" strokeLinejoin="round" />
    {FULL.map(([day, part, who]) => <rect key={`${day}${part}`} x={42 + day * 28} y={47 + part * 23} width="24" height="18" rx="4" fill={who === 'n' ? 'var(--c-nurse-light)' : 'var(--c-doctor-light)'} opacity="0.75" />)}
    <g className="nfg-a-up"><rect x="95" y="90" width="30" height="24" rx="7" fill="#fff" stroke={BLUE} strokeWidth="3" /><Stroke d="M103.500 102 l4.600 4.600 l8.800 -9.600" w={3.2} c={BLUE} /></g>
    <Person x={40} y={FLOOR} k={1.16} as="nurse" look={0.7} hands={[]} /><Person x={182} y={FLOOR} k={1.16} as="doctor" look={-0.7} hands={[]} />
    <Hand x={72} y={164} as="nurse" /><Hand x={150} y={164} as="doctor" />
  </Scene>
);

/** When it's a conversation: the two of them at the bed, and the camera behind the parent, so that it sees whose work it is. */
export const Conversation = () => (
  <Scene>
    <Shade x={32} w={24} /><Shade x={90} w={26} /><Shade x={148} w={24} /><Shade x={200} w={16} />
    <Stroke d="M74 174 V198 M106 174 V198" w={4} /><rect x="60" y="165" width="60" height="10" rx="5" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.7" /><Child x={90} y={154} k={0.8} />
    <path d="M200 112 L190 198 M200 112 L212 198 M200 112 V192" stroke={LINE} strokeWidth="3.6" strokeLinecap="round" /><rect x="186" y="92" width="30" height="21" rx="5" fill="var(--c-pen-dark)" /><rect x="180" y="97" width="8" height="11" rx="2.4" fill="var(--c-pen-dark)" /><path d="M179 99 L4 92 V178 L179 107 Z" fill="var(--c-doctor-light)" opacity="0.2" />
    <Person x={30} y={FLOOR} k={1.02} as="doctor" look={0.85} hands={[]} /><Person x={150} y={FLOOR} k={1.02} as="partner" look={-0.85} hands={[]} />
    <g className="nfg-a-up"><Hand x={58} y={160} as="doctor" r={7.4} /></g><Hand x={125} y={161} as="partner" r={7.4} />
    <Bubble x={56} y={98}  line={BLUE}><Stroke d="M-8 -3 h16 M-8 3 h10" w={2.6} c={BLUE} /></Bubble><Bubble x={124} y={82} to={-1} line={LINE}><Stroke d="M-3 -4 q3 -4 5.4 -0.6 q1 2.6 -2.4 4.4 v1.6 M0 5.4 v0.2" w={2.6} c="var(--c-senior)" /></Bubble>
  </Scene>
);

/** Acting it out where it would happen: whoever plays the patient is a colleague, and says so. */
export const Rehearsed = () => (
  <Scene>
    <Shade x={30} w={28} /><Shade x={126} w={50} /><Shade x={198} w={18} />
    <path d="M198 116 L186 198 M198 116 L212 198 M198 116 V190" stroke={LINE} strokeWidth="3.6" strokeLinecap="round" /><rect x="188" y="84" width="20" height="34" rx="4.5" fill="var(--c-pen-dark)" /><circle cx="193.5" cy="91" r="2.6" fill="var(--c-wash-deep)" />
    <Person x={28} y={FLOOR} k={1.2} as="doctor" look={0.8} hands={[]} />
    <Head x={101} y={129} k={0.88} as="nurse" look={0.5} /><path d="M114 147 Q119 128 140 131 Q164 135 173 148 V154 H112 Z" fill="#fff" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" />
    <rect x="74" y="153" width="104" height="10" rx="5" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.7" /><Stroke d="M88 164 V198 M164 164 V198" w={4.6} />
    <Hand x={70} y={150} as="doctor" /><g className="nfg-a-up"><Hand x={138} y={112} as="nurse" r={8} /></g>
    <path d="M100 58 h40 q6 0 6 6 v16 q0 6 -6 6 h-25 l-9 9 v-9 h-6 q-6 0 -6 -6 v-16 q0 -6 6 -6 z" fill="#fff" stroke={TEAL} strokeWidth="1.8" strokeLinejoin="round" /><Stroke d="M111 72 l5.6 5.6 l11.6 -13" w={3.2} c={TEAL} />
  </Scene>
);

/**
 * Whose a recording is (How long do you keep it?): it has a label, and nothing on it yet. A patient, the hospital and a doctor stand round it, and with each lie the publications that give it to them, as the text
 * counts them: two, four (one of them with a reservation: dotted) and one; the two by the label see no clear owner. The other two of the eleven only say that it shouldn't be in the medical record, and not whose it is: they aren't here.
 */
const Says = ({ x, y, c = LINE, unsure }) => <g transform={`translate(${x} ${y})`}><rect x="-9" y="-12" width="18" height="24" rx="2.6" fill="#fff" stroke={c} strokeWidth="1.8" strokeDasharray={unsure ? '3.4 2.8' : undefined} /><path d="M-4.6 -5.4 h9.2 M-4.6 0 h9.2 M-4.6 5.4 h5" stroke={c} strokeWidth="2" strokeLinecap="round" opacity="0.5" /></g>;
export const Whose = () => (<>
  <Scene>
    {[19, 41].map((x) => <Says key={x} x={x} y={97} c="var(--c-senior)" />)}{[120, 143, 166, 189].map((x, n) => <Says key={x} x={x} y={43} c={BLUE} unsure={n === 3} />)}<Says x={190} y={97} c={TONES.doctor.line} />{[82, 138].map((x) => <Says key={x} x={x} y={97} unsure />)}
    <g transform="translate(-40 -12)"><path d="M84 84 V32 H136 V84 Z" fill="#fff" stroke={LINE} strokeWidth="1.9" strokeLinejoin="round" /><path d="M100 32 V18 H120 V32" fill="var(--c-doctor-pale)" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" /><Stroke d="M110 21 v8 M106 25 h8" w={2.4} c={BLUE} />{[44, 60].flatMap((y) => [92, 105.5, 119].map((x) => <rect key={`${x}${y}`} x={x} y={y} width="9" height="9" rx="1.8" fill="var(--c-wash-deep)" />))}</g>
    <Shade x={30} w={26} /><Shade x={190} w={26} /><Shade x={110} w={44} />
    <Person x={30} y={FLOOR} k={1.02} as="partner" look={0.8} /><Person x={190} y={FLOOR} k={1.02} as="doctor" look={-0.8} />
    <Stroke d="M78 170 V198 M142 170 V198" w={4.6} /><rect x="66" y="162" width="88" height="9" rx="4.5" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.7" />
    <rect x="77" y="116" width="66" height="45" rx="6" fill="#fff" stroke={LINE} strokeWidth="1.9" /><Child x={112} y={141} k={0.68} />
    <g className="nfg-a-up"><path d="M110 119 q-4 -4 0 -8" fill="none" stroke={BLUE} strokeWidth="1.8" strokeLinecap="round" /><g transform="translate(110 97)"><path d="M-11 9 L-6 14 H6 L11 9 V-13 H-11 Z" fill="#fff" stroke={BLUE} strokeWidth="1.8" strokeLinejoin="round" /><circle cy="10" r="1.6" fill={BLUE} /><path d="M-3.2 -5.4 q0.4 -3.4 3.6 -3.4 q3.2 0 3.2 2.8 q0 1.8 -3.2 3.2" fill="none" stroke="var(--c-brand)" strokeWidth="2" strokeLinecap="round" /><circle cx="0.4" cy="2.6" r="1.3" fill="var(--c-brand)" /></g></g>
  </Scene>
  <div className="nfg-counted" aria-hidden="true">
    <p><b>Nine of the eleven</b>, by whose they say it is</p>
    <ul><li><span><b>2</b> the patient’s</span></li><li><span><b>4</b> perhaps the hospital’s</span></li><li><span><b>1</b> perhaps the surgeon’s</span></li><li><span><b>2</b> no clear owner</span></li></ul>
  </div>
</>);
