/**
 * halfhour.jsx — half an hour, from beginning to end (What does a session look like?): one room, the same people in it all the time, and the half hour at the foot of
 * the picture, which fills up as one reads. Where the fragments fall in it is only an example; that there are about fifteen minutes of them, and that the last five are
 * for the chair, is from the chair's list.
 */
import React from 'react';
import Walk from './Walk';
import { BACK, FRONT, Folk, Room, Says, Screen, Set } from './props';

const at = (as, is, x, y, more) => ({ as, is, x, y, ...more });
/** The chair, the two in the recording, and five more; `one` and `quiet` are who the text means at that stop. */
const room = ({ one = 'all', quiet = 'all', them = 'all' } = {}) => [
  at('chair', 'chair', 66, FRONT, { look: 220 }), at('doctor', them, 206, FRONT), at('nurse', them, 276, FRONT),
  at('nurse', one, 372, FRONT), at('doctor', 'all', 450, FRONT), at('nurse', 'all', 168, BACK), at('doctor', quiet, 392, BACK), at('nurse', 'all', 462, BACK),
];
const STOPS = [
  { title: 'Beforehand', people: room({ them: 'them' }).slice(0, 3), upto: 0 },
  { title: 'The first minutes', people: room(), upto: 3, off: true },
  { title: 'A fragment, and then talking', people: room({ quiet: 'quiet' }), upto: 16 },
  { title: 'When it gets personal', people: room({ one: 'one' }), upto: 22 },
  { title: 'The last five minutes', people: room({ one: 'takes' }), upto: 30, off: true },
  { title: 'Your ward', people: [at('nurse', 'chair', 66, FRONT, { look: 220 }), ...room().slice(1, 5)], upto: null },
];
const FILM = [[3, 5], [11, 5], [19, 5]];
const THINGS = ['fragment', 'end', 'screen', 'time', 'rules'];
const [LEFT, WIDE] = [20, 520];
const min = (m) => (m / 30) * WIDE;

function HalfHourRoom({ at: n, lit }) {
  const now = STOPS[n];
  const says = (k) => {
    if (n === 1) return k === 0 ? 'told' : null;
    if (n === 2) return k === 0 && lit === 'quiet' ? 'ask' : k === 6 && lit === 'quiet' ? 'told' : null;
    if (n === 3) return k === 3 ? (lit === 'chair' ? 'ask' : 'told') : k === 0 && lit === 'chair' ? 'told' : null;
    return n === 4 ? (k === 0 ? 'ask' : k === 3 && lit === 'takes' ? 'yes' : null) : null;
  };
  return (
    <Room title={now.title}>
      <Set on={n !== 0 && !now.off} is={n === 5 ? 'screen' : undefined} lit={lit}><Screen y={98} /></Set>
      <Set on={now.off}><Screen y={98} off /></Set>
      {/* The three rules, on the wall for as long as they are said. */}
      <Set on={n === 1} is="rules" lit={lit}><g transform="translate(280 98)">{[-20, 0, 20].map((y, k) => <g key={y}><circle cx="-54" cy={y} r="4.4" className="lens" /><path d={`M-40 ${y} h${[62, 84, 74][k]}`} className="rule" /></g>)}</g></Set>
      {Array.from({ length: 8 }, (_, k) => 7 - k).map((k) => <Folk key={k} k={k} p={now.people[k]} at={n} lit={lit} things={THINGS} />)}
      {[0, 3, 6].map((k) => <Says key={k} x={now.people[k]?.x ?? 0} y={now.people[k]?.y ?? FRONT} says={says(k)} />)}
      <Set on={now.upto != null || lit === 'time'} is="time" lit={lit}>
        <g transform={`translate(${LEFT} 366)`}>
          <rect width={WIDE} height="15" rx="7.5" className="tape" />
          <g className="passes" style={{ transform: `scaleX(${(now.upto ?? 30) / 30})` }}><rect width={WIDE} height="15" rx="7.5" /></g>
          {FILM.map(([m, long]) => <rect key={m} data-is="fragment" x={min(m)} width={min(long)} height="15" rx="4" className={`piece${lit === 'fragment' ? ' lit' : ''}${(now.upto ?? 30) >= m + 1 ? '' : ' later'}`} />)}
          <rect data-is="end" x={min(25)} width={min(5)} height="15" rx="7.5" className={`ending${n >= 4 ? ' on' : ''}`} />
          <text y="-8" className="many small">half an hour, for instance</text>
        </g>
      </Set>
    </Room>
  );
}
export const HalfAnHour = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={HalfHourRoom} />;
