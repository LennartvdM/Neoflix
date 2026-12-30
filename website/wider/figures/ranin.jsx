/**
 * ranin.jsx — what Leiden ran into (How do we start?): each thing as it goes wrong, or as it was solved, beside the table's own words. Seven rows, so a list with a scene in front of each, and no cards.
 */
import React from 'react';
import { edge, real } from './filmed.js';
import { Recorded } from './child';
import { Head, Person, TONES } from './people';

export const LINE = 'var(--c-pen)';
export const Stroke = ({ d, w = 4, c = LINE, ...more }) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" {...more} />;
export const Hand = ({ x, y, as, r = 6.4 }) => <circle cx={x} cy={y} r={r} fill="var(--c-wash-white)" stroke={TONES[as].line} strokeWidth="1.5" />;
export const Screen = ({ x, y, k = 1, children }) => <g transform={`translate(${x} ${y}) scale(${k})`}><rect x="-76" y="-44" width="152" height="88" rx="10" fill="var(--c-wash)" stroke={LINE} strokeWidth={1.8 / k} />{children ? <g className="nfg-film">{children}</g> : <Recorded />}</g>;
export const Paper = ({ x, y, w = 30, h = 38, turn = 0 }) => <g transform={`translate(${x} ${y}) rotate(${turn})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx="3" fill="#fff" stroke={LINE} strokeWidth="1.6" /><Stroke d={`M${-w / 2 + 6} ${-h / 2 + 9} h${w - 12} M${-w / 2 + 6} ${-h / 2 + 16} h${w - 12} M${-w / 2 + 6} ${-h / 2 + 23} h${(w - 12) * 0.6}`} w={2.2} c="var(--c-pen-soft)" /></g>;
export const Back = ({ x, y, k, as }) => <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M-24 46 Q-22 21 0 21 Q22 21 24 46 Z" fill={TONES[as].body} stroke={TONES[as].line} strokeWidth="1.6" /><Head as={as} turned /></g>;
export const Chair = ({ x, y = 124 }) => <><Stroke d={`M${x - 15} ${y} V${y - 28} M${x + 15} ${y} V${y - 28}`} w={4} /><rect x={x - 20} y={y - 33} width="40" height="8" rx="4" fill="var(--c-pen-soft)" stroke={LINE} strokeWidth="1.5" /></>;

/** It has stood there for a while: a spider has moved in. */
const Forgot = () => (
  <>
    <Stroke d="M54 52 L34 124 M54 52 L74 124 M54 52 V116" /><rect x="22" y="16" width="62" height="42" rx="9" fill="var(--c-wash-cool)" stroke={LINE} strokeWidth="1.8" /><circle cx="38" cy="37" r="12.5" fill="var(--c-pen-dark)" />
    <Stroke d="M84 28 L104 14 M84 56 L108 58 M84 40 L112 34 M104 14 Q104 26 112 34 Q106 46 108 58 M95 20.6 Q95 30 100 36.4 Q95 46 97 57 M88 25 Q88 33 91 38.4 Q88 47 89 56.4" w={1.3} c="var(--c-senior-body)" />
    <Stroke d="M107 58 V78" w={1.1} c="var(--c-senior-body)" /><circle cx="107" cy="81" r="3.6" fill="var(--c-senior)" /><Stroke d="M103.6 79 l-4 -3 M103.4 82 l-4.4 1 M110.4 79 l4 -3 M110.6 82 l4.4 1" w={1.1} c="var(--c-senior)" />
    <Person x={158} y={124} k={1.12} as="doctor" look={0.8} />
  </>
);
/** Where is it off to? */
const Where = () => (
  <>
    <Person x={56} y={124} k={1.24} as="nurse" look={0.85} hands={[[-22.4, -18.7], [28, -34]]} />
    <g transform="translate(163 54) rotate(7)"><rect x="-31" y="-20" width="62" height="40" rx="6" fill="var(--c-wash)" stroke={LINE} strokeWidth="1.6" /><svg x="-30" y="-19" width="60" height="38" viewBox="-60 -36 118 74" preserveAspectRatio="xMidYMid slice"><Recorded who={false} line={false} /></svg></g>
    <Stroke d="M112 46 h12 M106 56 h16 M111 66 h11" w={2.6} c="var(--c-pen-soft)" />
  </>
);
/** Looking in first, from the door. */
const Nervous = () => (
  <>
    <Screen x={66} y={38} k={0.68} /><Back x={42} y={98} k={0.66} as="doctor" /><Back x={92} y={98} k={0.66} as="other" />
    <Person x={160} y={124} k={1.12} as="nurse" look={-0.85} hands={[]} />
    <rect x="164" y="6" width="36" height="120" fill="var(--c-wash-light)" /><path d="M164 126 V10 H198 V126" fill="var(--c-rule)" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" /><circle cx="173" cy="72" r="3.4" fill={LINE} /><Hand x={164} y={88} as="nurse" />
  </>
);
const Hear = () => (
  <>
    <Screen x={62} y={50} k={0.74}><rect x="-75" y="-43" width="150" height="86" rx="9" fill={real('wall')} /><path d="M-75 24 H75 V34 Q75 43 66 43 H-66 Q-75 43 -75 34 Z" fill={real('floorLit')} /><Person x={-20} y={38} k={0.98} as="nurse" look={0.5} film /><path d="M12 -36 H54 Q62 -36 62 -28 V-10 Q62 -2 54 -2 H24 L10 8 L13 -2 Q5 -3 5 -10 V-28 Q5 -36 12 -36 Z" fill="#fff" stroke={edge('nurse')} strokeWidth="1.8" strokeLinejoin="round" /><circle cx="22" cy="-19" r="2.2" fill="var(--c-pen-soft)" /><circle cx="33.5" cy="-19" r="2.2" fill="var(--c-pen-soft)" /><circle cx="45" cy="-19" r="2.2" fill="var(--c-pen-soft)" /></Screen>
    <g transform="rotate(-9 156 124)"><Person x={156} y={124} k={1.24} as="doctor" look={-0.55} hands={[[22.4, -18.7]]} /><Hand x={127} y={62} as="doctor" r={8} /></g>
  </>
);
/** What the chair takes along, and somebody who takes over half of it. */
const Load = () => (
  <>
    <Person x={62} y={124} k={1.16} as="doctor" look={0.5} hands={[]} />
    <g><rect x="76" y="92" width="54" height="9" rx="3" fill="#fff" stroke={LINE} strokeWidth="1.6" /><rect x="80" y="82" width="50" height="10" rx="3" fill="var(--c-wash-deep)" stroke={LINE} strokeWidth="1.6" /><rect x="77" y="73" width="52" height="9" rx="3" fill="#fff" stroke={LINE} strokeWidth="1.6" /><rect x="82" y="62" width="46" height="11" rx="3" fill="var(--c-nurse-pale)" stroke={LINE} strokeWidth="1.6" /><rect x="78" y="54" width="52" height="8" rx="3" fill="#fff" stroke={LINE} strokeWidth="1.6" /><g transform="rotate(-6 104 47)"><rect x="80" y="43" width="50" height="9" rx="3" fill="var(--c-wash-deep)" stroke={LINE} strokeWidth="1.6" /><rect x="84" y="34" width="42" height="9" rx="3" fill="#fff" stroke={LINE} strokeWidth="1.6" /></g></g>
    <Hand x={82} y={104} as="doctor" /><Hand x={108} y={105} as="doctor" />
    <Person x={164} y={124} k={1.16} as="nurse" look={-0.85} hands={[[22.4, -18.7]]} /><Hand x={137} y={62} as="nurse" />
  </>
);
/** One of them is there, on a chair. */
const Online = () => (
  <>
    <Chair x={40} /><Chair x={100} /><Chair x={160} />
    <Person x={40} y={95} k={0.96} as="nurse" look={0.7} /><Person x={160} y={95} k={0.96} as="doctor" look={-0.7} />
    <clipPath id="nfg-ran-a"><rect x="76" y="50" width="48" height="33" rx="3" /></clipPath><rect x="73" y="47" width="54" height="39" rx="5" fill="var(--c-wash-cool)" stroke={LINE} strokeWidth="1.8" /><g clipPath="url(#nfg-ran-a)" className="nfg-film"><rect x="76" y="50" width="48" height="33" fill={real('wall')} /><path d="M80 90 Q82 78 100 78 Q118 78 120 90 Z" fill={real('doctor')} /><Head x={100} y={68} k={0.6} as="doctor" look={0.2} film /></g><path d="M68 86 H132 L128 91 H72 Z" fill="var(--c-pen-soft)" stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
  </>
);
/** Where one always stands for a moment: at the coffee. */
const Reach = () => (
  <>
    <Paper x={48} y={44} w={46} h={60} /><circle cx="48" cy="18" r="3.4" fill="var(--c-doctor)" /><rect x="34" y="56" width="17" height="11" rx="2" fill="var(--c-nurse-pale)" />
    <Person x={114} y={124} k={1.2} as="nurse" look={-0.7} hands={[[22.4, -18.7]]} />
    <g transform="translate(81 97)"><path d="M-8 -9 H8 V3 Q8 10 1 10 H-1 Q-8 10 -8 3 Z M-8 -6 q-8 1 0 8" fill="#fff" stroke={LINE} strokeWidth="1.7" strokeLinejoin="round" /></g><Hand x={90} y={97} as="nurse" />
    <Person x={172} y={122} k={0.84} as="other" look={-0.8} />
  </>
);
const RAN = {
  'People forgot to record': Forgot, 'It wasn’t clear what would happen to a recording': Where, 'Some people were nervous about being recorded': Nervous, 'You couldn’t hear what was said': Hear,
  'It’s a lot of work for one chair': Load, 'Not everybody can come': Online, 'What comes out of it has to reach everybody': Reach,
};
/** Rows of two, a scene in front of each (`scenes`: by the row's first words). */
export const Told = ({ part, line, scenes }) => (
  <dl className="nfg-ran-of">
    {part.rows.map(([what, did]) => { const It = scenes[what]; return <div key={what}>{It ? <svg viewBox="0 0 200 132" aria-hidden="true"><It /></svg> : null}<dt>{what}</dt><dd>{line(did)}</dd></div>; })}
  </dl>
);
export const RanInto = (props) => <Told {...props} scenes={RAN} />;
