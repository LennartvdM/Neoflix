/**
 * keeps.jsx — how long it is kept. In Leiden it's a thing one can see: a recording that is there until it has been used, or that lies in the child's record. Elsewhere it is time, on one
 * line. The line first is two months long, and 28 and 45 days are bars one can compare; then Melbourne comes, the line becomes seven years, and the two others are what they are on
 * that. Vienna doesn't say, so there is no bar.
 */
import React from 'react';
import Walk from './Walk';
import { Recorded } from './child';
import { Close, Rack, Recording, Room, Says, Set } from './props';

const YEARS = 7 * 365.25;
const TITLES = ['Leiden, people recognisable', 'Leiden, hands only', 'Philadelphia', 'Melbourne', 'Vienna', 'Your ward'];
/** How many days the whole width is, in how many pieces, and how many rows there are: at the stops that are about time. */
const TIME = { 2: [60, 2, 2], 3: [YEARS, 7, 3], 4: [YEARS, 7, 4] };
const BARS = [['days28', 28, '28 days', 'University hospital'], ['days45', 45, '45 days', 'Children’s Hospital'], ['years', YEARS, 'Seven years', 'Melbourne'], ['unknown', null, 'Not described', 'Vienna']];
const FOOT = { 2: 'The whole width is two months', 3: 'Now the whole width is seven years', 4: 'The whole width is seven years' };
const [LEFT, LONG, TOP, ROW, HIGH] = [178, 352, 70, 62, 34];

function Keeps({ at: n, lit }) {
  const [days, pieces, rows] = TIME[n] || [n < 2 ? 60 : YEARS, 0, 0];
  const gone = n === 0 && lit === 'gone';
  const copied = n === 1 && lit === 'parents';
  const wide = (d) => LONG * Math.min(1.03, d / days);
  const foot = TOP + ((rows || 4) - 1) * ROW + HIGH + 14;
  return (
    <Room title={TITLES[n]} floor={!rows}>
      {/* Behind a lock, and a few who can open it; and once it has been used it goes. */}
      <Set on={n === 0}>
        <Rack x={92} y={232} k={1.3} locked />
        <g transform="translate(350 146) scale(1.72)"><rect x="-76" y="-44" width="152" height="88" rx="8" className="screen" /><g className="there" opacity={gone ? 0 : 1}><Recorded /></g></g>
        <Recording x={350} y={gone ? 212 : 146} k={1.6} on={gone} gone={gone} />
        <Close is="used" lit={lit} them={[['doctor', 250], ['nurse', 350], ['guide', 450]]} k={1.6} turned />
      </Set>
      {/* The child's record, and the recording in it. */}
      <Set on={n === 1}>
        <g data-is="record" className={`nfg-has${lit === 'record' ? ' lit' : ''}`} transform="translate(-50 -56) scale(1.5)"><path d="M60 92 h56 l14 16 h92 q10 0 10 10 v112 q0 10 -10 10 h-162 q-10 0 -10 -10 v-128 q0 -10 10 -10 z" className="box" /><rect x="66" y="126" width="150" height="100" rx="6" className="paper" /></g>
        <Close is="parents" lit={lit} them={[['parent', 384, copied ? 0.5 : -0.6, copied ? [[-27, -22], [14, -26]] : undefined], ['partner', 482, copied ? -0.5 : -0.7, copied ? [[-14, -26], [27, -22]] : undefined]]} k={1.9} />
      </Set>
      <Recording x={161} y={208} k={1.9} on={n === 1} />
      <Recording x={copied ? 433 : 161} y={copied ? 344 : 208} k={copied ? 1.1 : 1.9} on={n === 1} />
      <Set on={!!rows}><g className="moves" style={{ transform: `translateY(${rows ? (4 - rows) * ROW * 0.4 : 0}px)` }}>
        {pieces ? Array.from({ length: pieces }, (_, k) => <path key={k} d={`M${LEFT + (LONG * (k + 1)) / pieces} ${TOP - 14} V${foot}`} className="piece" />) : null}
        {BARS.map(([is, d, long, where], k) => (
          <g key={is} data-is={is} className={`kept${k < rows ? ' on' : ''}${lit === is || (lit === 'small' && k < 2) ? ' lit' : ''}`} transform={`translate(0 ${TOP + k * ROW})`}>
            <text x="20" y="15" className="many">{long}</text><text x="20" y="32" className="where">{where}</text>
            {d ? <g className="long" style={{ transform: `translate(${LEFT}px, 0px) scaleX(${wide(d) / LONG})` }}><rect width={LONG} height={HIGH} /></g> : <path d={`M${LEFT + LONG * 0.4} 0 H${LEFT + 6} q-6 0 -6 6 V${HIGH - 6} q0 6 6 6 H${LEFT + LONG * 0.4}`} className="unknown" />}
            {/* (Longer only if somebody agrees.) */}
            {k < 2 ? <rect x={LEFT + wide(d)} y="0" width={LONG * 0.12} height={HIGH} className={`more${n === 2 && lit === 'consent' ? ' on' : ''}`} /> : null}
          </g>
        ))}
        <path d={`M${LEFT} ${TOP - 14} V${foot}`} className="axis" />
      </g></Set>
      <text x="20" y="376" className="many">{FOOT[n]}</text>
      <Set on={n === 4}><Close is="team" lit={lit} them={[['guide', 436, -0.3], ['doctor', 500, -0.5]]} k={1} y={392} /></Set>
      <Set on={n === 5}>
        <g data-is="when" className={`nfg-has${lit === 'when' ? ' lit' : ''}`} transform="translate(-250 -84) scale(1.7)"><rect x="270" y="86" width="112" height="102" rx="9" className="paper" /><path d="M270 112 h112" className="axis" /><path d="M294 78 v16 M358 78 v16" className="leg" />{Array.from({ length: 12 }, (_, d) => <rect key={d} x={284 + (d % 4) * 23} y={122 + Math.floor(d / 4) * 20} width="15" height="12" rx="3" className={d === 9 ? 'day it' : 'day'} />)}</g>
        <Close is="who" names={['staff']} lit={lit} them={[['nurse', 122, 0.6]]} k={2.1} y={402} />
        <Close is="staff" names={['who']} lit={lit} them={[['doctor', 402, -0.6], ['nurse', 496, -0.6]]} k={1.8} />
      </Set>
      <Says x={402} y={362} says={n === 5 && lit === 'staff' ? 'yes' : null} />
    </Room>
  );
}
export const HowLong = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={Keeps} />;
