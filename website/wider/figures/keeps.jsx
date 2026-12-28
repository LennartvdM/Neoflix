/**
 * keeps.jsx — how long it is kept: one recording after another, and time on one line. The line first is two months long, and 28 and 45 days are bars one can
 * compare; then Melbourne comes, the line becomes seven years, and the two others are what they are on that. Vienna doesn't say, so there is no bar.
 */
import React from 'react';
import Walk from './Walk';
import { FRONT, Folk, Near, Rack, Recording, Room, Says, Screen, Set } from './props';

const at = (as, is, x, y, more) => ({ as, is, x, y, ...more });
const YEARS = 7 * 365.25;
const STOPS = [
  { title: 'Leiden, people recognisable', screen: true, people: [at('doctor', 'used', 130, FRONT), at('nurse', 'used', 205, FRONT), at('nurse', 'used', 280, FRONT), at('doctor', 'used', 355, FRONT), at('chair', 'used', 430, FRONT)] },
  { title: 'Leiden, hands only', record: true, people: [at('parent', 'parents', 330, FRONT, { look: 200 }), at('partner', 'parents', 402, FRONT, { look: 200 })] },
  { title: 'Philadelphia', scale: 60, bars: 2, people: [at('nurse', 'who', 70, FRONT, { look: 300 }), at('other', 'who', 144, FRONT, { look: 300 })] },
  { title: 'Melbourne', scale: YEARS, bars: 3, people: [at('nurse', 'they', 70, FRONT, { look: 300 }), at('doctor', 'they', 144, FRONT, { look: 300 })] },
  { title: 'Vienna', scale: YEARS, bars: 4, people: [at('grey', 'team', 70, FRONT, { look: 300 }), at('grey', 'team', 144, FRONT, { look: 300 })] },
  { title: 'Your ward', plan: true, people: [at('nurse', 'who', 180, FRONT, { look: 330 }), at('doctor', 'staff', 420, FRONT, { look: 330 }), at('nurse', 'staff', 492, FRONT, { look: 330 })] },
];
const BARS = [['days28', 28, '28 days', 'University hospital'], ['days45', 45, '45 days', 'Children’s Hospital'], ['years', YEARS, 'Seven years', 'Melbourne'], ['unknown', null, '?', 'Vienna']];
const FOOT = ['On a protected server in the hospital', 'On the same server', 'The whole width is two months', 'Now the whole width is seven years', 'The whole width is seven years', null];
const [LEFT, LONG] = [178, 352];
const THINGS = ['gone', 'record', 'days28', 'days45', 'consent', 'years', 'small', 'unknown', 'when', 'copy'];

function Keeps({ at: n, lit }) {
  const now = STOPS[n];
  const gone = n === 0 && lit === 'gone';
  const copied = n === 1 && lit === 'parents';
  const scale = now.scale || 60;
  const wide = (days) => Math.min(1.03, days / scale);
  return (
    <Room title={now.title}>
      <Near on={n < 2}><g opacity="0.7"><Rack x={-276} y={396} k={1.5} /><Rack x={-94} y={396} k={1.5} /></g></Near>
      <Set on={now.screen && !gone}><Screen near /></Set>
      <Set on={gone}><Screen off near /></Set>
      <Recording x={280} y={gone ? 150 : 96} on={gone} gone={gone} />
      {/* The child's record, and the recording in it. */}
      <Set on={now.record} is="record" lit={lit}><path d="M60 92 h56 l14 16 h92 q10 0 10 10 v112 q0 10 -10 10 h-162 q-10 0 -10 -10 v-128 q0 -10 10 -10 z" className="box" /><rect x="66" y="126" width="150" height="100" rx="6" className="paper" /></Set>
      <Recording x={141} y={176} k={1.25} on={now.record} />
      <Recording x={copied ? 366 : 141} y={copied ? 212 : 176} k={copied ? 0.72 : 1.25} on={now.record} />
      <Set on={!!now.bars}>
        {BARS.map(([is, days, long, where], k) => (
          <g key={is} data-is={is} className={`kept${k < now.bars ? ' on' : ''}${lit === is || (lit === 'small' && k < 2) ? ' lit' : ''}`} transform={`translate(0 ${70 + k * 43})`}>
            <text x="20" y="12" className="many">{long}</text><text x="20" y="28" className="where">{where}</text>
            {days ? <g className="long" style={{ transform: `translate(${LEFT}px, 2px) scaleX(${wide(days)})` }}><rect width={LONG} height="22" /></g> : <rect x={LEFT} y="2" width={LONG} height="22" rx="5" className="unknown" />}
            {/* (Longer only if somebody agrees.) */}
            {k < 2 ? <rect x={LEFT + LONG * wide(days)} y="2" width={LONG * 0.12} height="22" className={`more${n === 2 && lit === 'consent' ? ' on' : ''}`} /> : null}
          </g>
        ))}
        <path d={`M${LEFT} 60 V240`} className="axis" />
      </Set>
      <Set on={now.plan} is="when" lit={lit}><g className="date"><rect x="270" y="86" width="112" height="102" rx="9" className="paper" /><path d="M270 112 h112" className="axis" /><path d="M294 78 v16 M358 78 v16" className="leg" />{Array.from({ length: 12 }, (_, d) => <rect key={d} x={284 + (d % 4) * 23} y={122 + Math.floor(d / 4) * 20} width="15" height="12" rx="3" className={d === 9 ? 'day it' : 'day'} />)}</g></Set>
      <text x="20" y="376" className="many">{FOOT[n]}</text>
      {[0, 1, 2, 3, 4].map((k) => <Folk key={k} k={k} p={now.people[k]} at={n} lit={lit} things={THINGS} />)}
      <Says x={420} y={FRONT} says={n === 5 && lit === 'staff' ? 'yes' : null} />
    </Room>
  );
}
export const HowLong = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={Keeps} />;
