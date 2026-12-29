/**
 * got.jsx — what Leiden got out of being recorded (Being recorded yourself): the four lines, each with a small scene over it. What is on a screen has the colours of the footage, who looks at it is pale.
 * The lines are the part's own.
 */
import React from 'react';
import { edge, real } from '../../travelling/film/palette.js';
import { Recorded } from './child';
import { Head, Person, TONES } from './people';

const LINE = '#8b9ac2';
const Screen = ({ x, y, w, h, id, children }) => (
  <g transform={`translate(${x} ${y})`}>
    <clipPath id={id}><rect width={w} height={h} rx="8" /></clipPath>
    <g clipPath={`url(#${id})`} className="nfg-film"><rect width={w} height={h} fill={real('wall')} /><rect y={h * 0.76} width={w} height={h * 0.24} fill={real('floorLit')} />{children}</g>
    <rect width={w} height={h} rx="8" fill="none" stroke={LINE} strokeWidth="1.8" />
  </g>
);
const Hand = ({ x, y, as, r = 7, film }) => <circle cx={x} cy={y} r={r} fill={film ? real(`${as}Skin`) : '#fbfcff'} stroke={film ? edge(as) : TONES[as].line} strokeWidth="1.6" />;

/** A hand on one's own cap, on the recording; and there it is again. */
const SCRATCH = [[17, -63], [-22.4, -18.7]];
const Unaware = () => (
  <>
    <Screen x={14} y={22} w={122} h={92} id="nfg-got-a"><Person x={62} y={86} k={0.98} as="doctor" look={0.55} film hands={SCRATCH} /></Screen>
    <Person x={194} y={160} k={1.42} as="doctor" look={-0.9} hands={SCRATCH} />
  </>
);
/** One holds something out, and the other is looking somewhere else; now they look at each other. */
const Each = () => (
  <>
    <Screen x={46} y={12} w={168} h={92} id="nfg-got-b">
      <Person x={52} y={86} k={0.96} as="nurse" look={0.9} film hands={[[-22.4, -18.7]]} />
      <rect x="77" y="54" width="22" height="15" rx="3" fill="#fff" stroke={edge('nurse')} strokeWidth="1.4" /><Hand x={76} y={63} as="nurse" r={5} film />
      <Person x={128} y={86} k={0.96} as="doctor" look={0.95} film />
    </Screen>
    <Head x={92} y={140} k={1.16} as="nurse" look={0.95} /><Head x={168} y={140} k={1.16} as="doctor" look={-0.95} />
  </>
);
/** What one thought, and the recording itself, which goes on over the edge. */
const Frames = ({ x, y, n, k = 1 }) => <g transform={`translate(${x} ${y}) scale(${k})`}>{Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${i * 40} 0)`}><svg aria-hidden="true" width="37" height="26" viewBox="-60 -30 118 66" preserveAspectRatio="xMidYMid slice"><Recorded who={false} line={false} /></svg><rect width="37" height="26" rx="3" fill="none" stroke={LINE} strokeWidth="1.5" /></g>)}</g>;
const Long = () => (
  <>
    <Person x={62} y={110} k={1.12} as="nurse" look={0.7} />
    <circle cx="101" cy="47" r="3.4" fill="#fff" stroke={LINE} strokeWidth="1.6" /><circle cx="112" cy="39" r="5" fill="#fff" stroke={LINE} strokeWidth="1.6" /><rect x="122" y="10" width="68" height="44" rx="20" fill="#fff" stroke={LINE} strokeWidth="1.8" /><Frames x={137.5} y={19} n={1} />
    <Frames x={14} y={126} n={6} /><g className="nfg-film"><path d="M260 126 H257 Q254 126 254 129 V149 Q254 152 257 152 H260 Z" fill={real('wood')} /></g><path d="M260 126 H257 Q254 126 254 129 V149 Q254 152 257 152 H260" fill="none" stroke={LINE} strokeWidth="1.5" />
  </>
);
/** Why it is done like that, from the one who does it. */
const Why = () => (
  <>
    <Person x={72} y={160} k={1.3} as="nurse" look={0.85} hands={[[-22.4, -18.7], [27, -30]]} /><Person x={196} y={160} k={1.3} as="doctor" look={-0.85} />
    <path d="M92 6 H164 Q174 6 174 16 V54 Q174 64 164 64 H124 L110 76 L112 64 H92 Q82 64 82 54 V16 Q82 6 92 6 Z" fill="#fff" stroke={LINE} strokeWidth="1.8" strokeLinejoin="round" />
    <clipPath id="nfg-got-c"><rect x="83" y="7" width="90" height="56" rx="9" /></clipPath><g clipPath="url(#nfg-got-c)"><g transform="translate(128 30) scale(0.78)"><Recorded bare /></g></g>
  </>
);
const SCENES = [Unaware, Each, Long, Why];
export const Got = ({ part, line }) => <ul className="nfg-got-of">{part.lines.map((text, n) => { const It = SCENES[n]; return <li key={text}><svg viewBox="0 0 260 168" aria-hidden="true"><It /></svg><p>{line(text)}</p></li>; })}</ul>;
