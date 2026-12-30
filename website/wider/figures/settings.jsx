/**
 * settings.jsx — how to set the camera (What do you record?): under each line what it does to the picture. Two of them are to scale: a picture of 1080 lines round one of 720, and in the same
 * movement twice as many pictures at sixty a second as at thirty. The lines are the part's own.
 */
import React, { useId } from 'react';
import { edge, real } from './filmed.js';
import { Child, Recorded } from './child';
import { Person } from './people';

const HAND = { fill: real('gloves'), stroke: edge('gloves'), strokeWidth: 1.4 };
/** The same movement, in so many pictures. */
const Moves = ({ y, n }) => <>{Array.from({ length: n }, (_, k) => { const f = k / (n - 1); return <circle key={k} cx={44 + f * 106} cy={y - Math.sin(f * Math.PI) * 17} r="8" {...HAND} opacity={0.35 + 0.65 * f} />; })}</>;
const Exposed = () => {
  const id = useId().replace(/:/g, '');
  return <><clipPath id={id}><rect x="-76" y="-44" width="152" height="88" rx="8.5" /></clipPath><g transform="translate(80 47) scale(0.947)"><g clipPath={`url(#${id})`}><rect x="-76" y="-44" width="152" height="88" className="glass" /><Recorded /><rect x="-76" y="-45" width="50" height="90" fill="var(--c-doctor-body)" opacity="0.5" /><rect x="26" y="-45" width="50" height="90" fill="var(--c-screen-light)" opacity="0.5" /><path d="M-26 -44 V44 M26 -44 V44" stroke="#fff" strokeWidth="2.4" /></g><rect x="-76" y="-44" width="152" height="88" rx="8.5" className="edge" /></g></>;
};
const SHOWS = [
  <><rect x="8" y="6" width="144" height="81" rx="5" className="glass" /><rect x="8" y="33" width="96" height="54" rx="4" className="less" /><text x="145" y="22" textAnchor="end">1080p</text><text x="97" y="49" textAnchor="end">720p</text></>,
  <><text x="4" y="37">30</text><Moves y={40} n={5} /><text x="4" y="80">60</text><Moves y={83} n={9} /></>,
  <><path d="M34 26 V14 q0 -6 6 -6 H52 M108 8 h12 q6 0 6 6 V26 M126 68 V80 q0 6 -6 6 H108 M52 86 H40 q-6 0 -6 -6 V68" className="corners" /><rect x="40" y="14" width="80" height="66" rx="4" fill={real('wall')} /><Child x={81} y={50} k={0.92} film /><g transform="translate(144 76)"><path d="M-6 -3 v-6 a6 6 0 0 1 12 0 v6" className="shackle" /><rect x="-10" y="-4" width="20" height="15" rx="3.5" className="lock" /></g></>,
  <Exposed />,
  <><Person x={46} y={90} k={1.08} as="doctor" look={0.7} /><rect x="42" y="68" width="8" height="12" rx="4" className="lock" /><path d="M46 80 v6" className="shackle" />{[7, 13, 21, 12, 25, 16, 9, 18, 11, 6].map((h, k) => <rect key={k} x={80 + k * 7.4} y={34 - h} width="4" height={h * 2} rx="2" fill="var(--c-doctor)" />)}</>,
];
export const Settings = ({ part, line }) => (
  <ul className="nfg-set-so">{part.lines.map((text, n) => <li key={text}><svg viewBox="7 0 160 94" aria-hidden="true">{SHOWS[n]}</svg><p>{line(text)}</p></li>)}</ul>
);
