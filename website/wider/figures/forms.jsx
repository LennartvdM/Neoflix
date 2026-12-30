/**
 * forms.jsx — what people said afterwards: a head for every time somebody came to a session (297), who fill in a form, or leave without one, or aren't
 * so sure. Read along with (Walk.jsx). Blue and green only where the paper says who they are; in an answer it doesn't, so there they are all alike.
 */
import React from 'react';
import Walk from './Walk';
import { Person } from './people';
import { STAGE } from '../../travelling/world.js';
import { onHead } from './shape';

const W = 560;
const [CAME, FORMS, MEDICAL, NURSES] = [297, 179, 72, 104];
const cell = (n, wide, x, y, dx, dy = dx) => [x + (n % wide) * dx, y + Math.floor(n / wide) * dy];
/**
 * Who sits where: seat after seat, and here and there one who will leave without a form (a step that shares nothing with 297 mixes them). Whoever fills one in stays
 * where they are, so that the others leave empty seats; only after that they close up, a little to the left and up.
 */
const leaves = (seat) => (seat * 125 + 40) % CAME >= FORMS;
let [stay, go] = [0, 0];
const HEADS = Array.from({ length: CAME }, (_, seat) => (leaves(seat) ? { seat, gone: go++ } : { seat, n: stay++ }));
const NOT = { safe: 6, speak: 10, rules: 9, better: 18 }; // of the 179, how many didn't agree
const STOPS = [
  { title: 'Eighteen sessions' },
  { title: '179 forms', roles: true },
  { title: 'Safe enough to speak', not: 'safe' },
  { title: 'Room to speak', not: 'speak', or: 'rules' },
  { title: 'Better care', not: 'better' },
  { title: 'Your ward', yours: true },
];
/** Where a head is at a stop, and what one calls it. The last of the 179 are the ones who didn't agree. */
function place({ seat, gone, n }, at, not) {
  const sits = cell(seat, 17, 33, 72, 20, 17);
  if (!at) return { xy: sits, is: 'all' };
  if (gone != null) return { xy: cell(gone, 7, 422, 72, 19, 17), is: 'none', as: 'none' };
  const role = (n * 64) % FORMS;
  if (at === 1) return { xy: sits, is: 'forms', as: role < MEDICAL ? 'doctor' : role < MEDICAL + NURSES ? 'nurse' : 'other' };
  const yes = FORMS - NOT[not];
  return n < yes ? { xy: cell(n, 17, 33, 72, 20, 19), is: not } : { xy: cell(n - yes, 9, 33, 322, 20, 20), is: 'not', as: 'unsure' };
}

/**
 * On a phone the heads don't walk to their places: all of one kind are one shape, and one picture fades into the next. 297 heads that each move and change colour are 891 things at once, and that is too much for it
 * (measured, four times slowed down: it hung for half a second at every step). A cap has fewer points there; at this size nobody sees that.
 */
const CAPS = [0, 1, 2, 3, 4].map((k) => onHead('cap', k / 3 - 0.7).match(/-?[\d.]+ -?[\d.]+/g).map((p) => p.split(' ').map((v) => Number(v) * 0.34)).filter((_, n) => n % 3 === 0));
const n1 = (v) => Math.round(v * 10) / 10;
function Crowd({ at, not, dim }) {
  const kinds = {};
  HEADS.forEach((head) => {
    const { xy: [x, y], is, as = '' } = place(head, at, not);
    const kind = (kinds[`${is} ${as}`] ||= { is, as, rounds: '', caps: '' });
    kind.rounds += `M${n1(x - 8.2)} ${n1(y)}a8.2 8.2 0 1 0 16.4 0a8.2 8.2 0 1 0 -16.4 0z`;
    kind.caps += `M${CAPS[(head.seat * 7) % 5].map(([a, b]) => `${n1(x + a)} ${n1(y + b)}`).join('L')}Z`;
  });
  return Object.entries(kinds).map(([key, { is, as, rounds, caps }]) => <g key={`${at} ${not} ${key}`} data-is={is} className={`nfg-one crowd ${as}${dim(is) ? ' dim' : ''}`}><path className="round" d={rounds} /><path d={caps} /></g>);
}

function Forms({ at, lit }) {
  const stop = STOPS[at];
  const not = stop.or && lit === stop.or ? stop.or : stop.not;
  const many = lit === 'none' ? CAME - FORMS : lit === 'not' ? NOT[not] : null;
  const has = [stop.not, stop.or, 'all', 'forms', 'none', 'not'].includes(lit);
  return (
    <svg viewBox={`0 0 ${W} 400`} className="nfg-room nfg-forms" aria-hidden="true">
      <rect width={W} height="400" rx="16" className="card" />
      {stop.yours ? <rect x="0" y="244" width={W} height="96" className="floor" /> : null}{/* (right under the card, or the walk doesn't see that there is one: it lets it run on under the words) */}
      <text x="20" y="36" className={`title${stop.yours ? ' said' : ''}`}>{stop.title}</text>
      <g className={`nfg-forms__all${stop.yours ? ' gone' : ''}`}>
        {STAGE.phone ? <Crowd at={stop.yours ? 4 : at} not={not || 'better'} dim={(is) => has && lit !== is} /> : HEADS.map((head) => {
          const { xy: [x, y], is, as = '' } = place(head, stop.yours ? 4 : at, not || 'better');
          return <g key={head.seat} data-is={is} className={`nfg-one ${as}${has && lit !== is ? ' dim' : ''}`} style={{ transform: `translate(${x}px, ${y}px)`, '--n': Math.floor(head.seat / 17) }}><circle r="8.2" /><path d={onHead('cap', ((head.seat * 7) % 5) / 3 - 0.7)} transform="scale(0.34)" /></g>;
        })}
      </g>
      <g className={`nfg-room__set${at ? '' : ' on'}`}><text x="386" y="112" className="nfg-forms__many">297</text><text x="387" y="138" className="many">times that</text><text x="387" y="162" className="many">somebody came</text></g>
      <g className={`nfg-room__set${at && !stop.yours ? ' on' : ''}`}><text x="412" y={390} className="many">{many && lit === 'none' ? `${many} without a form` : 'without a form'}</text></g>
      <g className={`nfg-room__set${not ? ' on' : ''}`}><text x="25" y="390" className="many">{NOT[not]} of 179 didn’t agree, or weren’t sure</text></g>
      <g className={`nfg-room__set${stop.yours ? ' on' : ''}`}>
        <g data-is="code" className={`nfg-code${lit === 'code' ? ' lit' : ''}`} transform="translate(280 118)">
          <rect x="-88" y="-62" width="176" height="124" rx="12" className="screen" />
          {[[-42, -42], [18, -42], [-42, 18]].map(([x, y]) => <path key={`${x}${y}`} d={`M${x} ${y} h24 v24 h-24 Z M${x + 8} ${y + 8} h8 v8 h-8 Z`} fillRule="evenodd" />)}
          {[[-8, -40], [2, -28], [-10, -12], [4, -6], [-38, -4], [-24, -8], [20, -6], [34, -10], [22, 10], [36, 6], [8, 18], [-6, 8], [22, 30], [34, 22], [-6, 32], [10, 36]].map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width="7" height="7" />)}
        </g>
        <g data-is="moment">
          {[[150, 'nurse'], [236, 'doctor'], [322, 'nurse'], [408, 'doctor']].map(([x, as], n) => <g key={x} className={`nfg-fills${lit === 'moment' ? ' lit' : ''}`} style={{ '--n': n }}><Person x={x} y={318} k={1.15} as={as} look={(280 - x) / 260} hands={[[-15, -20], [15, -20]]} /><rect x={x - 9} y="284" width="18" height="25" rx="4" className="phone" /></g>)}
        </g>
      </g>
    </svg>
  );
}
export const Filled = ({ part, line }) => <Walk stops={part.tells} line={line} Picture={Forms} />;
