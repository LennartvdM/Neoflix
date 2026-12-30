/**
 * grew.jsx — how it grew in Leiden (How do we start?): what was recorded, and who looked at it, three times, and each time there is more of both. The words are the table's own. How many sit there is not
 * a count: “mostly with doctors” in the second, and doctors and nurses in the third.
 */
import React from 'react';
import { edge, real } from './filmed.js';
import { Child, Recorded } from './child';
import { Person } from './people';
import { Back, LINE, Screen, Stroke } from './ranin';

/** Only the child and the hands, on somebody's desk. */
const Research = () => (
  <>
    <Person x={46} y={132} k={1.12} as="guide" look={0.75} hands={[]} />
    <Stroke d="M20 118 V148 M136 118 V148" w={5} /><rect x="10" y="108" width="136" height="11" rx="5" fill="#fff" stroke={LINE} strokeWidth="1.8" />
    <rect x="80" y="64" width="58" height="40" rx="5" fill="var(--c-pen-dark)" /><svg x="84" y="68" width="50" height="32" viewBox="-60 -36 118 74" preserveAspectRatio="xMidYMid slice"><Recorded who={false} line={false} /></svg><path d="M74 103 H144 L140 108 H78 Z" fill="var(--c-pen-soft)" stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
  </>
);
const Weekly = () => (
  <>
    <Screen x={96} y={50} k={0.94}><Recorded who={false} /></Screen>
    <Back x={30} y={114} k={0.78} as="doctor" /><Back x={74} y={114} k={0.78} as="doctor" /><Back x={118} y={114} k={0.78} as="doctor" /><Back x={162} y={114} k={0.78} as="nurse" />
  </>
);
/** The whole room, and one can hear it. */
const Whole = () => (
  <>
    <clipPath id="nfg-grew-a"><rect x="44" y="5" width="168" height="84" rx="8" /></clipPath>
    <g clipPath="url(#nfg-grew-a)" className="nfg-film">
      <rect x="44" y="5" width="168" height="84" fill={real('wall')} /><rect x="44" y="62" width="168" height="27" fill={real('floorLit')} /><rect x="44" y="59" width="168" height="3" fill={real('low')} opacity="0.6" />
      <Person x={104} y={70} k={0.6} as="nurse" look={0.5} film hands={[]} /><Person x={150} y={70} k={0.6} as="doctor" look={-0.5} film hands={[]} />
      <Stroke d="M108 66 V84 M146 66 V84" w={3} c={edge('steel')} /><rect x="98" y="60" width="58" height="7" rx="3.5" fill={real('sheet')} stroke={edge('sheet')} strokeWidth="1.2" /><Child x={127} y={53} k={0.56} film />
      <Person x={70} y={84} k={0.72} as="doctor" look={0.8} film /><Person x={188} y={84} k={0.72} as="nurse" look={-0.8} film />
    </g>
    <rect x="44" y="5" width="168" height="84" rx="8" fill="none" stroke={LINE} strokeWidth="1.8" /><Stroke d="M34 36 q-6 11 0 22 M25 30 q-10 17 0 34 M222 36 q6 11 0 22 M231 30 q10 17 0 34" w={2.8} c="var(--c-doctor)" />
    {[['nurse', 28], ['doctor', 78], ['nurse', 128], ['doctor', 178], ['nurse', 228]].map(([as, x]) => <Back key={x} x={x} y={114} k={0.78} as={as} />)}
  </>
);
const SCENES = [[Research, 156], [Weekly, 192], [Whole, 256]];
export const Grew = ({ part }) => (
  <ol className="nfg-grew-of">
    {part.rows.map(([from, what, why], n) => {
      const [It, wide] = SCENES[n];
      return <li key={from}><svg viewBox={`0 0 ${wide} 150`} preserveAspectRatio="xMidYMax slice" className={n ? undefined : 'low'} aria-hidden="true"><It /></svg><b>{from}</b><p>{what === 'The same' ? 'The same recordings' : what}.</p><small>{why}</small></li>;
    })}
  </ol>
);
