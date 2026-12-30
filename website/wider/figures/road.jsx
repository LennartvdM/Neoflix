/**
 * road.jsx — to arrange with IT (How long do you keep it?): the road of a recording, from the camera to the day it is deleted, with what has to be arranged at each
 * place on it. The words are the part's own lines, in their own order.
 */
import React from 'react';
import { Recorded } from './child';

/** The recording itself, all along the road; where it has been deleted only its outline is left. */
const Rec = ({ x = 0, y = 0, k = 1, gone }) => <g transform={`translate(${x} ${y}) scale(${k})`}>{gone ? null : <g transform="scale(0.36)"><rect x="-76" y="-44" width="152" height="88" rx="9" fill="var(--c-wash)" /><Recorded who={false} /></g>}<rect x="-27.4" y="-16" width="54.8" height="32" rx="4" className={gone ? 'rec gone' : 'rec'} /></g>;
const Folder = ({ x = 0, y = 0, k = 1, children }) => <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M-44 -30 h26 l8 9 h46 q8 0 8 8 v38 q0 8 -8 8 h-80 q-8 0 -8 -8 v-47 q0 -8 8 -8 z" className="box" />{children}</g>;
const PLACES = [
  // From the camera, over the network, and not in somebody's pocket.
  <><rect x="14" y="34" width="50" height="34" rx="8" className="box" /><circle cx="32" cy="51" r="10" className="dark" /><path d="M39 68 L26 104 M39 68 L52 104" className="line" /><path d="M70 51 H94" className="net" /><Rec x={128} y={51} k={0.98} /><g transform="translate(110 90)"><rect x="-17" y="-8" width="24" height="16" rx="3" className="box" /><rect x="7" y="-5" width="10" height="10" className="paper" /><path d="M-22 14 L22 -14" className="crossed" /></g></>,
  <><Folder x={80} y={64}><Rec x={0} y={-3} k={0.9} /><g transform="translate(30 20)"><rect x="-13" y="-4" width="26" height="20" rx="4" className="lock" /><path d="M-7 -4 v-5 a7 7 0 0 1 14 0 v5" className="shackle" /></g></Folder></>,
  <><Folder x={98} y={48} k={0.72} /><Folder x={62} y={74} k={0.86}><Rec y={3} k={0.62} /></Folder></>,
  <><Rec x={80} y={46} k={1.3} /><rect x="34" y="76" width="92" height="22" rx="5" className="paper" /><path d="M43 87 h34 M86 87 h31" className="lines" /></>,
  <><Rec x={80} y={56} k={1.5} gone /></>,
];
export const Road = ({ part, line }) => (
  <ol className="nfg-road-of">
    {part.lines.map((text, n) => <li key={text}><svg viewBox="0 0 160 112" aria-hidden="true">{PLACES[n]}</svg><p>{line(text)}</p></li>)}
  </ol>
);
