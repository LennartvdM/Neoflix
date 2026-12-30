/**
 * sides.jsx — small scenes beside the stories on the pages about other places (the wider site's session), made as those in aside.jsx: 220 wide, the floor at y = 200,
 * everybody from people.jsx. They show what the text beside them says, and nothing more than that.
 */
import React from 'react';
import { FLOOR, Hand, LINE, Scene, Shade, Sheet } from './aside';
import { Child, Recorded } from './child';
import { Head, Person, TONES } from './people';

/** An open ward: one half of a curtain, some tape on the floor, and whoever comes by stops there. */
export const Curtain = () => (
  <Scene>
    <Shade x={52} /><Shade x={158} w={40} />
    <Person x={176} y={FLOOR - 6} k={1.2} as="nurse" look={0.7} hands={[[22.4, -18.7]]} />
    <path d="M100 40 H214" stroke={LINE} strokeWidth="5" strokeLinecap="round" />
    <g className="nfg-a-pass">
      <path d="M106 42 H170 Q174 120 168 190 Q160 197 152 190 Q144 183 136 190 Q128 197 120 190 Q112 183 104 190 Q100 116 106 42 Z" fill="var(--c-wash-deep)" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M121 46 Q118 120 120 184 M137 46 Q139 120 136 184 M154 46 Q152 120 153 184" fill="none" stroke="var(--c-pen-soft)" strokeWidth="2.4" strokeLinecap="round" />
    </g>
    <path d="M92 206 H214" stroke="var(--c-doctor)" strokeWidth="4" strokeDasharray="13 8" strokeLinecap="round" />
    <Person x={50} y={FLOOR} k={1.3} as="doctor" look={0.8} />
  </Scene>
);

/** Acting it out, for the sixth time. Whoever plays the colleague on the floor is perfectly well. */
export const Acted = () => (
  <Scene>
    {[1, 2, 3, 4, 5, 6].map((n) => <g key={n}><circle cx={20 + n * 26} cy="24" r="9.5" fill={n === 6 ? 'var(--c-doctor)' : '#fff'} stroke={n === 6 ? 'var(--c-doctor)' : LINE} strokeWidth="1.6" /><path d={`M${15.8 + n * 26} 24.4 l3.2 3.4 l5.4 -6.6`} fill="none" stroke={n === 6 ? '#fff' : 'var(--c-pen)'} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></g>)}
    <Shade x={92} w={74} />
    <path d="M196 124 L182 198 M196 124 L210 198 M196 124 V190" stroke={LINE} strokeWidth="3.6" strokeLinecap="round" /><rect x="186" y="92" width="20" height="34" rx="4.5" fill="var(--c-pen-dark)" /><circle cx="191.5" cy="99" r="2.6" fill="var(--c-wash-deep)" />
    <Person x={36} y={FLOOR - 8} k={1.15} as="nurse" look={0.75} hands={[[-22.4, -18.7]]} /><Hand x={72} y={158} as="nurse" />
    <g transform={`translate(160 ${FLOOR - 21}) rotate(-90) scale(1.05)`}><path d="M-15.4 -6 C-16.6 -20 -11 -30 0 -30 C11 -30 16.6 -20 15.4 -6 C14 1.6 -14 1.6 -15.4 -6 Z" fill={TONES.doctor.body} stroke={TONES.doctor.line} strokeWidth="1.4" /><Head y={-50} as="doctor" look={0.2} /></g>
    <g className="nfg-a-up"><Hand x={140} y={146} as="doctor" r={8} /></g>
  </Scene>
);

/** The one looks at a recording, the other talks about it, and they come out much the same. */
export const Alike = () => (
  <Scene>
    <Shade x={58} /><Shade x={162} />
    <rect x="20" y="28" width="76" height="52" rx="8" fill="#fff" stroke={LINE} strokeWidth="1.8" /><svg x="24" y="32" width="68" height="44" viewBox="0 0 68 44"><rect width="68" height="44" rx="5" fill="var(--c-wash-light)" /><Person x={34} y={56} k={0.72} as="doctor" look={0.3} hands={[]} /></svg>
    <path d="M132 28 H192 Q202 28 202 38 V66 Q202 76 192 76 H170 L160 88 L156 76 H132 Q122 76 122 66 V38 Q122 28 132 28 Z" fill="#fff" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" /><path d="M136 44 H188 M136 58 H172" stroke="var(--c-pen-soft)" strokeWidth="4" strokeLinecap="round" />
    <Person x={58} y={FLOOR} k={1.25} as="doctor" look={0.2} /><Person x={162} y={FLOOR} k={1.25} as="doctor" look={-0.2} />
    <path d="M100 148 q5 -6 10 0 t10 0 M100 160 q5 -6 10 0 t10 0" fill="none" stroke="var(--c-doctor)" strokeWidth="3.4" strokeLinecap="round" />
  </Scene>
);

/** The papers they had laid side by side are down for a moment: it is on the screen that they see it. */
export const Beyond = () => (
  <Scene>
    <rect x="42" y="16" width="136" height="80" rx="9" fill="#fff" stroke={LINE} strokeWidth="1.8" /><svg x="46" y="20" width="128" height="72" viewBox="-75 -43 150 86"><Recorded line={false} /></svg>
    <Shade x={64} /><Shade x={156} />
    <Person x={62} y={FLOOR} k={1.2} as="nurse" look={0.6} hands={[[-22.4, -18.7]]} /><Person x={158} y={FLOOR} k={1.2} as="doctor" look={-0.6} hands={[[22.4, -18.7]]} />
    <Sheet x={94} y={176} w={28} h={36} turn={-9} lines={3} /><Sheet x={126} y={176} w={28} h={36} turn={9} lines={3} /><Hand x={86} y={184} as="nurse" /><Hand x={134} y={184} as="doctor" />
  </Scene>
);

/** Busy with one thing: that is sharp, and the rest of the room isn't. */
export const Narrow = () => (
  <Scene>
    <g opacity="0.34"><Person x={190} y={FLOOR - 18} k={1.05} as="doctor" look={0.7} hands={[[-22.4, -18.7]]} /><Person x={136} y={FLOOR - 48} k={0.95} as="nurse" look={0.6} /><circle cx="66" cy="34" r="20" fill="#fff" stroke={LINE} strokeWidth="3" /><path d="M66 22 V34 L75 40" fill="none" stroke={LINE} strokeWidth="3.4" strokeLinecap="round" /></g>
    <Shade x={50} /><Shade x={124} w={40} />
    <path d="M92 178 H164 M102 178 V199 M154 178 V199" stroke={LINE} strokeWidth="5" strokeLinecap="round" /><Child x={128} y={163} k={1} />
    <Person x={48} y={FLOOR} k={1.3} as="doctor" look={0.95} hands={[[-22.4, -18.7]]} /><g className="nfg-a-up"><Hand x={90} y={146} as="doctor" /></g>
  </Scene>
);

/** The nurse, who knows the baby best, says something about it, and the others turn round to listen. */
export const Speaks = () => (
  <Scene>
    <Shade x={48} /><Shade x={118} w={44} /><Shade x={186} />
    <path d="M36 24 H98 Q108 24 108 34 V58 Q108 68 98 68 H66 L54 82 V68 H36 Q26 68 26 58 V34 Q26 24 36 24 Z" fill="#fff" stroke={TONES.nurse.line} strokeWidth="1.8" strokeLinejoin="round" /><path d="M40 39 H94 M40 52 H78" stroke="var(--c-pen-soft)" strokeWidth="4" strokeLinecap="round" />
    <path d="M82 178 H154 M92 178 V199 M144 178 V199" stroke={LINE} strokeWidth="5" strokeLinecap="round" /><Child x={118} y={163} />
    <Person x={46} y={FLOOR} k={1.3} as="nurse" look={0.8} hands={[[-22.4, -18.7]]} /><g className="nfg-a-up"><Hand x={84} y={150} as="nurse" /></g>
    <Person x={186} y={FLOOR} k={1.25} as="doctor" look={-0.9} hands={[[-22.4, -18.7], [22.4, -18.7]]} />
  </Scene>
);

/** Somebody who would like to, at a table with two cups, and the other chair still empty. */
export const Alone = () => (
  <Scene>
    <Shade x={60} /><Shade x={128} w={34} /><Shade x={184} w={26} />
    <path d="M168 198 V162 H200 V198 M200 162 V112" fill="none" stroke={LINE} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><rect x="164" y="156" width="40" height="9" rx="4.5" fill="var(--c-pen-soft)" stroke={LINE} strokeWidth="1.6" />
    <path d="M122 162 V198 M106 198 H138" stroke={LINE} strokeWidth="5" strokeLinecap="round" /><ellipse cx="122" cy="160" rx="34" ry="6.5" fill="var(--c-wash-cool)" stroke={LINE} strokeWidth="1.6" />
    {[106, 138].map((x) => <g key={x} transform={`translate(${x} 148)`}><path d="M-7 -6 H7 V2 Q7 8 1 8 H-1 Q-7 8 -7 2 Z M7 -4 q7 1 0 7" fill="#fff" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" /></g>)}
    <g className="nfg-a-up"><path d="M146 143 q-4 -6 0 -11 q4 -5 0 -11" transform="translate(-8 -4)" fill="none" stroke="var(--c-pen-soft)" strokeWidth="2.4" strokeLinecap="round" /></g>
    <Person x={58} y={FLOOR} k={1.35} as="other" look={0.9} />
  </Scene>
);

/** Somebody who is going to have an operation is asked, and has a question of their own. That text is twice as long as any other beside a scene, so halfway, where it comes to an emergency, a second one takes over: three publications, and each says something else about it. */
export const Patient = () => (
  <>
  <Scene>
    <Shade x={58} /><Shade x={160} w={46} />
    {[[70, TONES.doctor.line], [152, TONES.partner.line]].map(([x, line], n) => <g key={x} className={n ? 'nfg-a-up' : undefined}><path d={`M${x - 24} ${n ? 26 : 42} h48 q8 0 8 8 v22 q0 8 -8 8 h${n ? -14 : -30} l${n ? '-2 13 -10 -13' : '-10 13 -2 -13'} h${n ? -22 : -6} q-8 0 -8 -8 v-22 q0 -8 8 -8 z`} fill="#fff" stroke={line} strokeWidth="1.8" strokeLinejoin="round" /><text x={x} y={n ? 52 : 68} textAnchor="middle" fontSize="22" fontWeight="600" fill={line}>?</text></g>)}
    <path d="M122 178 H204 M132 178 V199 M194 178 V199" stroke={LINE} strokeWidth="5" strokeLinecap="round" />
    <Person x={160} y={176} k={1.2} as="partner" look={-0.8} /><Person x={56} y={FLOOR} k={1.3} as="doctor" look={0.8} />
  </Scene>
  <Scene>
    <Shade x={118} w={62} />
    {[36, 110, 184].map((x, n) => (
      <g key={x} transform={`translate(${x} 48)`} className={n === 2 ? 'nfg-a-up' : undefined}>
        <rect x="-31" y="-44" width="62" height="86" rx="6" fill="#fff" stroke={LINE} strokeWidth="1.8" /><path d="M-21 -33 h28" stroke="var(--c-pen-soft)" strokeWidth="3" strokeLinecap="round" />
        <rect x="-17" y="-22" width="26" height="19" rx="4" fill="var(--c-doctor-wash)" stroke="var(--c-doctor)" strokeWidth="1.8" /><path d="M9 -15 L18 -20 V-5 L9 -10 Z" fill="var(--c-doctor-wash)" stroke="var(--c-doctor)" strokeWidth="1.8" strokeLinejoin="round" />
        {n === 0 ? <path d="M-22 2 L22 -27" stroke="var(--c-brand)" strokeWidth="3" strokeLinecap="round" /> : null}
        {n === 0 ? <path d="M-6 16 l12 12 M6 16 l-12 12" stroke="var(--c-brand)" strokeWidth="3.4" strokeLinecap="round" /> : n === 1 ? <path d="M-8 22 l6 6 l11 -13" fill="none" stroke="var(--c-nurse)" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /> : <><path d="M-25 10 h19 q4 0 4 4 v12 q0 4 -4 4 h-10 l-5 6 v-6 h-4 q-4 0 -4 -4 v-12 q0 -4 4 -4 z" fill="#fff" stroke={TONES.doctor.line} strokeWidth="1.6" strokeLinejoin="round" /><text x="-15.5" y="26" textAnchor="middle" fontSize="15" fontWeight="600" fill={TONES.doctor.line}>?</text><path d="M7 22 l5 5 l10 -12" fill="none" stroke="var(--c-nurse)" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /></>}
      </g>
    ))}
    <Person x={148} y={184} k={1.1} as="doctor" look={-0.7} hands={[]} />
    <Head x={74} y={150} k={0.82} as="partner" look={0.5} /><path d="M87 163 Q92 146 114 148 Q142 151 162 166 V171 H86 Z" fill="#fff" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" />
    <rect x="52" y="170" width="126" height="10" rx="5" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.7" /><path d="M66 181 V197 M164 181 V197" stroke={LINE} strokeWidth="4.6" strokeLinecap="round" /><Hand x={110} y={146} as="doctor" /><Hand x={124} y={148} as="doctor" />
  </Scene>
  </>
);

/** Two who sit down together. The recording lies there, shut, and there is no hurry. */
export const Later = () => (
  <Scene>
    <Shade x={110} w={86} />
    {[40, 180].map((x) => <g key={x}><path d={`M${x - 15} 198 V168 M${x + 15} 198 V168`} stroke={LINE} strokeWidth="5" strokeLinecap="round" /><rect x={x - 20} y="164" width="40" height="9" rx="4.5" fill="var(--c-pen-soft)" stroke={LINE} strokeWidth="1.6" /></g>)}
    <Person x={40} y={168} k={1.15} as="nurse" look={0.7} /><Person x={180} y={168} k={1.15} as="doctor" look={-0.7} />
    <path d="M110 170 V198 M92 198 H128" stroke={LINE} strokeWidth="5" strokeLinecap="round" /><ellipse cx="110" cy="168" rx="36" ry="6.5" fill="var(--c-wash-cool)" stroke={LINE} strokeWidth="1.6" />
    <rect x="92" y="156" width="36" height="7" rx="3.5" fill="var(--c-colleague-cap)" stroke={LINE} strokeWidth="1.6" />
  </Scene>
);

/** As far as the camera sees, everybody is at their best. The third is just out of the picture, with a cup. */
export const Knowing = () => (
  <Scene>
    <path d="M50 92 L158 44 V200 H92 Z" fill="var(--c-doctor)" opacity="0.09" />
    <Shade x={30} w={24} /><Shade x={86} w={24} /><Shade x={122} w={24} /><Shade x={184} w={30} />
    <path d="M30 104 L14 198 M30 104 L46 198" stroke={LINE} strokeWidth="4" strokeLinecap="round" /><rect x="8" y="76" width="44" height="32" rx="7" fill="var(--c-wash-cool)" stroke={LINE} strokeWidth="1.8" /><circle cx="44" cy="92" r="9" fill="var(--c-pen-dark)" />
    <Person x={84} y={FLOOR} k={1.08} as="nurse" look={-0.35} hands={[[-19, -4], [19, -4]]} /><Person x={124} y={FLOOR} k={1.08} as="doctor" look={-0.35} hands={[[-19, -4], [19, -4]]} />
    <g transform="rotate(7 186 200)"><Person x={186} y={FLOOR} k={1.12} as="other" look={0.8} hands={[[-22.4, -18.7]]} /><g transform="translate(212 172)"><path d="M-7 -7 H7 V3 Q7 9 1 9 H-1 Q-7 9 -7 3 Z M7 -5 q7 1 0 7" fill="#fff" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" /></g></g>
  </Scene>
);
